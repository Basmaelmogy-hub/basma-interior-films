(() => {
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

const films = [
  { client: "Mr Nader", room: "Reception", poster: "f1.jpg", src: "f1.mp4" },
  { client: "Mr Nader", room: "Dining", poster: "f2.jpg", src: "f2.mp4" },
  { client: "Mr Nader", room: "Kitchen", poster: "f3.jpg", src: "f3.mp4" },
  { client: "Abdullah Al Fawran", room: "Majlis", poster: "f4.jpg", src: "f4.mp4" },
  { client: "Al Jaafari", room: "Majlis", poster: "f5.jpg", src: "f5.mp4" },
  { client: "Nader Al Anzi", room: "Master suite", poster: "f6.jpg", src: "f6.mp4" },
  { client: "Private residence", room: "Living room", poster: "f7.jpg", src: "f7.mp4" },
  { client: "Private residence", room: "Bedroom", poster: "f8.jpg", src: "f8.mp4" },
  { client: "Magda", room: "Terrace & landscape", poster: "f9.jpg", src: "f9.mp4" }
];


/* some films open with a contact-sheet montage: start them after it */
const skipTo = { "f2.mp4": 4, "f4.mp4": 4 };
function trimVideo(v) {
  const k = Object.keys(skipTo).find((n) => (v.getAttribute("src") || v.currentSrc || "").endsWith(n));
  if (!k) return;
  const t = skipTo[k];
  const fix = () => { if (v.currentTime < t) v.currentTime = t; };
  v.addEventListener("loadedmetadata", fix); v.addEventListener("timeupdate", fix); v.addEventListener("play", fix);
}

/* ---------- loader ---------- */
const loader = document.createElement("div");
loader.className = "loader";
loader.innerHTML = '<b>00</b><span class="mono">Basma Elmogy · interior films</span><i></i>';
let started = false;
function start() {
  if (started) return; started = true;
  loader.classList.add("is-done");
  document.body.classList.remove("is-loading");
  setTimeout(() => { document.body.classList.add("words-in"); loader.remove(); window.dispatchEvent(new Event("scroll")); if (location.hash.length > 1) { const t = document.getElementById(location.hash.slice(1)); if (t) scrollTo(0, t.getBoundingClientRect().top + scrollY - 44); } }, 500);
}
if (reduced) document.body.classList.add("words-in");
else {
  document.body.prepend(loader); document.body.classList.add("is-loading");
  const n = $("b", loader), bar = $("i", loader), t0 = performance.now();
  (function tick(now) {
    const v = Math.max(0, Math.min(100, Math.round((now - t0) / 1100 * 100)));
    n.textContent = String(v).padStart(2, "0"); bar.style.width = v + "%";
    v < 100 ? requestAnimationFrame(tick) : setTimeout(start, 150);
  })(t0);
  setTimeout(start, 3500);
}

/* ---------- text helpers ---------- */
function splitWords(el, base = 0) {
  let i = base;
  const walk = (node) => [...node.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((p) => {
        if (!p) return;
        if (/^\s+$/.test(p)) { f.appendChild(document.createTextNode(" ")); return; }
        const w = document.createElement("span"); w.className = "w";
        const s = document.createElement("i"); s.textContent = p; s.style.setProperty("--i", i++);
        w.appendChild(s); f.appendChild(w);
      });
      n.replaceWith(f);
    } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
  });
  walk(el); return i;
}
function blurWords(el) {
  const out = [];
  const walk = (node) => [...node.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((p) => {
        if (!p) return;
        if (/^\s+$/.test(p)) { f.appendChild(document.createTextNode(" ")); return; }
        const s = document.createElement("span"); s.className = "bw"; s.textContent = p; f.appendChild(s); out.push(s);
      });
      n.replaceWith(f);
    } else if (n.nodeType === 1) walk(n);
  });
  walk(el); return out;
}
$$(".hero__lead").forEach((e) => splitWords(e, 2));
$$(".proof__title,.proc__title,.why__title,.book__title,.row__title,.more__head h2,.feat__title").forEach((e) => splitWords(e));
$$("[data-spell]").forEach((e) => { const t = e.textContent; e.textContent = ""; [...t].forEach((c, i) => { const s = document.createElement("span"); s.className = "ch"; s.style.setProperty("--c", i); s.textContent = c === " " ? "\u00a0" : c; e.appendChild(s); }); });
const bw = $$(".more__intro,.book__lede,.proc__big p,.proc__lede,.proof__lede,.case__txt").map((el) => ({ el, words: blurWords(el) }));

