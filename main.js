(function () {
  "use strict";
  const site = window.SITE || {};
  const INK = "#2B2B2B", PENCIL = "#A8A39D", PAPER = "#F6F3EC";
  const NS = "http://www.w3.org/2000/svg";
  const $ = (id) => document.getElementById(id);
  const clean = (v) => (typeof v === "string" ? v.trim() : "");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function svgEl(tag, attrs, parent) {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs || {}).forEach(([k, v]) => node.setAttribute(k, v));
    if (parent) parent.append(node);
    return node;
  }
  // Only ordinary web links are allowed.
  function safeUrl(value) {
    try {
      const url = new URL(clean(value));
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
    } catch (e) { return ""; }
  }
  function titleWithLink(item) {
    const h3 = el("h3"), url = safeUrl(item.link);
    const target = url ? h3.appendChild(el("a")) : h3;
    if (url) target.href = url;
    target.textContent = clean(item.title);
    return h3;
  }
  function picture(item, file) {
    const figure = el("figure"), img = el("img");
    const width = item.imageWidth || item.width, height = item.imageHeight || item.height;
    img.loading = "lazy";
    if (width && height) { img.width = width; img.height = height; }
    img.alt = clean(item.imageDescription || item.description);
    img.src = clean(file);
    figure.append(img);
    if (clean(item.caption)) figure.append(el("figcaption", "note", clean(item.caption)));
    return figure;
  }
  // Fills a list, and hides its section when there is nothing to show.
  function list(items, parent, section, build) {
    const found = (items || []).filter((i) => i && (clean(i.title) || clean(i.file)));
    if (!found.length) (section || parent).hidden = true;
    found.forEach((i) => parent.append(build(i)));
  }

  /* Photon results. Values: Table 3 of the paper. */
  const PHOTONS = [
    { label: "Low loss", kappa: 0.02, time: 8, fixed: 0.305, mine: 0.705 },
    { label: "More loss", kappa: 0.035, time: 7, fixed: 0.018, mine: 0.566 },
    { label: "Most loss", kappa: 0.05, time: 6, fixed: 0.005, mine: 0.514 }
  ];

  /* Content */
  const name = clean(site.name) || "Your name";
  const h1 = $("name"), portrait = $("portrait");
  name.split(/\s+/).forEach((word, i) => {
    if (i) h1.append(" ");
    h1.append(el("span", "", word));
  });
  document.title = name;
  $("intro").textContent = clean(site.intro);
  $("credentials").textContent = clean(site.credentials);
  if (clean(site.badge)) { $("badge").src = clean(site.badge); $("badge").alt = clean(site.badgeDescription); $("badge").hidden = false; }
  $("orbit-caption").textContent = clean(site.orbitCaption);

  (site.about || []).map(clean).filter(Boolean).forEach((t) => $("about-text").append(el("p", "", t)));
  if (clean(site.photo)) {
    const img = portrait.querySelector("img");
    if (img.getAttribute("src") !== clean(site.photo)) img.src = clean(site.photo);
    img.alt = clean(site.photoDescription) || "Portrait of " + name;
  } else portrait.hidden = true;

  const row = (i) => {
    const li = el("li");
    li.append(titleWithLink(i), el("p", "text", clean(i.text)), el("p", "year", clean(i.year)));
    return li;
  };
  list(site.honours, $("award-list"), $("honours"), row);
  list(site.certificates, $("certificates"), null, (c) => picture(c, c.file));
  list(site.moreHonours, $("more-list"), null, (i) => {
    const li = el("li");
    li.append(el("span", "", clean(i.title)), el("span", "year", clean(i.year)));
    return li;
  });
  list(site.community, $("community-list"), $("community"), row);

  function study(item) {
    const article = el("article", "study"), words = el("div", "words"), file = clean(item.image);
    words.append(titleWithLink(item), el("p", "year", clean(item.year)));
    if (clean(item.text)) words.append(el("p", "text", clean(item.text)));
    const parts = [["The problem", item.problem], ["What I did", item.method], ["What happened", item.result]].filter((p) => clean(p[1]));
    if (parts.length) {
      const dl = el("dl");
      parts.forEach(([term, text]) => {
        const div = el("div");
        div.append(el("dt", "", term), el("dd", "", clean(text)));
        dl.append(div);
      });
      words.append(dl);
    }
    if (file) article.append(picture(item, file)); else article.classList.add("plain");
    article.append(words);
    if (item.chart === "photons") article.append(photonChart());
    return article;
  }
  list(site.research, $("research-list"), $("research"), study);
  list(site.expedition ? [site.expedition] : [], $("expedition-body"), $("expedition"), study);

  if (clean(site.now)) $("now-text").append(el("p", "", clean(site.now))); else $("now").hidden = true;

  const contact = $("contact-body"), mail = clean(site.email);
  if (/^[^\s@]+@[^\s@]+$/.test(mail)) {
    const p = el("p", "email"), a = el("a", "", mail);
    a.href = "mailto:" + mail;
    p.append(a);
    contact.append(p);
  }
  const links = (site.links || []).filter((l) => clean(l.label) && safeUrl(l.url));
  if (links.length) {
    const ul = el("ul");
    links.forEach((l) => {
      const li = el("li"), a = el("a", "", clean(l.label));
      a.href = safeUrl(l.url);
      li.append(a);
      ul.append(li);
    });
    contact.append(ul);
  }

  /* Drawing helpers */
  function group(parent, attrs) {
    const g = document.createElementNS(NS, "g");
    Object.entries(attrs || {}).forEach(([k, v]) => g.setAttribute(k, v));
    parent.append(g);
    return g;
  }
  // Breaks up solid strokes so they read as graphite on toothy paper.
  function addGraphite(svg, id) {
    const defs = document.createElementNS(NS, "defs");
    defs.innerHTML =
      '<filter id="' + id + '" x="-5%" y="-5%" width="110%" height="110%">' +
      '<feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4" result="n"/>' +
      '<feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3.2 2.5" result="tooth"/>' +
      '<feComposite in="SourceGraphic" in2="tooth" operator="in"/></filter>';
    svg.append(defs);
  }

  function fitName() {
    h1.style.removeProperty("--name-size");
    const room = h1.clientWidth;
    const widest = Math.max(...[...h1.children].map((s) => s.getBoundingClientRect().width));
    if (widest > room) h1.style.setProperty("--name-size", (parseFloat(getComputedStyle(h1).fontSize) * room / widest * 0.98) + "px");
  }

  function drawPencil(rc, svg, x, y, angle, scale, length) {
    const outer = group(svg, { transform: "translate(" + x + " " + y + ") rotate(" + angle + ") scale(" + scale + ")" });
    const blank = document.createElementNS(NS, "path");
    const end = length;
    blank.setAttribute("d", "M0 0 L74 -19 H" + end + " V19 H74 Z");
    blank.setAttribute("fill", PAPER);
    outer.append(blank);
    const g = group(outer, { filter: "url(#graphite)" });
    const line = { stroke: INK, strokeWidth: 1.5, roughness: 0.7, bowing: 0.6 };
    const add = (node) => g.append(node);
    const ferrule = end - 62, rubber = end - 30;
    // Shading first: the lower face is darkest, the upper face is left as paper.
    add(rc.polygon([[80, 7], [ferrule, 7], [ferrule, 19], [74, 19]], { seed: 11, stroke: "none", fill: INK, fillStyle: "cross-hatch", fillWeight: 0.8, hachureGap: 4.5, hachureAngle: 38 }));
    add(rc.polygon([[80, -7], [ferrule, -7], [ferrule, 7], [80, 7]], { seed: 12, stroke: "none", fill: INK, fillStyle: "hachure", fillWeight: 0.7, hachureGap: 7, hachureAngle: 38 }));
    // Lead
    add(rc.polygon([[0, 0], [20, -5], [20, 5]], Object.assign({}, line, { seed: 13, fill: INK, fillStyle: "solid" })));
    // Sharpened wood and its scalloped edge
    add(rc.line(20, -5, 74, -19, Object.assign({}, line, { seed: 14 })));
    add(rc.line(20, 5, 74, 19, Object.assign({}, line, { seed: 15 })));
    add(rc.path("M74 -19 Q90 -13 80 -7 Q94 0 80 7 Q90 13 74 19", Object.assign({}, line, { seed: 16, strokeWidth: 1.2 })));
    // Barrel
    add(rc.line(74, -19, end - 62, -19, Object.assign({}, line, { seed: 17 })));
    add(rc.line(74, 19, end - 62, 19, Object.assign({}, line, { seed: 18, strokeWidth: 2 })));
    add(rc.line(82, -7, ferrule, -7, Object.assign({}, line, { seed: 19, strokeWidth: 1 })));
    add(rc.line(82, 7, ferrule, 7, Object.assign({}, line, { seed: 20, strokeWidth: 1 })));
    // Metal band and rubber
    add(rc.rectangle(ferrule, -20, 32, 40, Object.assign({}, line, { seed: 21 })));
    [8, 14, 20].forEach((d, i) => add(rc.line(ferrule + d, -19, ferrule + d, 19, Object.assign({}, line, { seed: 22 + i, strokeWidth: 1 }))));
    add(rc.path("M" + rubber + " -18 H" + (end - 8) + " Q" + end + " -17 " + end + " -8 V8 Q" + end + " 17 " + (end - 8) + " 18 H" + rubber, Object.assign({}, line, { seed: 26 })));
    return outer;
  }

  /* The name's guide lines */
  function drawGuides(animate) {
    const svg = $("hero-drawing"), box = $("hero").getBoundingClientRect();
    svg.replaceChildren();
    const rc = rough.svg(svg);
    const style = getComputedStyle(h1), size = parseFloat(style.fontSize);
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.font = style.fontWeight + " " + size + "px Vollkorn";
    const cap = ctx.measureText("H").actualBoundingBoxAscent;
    const ex = ctx.measureText("x").actualBoundingBoxAscent;
    const guides = group(svg, animate ? { class: "guide" } : {});
    const words = [...h1.children];
    const end = Math.max(...words.map((w) => w.getBoundingClientRect().right)) - box.left + size * 0.22;
    let seed = 40;
    words.forEach((word) => {
      // A zero-height inline block sits exactly on the baseline.
      const probe = el("i");
      probe.style.cssText = "display:inline-block;width:0;height:0";
      word.append(probe);
      const baseline = probe.getBoundingClientRect().bottom - box.top;
      probe.remove();
      [baseline - cap, baseline - ex, baseline].forEach((y) => {
        guides.append(rc.line(-10, y, end, y, { seed: seed++, stroke: PENCIL, strokeWidth: 0.8, roughness: 0.6, bowing: 0.3, disableMultiStroke: true }));
      });
    });
    guides.querySelectorAll("path").forEach((p) => p.setAttribute("pathLength", "1"));
    // Once drawn, drop the dash effect so the lines are plain strokes.
    if (animate) setTimeout(() => guides.removeAttribute("class"), 1300);
  }

  /* The orbit of asteroid 7889, seen from above the plane of Earth's orbit */
  let frame = 0;
  function drawOrbit(animate) {
    cancelAnimationFrame(frame);
    const svg = $("orbit-drawing"), w = svg.clientWidth, h = svg.clientHeight;
    svg.replaceChildren();
    addGraphite(svg, "graphite");
    const rc = rough.svg(svg);
    const { asteroidAt, earthAt, julianDay, PERIOD, perihelion } = window.Orbit;
    const today = julianDay(new Date()), steps = 240;
    const raw = Array.from({ length: steps }, (_, k) => asteroidAt(perihelion + PERIOD * k / steps));
    const xs = raw.map((p) => p.x).concat(-1.02, 1.02), ys = raw.map((p) => -p.y).concat(-1.02, 1.02);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const pad = 26, scale = Math.min((w - pad * 2) / (x1 - x0), (h - pad * 2) / (y1 - y0));
    const ox = w / 2 - scale * (x0 + x1) / 2, oy = h / 2 - scale * (y0 + y1) / 2;
    const at = (p) => ({ x: ox + p.x * scale, y: oy - p.y * scale });
    const sun = at({ x: 0, y: 0 });

    // Earth's path, faint
    const ring = Array.from({ length: 73 }, (_, k) => { const p = at(earthAt(today + 365.256 * k / 72)); return [p.x, p.y]; });
    svg.append(rc.curve(ring, { seed: 60, stroke: PENCIL, strokeWidth: 1.1, roughness: 0.5, disableMultiStroke: true }));
    // Sun
    svg.append(rc.circle(sun.x, sun.y, 24, { seed: 61, stroke: INK, strokeWidth: 1.3, roughness: 0.9, fill: INK, fillStyle: "cross-hatch", fillWeight: 0.7, hachureGap: 4 }));

    // The asteroid's path starts at the lower right, where the pencil can rest clear of it.
    const pts = raw.map(at);
    let first = 0;
    pts.forEach((p, k) => { if (p.x + p.y > pts[first].x + pts[first].y) first = k; });
    const loop = pts.slice(first).concat(pts.slice(0, first + 1));
    const trace = (wobble, phase) => loop.map((p, k) => {
      const t = k / steps * Math.PI * 2, d = wobble * Math.sin(t * 5 + phase) + wobble * 0.6 * Math.sin(t * 11 + phase * 2);
      return (k ? "L" : "M") + (p.x + d).toFixed(2) + " " + (p.y + d * 0.7).toFixed(2);
    }).join(" ");
    const ink = group(svg, { filter: "url(#graphite)", fill: "none", stroke: INK, "stroke-linecap": "round" });
    const main = svgEl("path", { d: trace(0.35, 0), "stroke-width": 2.4 }, ink);
    const second = svgEl("path", { d: trace(0.9, 2), "stroke-width": 0.9 }, ink);
    const length = main.getTotalLength(), secondLength = second.getTotalLength();

    // Bodies and their labels
    const bodies = group(svg, {});
    const dot = (r, filled) => svgEl("circle", { r, fill: filled ? INK : PAPER, stroke: INK, "stroke-width": 2 }, bodies);
    const earth = dot(5, false), rock = dot(6.5, true);
    const label = (text) => { const t = svgEl("text", { class: "orbit-label" }, bodies); t.textContent = text; return t; };
    const earthLabel = label("Earth"), rockLabel = label("7889"), sunLabel = label("Sun");
    sunLabel.setAttribute("x", sun.x); sunLabel.setAttribute("y", sun.y + 32); sunLabel.setAttribute("text-anchor", "middle");
    function place(body, text, p, inward) {
      body.setAttribute("cx", p.x); body.setAttribute("cy", p.y);
      const d = Math.hypot(p.x - sun.x, p.y - sun.y) || 1, k = inward ? -1 : 1;
      const dx = k * (p.x - sun.x) / d, dy = k * (p.y - sun.y) / d;
      let x = p.x + dx * 15, anchor = dx > 0.3 ? "start" : dx < -0.3 ? "end" : "middle";
      if (anchor === "start" && x > w - 42) { anchor = "end"; x = p.x - 12; }
      if (anchor === "end" && x < 42) { anchor = "start"; x = p.x + 12; }
      text.setAttribute("x", x); text.setAttribute("y", p.y + dy * 18 + 5); text.setAttribute("text-anchor", anchor);
    }
    function setDate(jd) {
      const a = at(asteroidAt(jd)), e = at(earthAt(jd));
      place(rock, rockLabel, a, false);
      place(earth, earthLabel, e, true);
      const date = new Date((jd - 2440587.5) * 86400000);
      $("orbit-date").textContent = "Drawn for " + date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) + ".";
    }
    setDate(today);

    const size = Math.min(0.72, w / 640), angle = 52;
    const pencil = drawPencil(rc, svg, 0, 0, angle, size, w < 440 ? 220 : 300);
    const hold = (p) => pencil.setAttribute("transform", "translate(" + p.x + " " + p.y + ") rotate(" + angle + ") scale(" + size + ")");
    const reveal = (t) => {
      main.setAttribute("stroke-dasharray", length); main.setAttribute("stroke-dashoffset", length * (1 - t));
      second.setAttribute("stroke-dasharray", secondLength); second.setAttribute("stroke-dashoffset", secondLength * (1 - t));
      hold(main.getPointAtLength(length * t));
      bodies.style.opacity = t < 1 ? 0 : 1;
    };
    const run = (ms, tick, done) => {
      const begin = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - begin) / ms);
        tick(t);
        if (t < 1) frame = requestAnimationFrame(step); else if (done) done();
      };
      frame = requestAnimationFrame(step);
    };
    const button = $("orbit-play");
    const stop = () => { cancelAnimationFrame(frame); setDate(today); button.textContent = "Watch one lap"; button.dataset.playing = ""; };
    stop();
    if (animate && !calm) run(2600, (t) => reveal(t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t)));
    else reveal(1);
    button.onclick = () => {
      if (button.dataset.playing) return stop();
      cancelAnimationFrame(frame); reveal(1);
      button.dataset.playing = "1"; button.textContent = "Stop";
      run(9000, (t) => setDate(today + PERIOD * t), stop);
    };
  }

  function photonChart() {
    const figure = el("figure", "chart");
    const head = el("figcaption", "", "How often the photons end up where they should");
    const key = el("p", "note", "Open circle: fixed setting. Filled circle: my method. Simulated; 1 is perfect.");
    const svg = svgEl("svg", { "aria-hidden": "true", focusable: "false", id: "photon-chart" });
    const hidden = el("div", "sr"), table = el("table");
    table.innerHTML = "<caption>Fidelity in simulation</caption><thead><tr><th>Loss rate</th><th>Run time</th><th>Fixed setting</th><th>My method</th></tr></thead>";
    const body = el("tbody");
    PHOTONS.forEach((r) => {
      const tr = el("tr");
      [r.kappa, r.time, r.fixed, r.mine].forEach((v) => tr.append(el("td", "", String(v))));
      body.append(tr);
    });
    table.append(body);
    hidden.append(table);
    figure.append(head, svg, key, hidden);
    return figure;
  }
  function drawChart() {
    const svg = $("photon-chart");
    if (!svg) return;
    svg.replaceChildren();
    addGraphite(svg, "graphite-3");
    const rc = rough.svg(svg), w = svg.clientWidth, left = 92, right = w - 24, top = 34, gap = 62;
    const x = (v) => left + v * (right - left), bottom = top + gap * 2 + 26;
    const text = (tx, ty, s, anchor, cls) => { const t = svgEl("text", { x: tx, y: ty, "text-anchor": anchor || "start", class: cls || "" }, svg); t.textContent = s; };
    [0, 0.5, 1].forEach((v, k) => {
      svg.append(rc.line(x(v), 4, x(v), bottom, { seed: 70 + k, stroke: PENCIL, strokeWidth: 0.9, roughness: 0.5, disableMultiStroke: true }));
      text(x(v), bottom + 20, String(v), "middle");
    });
    PHOTONS.forEach((r, k) => {
      const y = top + k * gap;
      text(0, y + 5, r.label);
      group(svg, { filter: "url(#graphite-3)" }).append(rc.line(x(r.fixed) + 7, y, x(r.mine), y, { seed: 80 + k, stroke: INK, strokeWidth: 2, roughness: 0.7, bowing: 0.5 }));
      svgEl("circle", { cx: x(r.fixed), cy: y, r: 6, fill: PAPER, stroke: INK, "stroke-width": 2 }, svg);
      svgEl("circle", { cx: x(r.mine), cy: y, r: 7, fill: INK, stroke: PAPER, "stroke-width": 2 }, svg);
      text(x(r.fixed) + (r.fixed < 0.05 ? 12 : 0), y - 13, r.fixed.toFixed(3), r.fixed < 0.05 ? "start" : "middle");
      text(x(r.mine), y - 13, r.mine.toFixed(3), "middle", "strong");
    });
  }

  function drawPortrait() {
    const svg = $("portrait-drawing"), w = portrait.clientWidth, h = portrait.clientHeight;
    svg.replaceChildren();
    addGraphite(svg, "graphite-2");
    const rc = rough.svg(svg);
    if (!clean(site.photo)) {
      svg.append(rc.line(6, 6, w - 6, h - 6, { seed: 31, stroke: PENCIL, strokeWidth: 0.9, roughness: 0.8 }));
      svg.append(rc.line(w - 6, 6, 6, h - 6, { seed: 32, stroke: PENCIL, strokeWidth: 0.9, roughness: 0.8 }));
    }
    group(svg, { filter: "url(#graphite-2)" }).append(rc.rectangle(5, 5, w - 10, h - 10, { seed: 33, stroke: INK, strokeWidth: 1.6, roughness: 1.1, bowing: 0.6 }));
  }

  function draw(animate) { fitName(); drawGuides(animate); drawOrbit(animate); drawPortrait(); drawChart(); }
  const fonts = document.fonts ? Promise.all([document.fonts.load("500 100px Vollkorn"), document.fonts.load("16px 'Architects Daughter'"), document.fonts.ready]) : Promise.resolve();
  fonts.catch(() => {}).then(() => {
    draw(true);
    let last = window.innerWidth, timer;
    window.addEventListener("resize", () => {
      if (window.innerWidth === last) return;
      last = window.innerWidth;
      clearTimeout(timer);
      timer = setTimeout(() => draw(false), 80);
    });
  });
})();
