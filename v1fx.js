(() => {
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* intro counter */
const intro = document.createElement("div");
intro.className = "intro";
intro.innerHTML = '<div class="intro__count">00</div><div class="intro__bar"></div>';
if (!reduced) { document.body.prepend(intro); document.body.classList.add("is-loading"); }
let done = false;
function startSite() {
  if (done) return; done = true;
  intro.classList.add("is-done");
  document.body.classList.remove("is-loading");
  setTimeout(() => { document.body.classList.add("words-in"); intro.remove(); dispatchEvent(new Event("scroll")); }, 450);
}
if (reduced) { document.body.classList.add("words-in"); }
else {
  const c = $(".intro__count", intro), b = $(".intro__bar", intro);
  let n = 0; const t0 = performance.now();
  (function tick(now) {
    n = Math.min(100, Math.round(((now - t0) / 1100) * 100));
    c.textContent = String(n).padStart(2, "0"); b.style.width = n + "%";
    if (n < 100) requestAnimationFrame(tick); else setTimeout(startSite, 150);
  })(t0);
  setTimeout(startSite, 3500);
}

/* split into words (mask slide-up) */
function splitWords(el, step = 1, base = 0) {
  let i = base;
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(" ")); return; }
          const w = document.createElement("span"); w.className = "w";
          const s = document.createElement("i"); s.textContent = p; s.style.setProperty("--i", i); i += step;
          w.appendChild(s); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
    });
  };
  walk(el);
  return i;
}
let k = 0;
$$(".hero__title > span").forEach((s) => { k = splitWords(s, 1, k); });
$$(".section__title, .contact__title").forEach((h) => splitWords(h));

/* blur-to-sharp word reveal on scroll */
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
const bwGroups = $$(".hero__lede, .section__intro, .contact__lede, .studio__body > p").map((el) => { el.removeAttribute("data-reveal"); el.style.opacity = 1; el.style.transform = "none"; return { el, words: blurWords(el) }; });

/* rolling text on links/buttons */
$$(".nav__links a, .nav__cta, .btn, .footer__nav a, .lightbox__close").forEach((a) => {
  if (a.querySelector("img") || a.children.length) return;
  const t = a.textContent.trim();
  a.innerHTML = `<span class="roll"><span>${t}</span><span aria-hidden="true">${t}</span></span>`;
});

/* live Cairo clock in hero meta */
const meta = $(".hero__meta");
if (meta) {
  const d = document.createElement("div");
  d.innerHTML = '<dt>Local time</dt><dd class="clock" id="clock">--:--</dd>';
  meta.appendChild(d);
  const tick = () => { $("#clock").textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Africa/Cairo" }).format(new Date()) + "  CAIRO"; };
  tick(); setInterval(tick, 1000);
}

/* count-up stats */
$$(".stats__num").forEach((el) => {
  const tn = [...el.childNodes].find((n) => n.nodeType === 3);
  if (!tn) return; const target = parseInt(tn.textContent, 10); if (isNaN(target)) return;
  tn.textContent = "0";
  const io = new IntersectionObserver((e) => {
    if (!e[0].isIntersecting) return; io.disconnect();
    const t0 = performance.now();
    (function f(now) { const p = Math.min(1, (now - t0) / 1600); tn.textContent = Math.round(target * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(f); })(t0);
  }, { threshold: .6 });
  io.observe(el);
});

/* underline line on section heads, card entrance */
const io2 = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("line-in", "is-in"); io2.unobserve(e.target); } }), { threshold: .15 });
$$(".section__head").forEach((el) => io2.observe(el));
$$(".section__title, .contact__title").forEach((el) => { el.removeAttribute("data-reveal"); el.style.opacity = 1; el.style.transform = "none"; io2.observe(el); });
const cards = $$(".card");
cards.forEach((c, i) => { c.style.transitionDelay = (i % 3) * 120 + "ms"; io2.observe(c); setTimeout(() => (c.style.transitionDelay = ""), 2500 + i * 100); });

/* card 3D tilt */
if (fine && !reduced) cards.forEach((c) => {
  c.addEventListener("mousemove", (e) => {
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    c.classList.add("tilting");
    c.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateY(-4px)`;
  });
  c.addEventListener("mouseleave", () => { c.classList.remove("tilting"); c.style.transform = ""; });
});

/* magnetic buttons */
if (fine && !reduced) $$(".btn").forEach((b) => {
  b.addEventListener("mousemove", (e) => {
    const r = b.getBoundingClientRect();
    b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .35}px)`;
  });
  b.addEventListener("mouseleave", () => (b.style.transform = ""));
});

