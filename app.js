(function () {
  const cfg = window.PORTFOLIO_CONFIG;
  const RES = `https://res.cloudinary.com/${cfg.cloudName}/image`;
  const listUrl = (tag) => `${RES}/list/${encodeURIComponent(tag)}.json`;
  const WIDTHS = [400, 600, 900, 1200, 1600];

  const $ = (id) => document.getElementById(id);
  const gallery = $("gallery");
  const status = $("status");

  // ---------- Site text ----------
  document.title = `${cfg.name} — ${cfg.tagline}`;
  $("site-name").textContent = cfg.name;
  $("site-tagline").textContent = cfg.tagline;
  $("about").textContent = cfg.about;
  $("footer-name").textContent = cfg.name;
  $("year").textContent = new Date().getFullYear();
  fillContact($("contact"));

  // Footer shown on phones (sidebar text is hidden there)
  const mFooter = document.createElement("footer");
  mFooter.className = "mobile-footer";
  const mAbout = document.createElement("p");
  mAbout.textContent = cfg.about;
  const mContact = document.createElement("p");
  fillContact(mContact);
  const mCopy = document.createElement("p");
  mCopy.textContent = `© ${new Date().getFullYear()} ${cfg.name}`;
  mFooter.append(mAbout, mContact, mCopy);
  document.querySelector(".content").append(mFooter);

  function fillContact(el) {
    const links = [];
    if (cfg.email) links.push(link(`mailto:${cfg.email}`, cfg.email));
    if (cfg.instagram) links.push(link(`https://instagram.com/${cfg.instagram}`, `@${cfg.instagram}`));
    links.forEach((a, i) => { if (i) el.append(" · "); el.append(a); });
  }
  function link(href, text) {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = text;
    if (href.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
    return a;
  }

  // ---------- Theme toggle ----------
  const root = document.documentElement;
  const toggle = $("theme-toggle");
  const label = toggle.querySelector(".theme-label");
  function setThemeLabel() {
    const dark = root.dataset.theme === "dark";
    label.textContent = dark ? "Light mode" : "Dark mode";
    toggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  }
  setThemeLabel();
  toggle.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("theme", root.dataset.theme);
    setThemeLabel();
  });

  // ---------- Helpers ----------
  const imgUrl = (p, w) => `${RES}/upload/f_auto,q_auto,w_${w},c_limit/v${p.version}/${p.public_id}`;
  const caption = (p) => {
    const c = p.context && p.context.custom;
    if (c && (c.caption || c.alt)) return c.caption || c.alt;
    const m = (p.metadata || []).find((f) => /caption|alt/i.test(f.label || "") && typeof f.value === "string");
    return m ? m.value : "";
  };
  const getJson = (tag) =>
    fetch(listUrl(tag)).then((r) => (r.ok ? r.json() : { resources: [] })).catch(() => ({ resources: [] }));

  // ---------- Load ----------
  let all = [];          // every photo, newest first
  let shown = [];        // photos in the current category
  const catMembers = {}; // tag -> Set of public_ids

  const nav = $("cats");

  fetch(listUrl(cfg.tag))
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(async (data) => {
      all = (data.resources || []).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      const lists = await Promise.all(cfg.categories.map((c) => getJson(c.tag)));
      cfg.categories.forEach((c, i) => {
        catMembers[c.tag] = new Set(lists[i].resources.map((r) => r.public_id));
      });
      buildNav();
      route();
      window.addEventListener("hashchange", route);
    })
    .catch((err) => {
      console.error("Could not load photo list:", err);
      status.textContent = "Photos could not be loaded right now. Please try again later.";
    });

  function buildNav() {
    const items = [{ name: "All", tag: "" }, ...cfg.categories];
    items.forEach((c) => {
      const a = document.createElement("a");
      a.href = c.tag ? `#${c.tag}` : "#";
      a.dataset.tag = c.tag;
      const n = c.tag ? all.filter((p) => catMembers[c.tag].has(p.public_id)).length : all.length;
      a.textContent = c.name;
      const s = document.createElement("span");
      s.className = "count";
      s.textContent = n;
      a.append(s);
      nav.append(a);
    });
  }

  function route() {
    const tag = decodeURIComponent(location.hash.slice(1));
    const valid = cfg.categories.some((c) => c.tag === tag);
    const active = valid ? tag : "";
    nav.querySelectorAll("a").forEach((a) => a.classList.toggle("active", a.dataset.tag === active));
    shown = active ? all.filter((p) => catMembers[active].has(p.public_id)) : all;
    status.textContent = shown.length ? "" : "No photos in this category yet.";
    layout(true);
  }

  // ---------- Masonry (shortest-column placement, keeps newest-first reading order) ----------
  let lastCols = 0;
  function colCount() {
    const w = gallery.clientWidth;
    return w > 1500 ? 4 : w > 950 ? 3 : w > 520 ? 2 : 1;
  }

  function layout(force) {
    const n = colCount();
    if (!force && n === lastCols) return;
    lastCols = n;
    gallery.replaceChildren();
    const cols = Array.from({ length: n }, () => {
      const c = document.createElement("div");
      c.className = "col";
      gallery.append(c);
      return c;
    });
    const heights = new Array(n).fill(0);
    shown.forEach((p, i) => {
      const k = heights.indexOf(Math.min(...heights));
      cols[k].append(tile(p, i, n));
      heights[k] += p.height / p.width;
    });
  }

  function tile(p, i, n) {
    const btn = document.createElement("button");
    btn.className = "photo";
    btn.type = "button";
    btn.style.aspectRatio = `${p.width} / ${p.height}`;
    btn.style.animationDelay = `${Math.min(i, 12) * 60}ms`;
    btn.setAttribute("aria-label", caption(p) || `Open photo ${i + 1}`);

    const img = document.createElement("img");
    img.loading = i < 8 ? "eager" : "lazy";
    img.decoding = "async";
    img.width = p.width;
    img.height = p.height;
    img.alt = caption(p);
    img.sizes = `(max-width: 860px) calc((100vw - 40px) / ${n}), calc((100vw - 360px) / ${n})`;
    img.srcset = WIDTHS.map((w) => `${imgUrl(p, w)} ${w}w`).join(", ");
    img.src = imgUrl(p, 900);
    img.addEventListener("load", () => img.classList.add("loaded"));
    if (img.complete) img.classList.add("loaded");

    btn.append(img);
    btn.addEventListener("click", () => open(i));
    return btn;
  }

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => layout(false), 120);
  });

  // ---------- Lightbox ----------
  const lb = $("lightbox");
  const lbImg = $("lb-img");
  const lbCap = $("lb-caption");
  const lbCount = $("lb-count");
  let current = 0;
  let lastFocus = null;

  function show(i) {
    current = (i + shown.length) % shown.length;
    const p = shown[current];
    lbImg.src = imgUrl(p, 2000);
    lbImg.alt = caption(p);
    lbCap.textContent = caption(p);
    lbCount.textContent = `${current + 1} / ${shown.length}`;
    [current - 1, current + 1].forEach((n) => {
      new Image().src = imgUrl(shown[(n + shown.length) % shown.length], 2000);
    });
  }

  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    lb.hidden = false;
    document.body.classList.add("no-scroll");
    lb.querySelector(".lb-close").focus();
  }

  function close() {
    lb.hidden = true;
    lbImg.removeAttribute("src");
    document.body.classList.remove("no-scroll");
    if (lastFocus) lastFocus.focus();
  }

  lb.querySelector(".lb-close").addEventListener("click", close);
  lb.querySelector(".lb-prev").addEventListener("click", (e) => { e.stopPropagation(); show(current - 1); });
  lb.querySelector(".lb-next").addEventListener("click", (e) => { e.stopPropagation(); show(current + 1); });
  lb.addEventListener("click", (e) => {
    if (e.target === lb || e.target.classList.contains("lb-figure")) close();
  });

  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(current - 1);
    else if (e.key === "ArrowRight") show(current + 1);
  });

  let touchX = null;
  lb.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    touchX = null;
  });
})();