/* rolling text */
$$(".bar__nav a,.bar__contact,.btn,.foot nav a,.lightbox__close").forEach((a) => {
  if (a.querySelector("img")) return;
  const sup = a.querySelector("sup");
  const t = [...a.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
  if (!t) return;
  a.innerHTML = `<span class="roll"><span>${t}</span><span aria-hidden="true">${t}</span></span>`;
  if (sup) a.appendChild(sup);
});

/* ---------- film grid (archive) ---------- */
const grid = $("#filmGrid");
const used = new Set([1, 3, 5]);
films.forEach((f, i) => {
  if (used.has(i)) return;
  const c = document.createElement("button");
  c.type = "button"; c.className = "card"; c.dataset.view = "PLAY";
  c.setAttribute("aria-label", `Play ${f.client} ${f.room}`);
  c.innerHTML = `<div class="card__media"><img src="${f.poster}" alt="${f.client}, ${f.room}" loading="lazy" width="900" height="1600"><video src="${f.src}" muted loop playsinline preload="none"></video><span class="card__num">${String(i + 1).padStart(2, "0")}</span></div><div class="card__body"><span>${f.client}</span><span class="card__room">${f.room}</span></div>`;
  grid.appendChild(c);
  const v = $("video", c);
  const on = () => { if (reduced) return; c.classList.add("is-playing"); v.play().catch(() => {}); };
  const off = () => { c.classList.remove("is-playing"); v.pause(); v.currentTime = 0; };
  c.addEventListener("mouseenter", on); c.addEventListener("mouseleave", off);
  c.addEventListener("focus", on); c.addEventListener("blur", off);
  c.addEventListener("click", () => openBox(i));
  if (fine && !reduced) {
    c.addEventListener("mousemove", (e) => { const r = c.getBoundingClientRect(); c.classList.add("tilting"); c.style.transform = `perspective(900px) rotateY(${((e.clientX - r.left) / r.width - .5) * 9}deg) rotateX(${-((e.clientY - r.top) / r.height - .5) * 9}deg) translateY(-4px)`; });
    c.addEventListener("mouseleave", () => { c.classList.remove("tilting"); c.style.transform = ""; });
  }
});
$$(".card").forEach((c, i) => { c.style.transitionDelay = (i % 3) * 110 + "ms"; setTimeout(() => (c.style.transitionDelay = ""), 2200 + i * 80); });

/* ---------- lightbox ---------- */
const box = $("#lightbox"), bv = $("#lightboxVideo"), bc = $("#lightboxClient"), bt = $("#lightboxTitle"), bx = $("#lightboxClose");
let lastF = null;
function openBox(i) {
  const f = films[i]; lastF = document.activeElement;
  bc.textContent = f.client; bt.textContent = f.room; bv.src = f.src; bv.poster = f.poster;
  box.classList.add("is-open"); box.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; document.body.classList.add("lb-open");
  bv.play().catch(() => {}); bx.focus();
}
function closeBox() {
  box.classList.remove("is-open"); box.setAttribute("aria-hidden", "true"); bv.pause(); bv.removeAttribute("src");
  document.body.style.overflow = ""; document.body.classList.remove("lb-open"); if (lastF) lastF.focus();
}
bx.addEventListener("click", closeBox);
box.addEventListener("click", (e) => { if (e.target === box) closeBox(); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && box.classList.contains("is-open")) closeBox(); });
$$("[data-open]").forEach((b) => b.addEventListener("click", () => openBox(+b.dataset.open)));
$$(".feat").forEach((f) => f.addEventListener("click", (e) => { if (!e.target.closest("button")) openBox(+f.dataset.i); }));