/* custom cursor */
if (fine && !reduced) {
  const cur = document.createElement("div"); cur.className = "cursor"; cur.innerHTML = "<span>PLAY</span>";
  document.body.append(cur); document.body.classList.add("has-cursor");
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
  addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; });
  (function loop() { cx += (mx - cx) * .2; cy += (my - cy) * .2; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
  document.addEventListener("mouseover", (e) => {
    const t = e.target;
    cur.classList.toggle("is-view", !!t.closest(".card, .hero__film"));
    cur.classList.toggle("is-link", !t.closest(".card, .hero__film") && !!t.closest("a, button"));
  });
}

/* pinned statement section */
const lines = [
  "I read <em>the room</em>",
  "I frame <em>the light</em>",
  "I move <em>the camera</em>",
  "so spaces <em>come alive</em>"
];
const sec = document.createElement("section");
sec.className = "statement"; sec.id = "statement"; sec.setAttribute("aria-label", "Approach");
sec.innerHTML = `<div class="statement__stick"><div class="statement__bg"></div>
<p class="label statement__label">// Approach</p><p class="mono statement__count" id="stCount">01 / 04</p>
${lines.map((l) => `<h2 class="statement__line">${l}</h2>`).join("")}
<div class="statement__dots">${lines.map(() => "<b></b>").join("")}</div></div>`;
const mq = $(".marquee"); if (mq) mq.after(sec);
const sl = $$(".statement__line", sec), dots = $$(".statement__dots b", sec), bg = $(".statement__bg", sec), stc = $("#stCount");

/* scroll loop */
const mqTrack = $(".marquee__track"), heroFilm = $(".hero__film"), prog = $("#progress"), badge = document.createElement("a");
badge.className = "badge"; badge.href = "#contact"; badge.innerHTML = "<i></i>Open for projects";
document.body.append(badge);
let lastY = scrollY, vel = 0, ticking = false;
function frame() {
  ticking = false;
  const y = scrollY, vh = innerHeight;
  vel += (Math.abs(y - lastY) - vel) * .15; lastY = y;
  if (mqTrack) mqTrack.style.setProperty("--mq", Math.max(7, 28 - vel * .6) + "s");
  badge.classList.toggle("is-on", y > vh * .8);
  if (heroFilm && !reduced) heroFilm.style.transform = `translateY(${Math.min(y, vh) * -.08}px) scale(${1 + Math.min(y, vh) / vh * .04})`;
  bwGroups.forEach(({ el, words }) => {
    const r = el.getBoundingClientRect(), p = Math.min(1, Math.max(0, (vh * 1.12 - r.top) / (vh * .45)));
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle("on", i < n));
  });
  if (!reduced) {
    const r = sec.getBoundingClientRect(), total = r.height - vh, p = Math.min(1, Math.max(0, -r.top / total));
    const seg = p * lines.length, idx = Math.min(lines.length - 1, Math.floor(seg));
    sl.forEach((l, i) => {
      const local = seg - i; let o, ty, bl;
      if (local < 0) { o = 0; ty = 70; bl = 12; }
      else if (local < .25) { const t = local / .25; o = t; ty = 70 * (1 - t); bl = 12 * (1 - t); }
      else if (local < .8 || i === lines.length - 1) { o = 1; ty = 0; bl = 0; }
      else { const t = Math.min(1, (local - .8) / .2); o = 1 - t; ty = -70 * t; bl = 12 * t; }
      l.style.opacity = o; l.style.transform = `translateY(${ty}px)`; l.style.filter = `blur(${bl}px)`;
    });
    dots.forEach((d, i) => d.classList.toggle("on", i === idx));
    stc.textContent = `0${idx + 1} / 0${lines.length}`;
    bg.style.transform = `scale(${1.1 + p * .18}) translateY(${(p - .5) * -40}px)`;
  }
}
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
addEventListener("resize", frame);
(function decay() { vel *= .92; if (mqTrack) mqTrack.style.setProperty("--mq", Math.max(7, 28 - vel * .6) + "s"); requestAnimationFrame(decay); })();
frame();
})();
