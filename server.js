const http = require("node:http");
const fs = require("node:fs/promises");
const fsSync = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { buildPages } = require("./scripts/build-pages");

const PORT = Number(process.env.PORT) || 3456;
const HOST = process.env.HOST || "127.0.0.1";

const ROOT_DIR = __dirname;
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const UPLOADS_DIR = path.join(PUBLIC_DIR, "uploads");
const DATA_DIR = path.join(ROOT_DIR, "data");
const DATA_FILE = path.join(DATA_DIR, "portfolio.json");
const DEFAULT_DATA_FILE = path.join(DATA_DIR, "default-portfolio.json");
const AUTH_FILE = path.join(DATA_DIR, "auth.json");
const SESSIONS_FILE = path.join(DATA_DIR, "sessions.json");
const SETUP_TOKEN_FILE = path.join(DATA_DIR, ".setup-token");

const SESSION_COOKIE = "portfolio_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 hari
const MAX_JSON_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_UPLOAD_BYTES = 6 * 1024 * 1024; // 6 MB base64 payload

const RATE_WINDOW_MS = 5 * 60 * 1000;
const RATE_MAX_ATTEMPTS = 5;
const loginAttempts = new Map();

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

const ALLOWED_IMAGE_MIMES = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function verifyPassword(password, salt, expectedHex) {
  const actual = Buffer.from(hashPassword(password, salt), "hex");
  const expected = Buffer.from(expectedHex, "hex");
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function writeJsonAtomically(filePath, data) {
  const tmpFile = `${filePath}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tmpFile, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmpFile, filePath);
}

/** Ensure required directories, initial portfolio.json, and setup token/auth exist. */
async function ensureStorage() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });

  if (!fsSync.existsSync(DATA_FILE)) {
    const defaultRaw = await fs.readFile(DEFAULT_DATA_FILE, "utf8");
    await fs.writeFile(DATA_FILE, defaultRaw, "utf8");
  }

  if (!fsSync.existsSync(SESSIONS_FILE)) {
    await writeJsonAtomically(SESSIONS_FILE, []);
  }

  if (!fsSync.existsSync(AUTH_FILE)) {
    const envUser = process.env.ADMIN_USERNAME?.trim();
    const envPass = process.env.ADMIN_PASSWORD;
    if (envUser && envPass && envPass.length >= 8) {
      const salt = crypto.randomBytes(16).toString("hex");
      await writeJsonAtomically(AUTH_FILE, {
        username: envUser,
        salt,
        passwordHash: hashPassword(envPass, salt),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      await fs.rm(SETUP_TOKEN_FILE, { force: true });
      return;
    }

    if (!fsSync.existsSync(SETUP_TOKEN_FILE)) {
      const token =
        process.env.PORTFOLIO_SETUP_CODE?.trim() ||
        crypto.randomBytes(6).toString("hex").toUpperCase();
      await fs.writeFile(SETUP_TOKEN_FILE, token, "utf8");
      console.log(`[SETUP] Kode Setup Pemilik (sekali pakai): ${token}`);
    } else {
      const existingToken = (await fs.readFile(SETUP_TOKEN_FILE, "utf8")).trim();
      console.log(`[SETUP] Akun pemilik belum dibuat. Kode Setup Pemilik: ${existingToken}`);
    }
  }
}

async function readAuthRecord() {
  if (!fsSync.existsSync(AUTH_FILE)) return null;
  const raw = await fs.readFile(AUTH_FILE, "utf8");
  return JSON.parse(raw);
}

async function readActiveSessions() {
  if (!fsSync.existsSync(SESSIONS_FILE)) return [];
  try {
    const raw = await fs.readFile(SESSIONS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    const now = Date.now();
    return Array.isArray(parsed) ? parsed.filter((s) => s && s.expiresAt > now) : [];
  } catch {
    return [];
  }
}

async function createSession(username) {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const sessions = await readActiveSessions();
  sessions.push({
    tokenHash: hashToken(rawToken),
    username,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
  await writeJsonAtomically(SESSIONS_FILE, sessions);
  return rawToken;
}

async function revokeSession(rawToken) {
  if (!rawToken) return;
  const targetHash = hashToken(rawToken);
  const sessions = await readActiveSessions();
  const remaining = sessions.filter((s) => s.tokenHash !== targetHash);
  await writeJsonAtomically(SESSIONS_FILE, remaining);
}

function parseCookies(req) {
  const header = req.headers.cookie || "";
  const out = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

async function getAuthenticatedSession(req) {
  const cookies = parseCookies(req);
  const rawToken = cookies[SESSION_COOKIE];
  if (!rawToken) return null;
  const tokenHash = hashToken(rawToken);
  const sessions = await readActiveSessions();
  const match = sessions.find((s) => s.tokenHash === tokenHash);
  if (!match) return null;
  return { rawToken, username: match.username };
}

function buildSessionCookie(rawToken, req, maxAgeSeconds) {
  const isSecure = Boolean(req.socket.encrypted || req.headers["x-forwarded-proto"] === "https");
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(rawToken)}`,
    "HttpOnly",
    "SameSite=Strict",
    "Path=/",
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isSecure) parts.push("Secure");
  return parts.join("; ");
}