$$("video").forEach((v) => { if (v.id !== "lightboxVideo") trimVideo(v); });
bv.addEventListener("loadedmetadata", () => { if (/f[24]\.mp4$/.test(bv.getAttribute("src") || "") && bv.currentTime < 4) bv.currentTime = 4; });

/* ---------- clock, counters ---------- */
const clock = $("#clock");
const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Africa/Cairo" });
const tickC = () => (clock.textContent = fmt.format(new Date())); tickC(); setInterval(tickC, 1000);
function countUp(el) {
  const target = +el.dataset.count, suf = el.dataset.suffix || "", t0 = performance.now();
  (function f(now) { const p = Math.min(1, Math.max(0, (now - t0) / 1800)); el.textContent = Math.round(target * (1 - Math.pow(1 - p, 4))) + (p === 1 ? suf : ""); if (p < 1) requestAnimationFrame(f); })(t0);
}
const ioC = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { ioC.unobserve(e.target); if (e.target.closest(".hero")) setTimeout(() => countUp(e.target), 1300); else countUp(e.target); } }), { threshold: .5 });
$$("[data-count]").forEach((el) => ioC.observe(el));

/* ---------- reveal observers ---------- */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { threshold: .18 });
$$(".row,.bc,.card,[data-spell],.proof__title,.proc__title,.why__title,.book__title,.more__head h2,.feat__title,.step").forEach((el) => io.observe(el));
$$(".plus").forEach((ul) => $$("li", ul).forEach((li, i) => li.style.setProperty("--n", i)));
$$(".bc").forEach((b, i) => (b.style.transitionDelay = (i % 3) * 120 + "ms"));

/* feature videos play only in view */
const ioV = new IntersectionObserver((es) => es.forEach((e) => { const v = $("video", e.target); if (!v) return; if (e.isIntersecting && e.intersectionRatio > .5) v.play().catch(() => {}); else v.pause(); }), { threshold: [0, .5, .8] });
$$(".feat,.reel").forEach((f) => ioV.observe(f));

/* ---------- cursor ---------- */
if (fine && !reduced) {
  const cur = document.createElement("div"); cur.className = "cursor"; cur.innerHTML = "<span>VIEW</span>";
  document.body.append(cur); document.body.classList.add("has-cursor");
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
  addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; });
  (function loop() { cx += (mx - cx) * .2; cy += (my - cy) * .2; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
  document.addEventListener("mouseover", (e) => {
    const v = e.target.closest("[data-view]");
    cur.classList.toggle("is-view", !!v);
    if (v) $("span", cur).textContent = v.dataset.view;
    cur.classList.toggle("is-link", !v && !!e.target.closest("a,button"));
  });
}
if (fine && !reduced) $$(".btn").forEach((b) => {
  b.addEventListener("mousemove", (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .2}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; });
  b.addEventListener("mouseleave", () => (b.style.transform = ""));
});

/* ---------- intro (pinned lines) ---------- */
const intro = $("#intro2"), lines = $$(".line", intro), dropsEl = $("#drops");
const drops = [], coarse0 = !fine;
for (let i = 0; i < (coarse0 ? 14 : 34); i++) {
  const b = document.createElement("b"), s = 8 + Math.random() * 46;
  b.style.cssText = `width:${s}px;height:${s}px;left:${Math.random() * 100}%;top:${Math.random() * 100}%;opacity:${.35 + Math.random() * .5}`;
  dropsEl.appendChild(b); drops.push({ b, d: .2 + Math.random() * 1.2 });
}

