(() => {
  "use strict";

  const LOCAL_STORAGE_KEY = "web_portfolio_data_v1";
  const ACCENT_PRESETS = [
    { name: "Emerald", hex: "#10b981" },
    { name: "Indigo", hex: "#6366f1" },
    { name: "Sky", hex: "#0ea5e9" },
    { name: "Amber", hex: "#f59e0b" },
    { name: "Rose", hex: "#f43f5e" },
    { name: "Violet", hex: "#8b5cf6" },
  ];

  const I18N = {
    id: {
      nav: { about: "Tentang", projects: "Proyek", skills: "Keahlian", experience: "Pengalaman", certificates: "Sertifikat", contact: "Kontak" },
      editorModeOn: "Mode Editor Aktif",
      editorModeOff: "Mode Editor",
      savedServer: "Tersimpan ke server",
      savedLocal: "Tersimpan di browser",
      saving: "Menyimpan...",
      saveError: "Gagal menyimpan!",
      contactMe: "Hubungi Saya",
      viewProjects: "Lihat Proyek",
      downloadCv: "Lihat CV / Resume",
      aboutKicker: "Tentang Saya",
      aboutTitle: "Latar Belakang & Visi",
      projectsKicker: "Karya Pilihan",
      projectsTitle: "Proyek & Studi Kasus",
      allCategories: "Semua",
      skillsKicker: "Kompetensi",
      skillsTitle: "Keahlian & Teknologi",
      expKicker: "Perjalanan",
      expTitle: "Pengalaman & Pendidikan",
      workLabel: "Karier / Proyek",
      eduLabel: "Pendidikan",
      certKicker: "Kredensial",
      certTitle: "Sertifikat & Penghargaan",
      contactKicker: "Mari Terhubung",
      contactTitle: "Tertarik Bekerja Sama?",
      contactSubtitle: "Jangan ragu untuk menghubungi saya melalui email atau media sosial di bawah ini.",
      sendEmail: "Kirim Email",
      viewDetail: "Detail",
      liveDemo: "Demo",
      sourceCode: "Kode",
      verifyCred: "Lihat Kredensial",
      edit: "Edit",
      delete: "Hapus",
      moveUp: "Naik",
      moveDown: "Turun",
      addProject: "+ Tambah Proyek",
      addSkillGroup: "+ Tambah Kategori",
      addExp: "+ Tambah Pengalaman",
      addCert: "+ Tambah Sertifikat",
      editSocials: "Kelola Tautan",
      emptyProjects: "Belum ada proyek. Aktifkan Mode Editor untuk menambahkan proyek pertama Anda.",
      emptySkills: "Belum ada daftar keahlian.",
      emptyExp: "Belum ada riwayat pengalaman atau pendidikan.",
      emptyCerts: "Belum ada sertifikat atau penghargaan.",
      featured: "Unggulan",
    },
    en: {
      nav: { about: "About", projects: "Projects", skills: "Skills", experience: "Experience", certificates: "Certificates", contact: "Contact" },
      editorModeOn: "Editor Active",
      editorModeOff: "Editor Mode",
      savedServer: "Saved to server",
      savedLocal: "Saved in browser",
      saving: "Saving...",
      saveError: "Save failed!",
      contactMe: "Contact Me",
      viewProjects: "View Projects",
      downloadCv: "View Resume / CV",
      aboutKicker: "About Me",
      aboutTitle: "Background & Focus",
      projectsKicker: "Selected Work",
      projectsTitle: "Projects & Case Studies",
      allCategories: "All",
      skillsKicker: "Capabilities",
      skillsTitle: "Skills & Stack",
      expKicker: "Journey",
      expTitle: "Experience & Education",
      workLabel: "Work / Project",
      eduLabel: "Education",
      certKicker: "Credentials",
      certTitle: "Certificates & Awards",
      contactKicker: "Get in Touch",
      contactTitle: "Let's Build Something Together",
      contactSubtitle: "Feel free to reach out via email or any of the social platforms below.",
      sendEmail: "Send Email",
      viewDetail: "Details",
      liveDemo: "Live",
      sourceCode: "Code",
      verifyCred: "View Credential",
      edit: "Edit",
      delete: "Delete",
      moveUp: "Up",
      moveDown: "Down",
      addProject: "+ Add Project",
      addSkillGroup: "+ Add Group",
      addExp: "+ Add Experience",
      addCert: "+ Add Certificate",
      editSocials: "Manage Links",
      emptyProjects: "No projects yet. Turn on Editor Mode to add your first project.",
      emptySkills: "No skill groups added yet.",
      emptyExp: "No experience or education items yet.",
      emptyCerts: "No certificates or awards added yet.",
      featured: "Featured",
    },
  };

  const FALLBACK_DATA = {
    settings: {
      theme: "dark",
      accentColor: "#10b981",
      language: "id",
      siteTitle: "Portofolio Saya",
      sections: { about: true, projects: true, skills: true, experience: true, certificates: true, contact: true },
    },
    profile: {
      name: "Nama Anda",
      role: "Full-Stack Developer & UI/UX Designer",
      tagline: "Membangun produk digital yang cepat, elegan, dan berdampak nyata.",
      bio: "Halo! Aktifkan Mode Editor di pojok kanan atas untuk menyesuaikan seluruh isi portofolio ini kapan saja.",
      location: "Indonesia",
      availability: "Terbuka untuk kolaborasi",
      available: true,
      avatarUrl: "",
      email: "halo@contoh.dev",
      resumeUrl: "",
      highlights: [
        { id: "hl-1", value: "3+", label: "Tahun Pengalaman" },
        { id: "hl-2", value: "15+", label: "Proyek Selesai" },
        { id: "hl-3", value: "10+", label: "Teknologi" },
      ],
    },
    projects: [],
    skillGroups: [],
    experience: [],
    certificates: [],
    socials: [],
  };

  const state = {
    data: null,
    editorMode: false,
    storageMode: "server", // "server" | "local"
    activeCategory: "ALL",
    auth: {
      initialized: false,
      authenticated: false,
      username: null,
    },
  };

  const dom = {
    brandText: document.getElementById("brand-text"),
    navLinks: document.getElementById("nav-links"),
    mobileNav: document.getElementById("mobile-nav"),
    btnMobileMenu: document.getElementById("btn-mobile-menu"),
    btnLang: document.getElementById("btn-lang"),
    btnTheme: document.getElementById("btn-theme"),
    btnOwnerAuth: document.getElementById("btn-owner-auth"),
    ownerAuthLabel: document.getElementById("owner-auth-label"),
    ownerUserBadge: document.getElementById("owner-user-badge"),
    editorBar: document.getElementById("editor-bar"),
    storageBadge: document.getElementById("storage-badge"),
    saveIndicator: document.getElementById("save-indicator"),
    root: document.getElementById("portfolio-root"),
    footerContent: document.getElementById("footer-content"),
    modalBackdrop: document.getElementById("modal-backdrop"),
    modalTitle: document.getElementById("modal-title"),
    modalBody: document.getElementById("modal-body"),
    modalClose: document.getElementById("modal-close"),
    toastContainer: document.getElementById("toast-container"),
  };

  /* -------------------- Utilities -------------------- */

  function t() {
    const lang = state.data?.settings?.language === "en" ? "en" : "id";
    return I18N[lang];
  }

  function uid(prefix = "id") {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeHref(url) {
    const raw = String(url ?? "").trim();
    if (!raw) return "";
    if (raw.startsWith("/") || raw.startsWith("#") || raw.startsWith("uploads/")) return raw;
    try {
      const parsed = new URL(raw);
      if (["http:", "https:", "mailto:", "tel:"].includes(parsed.protocol)) {
        return raw;
      }
    } catch {
      return "";
    }
    return "";
  }

  function hexToRgb(hex) {
    const clean = String(hex || "").replace("#", "").trim();
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return "16, 185, 129";
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `${r}, ${g}, ${b}`;
  }

  function getInitials(name) {
    const parts = String(name || "P").trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "P";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function showToast(message, isError = false) {
    const el = document.createElement("div");
    el.className = `toast${isError ? " error" : ""}`;
    el.textContent = message;
    dom.toastContainer.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  function normalizeData(raw) {
    const base = structuredClone(FALLBACK_DATA);
    const src = raw && typeof raw === "object" ? raw : {};
    return {
      settings: {
        ...base.settings,
        ...(src.settings || {}),
        sections: { ...base.settings.sections, ...(src.settings?.sections || {}) },
      },
      profile: {
        ...base.profile,
        ...(src.profile || {}),
        highlights: Array.isArray(src.profile?.highlights) ? src.profile.highlights : base.profile.highlights,
      },
      projects: Array.isArray(src.projects) ? src.projects : [],
      skillGroups: Array.isArray(src.skillGroups) ? src.skillGroups : [],
      experience: Array.isArray(src.experience) ? src.experience : [],
      certificates: Array.isArray(src.certificates) ? src.certificates : [],
      socials: Array.isArray(src.socials) ? src.socials : [],
    };
  }

  /* -------------------- Persistence & Auth -------------------- */

  function canEdit() {
    if (state.storageMode !== "server") return false;
    return Boolean(state.auth.authenticated);
  }

  async function fetchAuthStatus() {
    if (state.storageMode !== "server") {
      state.auth = { initialized: false, authenticated: false, username: null };
      state.editorMode = false;
      return;
    }
    try {
      const res = await fetch("/api/auth/status", { cache: "no-store" });
      if (!res.ok) throw new Error("Auth status error");
      const json = await res.json();
      state.auth = {
        initialized: Boolean(json.initialized),
        authenticated: Boolean(json.authenticated),
        username: json.username || null,
      };
      if (!state.auth.authenticated) {
        state.editorMode = false;
      }
    } catch {
      state.auth = { initialized: false, authenticated: false, username: null };
      state.editorMode = false;
    }
  }

  async function loadPortfolio() {
    try {
      const res = await fetch("/api/portfolio", { cache: "no-store" });
      if (!res.ok) throw new Error("Server error");
      const json = await res.json();
      state.storageMode = "server";
      state.data = normalizeData(json);
    } catch {
      try {
        const staticRes = await fetch("portfolio.json", { cache: "no-store" });
        if (!staticRes.ok) throw new Error("Static JSON missing");
        const staticJson = await staticRes.json();
        state.storageMode = "static";
        state.data = normalizeData(staticJson);
      } catch {
        state.storageMode = "local";
        const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
        state.data = normalizeData(cached ? JSON.parse(cached) : FALLBACK_DATA);
      }
    }
    await fetchAuthStatus();
  }

  async function persistPortfolio(toastMsg = null) {
    const dict = t();
    if (state.storageMode === "server" && !state.auth.authenticated) {
      showToast("Silakan masuk sebagai pemilik untuk menyimpan perubahan.", true);
      openAuthModal();
      return false;
    }

    dom.saveIndicator.textContent = dict.saving;
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state.data));

    if (state.storageMode === "server") {
      try {
        const res = await fetch("/api/portfolio", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "X-Portfolio-Client": "1",
          },
          body: JSON.stringify(state.data),
        });
        if (res.status === 401) {
          state.auth.authenticated = false;
          state.editorMode = false;
          renderApp();
          openAuthModal();
          throw new Error("Sesi berakhir. Silakan login kembali.");
        }
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || "Gagal menyimpan");
        }
        dom.saveIndicator.textContent = dict.savedServer;
        if (toastMsg) showToast(toastMsg);
        return true;
      } catch (err) {
        dom.saveIndicator.textContent = dict.saveError;
        showToast(err.message || dict.saveError, true);
        return false;
      }
    }

    dom.saveIndicator.textContent = dict.savedLocal;
    if (toastMsg) showToast(toastMsg);
    return true;
  }

  async function uploadImageFile(file) {
    if (!file) return null;
    if (file.size > 4 * 1024 * 1024) {
      showToast("Ukuran gambar maksimal 4 MB.", true);
      return null;
    }

    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("Gagal membaca file gambar"));
      reader.readAsDataURL(file);
    });

    if (state.storageMode === "server") {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Portfolio-Client": "1",
        },
        body: JSON.stringify({ filename: file.name, dataUrl }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Upload gagal");
      }
      const payload = await res.json();
      return payload.url;
    }

    return dataUrl;
  }

  function applyThemeAndMeta() {
    const { theme, accentColor, language, siteTitle } = state.data.settings;
    document.documentElement.setAttribute("data-theme", theme === "light" ? "light" : "dark");
    document.documentElement.setAttribute("lang", language === "en" ? "en" : "id");
    document.documentElement.style.setProperty("--accent", accentColor || "#10b981");
    document.documentElement.style.setProperty("--accent-rgb", hexToRgb(accentColor || "#10b981"));
    document.title = siteTitle || state.data.profile.name || "Portofolio";

    dom.btnTheme.textContent = theme === "light" ? "🌙" : "☀";
    dom.btnLang.textContent = language === "en" ? "EN" : "ID";
  }

  /* -------------------- Modal System -------------------- */

  function openModal(title, htmlContent) {
    dom.modalTitle.textContent = title;
    dom.modalBody.innerHTML = htmlContent;
    dom.modalBackdrop.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    dom.modalBackdrop.classList.add("hidden");
    dom.modalBody.innerHTML = "";
    document.body.style.overflow = "";
  }

  dom.modalClose.addEventListener("click", closeModal);
  dom.modalBackdrop.addEventListener("click", (e) => {
    if (e.target === dom.modalBackdrop) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !dom.modalBackdrop.classList.contains("hidden")) {
      closeModal();
    }
  });

  /* -------------------- Rendering -------------------- */

  function renderNavbar() {
    const dict = t();
    const { sections } = state.data.settings;
    const links = [];

    if (sections.about) links.push({ href: "#about", label: dict.nav.about });
    if (sections.projects) links.push({ href: "#projects", label: dict.nav.projects });
    if (sections.skills) links.push({ href: "#skills", label: dict.nav.skills });
    if (sections.experience) links.push({ href: "#experience", label: dict.nav.experience });
    if (sections.certificates) links.push({ href: "#certificates", label: dict.nav.certificates });
    if (sections.contact) links.push({ href: "#contact", label: dict.nav.contact });

    dom.brandText.textContent = state.data.settings.siteTitle || state.data.profile.name;
    const navHtml = links.map((l) => `<a href="${l.href}">${escapeHtml(l.label)}</a>`).join("");
    dom.navLinks.innerHTML = navHtml;
    dom.mobileNav.innerHTML = navHtml;

    const isServer = state.storageMode === "server";
    dom.btnOwnerAuth.classList.toggle("hidden", !isServer);

    const authed = canEdit();
    if (!authed) {
      state.editorMode = false;
      dom.btnOwnerAuth.classList.remove("active");
      dom.ownerAuthLabel.textContent = state.auth.initialized ? "Masuk Pemilik" : "Setup Pemilik";
    } else {
      dom.btnOwnerAuth.classList.toggle("active", state.editorMode);
      dom.ownerAuthLabel.textContent = state.editorMode ? dict.editorModeOn : dict.editorModeOff;
    }

    dom.editorBar.classList.toggle("hidden", !(authed && state.editorMode));
    dom.storageBadge.textContent = state.storageMode === "server" ? "Server JSON" : "Browser Storage";
    if (dom.ownerUserBadge) {
      dom.ownerUserBadge.textContent = state.auth.username ? `@${state.auth.username}` : "Pemilik";
    }
    dom.saveIndicator.textContent = state.storageMode === "server" ? dict.savedServer : dict.savedLocal;
  }

  function renderHero() {
    const dict = t();
    const p = state.data.profile;
    const avatarSrc = safeHref(p.avatarUrl);
    const resumeHref = safeHref(p.resumeUrl);
    const emailHref = p.email ? `mailto:${encodeURIComponent(p.email)}` : "";

    const highlightsHtml = (p.highlights || [])
      .map(
        (h) => `
        <div class="highlight-box">
          <div class="highlight-value">${escapeHtml(h.value)}</div>
          <div class="highlight-label">${escapeHtml(h.label)}</div>
        </div>`
      )
      .join("");

    return `
      <section class="hero">
        <div class="container hero-grid">
          <div>
            ${
              p.availability
                ? `<div class="availability-pill ${p.available ? "" : "unavailable"}">
                     <span class="availability-dot"></span>
                     <span>${escapeHtml(p.availability)}</span>
                   </div>`
                : ""
            }
            <h1 class="hero-title">
              ${escapeHtml(p.name)}
            </h1>
            <p class="hero-role">${escapeHtml(p.role)}</p>
            <p class="hero-tagline">${escapeHtml(p.tagline)}</p>

            <div class="hero-cta">
              <a href="#projects" class="btn btn-primary">${escapeHtml(dict.viewProjects)}</a>
              ${
                emailHref
                  ? `<a href="${emailHref}" class="btn btn-secondary">${escapeHtml(dict.contactMe)}</a>`
                  : `<a href="#contact" class="btn btn-secondary">${escapeHtml(dict.contactMe)}</a>`
              }
              ${
                resumeHref
                  ? `<a href="${escapeHtml(resumeHref)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost">${escapeHtml(dict.downloadCv)}</a>`
                  : ""
              }
              ${
                state.editorMode
                  ? `<button type="button" class="btn btn-ghost" data-action="edit-profile">✎ Edit Profil</button>`
                  : ""
              }
            </div>

            <div class="hero-meta">
              ${p.location ? `<span>📍 ${escapeHtml(p.location)}</span>` : ""}
              ${p.email ? `<span>✉ ${escapeHtml(p.email)}</span>` : ""}
            </div>
          </div>

          <div class="hero-card">
            <div class="avatar-frame">
              ${
                avatarSrc
                  ? `<img src="${escapeHtml(avatarSrc)}" alt="${escapeHtml(p.name)}" />`
                  : `<span class="avatar-initials">${escapeHtml(getInitials(p.name))}</span>`
              }
            </div>
            ${highlightsHtml ? `<div class="highlights-grid">${highlightsHtml}</div>` : ""}
          </div>
        </div>
      </section>
    `;
  }

  function renderAbout() {
    if (!state.data.settings.sections.about) return "";
    const dict = t();
    return `
      <section class="section" id="about">
        <div class="container">
          <div class="section-header">
            <div>
              <div class="section-kicker">${escapeHtml(dict.aboutKicker)}</div>
              <h2 class="section-title">${escapeHtml(dict.aboutTitle)}</h2>
            </div>
            ${
              state.editorMode
                ? `<div class="section-tools">
                     <button type="button" class="btn btn-sm btn-ghost" data-action="edit-profile">✎ Edit Bio</button>
                   </div>`
                : ""
            }
          </div>
          <div class="about-card">${escapeHtml(state.data.profile.bio)}</div>
        </div>
      </section>
    `;
  }

  function renderProjects() {
    if (!state.data.settings.sections.projects) return "";
    const dict = t();
    const projects = state.data.projects;
    const categories = ["ALL", ...new Set(projects.map((p) => p.category).filter(Boolean))];
    if (!categories.includes(state.activeCategory)) state.activeCategory = "ALL";

    const filtered =
      state.activeCategory === "ALL"
        ? projects
        : projects.filter((p) => p.category === state.activeCategory);

    const filterHtml =
      categories.length > 2
        ? `<div class="filter-bar">
             ${categories
               .map((cat) => {
                 const label = cat === "ALL" ? dict.allCategories : cat;
                 const active = state.activeCategory === cat ? "active" : "";
                 return `<button type="button" class="chip ${active}" data-filter-cat="${escapeHtml(cat)}">${escapeHtml(label)}</button>`;
               })
               .join("")}
           </div>`
        : "";

    const cardsHtml =
      filtered.length === 0
        ? `<div class="empty-state">${escapeHtml(dict.emptyProjects)}</div>`
        : `<div class="projects-grid">
             ${filtered
               .map((proj) => {
                 const idx = projects.findIndex((item) => item.id === proj.id);
                 const img = safeHref(proj.imageUrl);
                 const live = safeHref(proj.liveUrl);
                 const repo = safeHref(proj.repoUrl);
                 const tags = (proj.tags || [])
                   .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
                   .join("");

                 return `
                   <article class="project-card">
                     <div class="project-cover" data-view-project="${escapeHtml(proj.id)}">
                       ${
                         img
                           ? `<img src="${escapeHtml(img)}" alt="${escapeHtml(proj.title)}" loading="lazy" />`
                           : `<div class="project-cover-placeholder"><span>${escapeHtml(proj.category || "Project")}</span></div>`
                       }
                       ${proj.featured ? `<span class="featured-badge">${escapeHtml(dict.featured)}</span>` : ""}
                     </div>
                     <div class="project-body">
                       <div class="project-meta">
                         <span>${escapeHtml(proj.category || "Proyek")}</span>
                         <span>${escapeHtml(proj.year || "")}</span>
                       </div>
                       <h3 class="project-title" data-view-project="${escapeHtml(proj.id)}">${escapeHtml(proj.title)}</h3>
                       <p class="project-summary">${escapeHtml(proj.summary)}</p>
                       ${tags ? `<div class="tags-row">${tags}</div>` : ""}
                       <div class="project-links">
                         <button type="button" class="text-link" data-view-project="${escapeHtml(proj.id)}">${escapeHtml(dict.viewDetail)}</button>
                         ${live ? `<a href="${escapeHtml(live)}" target="_blank" rel="noopener noreferrer" class="text-link">↗ ${escapeHtml(dict.liveDemo)}</a>` : ""}
                         ${repo ? `<a href="${escapeHtml(repo)}" target="_blank" rel="noopener noreferrer" class="text-link">⌘ ${escapeHtml(dict.sourceCode)}</a>` : ""}
                       </div>
                       ${
                         state.editorMode
                           ? `<div class="inline-controls">
                                <button type="button" class="btn btn-xs btn-ghost" data-edit-project="${escapeHtml(proj.id)}">✎ ${escapeHtml(dict.edit)}</button>
                                <button type="button" class="btn btn-xs btn-ghost" data-move-item="projects:${idx}:-1" ${idx === 0 ? "disabled" : ""}>↑</button>
                                <button type="button" class="btn btn-xs btn-ghost" data-move-item="projects:${idx}:1" ${idx === projects.length - 1 ? "disabled" : ""}>↓</button>
                                <button type="button" class="btn btn-xs btn-danger" data-delete-item="projects:${escapeHtml(proj.id)}">${escapeHtml(dict.delete)}</button>
                              </div>`
                           : ""
                       }
                     </div>
                   </article>
                 `;
               })
               .join("")}
           </div>`;

    return `
      <section class="section" id="projects">
        <div class="container">
          <div class="section-header">
            <div>
              <div class="section-kicker">${escapeHtml(dict.projectsKicker)}</div>
              <h2 class="section-title">${escapeHtml(dict.projectsTitle)}</h2>
            </div>
            ${
              state.editorMode
                ? `<div class="section-tools">
                     <button type="button" class="btn btn-sm btn-primary" data-action="add-project">${escapeHtml(dict.addProject)}</button>
                   </div>`
                : ""
            }
          </div>
          ${filterHtml}
          ${cardsHtml}
        </div>
      </section>
    `;
  }

  function renderSkills() {
    if (!state.data.settings.sections.skills) return "";
    const dict = t();
    const groups = state.data.skillGroups;

    const gridHtml =
      groups.length === 0
        ? `<div class="empty-state">${escapeHtml(dict.emptySkills)}</div>`
        : `<div class="skills-grid">
             ${groups
               .map((grp, idx) => {
                 const pills = (grp.items || [])
                   .map((item) => `<span class="skill-pill">${escapeHtml(item)}</span>`)
                   .join("");
                 return `
                   <div class="skill-card">
                     <div class="skill-card-head">
                       <h3 class="skill-card-title">${escapeHtml(grp.title)}</h3>
                     </div>
                     <div class="skill-pills">${pills}</div>
                     ${
                       state.editorMode
                         ? `<div class="inline-controls">
                              <button type="button" class="btn btn-xs btn-ghost" data-edit-skill-group="${escapeHtml(grp.id)}">✎ ${escapeHtml(dict.edit)}</button>
                              <button type="button" class="btn btn-xs btn-ghost" data-move-item="skillGroups:${idx}:-1" ${idx === 0 ? "disabled" : ""}>↑</button>
                              <button type="button" class="btn btn-xs btn-ghost" data-move-item="skillGroups:${idx}:1" ${idx === groups.length - 1 ? "disabled" : ""}>↓</button>
                              <button type="button" class="btn btn-xs btn-danger" data-delete-item="skillGroups:${escapeHtml(grp.id)}">${escapeHtml(dict.delete)}</button>
                            </div>`
                         : ""
                     }
                   </div>
                 `;
               })
               .join("")}
           </div>`;

    return `
      <section class="section" id="skills">
        <div class="container">
          <div class="section-header">
            <div>
              <div class="section-kicker">${escapeHtml(dict.skillsKicker)}</div>
              <h2 class="section-title">${escapeHtml(dict.skillsTitle)}</h2>
            </div>
            ${
              state.editorMode
                ? `<div class="section-tools">
                     <button type="button" class="btn btn-sm btn-primary" data-action="add-skill-group">${escapeHtml(dict.addSkillGroup)}</button>
                   </div>`
                : ""
            }
          </div>
          ${gridHtml}
        </div>
      </section>
    `;
  }

  function renderExperience() {
    if (!state.data.settings.sections.experience) return "";
    const dict = t();
    const list = state.data.experience;

    const timelineHtml =
      list.length === 0
        ? `<div class="empty-state">${escapeHtml(dict.emptyExp)}</div>`
        : `<div class="timeline">
             ${list
               .map((item, idx) => {
                 const typeLabel = item.type === "education" ? dict.eduLabel : dict.workLabel;
                 return `
                   <article class="timeline-item">
                     <div class="timeline-head">
                       <span class="timeline-period">${escapeHtml(item.period)}</span>
                       <span class="timeline-type">${escapeHtml(typeLabel)}</span>
                     </div>
                     <h3 class="timeline-role">${escapeHtml(item.role)}</h3>
                     <div class="timeline-org">
                       ${escapeHtml(item.organization)}${item.location ? ` · ${escapeHtml(item.location)}` : ""}
                     </div>
                     <p class="timeline-desc">${escapeHtml(item.description)}</p>
                     ${
                       state.editorMode
                         ? `<div class="inline-controls">
                              <button type="button" class="btn btn-xs btn-ghost" data-edit-exp="${escapeHtml(item.id)}">✎ ${escapeHtml(dict.edit)}</button>
                              <button type="button" class="btn btn-xs btn-ghost" data-move-item="experience:${idx}:-1" ${idx === 0 ? "disabled" : ""}>↑</button>
                              <button type="button" class="btn btn-xs btn-ghost" data-move-item="experience:${idx}:1" ${idx === list.length - 1 ? "disabled" : ""}>↓</button>
                              <button type="button" class="btn btn-xs btn-danger" data-delete-item="experience:${escapeHtml(item.id)}">${escapeHtml(dict.delete)}</button>
                            </div>`
                         : ""
                     }
                   </article>
                 `;
               })
               .join("")}
           </div>`;

    return `
      <section class="section" id="experience">
        <div class="container">
          <div class="section-header">
            <div>
              <div class="section-kicker">${escapeHtml(dict.expKicker)}</div>
              <h2 class="section-title">${escapeHtml(dict.expTitle)}</h2>
            </div>
            ${
              state.editorMode
                ? `<div class="section-tools">
                     <button type="button" class="btn btn-sm btn-primary" data-action="add-experience">${escapeHtml(dict.addExp)}</button>
                   </div>`
                : ""
            }
          </div>
          ${timelineHtml}
        </div>
      </section>
    `;
  }

  function renderCertificates() {
    if (!state.data.settings.sections.certificates) return "";
    const dict = t();
    const certs = state.data.certificates;

    const certsHtml =
      certs.length === 0
        ? `<div class="empty-state">${escapeHtml(dict.emptyCerts)}</div>`
        : `<div class="cert-grid">
             ${certs
               .map((c, idx) => {
                 const href = safeHref(c.url);
                 return `
                   <article class="cert-card">
                     <div>
                       <h3 class="cert-title">${escapeHtml(c.title)}</h3>
                       <div class="cert-meta">${escapeHtml(c.issuer)}${c.year ? ` · ${escapeHtml(c.year)}` : ""}</div>
                     </div>
                     <div>
                       ${href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="text-link">↗ ${escapeHtml(dict.verifyCred)}</a>` : ""}
                       ${
                         state.editorMode
                           ? `<div class="inline-controls">
                                <button type="button" class="btn btn-xs btn-ghost" data-edit-cert="${escapeHtml(c.id)}">✎ ${escapeHtml(dict.edit)}</button>
                                <button type="button" class="btn btn-xs btn-ghost" data-move-item="certificates:${idx}:-1" ${idx === 0 ? "disabled" : ""}>↑</button>
                                <button type="button" class="btn btn-xs btn-ghost" data-move-item="certificates:${idx}:1" ${idx === certs.length - 1 ? "disabled" : ""}>↓</button>
                                <button type="button" class="btn btn-xs btn-danger" data-delete-item="certificates:${escapeHtml(c.id)}">${escapeHtml(dict.delete)}</button>
                              </div>`
                           : ""
                       }
                     </div>
                   </article>
                 `;
               })
               .join("")}
           </div>`;

    return `
      <section class="section" id="certificates">
        <div class="container">
          <div class="section-header">
            <div>
              <div class="section-kicker">${escapeHtml(dict.certKicker)}</div>
              <h2 class="section-title">${escapeHtml(dict.certTitle)}</h2>
            </div>
            ${
              state.editorMode
                ? `<div class="section-tools">
                     <button type="button" class="btn btn-sm btn-primary" data-action="add-cert">${escapeHtml(dict.addCert)}</button>
                   </div>`
                : ""
            }
          </div>
          ${certsHtml}
        </div>
      </section>
    `;
  }

  function socialIconGlyph(icon) {
    const map = {
      github: "⌘",
      linkedin: "in",
      instagram: "◎",
      twitter: "𝕏",
      youtube: "▶",
      dribbble: "◉",
      itch: "🎮",
      phone: "☎",
      globe: "🌐",
      mail: "✉",
    };
    return map[icon] || "↗";
  }

  function renderContact() {
    if (!state.data.settings.sections.contact) return "";
    const dict = t();
    const p = state.data.profile;
    const socialsHtml = (state.data.socials || [])
      .map((s) => {
        const href = safeHref(s.url);
        if (!href) return "";
        return `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="social-pill">
                  <span>${escapeHtml(socialIconGlyph(s.icon))}</span>
                  <span>${escapeHtml(s.label)}</span>
                </a>`;
      })
      .join("");

    return `
      <section class="section" id="contact">
        <div class="container">
          <div class="section-header">
            <div>
              <div class="section-kicker">${escapeHtml(dict.contactKicker)}</div>
              <h2 class="section-title">${escapeHtml(dict.contactTitle)}</h2>
            </div>
            ${
              state.editorMode
                ? `<div class="section-tools">
                     <button type="button" class="btn btn-sm btn-primary" data-action="edit-socials">✎ ${escapeHtml(dict.editSocials)}</button>
                   </div>`
                : ""
            }
          </div>
          <div class="contact-box">
            <div class="contact-info">
              <h3>${escapeHtml(p.email || p.name)}</h3>
              <p>${escapeHtml(dict.contactSubtitle)}</p>
            </div>
            <div class="social-list">
              ${p.email ? `<a href="mailto:${escapeHtml(p.email)}" class="btn btn-primary">✉ ${escapeHtml(dict.sendEmail)}</a>` : ""}
              ${socialsHtml}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderFooter() {
    const year = new Date().getFullYear();
    dom.footerContent.innerHTML = `
      <span>© ${year} ${escapeHtml(state.data.profile.name)}</span>
      <span>${escapeHtml(state.data.settings.siteTitle)}</span>
    `;
  }

  function renderApp() {
    applyThemeAndMeta();
    renderNavbar();
    dom.root.innerHTML = [
      renderHero(),
      renderAbout(),
      renderProjects(),
      renderSkills(),
      renderExperience(),
      renderCertificates(),
      renderContact(),
    ].join("");
    renderFooter();
  }

  /* -------------------- View Modals -------------------- */

  function openProjectDetail(projectId) {
    const proj = state.data.projects.find((p) => p.id === projectId);
    if (!proj) return;
    const dict = t();
    const img = safeHref(proj.imageUrl);
    const live = safeHref(proj.liveUrl);
    const repo = safeHref(proj.repoUrl);
    const tags = (proj.tags || []).map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("");

    openModal(
      proj.title,
      `
        ${img ? `<img class="detail-cover" src="${escapeHtml(img)}" alt="${escapeHtml(proj.title)}" />` : ""}
        <div class="project-meta" style="margin-bottom:0.75rem">
          <span>${escapeHtml(proj.category || "Proyek")}</span>
          <span>${escapeHtml(proj.year || "")}</span>
        </div>
        <p class="detail-desc">${escapeHtml(proj.description || proj.summary)}</p>
        ${tags ? `<div class="tags-row">${tags}</div>` : ""}
        <div class="modal-footer">
          ${live ? `<a href="${escapeHtml(live)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">↗ ${escapeHtml(dict.liveDemo)}</a>` : ""}
          ${repo ? `<a href="${escapeHtml(repo)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">⌘ ${escapeHtml(dict.sourceCode)}</a>` : ""}
          ${
            state.editorMode
              ? `<button type="button" class="btn btn-ghost" id="detail-edit-btn">✎ Edit Proyek Ini</button>`
              : ""
          }
        </div>
      `
    );

    const editBtn = document.getElementById("detail-edit-btn");
    if (editBtn) {
      editBtn.addEventListener("click", () => openProjectEditor(proj.id));
    }
  }

  /* -------------------- CMS Editor Modals -------------------- */

  function openProfileEditor() {
    const p = state.data.profile;
    const highlights = structuredClone(p.highlights || []);

    openModal(
      "Edit Profil & Hero",
      `
        <form id="form-profile" class="form-grid">
          <div class="form-row-2">
            <div class="field">
              <label for="pf-name">Nama Lengkap</label>
              <input type="text" id="pf-name" required value="${escapeHtml(p.name)}" />
            </div>
            <div class="field">
              <label for="pf-role">Peran / Jabatan</label>
              <input type="text" id="pf-role" required value="${escapeHtml(p.role)}" />
            </div>
          </div>

          <div class="field">
            <label for="pf-tagline">Tagline Singkat</label>
            <input type="text" id="pf-tagline" value="${escapeHtml(p.tagline)}" />
          </div>

          <div class="field">
            <label for="pf-bio">Bio / Tentang Saya</label>
            <textarea id="pf-bio">${escapeHtml(p.bio)}</textarea>
          </div>

          <div class="form-row-2">
            <div class="field">
              <label for="pf-location">Lokasi</label>
              <input type="text" id="pf-location" value="${escapeHtml(p.location)}" />
            </div>
            <div class="field">
              <label for="pf-email">Email Kontak</label>
              <input type="email" id="pf-email" value="${escapeHtml(p.email)}" />
            </div>
          </div>

          <div class="form-row-2">
            <div class="field">
              <label for="pf-avail">Status Ketersediaan</label>
              <input type="text" id="pf-avail" value="${escapeHtml(p.availability)}" />
            </div>
            <div class="field">
              <label for="pf-resume">URL CV / Resume (Opsional)</label>
              <input type="url" id="pf-resume" placeholder="https://..." value="${escapeHtml(p.resumeUrl)}" />
            </div>
          </div>

          <label class="checkbox-row">
            <input type="checkbox" id="pf-available" ${p.available ? "checked" : ""} />
            <span>Tampilkan badge aktif (hijau/aksen)</span>
          </label>

          <div class="field">
            <label>Foto Profil</label>
            <div class="upload-row">
              ${p.avatarUrl ? `<img id="pf-avatar-preview" class="preview-thumb" src="${escapeHtml(safeHref(p.avatarUrl))}" alt="Preview" />` : `<img id="pf-avatar-preview" class="preview-thumb hidden" alt="Preview" />`}
              <input type="text" id="pf-avatar-url" placeholder="URL gambar atau unggah file..." value="${escapeHtml(p.avatarUrl)}" style="flex:1" />
              <label class="btn btn-sm btn-secondary" style="cursor:pointer">
                Unggah Foto
                <input type="file" id="pf-avatar-file" accept="image/png,image/jpeg,image/webp,image/gif" class="hidden" />
              </label>
            </div>
          </div>

          <div class="field">
            <div style="display:flex;align-items:center;justify-content:space-between">
              <label>Statistik Sorotan (Maks 3-4 item)</label>
              <button type="button" class="btn btn-xs btn-secondary" id="add-hl-row">+ Tambah Statistik</button>
            </div>
            <div class="sublist" id="hl-list"></div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-ghost" id="cancel-modal">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan Profil</button>
          </div>
        </form>
      `
    );

    const hlList = document.getElementById("hl-list");
    function renderHlRows() {
      hlList.innerHTML = highlights
        .map(
          (item, idx) => `
          <div class="sublist-row">
            <input type="text" placeholder="Angka (mis. 5+)" value="${escapeHtml(item.value)}" data-hl-val="${idx}" />
            <input type="text" placeholder="Label (mis. Tahun)" value="${escapeHtml(item.label)}" data-hl-lbl="${idx}" />
            <button type="button" class="btn btn-xs btn-danger" data-hl-del="${idx}">Hapus</button>
          </div>`
        )
        .join("");
    }
    renderHlRows();

    hlList.addEventListener("input", (e) => {
      const valIdx = e.target.getAttribute("data-hl-val");
      const lblIdx = e.target.getAttribute("data-hl-lbl");
      if (valIdx !== null) highlights[Number(valIdx)].value = e.target.value;
      if (lblIdx !== null) highlights[Number(lblIdx)].label = e.target.value;
    });

    hlList.addEventListener("click", (e) => {
      const delIdx = e.target.getAttribute("data-hl-del");
      if (delIdx !== null) {
        highlights.splice(Number(delIdx), 1);
        renderHlRows();
      }
    });

    document.getElementById("add-hl-row").addEventListener("click", () => {
      highlights.push({ id: uid("hl"), value: "10+", label: "Statistik Baru" });
      renderHlRows();
    });

    const avatarUrlInput = document.getElementById("pf-avatar-url");
    const avatarPreview = document.getElementById("pf-avatar-preview");
    document.getElementById("pf-avatar-file").addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const url = await uploadImageFile(file);
        if (url) {
          avatarUrlInput.value = url;
          avatarPreview.src = url;
          avatarPreview.classList.remove("hidden");
          showToast("Foto profil berhasil diunggah.");
        }
      } catch (err) {
        showToast(err.message, true);
      }
    });

    document.getElementById("cancel-modal").addEventListener("click", closeModal);
    document.getElementById("form-profile").addEventListener("submit", async (e) => {
      e.preventDefault();
      state.data.profile = {
        ...state.data.profile,
        name: document.getElementById("pf-name").value.trim(),
        role: document.getElementById("pf-role").value.trim(),
        tagline: document.getElementById("pf-tagline").value.trim(),
        bio: document.getElementById("pf-bio").value.trim(),
        location: document.getElementById("pf-location").value.trim(),
        email: document.getElementById("pf-email").value.trim(),
        availability: document.getElementById("pf-avail").value.trim(),
        resumeUrl: document.getElementById("pf-resume").value.trim(),
        available: document.getElementById("pf-available").checked,
        avatarUrl: avatarUrlInput.value.trim(),
        highlights: highlights.filter((h) => h.value.trim() || h.label.trim()),
      };
      await persistPortfolio("Profil berhasil diperbarui.");
      closeModal();
      renderApp();
    });
  }

  function openProjectEditor(projectId = null) {
    const existing = projectId ? state.data.projects.find((p) => p.id === projectId) : null;
    const item = existing || {
      id: uid("proj"),
      title: "",
      category: "Web App",
      year: String(new Date().getFullYear()),
      featured: false,
      summary: "",
      description: "",
      imageUrl: "",
      tags: [],
      liveUrl: "",
      repoUrl: "",
    };

    openModal(
      existing ? "Edit Proyek" : "Tambah Proyek Baru",
      `
        <form id="form-project" class="form-grid">
          <div class="field">
            <label for="pr-title">Judul Proyek</label>
            <input type="text" id="pr-title" required value="${escapeHtml(item.title)}" placeholder="Contoh: Platform E-Commerce Modern" />
          </div>

          <div class="form-row-2">
            <div class="field">
              <label for="pr-cat">Kategori</label>
              <input type="text" id="pr-cat" value="${escapeHtml(item.category)}" placeholder="Web App, Mobile, UI/UX..." />
            </div>
            <div class="field">
              <label for="pr-year">Tahun</label>
              <input type="text" id="pr-year" value="${escapeHtml(item.year)}" placeholder="2026" />
            </div>
          </div>

          <div class="field">
            <label for="pr-summary">Ringkasan Singkat (di kartu)</label>
            <input type="text" id="pr-summary" required value="${escapeHtml(item.summary)}" placeholder="Deskripsi 1-2 kalimat..." />
          </div>

          <div class="field">
            <label for="pr-desc">Deskripsi Lengkap (di modal detail)</label>
            <textarea id="pr-desc" placeholder="Ceritakan tantangan, solusi, dan hasilnya...">${escapeHtml(item.description)}</textarea>
          </div>

          <div class="field">
            <label for="pr-tags">Teknologi / Tag (pisahkan dengan koma)</label>
            <input type="text" id="pr-tags" value="${escapeHtml((item.tags || []).join(", "))}" placeholder="React, Node.js, PostgreSQL" />
          </div>

          <div class="form-row-2">
            <div class="field">
              <label for="pr-live">URL Demo Live (Opsional)</label>
              <input type="url" id="pr-live" value="${escapeHtml(item.liveUrl)}" placeholder="https://..." />
            </div>
            <div class="field">
              <label for="pr-repo">URL GitHub / Kode (Opsional)</label>
              <input type="url" id="pr-repo" value="${escapeHtml(item.repoUrl)}" placeholder="https://github.com/..." />
            </div>
          </div>

          <div class="field">
            <label>Gambar Sampul Proyek</label>
            <div class="upload-row">
              ${item.imageUrl ? `<img id="pr-img-preview" class="preview-thumb" src="${escapeHtml(safeHref(item.imageUrl))}" alt="Preview" />` : `<img id="pr-img-preview" class="preview-thumb hidden" alt="Preview" />`}
              <input type="text" id="pr-img-url" placeholder="URL gambar atau unggah file..." value="${escapeHtml(item.imageUrl)}" style="flex:1" />
              <label class="btn btn-sm btn-secondary" style="cursor:pointer">
                Unggah Gambar
                <input type="file" id="pr-img-file" accept="image/png,image/jpeg,image/webp,image/gif" class="hidden" />
              </label>
            </div>
          </div>

          <label class="checkbox-row">
            <input type="checkbox" id="pr-featured" ${item.featured ? "checked" : ""} />
            <span>Tandai sebagai Proyek Unggulan</span>
          </label>

          <div class="modal-footer">
            <button type="button" class="btn btn-ghost" id="cancel-modal">Batal</button>
            <button type="submit" class="btn btn-primary">${existing ? "Simpan Perubahan" : "Tambah Proyek"}</button>
          </div>
        </form>
      `
    );

    const imgUrlInput = document.getElementById("pr-img-url");
    const imgPreview = document.getElementById("pr-img-preview");
    document.getElementById("pr-img-file").addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const url = await uploadImageFile(file);
        if (url) {
          imgUrlInput.value = url;
          imgPreview.src = url;
          imgPreview.classList.remove("hidden");
          showToast("Gambar proyek berhasil diunggah.");
        }
      } catch (err) {
        showToast(err.message, true);
      }
    });

    document.getElementById("cancel-modal").addEventListener("click", closeModal);
    document.getElementById("form-project").addEventListener("submit", async (e) => {
      e.preventDefault();
      const updated = {
        id: item.id,
        title: document.getElementById("pr-title").value.trim(),
        category: document.getElementById("pr-cat").value.trim() || "Proyek",
        year: document.getElementById("pr-year").value.trim(),
        summary: document.getElementById("pr-summary").value.trim(),
        description: document.getElementById("pr-desc").value.trim(),
        tags: document
          .getElementById("pr-tags")
          .value.split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        liveUrl: document.getElementById("pr-live").value.trim(),
        repoUrl: document.getElementById("pr-repo").value.trim(),
        imageUrl: imgUrlInput.value.trim(),
        featured: document.getElementById("pr-featured").checked,
      };

      if (existing) {
        const idx = state.data.projects.findIndex((p) => p.id === item.id);
        state.data.projects[idx] = updated;
      } else {
        state.data.projects.unshift(updated);
      }

      await persistPortfolio(existing ? "Proyek diperbarui." : "Proyek baru ditambahkan.");
      closeModal();
      renderApp();
    });
  }

  function openSkillGroupEditor(groupId = null) {
    const existing = groupId ? state.data.skillGroups.find((g) => g.id === groupId) : null;
    const item = existing || { id: uid("sg"), title: "", items: [] };

    openModal(
      existing ? "Edit Kategori Keahlian" : "Tambah Kategori Keahlian",
      `
        <form id="form-skill" class="form-grid">
          <div class="field">
            <label for="sk-title">Nama Kategori</label>
            <input type="text" id="sk-title" required value="${escapeHtml(item.title)}" placeholder="Contoh: Frontend, Backend, Desain..." />
          </div>
          <div class="field">
            <label for="sk-items">Daftar Keahlian (pisahkan dengan koma atau baris baru)</label>
            <textarea id="sk-items" required placeholder="TypeScript, React, Figma, Docker">${escapeHtml((item.items || []).join(", "))}</textarea>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-ghost" id="cancel-modal">Batal</button>
            <button type="submit" class="btn btn-primary">${existing ? "Simpan" : "Tambah"}</button>
          </div>
        </form>
      `
    );

    document.getElementById("cancel-modal").addEventListener("click", closeModal);
    document.getElementById("form-skill").addEventListener("submit", async (e) => {
      e.preventDefault();
      const updated = {
        id: item.id,
        title: document.getElementById("sk-title").value.trim(),
        items: document
          .getElementById("sk-items")
          .value.split(/[,\n]/)
          .map((s) => s.trim())
          .filter(Boolean),
      };

      if (existing) {
        const idx = state.data.skillGroups.findIndex((g) => g.id === item.id);
        state.data.skillGroups[idx] = updated;
      } else {
        state.data.skillGroups.push(updated);
      }

      await persistPortfolio(existing ? "Keahlian diperbarui." : "Kategori keahlian ditambahkan.");
      closeModal();
      renderApp();
    });
  }

  function openExperienceEditor(expId = null) {
    const existing = expId ? state.data.experience.find((x) => x.id === expId) : null;
    const item = existing || {
      id: uid("exp"),
      type: "work",
      period: "",
      role: "",
      organization: "",
      location: "",
      description: "",
    };

    openModal(
      existing ? "Edit Pengalaman / Pendidikan" : "Tambah Pengalaman / Pendidikan",
      `
        <form id="form-exp" class="form-grid">
          <div class="form-row-2">
            <div class="field">
              <label for="ex-type">Jenis</label>
              <select id="ex-type">
                <option value="work" ${item.type !== "education" ? "selected" : ""}>Karier / Proyek</option>
                <option value="education" ${item.type === "education" ? "selected" : ""}>Pendidikan</option>
              </select>
            </div>
            <div class="field">
              <label for="ex-period">Periode</label>
              <input type="text" id="ex-period" required value="${escapeHtml(item.period)}" placeholder="2024 — Sekarang" />
            </div>
          </div>

          <div class="field">
            <label for="ex-role">Peran / Gelar</label>
            <input type="text" id="ex-role" required value="${escapeHtml(item.role)}" placeholder="Contoh: Frontend Developer" />
          </div>

          <div class="form-row-2">
            <div class="field">
              <label for="ex-org">Perusahaan / Institusi</label>
              <input type="text" id="ex-org" required value="${escapeHtml(item.organization)}" />
            </div>
            <div class="field">
              <label for="ex-loc">Lokasi (Opsional)</label>
              <input type="text" id="ex-loc" value="${escapeHtml(item.location)}" placeholder="Jakarta / Remote" />
            </div>
          </div>

          <div class="field">
            <label for="ex-desc">Deskripsi Pencapaian / Tugas</label>
            <textarea id="ex-desc">${escapeHtml(item.description)}</textarea>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-ghost" id="cancel-modal">Batal</button>
            <button type="submit" class="btn btn-primary">${existing ? "Simpan" : "Tambah"}</button>
          </div>
        </form>
      `
    );

    document.getElementById("cancel-modal").addEventListener("click", closeModal);
    document.getElementById("form-exp").addEventListener("submit", async (e) => {
      e.preventDefault();
      const updated = {
        id: item.id,
        type: document.getElementById("ex-type").value,
        period: document.getElementById("ex-period").value.trim(),
        role: document.getElementById("ex-role").value.trim(),
        organization: document.getElementById("ex-org").value.trim(),
        location: document.getElementById("ex-loc").value.trim(),
        description: document.getElementById("ex-desc").value.trim(),
      };

      if (existing) {
        const idx = state.data.experience.findIndex((x) => x.id === item.id);
        state.data.experience[idx] = updated;
      } else {
        state.data.experience.unshift(updated);
      }

      await persistPortfolio(existing ? "Pengalaman diperbarui." : "Pengalaman baru ditambahkan.");
      closeModal();
      renderApp();
    });
  }

  function openCertificateEditor(certId = null) {
    const existing = certId ? state.data.certificates.find((c) => c.id === certId) : null;
    const item = existing || { id: uid("cert"), title: "", issuer: "", year: "", url: "" };

    openModal(
      existing ? "Edit Sertifikat / Penghargaan" : "Tambah Sertifikat / Penghargaan",
      `
        <form id="form-cert" class="form-grid">
          <div class="field">
            <label for="ce-title">Nama Sertifikat / Penghargaan</label>
            <input type="text" id="ce-title" required value="${escapeHtml(item.title)}" />
          </div>
          <div class="form-row-2">
            <div class="field">
              <label for="ce-issuer">Penerbit / Penyelenggara</label>
              <input type="text" id="ce-issuer" required value="${escapeHtml(item.issuer)}" />
            </div>
            <div class="field">
              <label for="ce-year">Tahun</label>
              <input type="text" id="ce-year" value="${escapeHtml(item.year)}" placeholder="2026" />
            </div>
          </div>
          <div class="field">
            <label for="ce-url">URL Kredensial (Opsional)</label>
            <input type="url" id="ce-url" value="${escapeHtml(item.url)}" placeholder="https://..." />
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-ghost" id="cancel-modal">Batal</button>
            <button type="submit" class="btn btn-primary">${existing ? "Simpan" : "Tambah"}</button>
          </div>
        </form>
      `
    );

    document.getElementById("cancel-modal").addEventListener("click", closeModal);
    document.getElementById("form-cert").addEventListener("submit", async (e) => {
      e.preventDefault();
      const updated = {
        id: item.id,
        title: document.getElementById("ce-title").value.trim(),
        issuer: document.getElementById("ce-issuer").value.trim(),
        year: document.getElementById("ce-year").value.trim(),
        url: document.getElementById("ce-url").value.trim(),
      };

      if (existing) {
        const idx = state.data.certificates.findIndex((c) => c.id === item.id);
        state.data.certificates[idx] = updated;
      } else {
        state.data.certificates.unshift(updated);
      }

      await persistPortfolio(existing ? "Sertifikat diperbarui." : "Sertifikat ditambahkan.");
      closeModal();
      renderApp();
    });
  }

  function openSocialsEditor() {
    const socials = structuredClone(state.data.socials || []);

    openModal(
      "Kelola Tautan Kontak & Media Sosial",
      `
        <form id="form-socials" class="form-grid">
          <div class="field">
            <label for="so-email">Email Utama</label>
            <input type="email" id="so-email" value="${escapeHtml(state.data.profile.email)}" />
          </div>

          <div class="field">
            <div style="display:flex;align-items:center;justify-content:space-between">
              <label>Tautan Sosial / Website</label>
              <button type="button" class="btn btn-xs btn-secondary" id="add-soc-row">+ Tambah Tautan</button>
            </div>
            <div class="sublist" id="soc-list"></div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-ghost" id="cancel-modal">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan Tautan</button>
          </div>
        </form>
      `
    );

    const socList = document.getElementById("soc-list");
    function renderRows() {
      socList.innerHTML = socials
        .map(
          (s, idx) => `
          <div class="sublist-row" style="grid-template-columns: 0.7fr 0.9fr 1.3fr auto">
            <select data-soc-icon="${idx}">
              ${["itch", "github", "linkedin", "instagram", "twitter", "youtube", "dribbble", "phone", "globe", "mail"]
                .map((ic) => `<option value="${ic}" ${s.icon === ic ? "selected" : ""}>${ic}</option>`)
                .join("")}
            </select>
            <input type="text" placeholder="Label" value="${escapeHtml(s.label)}" data-soc-lbl="${idx}" />
            <input type="text" placeholder="https://... atau tel:..." value="${escapeHtml(s.url)}" data-soc-url="${idx}" />
            <button type="button" class="btn btn-xs btn-danger" data-soc-del="${idx}">Hapus</button>
          </div>`
        )
        .join("");
    }
    renderRows();

    socList.addEventListener("input", (e) => {
      const iIcon = e.target.getAttribute("data-soc-icon");
      const iLbl = e.target.getAttribute("data-soc-lbl");
      const iUrl = e.target.getAttribute("data-soc-url");
      if (iIcon !== null) socials[Number(iIcon)].icon = e.target.value;
      if (iLbl !== null) socials[Number(iLbl)].label = e.target.value;
      if (iUrl !== null) socials[Number(iUrl)].url = e.target.value;
    });

    socList.addEventListener("click", (e) => {
      const del = e.target.getAttribute("data-soc-del");
      if (del !== null) {
        socials.splice(Number(del), 1);
        renderRows();
      }
    });

    document.getElementById("add-soc-row").addEventListener("click", () => {
      socials.push({ id: uid("soc"), label: "Website", url: "https://", icon: "globe" });
      renderRows();
    });

    document.getElementById("cancel-modal").addEventListener("click", closeModal);
    document.getElementById("form-socials").addEventListener("submit", async (e) => {
      e.preventDefault();
      state.data.profile.email = document.getElementById("so-email").value.trim();
      state.data.socials = socials.filter((s) => s.label.trim() && s.url.trim());
      await persistPortfolio("Tautan kontak diperbarui.");
      closeModal();
      renderApp();
    });
  }

  function openSettingsEditor() {
    const s = state.data.settings;
    const sec = s.sections;

    openModal(
      "Tampilan, Bagian & Backup Data",
      `
        <form id="form-settings" class="form-grid">
          <div class="form-row-2">
            <div class="field">
              <label for="st-title">Judul Situs (Tab Browser & Navbar)</label>
              <input type="text" id="st-title" value="${escapeHtml(s.siteTitle)}" />
            </div>
            <div class="field">
              <label for="st-theme">Tema Warna</label>
              <select id="st-theme">
                <option value="dark" ${s.theme === "dark" ? "selected" : ""}>Gelap (Dark)</option>
                <option value="light" ${s.theme === "light" ? "selected" : ""}>Terang (Light)</option>
              </select>
            </div>
          </div>

          <div class="field">
            <label>Warna Aksen</label>
            <div class="color-swatches" id="swatch-list">
              ${ACCENT_PRESETS.map(
                (c) => `
                <button type="button" class="swatch ${s.accentColor.toLowerCase() === c.hex ? "active" : ""}"
                        style="background:${c.hex}" data-swatch="${c.hex}" title="${c.name}"></button>`
              ).join("")}
              <input type="color" id="st-accent" value="${escapeHtml(s.accentColor || "#10b981")}" style="width:42px;height:32px;border:none;background:none;cursor:pointer" />
            </div>
          </div>

          <div class="field">
            <label>Bagian yang Ditampilkan</label>
            <div class="form-row-2">
              <label class="checkbox-row"><input type="checkbox" id="sec-about" ${sec.about ? "checked" : ""} /> Tentang Saya</label>
              <label class="checkbox-row"><input type="checkbox" id="sec-projects" ${sec.projects ? "checked" : ""} /> Proyek</label>
              <label class="checkbox-row"><input type="checkbox" id="sec-skills" ${sec.skills ? "checked" : ""} /> Keahlian</label>
              <label class="checkbox-row"><input type="checkbox" id="sec-experience" ${sec.experience ? "checked" : ""} /> Pengalaman &amp; Pendidikan</label>
              <label class="checkbox-row"><input type="checkbox" id="sec-certificates" ${sec.certificates ? "checked" : ""} /> Sertifikat</label>
              <label class="checkbox-row"><input type="checkbox" id="sec-contact" ${sec.contact ? "checked" : ""} /> Kontak</label>
            </div>
          </div>

          <div class="field" style="padding-top:0.75rem;border-top:1px solid var(--border)">
            <label>Backup &amp; Pulihkan Portofolio (JSON)</label>
            <div class="upload-row">
              <button type="button" class="btn btn-sm btn-secondary" id="btn-export-json">⬇ Ekspor JSON</button>
              <label class="btn btn-sm btn-secondary" style="cursor:pointer">
                ⬆ Impor JSON
                <input type="file" id="input-import-json" accept="application/json,.json" class="hidden" />
              </label>
              <button type="button" class="btn btn-sm btn-danger" id="btn-reset-default">↺ Reset ke Template Awal</button>
            </div>
            <span class="field-hint">Ekspor JSON berguna untuk cadangan atau memindahkan data portofolio ke perangkat/hosting lain.</span>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-ghost" id="cancel-modal">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan Pengaturan</button>
          </div>
        </form>
      `
    );

    const accentInput = document.getElementById("st-accent");
    document.getElementById("swatch-list").addEventListener("click", (e) => {
      const hex = e.target.getAttribute("data-swatch");
      if (!hex) return;
      accentInput.value = hex;
      document.querySelectorAll(".swatch").forEach((el) => el.classList.toggle("active", el.getAttribute("data-swatch") === hex));
    });

    document.getElementById("btn-export-json").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("File backup JSON berhasil diunduh.");
    });

    document.getElementById("input-import-json").addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== "object" || !parsed.profile) {
          throw new Error("Struktur file JSON portofolio tidak valid.");
        }
        state.data = normalizeData(parsed);
        await persistPortfolio("Data portofolio berhasil diimpor.");
        closeModal();
        renderApp();
      } catch (err) {
        showToast(err.message || "Gagal mengimpor file JSON.", true);
      }
    });

    document.getElementById("btn-reset-default").addEventListener("click", async () => {
      if (!confirm("Yakin ingin mengembalikan semua konten ke template awal?")) return;
      if (state.storageMode === "server") {
        const res = await fetch("/api/reset", {
          method: "POST",
          headers: { "X-Portfolio-Client": "1" },
        });
        if (res.ok) {
          state.data = normalizeData(await res.json());
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state.data));
        }
      } else {
        state.data = normalizeData(FALLBACK_DATA);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state.data));
      }
      showToast("Portofolio dikembalikan ke template awal.");
      closeModal();
      renderApp();
    });

    document.getElementById("cancel-modal").addEventListener("click", closeModal);
    document.getElementById("form-settings").addEventListener("submit", async (e) => {
      e.preventDefault();
      state.data.settings = {
        ...state.data.settings,
        siteTitle: document.getElementById("st-title").value.trim() || "Portofolio Saya",
        theme: document.getElementById("st-theme").value,
        accentColor: accentInput.value,
        sections: {
          about: document.getElementById("sec-about").checked,
          projects: document.getElementById("sec-projects").checked,
          skills: document.getElementById("sec-skills").checked,
          experience: document.getElementById("sec-experience").checked,
          certificates: document.getElementById("sec-certificates").checked,
          contact: document.getElementById("sec-contact").checked,
        },
      };
      await persistPortfolio("Pengaturan tampilan disimpan.");
      closeModal();
      renderApp();
    });
  }

  /* -------------------- Owner Auth & Account Modals -------------------- */

  function openAuthModal() {
    const isSetup = !state.auth.initialized;
    openModal(
      isSetup ? "Buat Akun Pemilik Portofolio" : "Masuk sebagai Pemilik",
      isSetup
        ? `
          <form id="form-setup-owner" class="form-grid">
            <p class="field-hint" style="margin:0;font-size:0.86rem">
              Buat akun pemilik agar hanya Anda yang dapat menambah dan mengedit isi portofolio ini.
              Masukkan <strong>Kode Setup</strong> dari terminal server atau file <code>data/.setup-token</code>.
            </p>
            <div class="field">
              <label for="su-code">Kode Setup Pemilik</label>
              <input type="text" id="su-code" required placeholder="Contoh: A1B2C3D4E5F6" autocomplete="off" />
            </div>
            <div class="field">
              <label for="su-user">Username Pemilik</label>
              <input type="text" id="su-user" required minlength="3" maxlength="50" placeholder="Misal: admin atau namaanda" />
            </div>
            <div class="field">
              <label for="su-pass">Kata Sandi (minimal 8 karakter)</label>
              <input type="password" id="su-pass" required minlength="8" autocomplete="new-password" />
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-ghost" id="cancel-modal">Batal</button>
              <button type="submit" class="btn btn-primary">Buat Akun &amp; Masuk</button>
            </div>
          </form>
        `
        : `
          <form id="form-login-owner" class="form-grid">
            <p class="field-hint" style="margin:0;font-size:0.86rem">
              Hanya pemilik akun terautentikasi yang dapat membuka Mode Editor dan mengubah data portofolio.
            </p>
            <div class="field">
              <label for="lg-user">Username</label>
              <input type="text" id="lg-user" required autocomplete="username" />
            </div>
            <div class="field">
              <label for="lg-pass">Kata Sandi</label>
              <input type="password" id="lg-pass" required autocomplete="current-password" />
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-ghost" id="cancel-modal">Batal</button>
              <button type="submit" class="btn btn-primary">Masuk</button>
            </div>
          </form>
        `
    );

    document.getElementById("cancel-modal").addEventListener("click", closeModal);

    if (isSetup) {
      document.getElementById("form-setup-owner").addEventListener("submit", async (e) => {
        e.preventDefault();
        try {
          const res = await fetch("/api/auth/setup", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Portfolio-Client": "1",
            },
            body: JSON.stringify({
              setupCode: document.getElementById("su-code").value.trim(),
              username: document.getElementById("su-user").value.trim(),
              password: document.getElementById("su-pass").value,
            }),
          });
          const payload = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(payload.error || "Gagal membuat akun.");

          state.auth = { initialized: true, authenticated: true, username: payload.username };
          state.editorMode = true;
          closeModal();
          renderApp();
          showToast(`Akun @${payload.username} aktif! Mode Editor terbuka.`);
        } catch (err) {
          showToast(err.message, true);
        }
      });
    } else {
      document.getElementById("form-login-owner").addEventListener("submit", async (e) => {
        e.preventDefault();
        try {
          const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Portfolio-Client": "1",
            },
            body: JSON.stringify({
              username: document.getElementById("lg-user").value.trim(),
              password: document.getElementById("lg-pass").value,
            }),
          });
          const payload = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(payload.error || "Login gagal.");

          state.auth = { initialized: true, authenticated: true, username: payload.username };
          state.editorMode = true;
          closeModal();
          renderApp();
          showToast(`Selamat datang, @${payload.username}! Mode Editor aktif.`);
        } catch (err) {
          showToast(err.message, true);
        }
      });
    }
  }

  function openAccountModal() {
    if (!canEdit()) return openAuthModal();

    openModal(
      "Pengaturan Akun Pemilik",
      `
        <form id="form-account" class="form-grid">
          <div class="field">
            <label for="ac-user">Username Pemilik</label>
            <input type="text" id="ac-user" required minlength="3" maxlength="50" value="${escapeHtml(state.auth.username || "")}" />
          </div>
          <div class="field">
            <label for="ac-curr">Kata Sandi Saat Ini (Wajib)</label>
            <input type="password" id="ac-curr" required autocomplete="current-password" />
          </div>
          <div class="field">
            <label for="ac-new">Kata Sandi Baru (Kosongkan jika tidak ingin mengganti)</label>
            <input type="password" id="ac-new" minlength="8" autocomplete="new-password" placeholder="Minimal 8 karakter" />
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-ghost" id="cancel-modal">Batal</button>
            <button type="submit" class="btn btn-primary">Perbarui Akun</button>
          </div>
        </form>
      `
    );

    document.getElementById("cancel-modal").addEventListener("click", closeModal);
    document.getElementById("form-account").addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const res = await fetch("/api/auth/change-password", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Portfolio-Client": "1",
          },
          body: JSON.stringify({
            newUsername: document.getElementById("ac-user").value.trim(),
            currentPassword: document.getElementById("ac-curr").value,
            newPassword: document.getElementById("ac-new").value,
          }),
        });
        const payload = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(payload.error || "Gagal memperbarui akun.");
        state.auth.username = payload.username;
        closeModal();
        renderApp();
        showToast("Informasi akun berhasil diperbarui.");
      } catch (err) {
        showToast(err.message, true);
      }
    });
  }

  async function logoutOwner() {
    if (state.storageMode === "server") {
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: { "X-Portfolio-Client": "1" },
      }).catch(() => {});
    }
    state.auth.authenticated = false;
    state.auth.username = null;
    state.editorMode = false;
    renderApp();
    showToast("Anda telah keluar dari Mode Pemilik.");
  }

  /* -------------------- Event Delegation -------------------- */

  async function handleAction(action) {
    if (!canEdit()) {
      openAuthModal();
      return;
    }

    switch (action) {
      case "edit-profile":
        openProfileEditor();
        break;
      case "add-project":
        openProjectEditor(null);
        break;
      case "add-skill-group":
        openSkillGroupEditor(null);
        break;
      case "add-experience":
        openExperienceEditor(null);
        break;
      case "add-cert":
        openCertificateEditor(null);
        break;
      case "edit-socials":
        openSocialsEditor();
        break;
      case "open-settings":
        openSettingsEditor();
        break;
      case "open-account":
        openAccountModal();
        break;
      case "logout":
        await logoutOwner();
        break;
      default:
        break;
    }
  }

  document.addEventListener("click", async (e) => {
    const editorActionEl = e.target.closest("[data-editor-action], [data-action]");
    if (editorActionEl) {
      const action = editorActionEl.getAttribute("data-editor-action") || editorActionEl.getAttribute("data-action");
      await handleAction(action);
      return;
    }

    const filterEl = e.target.closest("[data-filter-cat]");
    if (filterEl) {
      state.activeCategory = filterEl.getAttribute("data-filter-cat");
      renderApp();
      return;
    }

    const viewProjEl = e.target.closest("[data-view-project]");
    if (viewProjEl) {
      openProjectDetail(viewProjEl.getAttribute("data-view-project"));
      return;
    }

    const editProjEl = e.target.closest("[data-edit-project]");
    if (editProjEl) {
      if (!canEdit()) return openAuthModal();
      openProjectEditor(editProjEl.getAttribute("data-edit-project"));
      return;
    }

    const editSkillEl = e.target.closest("[data-edit-skill-group]");
    if (editSkillEl) {
      if (!canEdit()) return openAuthModal();
      openSkillGroupEditor(editSkillEl.getAttribute("data-edit-skill-group"));
      return;
    }

    const editExpEl = e.target.closest("[data-edit-exp]");
    if (editExpEl) {
      if (!canEdit()) return openAuthModal();
      openExperienceEditor(editExpEl.getAttribute("data-edit-exp"));
      return;
    }

    const editCertEl = e.target.closest("[data-edit-cert]");
    if (editCertEl) {
      if (!canEdit()) return openAuthModal();
      openCertificateEditor(editCertEl.getAttribute("data-edit-cert"));
      return;
    }

    const moveEl = e.target.closest("[data-move-item]");
    if (moveEl) {
      if (!canEdit()) return openAuthModal();
      const [collection, rawIndex, rawDelta] = moveEl.getAttribute("data-move-item").split(":");
      const idx = Number(rawIndex);
      const delta = Number(rawDelta);
      const arr = state.data[collection];
      if (!Array.isArray(arr)) return;
      const target = idx + delta;
      if (target < 0 || target >= arr.length) return;
      [arr[idx], arr[target]] = [arr[target], arr[idx]];
      await persistPortfolio("Urutan diperbarui.");
      renderApp();
      return;
    }

    const deleteEl = e.target.closest("[data-delete-item]");
    if (deleteEl) {
      if (!canEdit()) return openAuthModal();
      const [collection, id] = deleteEl.getAttribute("data-delete-item").split(":");
      if (!confirm("Hapus item ini dari portofolio?")) return;
      state.data[collection] = (state.data[collection] || []).filter((item) => item.id !== id);
      await persistPortfolio("Item berhasil dihapus.");
      renderApp();
    }
  });

  dom.btnOwnerAuth.addEventListener("click", () => {
    if (!canEdit()) {
      openAuthModal();
      return;
    }
    state.editorMode = !state.editorMode;
    renderApp();
    showToast(state.editorMode ? "Mode Editor diaktifkan — klik tombol Edit atau + Tambah di halaman." : "Kembali ke Mode Pratinjau.");
  });

  dom.btnTheme.addEventListener("click", async () => {
    state.data.settings.theme = state.data.settings.theme === "dark" ? "light" : "dark";
    renderApp();
    if (canEdit() && state.editorMode) {
      await persistPortfolio();
    }
  });

  dom.btnLang.addEventListener("click", async () => {
    state.data.settings.language = state.data.settings.language === "id" ? "en" : "id";
    renderApp();
    if (canEdit() && state.editorMode) {
      await persistPortfolio();
    }
  });

  dom.btnMobileMenu.addEventListener("click", () => {
    dom.mobileNav.classList.toggle("hidden");
  });

  dom.mobileNav.addEventListener("click", (e) => {
    if (e.target.tagName === "A") dom.mobileNav.classList.add("hidden");
  });

  /* -------------------- Bootstrap -------------------- */

  loadPortfolio().then(() => {
    renderApp();
  });
})();
