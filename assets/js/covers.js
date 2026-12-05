/* =========================================================
   WE ARE ONE — Portadas generativas en SVG
   Cada artículo recibe una ilustración geométrica única,
   generada a partir de su slug (siempre la misma).
   ========================================================= */
(function () {
  const PAL = ["#E4472B", "#D99A1E", "#1F7A6E", "#3446A8", "#C2457A", "#2E8FB8", "#4E8B3A", "#6B4FA0"];
  const INK = "#141210";
  const PAPER = "#F4EFE6";

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    let s = seed || 1;
    return function () {
      s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];

  const W = 800, H = 600;

  const patterns = {
    rings(r, main) {
      let out = `<rect width="${W}" height="${H}" fill="${PAPER}"/>`;
      const cols = [main, ...PAL.filter((c) => c !== main)];
      const n = 6;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + r() * 0.4;
        const cx = W / 2 + Math.cos(a) * 120, cy = H / 2 + Math.sin(a) * 95;
        out += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${160 + r() * 30}" fill="${cols[i % cols.length]}" style="mix-blend-mode:multiply" opacity=".88"/>`;
      }
      out += `<circle cx="${W / 2}" cy="${H / 2}" r="46" fill="${PAPER}"/>`;
      return out;
    },
    rings2(r, main) {
      let out = `<rect width="${W}" height="${H}" fill="${main}"/>`;
      for (let i = 9; i > 0; i--) {
        const c = i % 2 ? PAPER : pick(r, PAL);
        out += `<circle cx="${W * 0.62}" cy="${H * 0.55}" r="${i * 44}" fill="${c}" ${i % 2 ? 'opacity=".95"' : ""}/>`;
      }
      out += `<circle cx="${W * 0.2}" cy="${H * 0.22}" r="70" fill="${INK}"/>`;
      return out;
    },
    weave(r, main) {
      let out = `<rect width="${W}" height="${H}" fill="${INK}"/>`;
      const rowH = 50, rows = Math.ceil(H / rowH);
      for (let i = 0; i < rows; i++) {
        const y = i * rowH, c = i % 3 === 0 ? main : pick(r, PAL), c2 = pick(r, [PAPER, INK, ...PAL]);
        const type = i % 4;
        if (type === 0) out += `<rect y="${y}" width="${W}" height="${rowH}" fill="${c}"/>`;
        else if (type === 1) {
          out += `<rect y="${y}" width="${W}" height="${rowH}" fill="${c2}"/>`;
          for (let x = 0; x < W; x += 50) out += `<path d="M${x} ${y + rowH}L${x + 25} ${y}L${x + 50} ${y + rowH}Z" fill="${c}"/>`;
        } else if (type === 2) {
          out += `<rect y="${y}" width="${W}" height="${rowH}" fill="${PAPER}"/>`;
          for (let x = 0; x < W; x += 50) out += `<path d="M${x + 25} ${y + 5}L${x + 45} ${y + 25}L${x + 25} ${y + 45}L${x + 5} ${y + 25}Z" fill="${c}"/><rect x="${x + 20}" y="${y + 20}" width="10" height="10" fill="${INK}"/>`;
        } else {
          out += `<rect y="${y}" width="${W}" height="${rowH}" fill="${c}"/><rect y="${y + 20}" width="${W}" height="10" fill="${c2}"/>`;
        }
      }
      return out;
    },
    waves(r, main) {
      let out = `<rect width="${W}" height="${H}" fill="${main}"/>`;
      const cols = [PAPER, INK, pick(r, PAL), PAPER];
      for (let i = -2; i < 16; i++) {
        const y0 = i * 42, amp = 22 + r() * 16, f = 0.008 + r() * 0.004;
        let d = `M0 ${y0}`;
        for (let x = 0; x <= W; x += 20) d += ` L${x} ${(y0 + Math.sin(x * f + i) * amp).toFixed(1)}`;
        out += `<path d="${d}" fill="none" stroke="${cols[i & 3]}" stroke-width="${i % 3 === 0 ? 14 : 5}" stroke-linecap="round"/>`;
      }
      out += `<circle cx="${W * 0.78}" cy="${H * 0.28}" r="80" fill="${PAPER}"/>`;
      return out;
    },
    arcs(r, main) {
      let out = "";
      const s = 200, cols = [main, INK, PAPER, ...PAL];
      for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) {
        const bg = pick(r, cols); let fg = pick(r, cols); if (fg === bg) fg = bg === PAPER ? main : PAPER;
        const corner = Math.floor(r() * 4), cx = x + (corner % 2) * s, cy = y + (corner > 1 ? s : 0);
        out += `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${bg}"/>`;
        out += `<clipPath id="c${x}-${y}"><rect x="${x}" y="${y}" width="${s}" height="${s}"/></clipPath>`;
        out += `<circle clip-path="url(#c${x}-${y})" cx="${cx}" cy="${cy}" r="${s}" fill="${fg}"/>`;
        if (r() > 0.6) out += `<circle clip-path="url(#c${x}-${y})" cx="${cx}" cy="${cy}" r="${s / 2}" fill="${bg}"/>`;
      }
      return out;
    },
    dots(r, main) {
      let out = `<rect width="${W}" height="${H}" fill="${INK}"/>`;
      const cx = W * (0.3 + r() * 0.4), cy = H * (0.3 + r() * 0.4), g = 26;
      for (let y = g / 2; y < H; y += g) for (let x = g / 2; x < W; x += g) {
        const d = Math.hypot(x - cx, y - cy), rad = Math.max(0, 12 - d / 34);
        if (rad > 0.6) out += `<circle cx="${x}" cy="${y}" r="${rad.toFixed(1)}" fill="${d < 140 ? PAPER : main}"/>`;
      }
      return out;
    },
    blocks(r, main) {
      let out = `<rect width="${W}" height="${H}" fill="${PAPER}"/>`;
      const s = 100, cols = [main, INK, ...PAL];
      for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) {
        const t = r(), c = pick(r, cols);
        if (t < 0.25) out += `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${c}"/>`;
        else if (t < 0.5) out += `<circle cx="${x + s / 2}" cy="${y + s / 2}" r="${s / 2 - 6}" fill="${c}"/>`;
        else if (t < 0.7) out += `<path d="M${x} ${y + s}A${s} ${s} 0 0 1 ${x + s} ${y}L${x + s} ${y + s}Z" fill="${c}"/>`;
        else if (t < 0.85) out += `<rect x="${x + 30}" y="${y}" width="40" height="${s}" fill="${c}"/>`;
      }
      return out;
    },
    stripes(r, main) {
      let out = `<rect width="${W}" height="${H}" fill="${PAPER}"/>`;
      out += `<g transform="rotate(-24 ${W / 2} ${H / 2})">`;
      let x = -400;
      while (x < W + 400) {
        const w = 18 + Math.floor(r() * 60);
        out += `<rect x="${x}" y="-400" width="${w}" height="${H + 800}" fill="${pick(r, [main, main, INK, ...PAL])}"/>`;
        x += w + 10 + Math.floor(r() * 24);
      }
      out += `</g><circle cx="${W / 2}" cy="${H / 2}" r="110" fill="${PAPER}"/><circle cx="${W / 2}" cy="${H / 2}" r="64" fill="${main}"/>`;
      return out;
    },
  };

  window.WAO_cover = function (article) {
    const sec = (window.WAO_SECTIONS || {})[article.section] || { color: PAL[0] };
    const r = rng(hash(article.slug));
    const fn = patterns[article.pattern] || patterns.rings;
    return `<svg class="cover-art" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">${fn(r, sec.color)}</svg>`;
  };
})();