function getClientIp(req) {
  return req.socket.remoteAddress || "unknown";
}

function checkRateLimit(ip) {
  const now = Date.now();
  const record = loginAttempts.get(ip);
  if (!record) return true;
  if (now - record.firstAt > RATE_WINDOW_MS) {
    loginAttempts.delete(ip);
    return true;
  }
  return record.count < RATE_MAX_ATTEMPTS;
}

function recordFailedAttempt(ip) {
  const now = Date.now();
  const record = loginAttempts.get(ip);
  if (!record || now - record.firstAt > RATE_WINDOW_MS) {
    loginAttempts.set(ip, { count: 1, firstAt: now });
  } else {
    record.count += 1;
  }
}

function clearRateLimit(ip) {
  loginAttempts.delete(ip);
}

/** Read request body with a strict byte limit. */
function readBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let settled = false;

    req.on("data", (chunk) => {
      if (settled) return;
      total += chunk.length;
      if (total > maxBytes) {
        settled = true;
        reject(Object.assign(new Error("Payload terlalu besar"), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      if (settled) return;
      settled = true;
      resolve(Buffer.concat(chunks).toString("utf8"));
    });

    req.on("error", (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders,
  });
  res.end(body);
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function validatePortfolioPayload(data) {
  if (!isPlainObject(data)) return "Payload harus berupa objek JSON.";
  if (!isPlainObject(data.profile)) return "Bagian profile wajib ada.";
  if (!Array.isArray(data.projects)) return "Bagian projects harus berupa array.";
  if (!Array.isArray(data.skillGroups)) return "Bagian skillGroups harus berupa array.";
  if (!Array.isArray(data.experience)) return "Bagian experience harus berupa array.";
  if (!Array.isArray(data.certificates)) return "Bagian certificates harus berupa array.";
  if (!Array.isArray(data.socials)) return "Bagian socials harus berupa array.";
  if (!isPlainObject(data.settings)) return "Bagian settings wajib ada.";
  return null;
}

function hasCsrfHeader(req) {
  return req.headers["x-portfolio-client"] === "1";
}

async function requireAuth(req, res) {
  const session = await getAuthenticatedSession(req);
  if (!session) {
    sendJson(res, 401, { error: "Akses ditolak. Silakan masuk sebagai pemilik terlebih dahulu." });
    return null;
  }
  return session;
}

async function handleAuthApi(req, res, pathname) {
  if (req.method === "GET" && pathname === "/api/auth/status") {
    const authRecord = await readAuthRecord();
    const session = await getAuthenticatedSession(req);
    return sendJson(res, 200, {
      initialized: Boolean(authRecord),
      authenticated: Boolean(session && authRecord && session.username === authRecord.username),
      username: session && authRecord && session.username === authRecord.username ? authRecord.username : null,
    });
  }

  if (!hasCsrfHeader(req)) {
    return sendJson(res, 403, { error: "Header keamanan tidak valid." });
  }

  if (req.method === "POST" && pathname === "/api/auth/setup") {
    const ip = getClientIp(req);
    if (!checkRateLimit(ip)) {
      return sendJson(res, 429, { error: "Terlalu banyak percobaan. Coba lagi dalam 5 menit." });
    }

    const existingAuth = await readAuthRecord();
    if (existingAuth) {
      return sendJson(res, 409, { error: "Akun pemilik sudah dibuat. Silakan login." });
    }

    const raw = await readBody(req, 16 * 1024);
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return sendJson(res, 400, { error: "JSON tidak valid." });
    }

    const setupCode = String(parsed?.setupCode || "").trim();
    const username = String(parsed?.username || "").trim();
    const password = String(parsed?.password || "");

    if (!fsSync.existsSync(SETUP_TOKEN_FILE)) {
      return sendJson(res, 403, { error: "Kode setup tidak tersedia di server." });
    }
    const expectedCode = (await fs.readFile(SETUP_TOKEN_FILE, "utf8")).trim();
    if (
      setupCode.length !== expectedCode.length ||
      !crypto.timingSafeEqual(Buffer.from(setupCode, "utf8"), Buffer.from(expectedCode, "utf8"))
    ) {
      recordFailedAttempt(ip);
      return sendJson(res, 403, { error: "Kode setup tidak sesuai." });
    }

    if (username.length < 3 || username.length > 50) {
      return sendJson(res, 400, { error: "Username harus antara 3 hingga 50 karakter." });
    }
    if (password.length < 8 || password.length > 128) {
      return sendJson(res, 400, { error: "Kata sandi minimal 8 karakter." });
    }

    const salt = crypto.randomBytes(16).toString("hex");
    await writeJsonAtomically(AUTH_FILE, {
      username,
      salt,
      passwordHash: hashPassword(password, salt),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    await fs.rm(SETUP_TOKEN_FILE, { force: true });
    clearRateLimit(ip);

    const token = await createSession(username);
    return sendJson(
      res,
      201,
      { ok: true, username },
      { "Set-Cookie": buildSessionCookie(token, req, SESSION_TTL_MS / 1000) }
    );
  }

  if (req.method === "POST" && pathname === "/api/auth/login") {
    const ip = getClientIp(req);
    if (!checkRateLimit(ip)) {
      return sendJson(res, 429, { error: "Terlalu banyak percobaan gagal. Coba lagi dalam 5 menit." });
    }

    const authRecord = await readAuthRecord();
    if (!authRecord) {
      return sendJson(res, 400, { error: "Akun pemilik belum dibuat. Selesaikan setup terlebih dahulu." });
    }

    const raw = await readBody(req, 16 * 1024);
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return sendJson(res, 400, { error: "JSON tidak valid." });
    }

    const username = String(parsed?.username || "").trim();
    const password = String(parsed?.password || "");

    const userMatch = username.toLowerCase() === authRecord.username.toLowerCase();
    const passMatch = verifyPassword(password, authRecord.salt, authRecord.passwordHash);

    if (!userMatch || !passMatch) {
      recordFailedAttempt(ip);
      return sendJson(res, 401, { error: "Username atau kata sandi salah." });
    }

    clearRateLimit(ip);
    const token = await createSession(authRecord.username);
    return sendJson(
      res,
      200,
      { ok: true, username: authRecord.username },
      { "Set-Cookie": buildSessionCookie(token, req, SESSION_TTL_MS / 1000) }
    );
  }

  if (req.method === "POST" && pathname === "/api/auth/logout") {
    const cookies = parseCookies(req);
    await revokeSession(cookies[SESSION_COOKIE]);
    return sendJson(
      res,
      200,
      { ok: true },
      { "Set-Cookie": buildSessionCookie("", req, 0) }
    );
  }

  if (req.method === "POST" && pathname === "/api/auth/change-password") {
    const session = await requireAuth(req, res);
    if (!session) return;

    const authRecord = await readAuthRecord();
    const raw = await readBody(req, 16 * 1024);
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return sendJson(res, 400, { error: "JSON tidak valid." });
    }

    const currentPassword = String(parsed?.currentPassword || "");
    const newPassword = String(parsed?.newPassword || "");
    const newUsername = String(parsed?.newUsername || authRecord.username).trim();

    if (!verifyPassword(currentPassword, authRecord.salt, authRecord.passwordHash)) {
      return sendJson(res, 401, { error: "Kata sandi saat ini tidak cocok." });
    }
    if (newUsername.length < 3 || newUsername.length > 50) {
      return sendJson(res, 400, { error: "Username harus antara 3 hingga 50 karakter." });
    }
    if (newPassword && (newPassword.length < 8 || newPassword.length > 128)) {
      return sendJson(res, 400, { error: "Kata sandi baru minimal 8 karakter." });
    }

    const salt = newPassword ? crypto.randomBytes(16).toString("hex") : authRecord.salt;
    const passwordHash = newPassword ? hashPassword(newPassword, salt) : authRecord.passwordHash;

    await writeJsonAtomically(AUTH_FILE, {
      ...authRecord,
      username: newUsername,
      salt,
      passwordHash,
      updatedAt: new Date().toISOString(),
    });

    // Rotasi sesi agar sesi lama ikut diperbarui dengan username baru.
    await revokeSession(session.rawToken);
    const freshToken = await createSession(newUsername);
    return sendJson(
      res,
      200,
      { ok: true, username: newUsername },
      { "Set-Cookie": buildSessionCookie(freshToken, req, SESSION_TTL_MS / 1000) }
    );
  }

  return sendJson(res, 404, { error: "Endpoint autentikasi tidak ditemukan." });
}

async function handleApi(req, res, pathname) {
  if (pathname.startsWith("/api/auth/")) {
    return handleAuthApi(req, res, pathname);
  }

  if (req.method === "GET" && pathname === "/api/health") {
    return sendJson(res, 200, { ok: true, storage: "file" });
  }

  if (req.method === "GET" && pathname === "/api/portfolio") {
    await ensureStorage();
    const raw = await fs.readFile(DATA_FILE, "utf8");
    return sendJson(res, 200, JSON.parse(raw));
  }

  // Semua endpoint pengubah data wajib melewati cek CSRF & sesi pemilik.
  if (!hasCsrfHeader(req)) {
    return sendJson(res, 403, { error: "Header keamanan tidak valid." });
  }

  const session = await requireAuth(req, res);
  if (!session) return;

  if (req.method === "PUT" && pathname === "/api/portfolio") {
    const raw = await readBody(req, MAX_JSON_BYTES);
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return sendJson(res, 400, { error: "JSON tidak valid." });
    }

    const validationError = validatePortfolioPayload(parsed);
    if (validationError) {
      return sendJson(res, 400, { error: validationError });
    }

    await ensureStorage();
    await writeJsonAtomically(DATA_FILE, parsed);
    await buildPages();
    return sendJson(res, 200, { ok: true, savedAt: new Date().toISOString() });
  }

  if (req.method === "POST" && pathname === "/api/reset") {
    await ensureStorage();
    const defaultRaw = await fs.readFile(DEFAULT_DATA_FILE, "utf8");
    const parsed = JSON.parse(defaultRaw);
    await writeJsonAtomically(DATA_FILE, parsed);
    await buildPages();
    return sendJson(res, 200, parsed);
  }

  if (req.method === "POST" && pathname === "/api/upload") {
    const raw = await readBody(req, MAX_UPLOAD_BYTES);
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return sendJson(res, 400, { error: "JSON tidak valid." });
    }

    const { filename = "image", dataUrl } = parsed || {};
    if (typeof dataUrl !== "string") {
      return sendJson(res, 400, { error: "dataUrl gambar wajib dikirim." });
    }

    const match = /^data:(image\/[a-zA-Z0-9+.-]+);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      return sendJson(res, 400, { error: "Format dataUrl gambar tidak valid." });
    }

    const mimeType = match[1].toLowerCase();
    const ext = ALLOWED_IMAGE_MIMES[mimeType];
    if (!ext) {
      return sendJson(res, 400, { error: "Format gambar harus PNG, JPG, WEBP, atau GIF." });
    }

    const buffer = Buffer.from(match[2], "base64");
    if (buffer.length > 4 * 1024 * 1024) {
      return sendJson(res, 413, { error: "Ukuran gambar maksimal 4 MB." });
    }

    const safeStem = path
      .basename(String(filename), path.extname(String(filename)))
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .slice(0, 32) || "asset";

    const uniqueName = `${Date.now()}-${safeStem}-${crypto.randomBytes(4).toString("hex")}${ext}`;
    await ensureStorage();
    await fs.writeFile(path.join(UPLOADS_DIR, uniqueName), buffer);
    await buildPages();

    return sendJson(res, 201, { url: `/uploads/${uniqueName}` });
  }

  return sendJson(res, 404, { error: "Endpoint tidak ditemukan." });
}

