(function () {
  "use strict";
  const site = window.SITE || {};
  const INK = "#2B2B2B", PENCIL = "#A8A39D", PAPER = "#F6F3EC";
  const NS = "http://www.w3.org/2000/svg";
  const $ = (id) => document.getElementById(id);
  const clean = (v) => (typeof v === "string" ? v.trim() : "");
  let blanks = 0;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  // Shows the owner's words, or a handwritten prompt when there are none yet.
  function fill(node, value, prompt) {
    if (clean(value)) { node.textContent = clean(value); return node; }
    blanks += 1;
    node.textContent = prompt;
    node.classList.add("note");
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
  function picture(file, width, height, description, caption) {
    const figure = el("figure"), img = el("img");
    img.loading = "lazy";
    if (width && height) { img.width = width; img.height = height; }
    img.alt = clean(description);
    img.src = clean(file);
    figure.append(img);
    if (clean(caption)) figure.append(el("figcaption", "note", clean(caption)));
    return figure;
  }

  /* Content */
  const name = clean(site.name);
  const h1 = $("name");
  (name || "Your name").split(/\s+/).forEach((word, i) => {
    if (i) h1.append(" ");
    h1.append(el("span", "", word));
  });
  if (name) document.title = name;
  else { blanks += 1; h1.classList.add("blank"); }

  fill($("intro"), site.intro, "One sentence goes here: what you do, or what you care about.");

  if (clean(site.credentials)) {
    $("credentials").hidden = false;
    $("credentials").textContent = clean(site.credentials);
  }

  const aboutPrompts = ["Where you come from, and what got you started.", "What you like doing, and why it matters to you."];
  const about = (site.about || []).map(clean).filter(Boolean);
  if (about.length) about.forEach((t) => $("about-text").append(el("p", "", t)));
  else aboutPrompts.forEach((t) => $("about-text").append(fill(el("p"), "", t)));

  const portrait = $("portrait");
  if (clean(site.photo)) {
    const img = el("img");
    img.src = clean(site.photo);
    img.alt = clean(site.photoDescription) || (name ? "Portrait of " + name : "Portrait");
    portrait.prepend(img);
  } else {
    blanks += 1;
    portrait.append(el("figcaption", "note", "your photo"));
  }

  const isEmpty = (w) => !clean(w.title) && !clean(w.text) && !clean(w.year);
  const allWork = site.work || [];
  const written = allWork.filter((w) => !isEmpty(w));
  if (!allWork.length) $("work").hidden = true;
  (written.length ? written : allWork).forEach((w) => {
    const li = el("li");
    if (isEmpty(w)) {
      li.append(fill(el("h3"), "", "Something you made"), fill(el("p", "text"), "", "One line on what it is and what you did."), el("p", "year note", "year"));
    } else {
      const image = clean(w.image);
      if (image) {
        li.className = "featured";
        const words = el("div", "words");
        words.append(titleWithLink(w), el("p", "year", clean(w.year)), el("p", "text", clean(w.text)));
        li.append(picture(image, w.imageWidth, w.imageHeight, w.imageDescription, w.caption), words);
      } else {
        li.append(titleWithLink(w), el("p", "text", clean(w.text)), el("p", "year", clean(w.year)));
      }
    }
    $("work-list").append(li);
  });

  const awards = (site.recognition || []).filter((a) => clean(a.title));
  $("recognition").hidden = !awards.length;
  awards.forEach((a) => {
    const li = el("li");
    li.append(titleWithLink(a), el("p", "text", clean(a.text)), el("p", "year", clean(a.year)));
    $("award-list").append(li);
  });

  const certificates = (site.certificates || []).filter((c) => clean(c.file));
  $("certificates").hidden = !certificates.length;
  certificates.forEach((c) => $("certificates").append(picture(c.file, c.width, c.height, c.description, c.caption)));

  $("now-text").append(fill(el("p"), site.now, "What you are busy with this month."));

  const contact = $("contact-body"), mail = clean(site.email);
  if (/^[^\s@]+@[^\s@]+$/.test(mail)) {
    const p = el("p", "email"), a = el("a", "", mail);
    a.href = "mailto:" + mail;
    p.append(a);
    contact.append(p);
  } else contact.append(fill(el("p"), "", "An email address you are happy to make public."));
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

  if (blanks) {
    $("draft-note").hidden = false;
    $("draft-note").textContent = "Draft: " + blanks + (blanks === 1 ? " blank" : " blanks") + " to fill in";
  }

  /* Drawing */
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
  }

  function drawHero(animate) {
    const svg = $("hero-drawing"), box = $("hero").getBoundingClientRect();
    svg.replaceChildren();
    addGraphite(svg, "graphite");
    const rc = rough.svg(svg);
    const style = getComputedStyle(h1), size = parseFloat(style.fontSize);
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.font = style.fontWeight + " " + size + "px Vollkorn";
    const cap = ctx.measureText("H").actualBoundingBoxAscent;
    const ex = ctx.measureText("x").actualBoundingBoxAscent;
    const guides = group(svg, animate ? { class: "guide" } : {});
    let baseline = 0, seed = 40;
    [...h1.children].forEach((word) => {
      // A zero-height inline block sits exactly on the baseline.
      const probe = el("i");
      probe.style.cssText = "display:inline-block;width:0;height:0";
      word.append(probe);
      baseline = probe.getBoundingClientRect().bottom - box.top;
      probe.remove();
      [baseline - cap, baseline - ex, baseline].forEach((y) => {
        guides.append(rc.line(-10, y, box.width + 10, y, { seed: seed++, stroke: PENCIL, strokeWidth: 0.8, roughness: 0.6, bowing: 0.3, disableMultiStroke: true }));
      });
    });
    guides.querySelectorAll("path").forEach((p) => p.setAttribute("pathLength", "1"));
    const small = window.innerWidth <= 860;
    const left = h1.getBoundingClientRect().left - box.left;
    const width = h1.clientWidth;
    const ruleY = baseline + size * 0.36;
    const tip = left + width * (small ? 0.36 : 0.6);
    const ink = group(svg, { filter: "url(#graphite)" });
    ink.append(rc.line(left, ruleY, tip, ruleY, { seed: 7, stroke: INK, strokeWidth: 2.2, roughness: 0.9, bowing: 0.5 }));
    if (small) drawPencil(rc, svg, tip, ruleY, 20, Math.min(0.75, width * 0.6 / 330), 330);
    else drawPencil(rc, svg, tip, ruleY, 27, Math.min(1.15, width / 1050), 440);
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

  function draw(animate) { fitName(); drawHero(animate); drawPortrait(); }
  const fonts = document.fonts ? Promise.all([document.fonts.load("500 100px Vollkorn"), document.fonts.ready]) : Promise.resolve();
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