/* ---------- menu ---------- */
const bar = $("#bar"), burger = $("#burger");
burger.addEventListener("click", () => { const o = bar.classList.toggle("is-open"); burger.setAttribute("aria-expanded", String(o)); });
$$(".bar__nav a,.bar__contact").forEach((a) => a.addEventListener("click", () => { bar.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false"); }));

/* ---------- inertia scroll (lerp, wheel only; touch stays native) ---------- */
const coarse = !fine;
if (fine && !reduced) {
  document.documentElement.style.scrollBehavior = "auto";
  let target = scrollY, cur = scrollY, raf = 0, last = 0, mine = false;
  const max = () => document.documentElement.scrollHeight - innerHeight;
  const clamp = (v) => Math.max(0, Math.min(max(), v));
  const tick = (t) => {
    const dt = Math.min(50, t - (last || t)); last = t;
    const k = 1 - Math.pow(1 - 0.1, dt / 16.67);
    cur += (target - cur) * k;
    if (Math.abs(target - cur) < 0.4) { cur = target; raf = 0; last = 0; }
    mine = true; scrollTo(0, cur); mine = false;
    if (raf) raf = requestAnimationFrame(tick);
  };
  const go = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
  addEventListener("wheel", (e) => {
    if (e.ctrlKey || document.body.classList.contains("lb-open") || document.body.classList.contains("is-loading") || (e.target.closest && e.target.closest("video[controls]"))) return;
    e.preventDefault();
    if (!raf) { cur = target = scrollY; }
    const dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
    target = clamp(target + dy);
    go();
  }, { passive: false });
  addEventListener("scroll", () => { if (!mine && !raf) { cur = target = scrollY; } }, { passive: true });
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute("href").slice(1), el = id && document.getElementById(id);
    if (!el && id) return;
    e.preventDefault();
    target = clamp(el ? el.getBoundingClientRect().top + scrollY - (id === "top" ? 0 : 44) : 0);
    cur = scrollY; go();
  });
}

/* ---------- scroll loop ---------- */
const heroBg = $(".hero__bg"), heroWord = $(".hero__word"), giant = $("#svcGiant"), badge = $("#badge"), track = $(".ticker__track"), footWord = $(".foot__word");
let ticking = false;
function frame() {
  ticking = false;
  const y = scrollY, vh = innerHeight;
  badge.classList.toggle("is-on", y > vh * .7);
  if (!reduced && fine && y < vh * 1.2) {
    heroBg.style.transform = `scale(${1.05 + y / vh * .08}) translateY(${y * .12}px)`;
    heroWord.style.transform = `translateY(calc(-52% + ${y * -.18}px))`;
  }
  bw.forEach(({ el, words }) => {
    const r = el.getBoundingClientRect(), p = Math.min(1, Math.max(0, (vh * 1.12 - r.top) / (vh * .45)));
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle("on", i < n));
  });
  if (!reduced) {
    const r = intro.getBoundingClientRect(), total = r.height - vh, p = Math.min(1, Math.max(0, -r.top / total)), seg = p * lines.length;
    lines.forEach((l, i) => {
      const loc = seg - i; let o, ty, bl;
      if (loc < 0) { o = 0; ty = 80; bl = 14; }
      else if (loc < .22) { const t = loc / .22; o = t; ty = 80 * (1 - t); bl = 14 * (1 - t); }
      else if (loc < .82 || i === lines.length - 1) { o = 1; ty = 0; bl = 0; }
      else { const t = (loc - .82) / .18; o = 1 - t; ty = -80 * t; bl = 14 * t; }
      l.style.opacity = o; l.style.transform = `translateY(${ty}px)`; if (fine) l.style.filter = bl > .3 ? `blur(${bl.toFixed(1)}px)` : "none";
    });
    drops.forEach(({ b, d }) => (b.style.transform = `translateY(${-p * 900 * d}px)`));
    const gr = giant.getBoundingClientRect(), gp = Math.min(1, Math.max(0, 1 - gr.top / vh));
    giant.style.transform = `scale(${1.18 - gp * .18})`; if (fine) giant.style.filter = gp < .97 ? `blur(${((1 - gp) * 14).toFixed(1)}px)` : "none";
    const fr = footWord.getBoundingClientRect(); footWord.style.transform = `translateY(${Math.max(0, Math.min(1, (fr.top - vh * .5) / (vh * .5))) * 40 + 8}%)`;
  }
}
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
addEventListener("resize", frame); frame();
})();

/* scroll progress (from v1) */
(() => { const pr = document.getElementById("progress"); if (!pr) return; const f = () => { const h = document.documentElement.scrollHeight - innerHeight; pr.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0) + ")"; }; addEventListener("scroll", f, { passive: true }); f(); })();
