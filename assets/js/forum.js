/* =========================================================
   WE ARE ONE — Foro
   Los hilos y comentarios de ejemplo están en WAO_FORUM.
   Los comentarios nuevos se guardan en el navegador de quien
   los escribe (localStorage): GitHub Pages no tiene servidor.
   ========================================================= */
(function () {
  window.WAO_FORUM = [
    {
      id: "no-pareces-de-aca",
      section: "Discriminación",
      title: "¿Alguna vez te dijeron «no pareces de acá»?",
      intro: "Después de leer «Lo que no se dice también discrimina», queremos saber: ¿qué frases has escuchado que parecían un halago pero no lo eran?",
      article: "lo-que-no-se-dice-tambien-discrimina",
      examples: [
        { name: "Valeria M.", date: "2026-12-05", text: "A mi prima siempre le dicen «qué bien hablas castellano» porque su mamá es de Puno. Ella nació en Lima. Lo dicen como cumplido, pero se nota que la ven como de afuera." },
        { name: "Diego R.", date: "2026-12-05", text: "Yo nunca había pensado que preguntar «¿de dónde eres realmente?» podía incomodar. Después de leer el artículo entendí por qué a un compañero le molestaba." },
        { name: "Camila T.", date: "2026-12-04", text: "Lo de no reírse del chiste me parece clave. En los grupos de WhatsApp pasa todo el tiempo y nadie dice nada para no quedar como aguafiestas." },
      ],
    },
    {
      id: "palabras-originarias",
      section: "Interculturalidad",
      title: "¿Qué palabras de lenguas originarias usas sin darte cuenta?",
      intro: "Cancha, choclo, palta, guagua… El quechua está en nuestro día a día. ¿Qué palabras conoces y qué significan?",
      article: "cuarenta-y-ocho-lenguas",
      examples: [
        { name: "Andrés Q.", date: "2026-12-04", text: "«Achachau» cuando algo quema y «achachay» cuando hace frío. Mi abuela las usa todo el tiempo y yo también, sin saber que venían del quechua." },
        { name: "Lucía P.", date: "2026-12-03", text: "Me sorprendió que «carpa» y «chacra» también vengan del quechua. Deberíamos aprender más en el colegio, no solo dos o tres palabras sueltas." },
      ],
    },
    {
      id: "colegio-inclusivo",
      section: "Inclusión",
      title: "Ideas para que nuestro colegio sea más inclusivo",
      intro: "Rampas, materiales accesibles, respeto a las diferencias… ¿Qué cambiarías en tu colegio para que nadie se quede afuera?",
      article: "ciudades-que-no-se-disenaron-para-todos",
      examples: [
        { name: "Mateo S.", date: "2026-12-03", text: "En mi colegio el laboratorio está en el segundo piso y no hay ascensor. Un compañero que usa muletas tiene que esperar a que lo ayuden. Una rampa o cambiar de aula sería simple." },
        { name: "Fernanda L.", date: "2026-12-02", text: "Propongo que los videos que nos ponen en clase tengan subtítulos. Ayuda a quien tiene dificultades para oír y también a todos cuando hay ruido." },
        { name: "Sebastián V.", date: "2026-12-02", text: "Talleres de lengua de señas básica. Aunque sea saludar y presentarse, ya es un paso." },
      ],
    },
    {
      id: "ferias-culturales",
      section: "Opinión",
      title: "¿Las ferias culturales ayudan o se quedan en el folclore?",
      intro: "Debate abierto a partir de la columna «Interculturalidad no es folclore». ¿Tú qué opinas?",
      article: "interculturalidad-no-es-folclore",
      examples: [
        { name: "Renata C.", date: "2026-12-01", text: "Creo que ayudan como primer paso. Yo conocí la música afroperuana en una feria del colegio. Pero estoy de acuerdo en que no debería ser lo único." },
        { name: "Joaquín H.", date: "2026-11-30", text: "Sería mejor si invitaran a personas de esas comunidades a contar su historia, en vez de que nosotros solo nos disfracemos." },
      ],
    },
  ];

  const KEY = "wao-forum-v1";
  const MAX = 600;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const PAL = ["#E4472B", "#D99A1E", "#1F7A6E", "#3446A8", "#C2457A", "#2E8FB8", "#4E8B3A", "#6B4FA0"];

  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      if (d && Array.isArray(d.comments)) {
        return {
          comments: d.comments.filter((c) => c && typeof c === "object" &&
            typeof c.thread === "string" && typeof c.text === "string"),
          likes: d.likes && typeof d.likes === "object" && !Array.isArray(d.likes) ? d.likes : {},
        };
      }
    } catch (e) {}
    return { comments: [], likes: {} };
  }
  let store = load();
  let canSave = true;
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); }
    catch (e) { canSave = false; }
  }

  function initials(name) {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";
  }
  function colorFor(name) {
    let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return PAL[h % PAL.length];
  }
  function when(iso) {
    const d = new Date(iso.length === 10 ? iso + "T12:00:00" : iso);
    const diff = (Date.now() - d) / 1000;
    if (diff < 60) return "hace un momento";
    if (diff < 3600) return `hace ${Math.floor(diff / 60)} min`;
    if (diff < 86400 && iso.length > 10) return `hace ${Math.floor(diff / 3600)} h`;
    return d.toLocaleDateString("es-PE", { day: "numeric", month: "long" });
  }

  function commentsFor(t) {
    const ex = t.examples.map((c, i) => ({ ...c, id: `${t.id}-ex${i}`, example: true }));
    const mine = store.comments.filter((c) => c.thread === t.id).map((c) => ({ ...c, mine: true }));
    return [...mine.reverse(), ...ex];
  }

  function commentHTML(c) {
    const liked = !!store.likes[c.id];
    const count = liked ? 1 : 0;
    return `<li class="comment" id="c-${esc(c.id)}">
      <span class="avatar" style="--av:${colorFor(c.name)}" aria-hidden="true">${esc(initials(c.name))}</span>
      <div class="comment-body">
        <p class="comment-head">
          <strong>${esc(c.name)}</strong>
          ${c.example ? '<span class="badge badge--example" title="Comentario de ejemplo escrito por la redacción">Ejemplo</span>' : ""}
          ${c.mine ? '<span class="badge badge--mine">Tú</span>' : ""}
          <span class="comment-date">${when(c.date)}</span>
        </p>
        <p class="comment-text">${esc(c.text)}</p>
        <div class="comment-actions">
          <button type="button" class="like" data-like="${esc(c.id)}" aria-pressed="${liked}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 7 4.5c2 0 3.6 1.2 5 3 1.4-1.8 3-3 5-3 3.6 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2Z"/></svg>
            <span>${count}</span><span class="sr-only"> me gusta</span>
          </button>
          ${c.mine ? `<button type="button" class="link-btn" data-del="${esc(c.id)}">Eliminar</button>` : ""}
        </div>
      </div>
    </li>`;
  }

  function init() {
    const T = window.WAO_FORUM, S = window.WAO_SECTIONS || {}, A = window.WAO_ARTICLES || [];
    const list = $("#thread-list"), panel = $("#thread-panel");
    const params = new URLSearchParams(location.search);
    let active = T.find((t) => t.id === params.get("t")) ? params.get("t") : T[0].id;

    function renderList() {
      list.innerHTML = T.map((t) => {
        const n = commentsFor(t).length;
        return `<li><button type="button" class="thread-btn" data-t="${t.id}" aria-pressed="${t.id === active}" style="--accent:${(S[t.section] || {}).color}">
          <span class="kicker">${esc(t.section)}</span>
          <span class="thread-title">${esc(t.title)}</span>
          <span class="meta">${n} ${n === 1 ? "comentario" : "comentarios"}</span>
        </button></li>`;
      }).join("");
    }

    function renderPanel(focus) {
      const t = T.find((x) => x.id === active);
      const art = A.find((a) => a.slug === t.article);
      const cs = commentsFor(t);
      panel.style.setProperty("--accent", (S[t.section] || {}).color);
      panel.innerHTML = `
        <header class="thread-head">
          <span class="kicker">${esc(t.section)}</span>
          <h2 id="thread-h" tabindex="-1">${esc(t.title)}</h2>
          <p>${esc(t.intro)}</p>
          ${art ? `<a class="thread-art" href="articulo.html?a=${art.slug}">Leer el artículo: ${esc(art.title)} →</a>` : ""}
        </header>
        <form class="comment-form" novalidate>
          <div class="field">
            <label for="f-name">Tu nombre <span class="opt">(opcional)</span></label>
            <input id="f-name" name="name" maxlength="40" autocomplete="nickname" placeholder="Anónimo">
          </div>
          <div class="field">
            <label for="f-text">Tu comentario</label>
            <textarea id="f-text" name="text" rows="4" maxlength="${MAX}" required placeholder="Comparte tu opinión con respeto…"></textarea>
            <span class="counter" aria-live="polite"><span id="f-count">0</span>/${MAX}</span>
          </div>
          <label class="check"><input type="checkbox" id="f-rules" required> Acepto las normas de convivencia del foro.</label>
          <p class="form-error" id="f-error" role="alert"></p>
          <button class="btn" type="submit">Publicar comentario <span aria-hidden="true">→</span></button>
        </form>
        <h3 class="section-label">${cs.length} ${cs.length === 1 ? "comentario" : "comentarios"}</h3>
        <ol class="comments">${cs.map(commentHTML).join("")}</ol>`;

      const form = $(".comment-form", panel), ta = $("#f-text", panel), cnt = $("#f-count", panel), err = $("#f-error", panel);
      try { $("#f-name", panel).value = localStorage.getItem("wao-forum-name") || ""; } catch (e) {}
      ta.addEventListener("input", () => (cnt.textContent = ta.value.length));
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const text = ta.value.trim().replace(/\n{3,}/g, "\n\n");
        const name = $("#f-name", panel).value.trim().slice(0, 40) || "Anónimo";
        if (text.length < 3) { err.textContent = "Escribe un comentario antes de publicar."; ta.focus(); return; }
        if (!$("#f-rules", panel).checked) { err.textContent = "Debes aceptar las normas de convivencia."; return; }
        store.comments.push({ id: "u" + Date.now().toString(36), thread: t.id, name, text, date: new Date().toISOString() });
        save();
        try { localStorage.setItem("wao-forum-name", name === "Anónimo" ? "" : name); } catch (e2) {}
        renderList(); renderPanel();
        if (!canSave) {
          const saveError = $("#f-error", panel);
          if (saveError) saveError.textContent = "No se pudo guardar en este navegador. El comentario solo estará visible hasta que cierres o recargues la página.";
        }
        const first = $(".comment", panel); if (first) { first.classList.add("is-new"); first.scrollIntoView({ block: "center", behavior: "smooth" }); }
      });
      if (focus) $("#thread-h", panel).focus();
    }

    list.addEventListener("click", (e) => {
      const b = e.target.closest(".thread-btn"); if (!b) return;
      active = b.dataset.t;
      const u = new URL(location.href); u.searchParams.set("t", active); history.replaceState(null, "", u);
      renderList(); renderPanel(true);
      if (window.innerWidth < 900) panel.scrollIntoView({ behavior: "smooth" });
    });

    panel.addEventListener("click", (e) => {
      const like = e.target.closest("[data-like]");
      if (like) {
        const id = like.dataset.like;
        if (store.likes[id]) delete store.likes[id]; else store.likes[id] = true;
        save();
        const span = like.querySelector("span");
        span.textContent = Number(span.textContent) + (store.likes[id] ? 1 : -1);
        like.setAttribute("aria-pressed", String(!!store.likes[id]));
        return;
      }
      const del = e.target.closest("[data-del]");
      if (del && window.confirm("¿Eliminar tu comentario?")) {
        store.comments = store.comments.filter((c) => c.id !== del.dataset.del);
        save(); renderList(); renderPanel();
      }
    });

    renderList(); renderPanel();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