async function serveStatic(res, pathname) {
  let relativePath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const normalized = path.normalize(relativePath);
  const fullPath = path.resolve(PUBLIC_DIR, normalized);

  // Prevent directory traversal outside PUBLIC_DIR.
  if (!fullPath.startsWith(PUBLIC_DIR + path.sep) && fullPath !== PUBLIC_DIR) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  try {
    const stat = await fs.stat(fullPath);
    if (stat.isDirectory()) {
      res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Forbidden");
      return;
    }

    const ext = path.extname(fullPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    const content = await fs.readFile(fullPath);
    res.writeHead(200, {
      "Content-Type": contentType,
      "Cache-Control": pathname.startsWith("/uploads/") ? "public, max-age=86400" : "no-cache",
    });
    res.end(content);
  } catch (err) {
    if (err && err.code === "ENOENT") {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }
    throw err;
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const pathname = decodeURIComponent(reqUrl.pathname);

    if (pathname.startsWith("/api/")) {
      await handleApi(req, res, pathname);
      return;
    }

    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Method Not Allowed");
      return;
    }

    await serveStatic(res, pathname);
  } catch (err) {
    const status = err && err.statusCode ? err.statusCode : 500;
    const message = err && err.message ? err.message : "Internal Server Error";
    if (!res.headersSent) {
      sendJson(res, status, { error: message });
    } else {
      res.end();
    }
  }
});

ensureStorage()
  .then(() => {
    server.listen(PORT, HOST, () => {
      console.log(`Web Portfolio berjalan di http://${HOST}:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Gagal menginisialisasi penyimpanan:", err);
    process.exit(1);
  });
