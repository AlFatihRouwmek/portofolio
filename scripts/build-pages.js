const fs = require("node:fs/promises");
const fsSync = require("node:fs");
const path = require("node:path");

const ROOT_DIR = path.resolve(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const DATA_FILE = path.join(ROOT_DIR, "data", "portfolio.json");
const DEFAULT_DATA_FILE = path.join(ROOT_DIR, "data", "default-portfolio.json");
const DOCS_DIR = path.join(ROOT_DIR, "docs");

/** Normalize leading `/uploads/...` paths to relative `uploads/...` for GitHub Pages subpath safety. */
function makeAssetsRelative(data) {
  const clone = structuredClone(data);
  if (clone.profile && typeof clone.profile.avatarUrl === "string") {
    clone.profile.avatarUrl = clone.profile.avatarUrl.replace(/^\/+uploads\//, "uploads/");
  }
  if (Array.isArray(clone.projects)) {
    for (const proj of clone.projects) {
      if (proj && typeof proj.imageUrl === "string") {
        proj.imageUrl = proj.imageUrl.replace(/^\/+uploads\//, "uploads/");
      }
    }
  }
  return clone;
}

/** Build static GitHub Pages output inside `docs/`. */
async function buildPages() {
  await fs.rm(DOCS_DIR, { recursive: true, force: true });
  await fs.mkdir(DOCS_DIR, { recursive: true });

  // Copy all static frontend files and uploaded assets into docs/.
  await fs.cp(PUBLIC_DIR, DOCS_DIR, { recursive: true });

  // Disable Jekyll processing on GitHub Pages.
  await fs.writeFile(path.join(DOCS_DIR, ".nojekyll"), "", "utf8");

  const sourceDataFile = fsSync.existsSync(DATA_FILE) ? DATA_FILE : DEFAULT_DATA_FILE;
  const raw = await fs.readFile(sourceDataFile, "utf8");
  const relativeData = makeAssetsRelative(JSON.parse(raw));
  await fs.writeFile(path.join(DOCS_DIR, "portfolio.json"), JSON.stringify(relativeData, null, 2), "utf8");

  return DOCS_DIR;
}

if (require.main === module) {
  buildPages()
    .then((outDir) => {
      console.log(`Static GitHub Pages build selesai di: ${outDir}`);
    })
    .catch((err) => {
      console.error("Gagal build GitHub Pages:", err);
      process.exit(1);
    });
}

module.exports = { buildPages };
