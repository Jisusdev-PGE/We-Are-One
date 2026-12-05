/* =========================================================
   WE ARE ONE — Lógica del sitio
   ========================================================= */
(function () {
  const A = window.WAO_ARTICLES || [];
  const S = window.WAO_SECTIONS || {};
  const ISSUE = window.WAO_ISSUE || {};
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- utilidades ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const color = (sec) => (S[sec] ? S[sec].color : "#E4472B");
  const url = (a) => `articulo.html?a=${encodeURIComponent(a.slug)}`;
  const strip = (html) => html.replace(/<[^>]+>/g, "");
  function fmtDate(iso) {
    const d = new Date(iso + "T12:00:00");
    return d.toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" });
  }
  function readMins(a) {
    const words = a.body.map((b) => (b.items ? b.items.join(" ") : (b.title || "") + " " + (b.text || ""))).join(" ");
    return Math.max(2, Math.round(strip(words).split(/\s+/).length / 200));
  }
  const sorted = () => [...A].sort((x, y) => y.date.localeCompare(x.date));

  function card(a, variant = "") {
    return `<article class="card ${variant}" style="--accent:${color(a.section)}" data-reveal>
      <a class="card-link" href="${url(a)}">
        <div class="card-media">${window.WAO_cover(a)}</div>
        <div class="card-body">
          <span class="kicker">${esc(a.section)}</span>
          <h3 class="card-title">${esc(a.title)}</h3>
          <p class="card-dek">${esc(a.dek)}</p>
          <span class="meta">${fmtDate(a.date)} · ${readMins(a)} min</span>
        </div>
      </a>
    </article>`;
  }

  /* ---------- tema claro / oscuro ---------- */
  function initTheme() {
    const btn = $("#theme-toggle");
    if (!btn) return;
    const current = () => document.documentElement.dataset.theme ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const sync = () => {
      const dark = current() === "dark";
      btn.setAttribute("aria-pressed", String(dark));
      btn.setAttribute("aria-label", dark ? "Activar modo claro" : "Activar modo oscuro");
    };
    btn.addEventListener("click", () => {
      const next = current() === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("wao-theme", next); } catch (e) {}
      sync();
    });
    sync();
  }

  /* ---------- menú móvil ---------- */
  function initMenu() {
    const btn = $("#menu-toggle"), nav = $("#site-nav");
    if (!btn || !nav) return;
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
      document.body.classList.toggle("menu-open", !open);
    });
    $$("a", nav).forEach((a) => a.addEventListener("click", () => {
      btn.setAttribute("aria-expanded", "false"); nav.classList.remove("is-open"); document.body.classList.remove("menu-open");
    }));
  }

  /* ---------- aparición al hacer scroll ---------- */
  function initReveal() {
    const els = $$("[data-reveal]:not(.is-in)");
    if (reduceMotion || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-in")); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((e) => io.observe(e));
  }

  /* ---------- glosario ---------- */
  function renderGlossary(el) {
    if (!el) return;
    el.innerHTML = (window.WAO_GLOSSARY || []).map((g, i) => `
      <details class="gloss-item" data-reveal ${i === 0 ? "open" : ""}>
        <summary><span class="gloss-n">${String(i + 1).padStart(2, "0")}</span><span class="gloss-term">${esc(g.term)}</span><span class="gloss-icon" aria-hidden="true"></span></summary>
        <p>${esc(g.def)}</p>
      </details>`).join("");
  }

  /* ---------- portada ---------- */
  function initHome() {
    const list = sorted();
    const lead = A.find((a) => a.featured) || list[0];
    const rest = list.filter((a) => a !== lead);

    const cs = $("#cover-story");
    if (cs) {
      cs.style.setProperty("--accent", color(lead.section));
      cs.innerHTML = `
        <a class="cover-media" href="${url(lead)}" tabindex="-1" aria-hidden="true">${window.WAO_cover(lead)}</a>
        <div class="cover-copy">
          <p class="eyebrow"><span class="dot"></span> Historia de portada · ${esc(lead.section)}</p>
          <h2 class="cover-title"><a href="${url(lead)}">${esc(lead.title)}</a></h2>
          <p class="cover-dek">${esc(lead.dek)}</p>
          <div class="cover-foot">
            <span class="meta">${fmtDate(lead.date)} · ${readMins(lead)} min de lectura</span>
            <a class="btn" href="${url(lead)}">Leer la historia <span aria-hidden="true">→</span></a>
          </div>
        </div>`;
    }

    const idx = $("#issue-index");
    if (idx) {
      idx.innerHTML = list.map((a, i) => `
        <li style="--accent:${color(a.section)}" data-reveal>
          <a href="${url(a)}">
            <span class="idx-n">${String(i + 1).padStart(2, "0")}</span>
            <span class="idx-title">${esc(a.title)}</span>
            <span class="idx-sec">${esc(a.section)}</span>
          </a>
        </li>`).join("");
    }

    const grid = $("#latest");
    if (grid) grid.innerHTML = rest.slice(0, 5).map((a, i) => card(a, i === 0 ? "card--wide" : "")).join("");

    const more = $("#more");
    if (more) more.innerHTML = rest.slice(5).map((a) => card(a, "card--row")).join("");

    const band = $("#sections-band");
    if (band) {
      band.innerHTML = Object.entries(S).map(([name, s]) => {
        const n = A.filter((a) => a.section === name).length;
        return `<a class="sec-tile" style="--accent:${s.color}" href="archivo.html?s=${encodeURIComponent(name)}" data-reveal>
          <span class="sec-count">${n} ${n === 1 ? "texto" : "textos"}</span>
          <span class="sec-name">${esc(name)}</span>
          <span class="sec-desc">${esc(s.desc)}</span>
        </a>`;
      }).join("");
    }

    renderGlossary($("#glossary"));
  }

  /* ---------- artículo ---------- */
  function renderBlock(b) {
    switch (b.type) {
      case "h2": return `<h2>${esc(b.text)}</h2>`;
      case "quote": return `<blockquote class="pull"><p>${esc(b.text)}</p></blockquote>`;
      case "list": return `<ul>${b.items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
      case "callout": return `<aside class="callout"><p class="callout-title">${esc(b.title)}</p><p>${esc(b.text)}</p></aside>`;
      default: return `<p>${esc(b.text)}</p>`;
    }
  }

  function initArticle() {
    const root = $("#article");
    const slug = new URLSearchParams(location.search).get("a");
    const list = sorted();
    const i = list.findIndex((x) => x.slug === slug);
    if (i < 0) {
      root.innerHTML = `<div class="wrap notfound"><p class="eyebrow">Error 404</p><h1 class="display">No encontramos este artículo.</h1><p><a class="btn" href="archivo.html">Ver todos los artículos</a></p></div>`;
      return;
    }
    const a = list[i], c = color(a.section);
    document.title = `${a.title} — WE ARE ONE`;
    const md = $('meta[name="description"]'); if (md) md.setAttribute("content", a.dek);
    document.documentElement.style.setProperty("--accent", c);

    const prev = list[i + 1], next = list[i - 1];
    const shareUrl = location.href;
    /* WhatsApp: computadora → WhatsApp Web directo; celular/tablet → app */
    const waText = encodeURIComponent(`${a.title} — WE ARE ONE\n${shareUrl}`);
    const isMobile = /Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile|webOS|BlackBerry/i.test(navigator.userAgent || "") ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); // iPadOS
    const waLink = isMobile ? `whatsapp://send?text=${waText}` : `https://web.whatsapp.com/send?text=${waText}`;
    const related = list.filter((x) => x !== a).sort((x, y) => (y.section === a.section) - (x.section === a.section)).slice(0, 3);

    root.innerHTML = `
      <header class="art-head wrap">
        <a class="kicker" href="archivo.html?s=${encodeURIComponent(a.section)}">${esc(a.section)}</a>
        <h1 class="art-title">${esc(a.title)}</h1>
        <p class="art-dek">${esc(a.dek)}</p>
        <div class="art-meta">
          <span>Por <strong>Redacción WE ARE ONE</strong></span>
          <span><time datetime="${a.date}">${fmtDate(a.date)}</time></span>
          <span>${readMins(a)} min de lectura</span>
        </div>
      </header>
      <figure class="art-cover wrap-wide">${window.WAO_cover(a)}</figure>
      <div class="art-layout wrap">
        <aside class="art-aside" aria-label="Compartir">
          <p class="aside-label">Compartir</p>
          <a class="share" id="share-wa" href="${waLink}" target="_blank" rel="noopener">WhatsApp</a>
          <a class="share" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(a.title)}&url=${encodeURIComponent(shareUrl)}" target="_blank" rel="noopener">X</a>
          <a class="share" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}" target="_blank" rel="noopener">Facebook</a>
          <button class="share" type="button" id="copy-link">Copiar enlace</button>
        </aside>
        <div class="prose">${a.body.map(renderBlock).join("")}
          <p class="end-mark" aria-hidden="true"><span class="ring-o"></span></p>
          <aside class="forum-cta"><p><strong>¿Qué opinas?</strong> Comparte tu experiencia y debate con otros lectores.</p><a class="btn btn--ghost" href="foro.html">Ir al foro <span aria-hidden="true">→</span></a></aside>
        </div>
      </div>
      <nav class="art-pager wrap" aria-label="Más artículos">
        ${prev ? `<a class="pager prev" href="${url(prev)}"><span class="pager-label">← Anterior</span><span class="pager-title">${esc(prev.title)}</span></a>` : "<span></span>"}
        ${next ? `<a class="pager next" href="${url(next)}"><span class="pager-label">Siguiente →</span><span class="pager-title">${esc(next.title)}</span></a>` : "<span></span>"}
      </nav>
      <section class="related wrap-wide" aria-labelledby="rel-h">
        <h2 id="rel-h" class="section-label">Sigue leyendo</h2>
        <div class="grid grid-3">${related.map((r) => card(r)).join("")}</div>
      </section>`;

    $("#share-wa").addEventListener("click", (e) => {
      e.preventDefault();
      if (isMobile) {
        // Si la app no se abre (no instalada), pasa a la página de WhatsApp
        const fallback = setTimeout(() => {
          if (!document.hidden) location.href = `https://api.whatsapp.com/send?text=${waText}`;
        }, 1500);
        document.addEventListener("visibilitychange", () => clearTimeout(fallback), { once: true });
        location.href = waLink;
      } else {
        const w = window.open(waLink, "_blank");
        if (w) w.opener = null; else location.href = waLink;
      }
    });

    const copy = $("#copy-link");
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(shareUrl); copy.textContent = "¡Enlace copiado!"; }
      catch (e) { window.prompt("Copia este enlace:", shareUrl); }
      setTimeout(() => (copy.textContent = "Copiar enlace"), 2200);
    });

    const bar = $("#progress");
    if (bar) {
      const prose = $(".prose");
      const upd = () => {
        const r = prose.getBoundingClientRect();
        const total = r.height - window.innerHeight * 0.6;
        const p = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
        bar.style.transform = `scaleX(${p})`;
      };
      window.addEventListener("scroll", upd, { passive: true });
      window.addEventListener("resize", upd);
      upd();
    }
  }

  /* ---------- archivo ---------- */
  function initArchive() {
    const chips = $("#filters"), grid = $("#archive-grid"), q = $("#search"), count = $("#result-count");
    const params = new URLSearchParams(location.search);
    let active = S[params.get("s")] ? params.get("s") : "Todas";

    const names = ["Todas", ...Object.keys(S)];
    chips.innerHTML = names.map((n) => `<button type="button" class="chip" style="--accent:${n === "Todas" ? "var(--ink)" : S[n].color}" data-s="${esc(n)}">${esc(n)}</button>`).join("");

    function render() {
      $$(".chip", chips).forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.s === active)));
      const term = q.value.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
      const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
      const res = sorted().filter((a) => (active === "Todas" || a.section === active) &&
        (!term || norm(a.title + " " + a.dek + " " + a.section + " " + a.body.map((b) => b.text || (b.items || []).join(" ")).join(" ")).includes(term)));
      grid.innerHTML = res.length ? res.map((a) => card(a)).join("") :
        `<p class="empty">No hay artículos que coincidan con tu búsqueda. Prueba con otra palabra.</p>`;
      count.textContent = `${res.length} ${res.length === 1 ? "artículo" : "artículos"}`;
      initReveal();
    }
    chips.addEventListener("click", (e) => {
      const b = e.target.closest(".chip"); if (!b) return;
      active = b.dataset.s;
      const u = new URL(location.href);
      if (active === "Todas") u.searchParams.delete("s"); else u.searchParams.set("s", active);
      history.replaceState(null, "", u);
      render();
    });
    q.addEventListener("input", render);
    render();
  }

  /* ---------- arranque ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    $$("[data-issue-number]").forEach((e) => (e.textContent = ISSUE.number));
    $$("[data-issue-month]").forEach((e) => (e.textContent = ISSUE.month));
    $$("[data-issue-title]").forEach((e) => (e.textContent = ISSUE.title));
    $$("[data-year]").forEach((e) => (e.textContent = new Date().getFullYear()));
    const page = document.body.dataset.page;
    $$(`#site-nav a[data-nav="${page}"]`).forEach((a) => a.setAttribute("aria-current", "page"));

    initTheme();
    initMenu();
    if (page === "home") initHome();
    if (page === "article") initArticle();
    if (page === "archive") initArchive();
    if (page === "about") renderGlossary($("#glossary"));
    initReveal();
  });
})();
