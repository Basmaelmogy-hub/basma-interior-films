(() => {
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- all work comes from projects.js ---------- */
const SITE = window.SITE || { projects: [], stats: {} };
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const films = [];
SITE.projects.forEach((p, pi) => (p.films || []).forEach((f) => films.push({ ...f, client: p.client, year: f.year || p.year, project: pi })));
if (SITE.showreel) films.push({ ...SITE.showreel, client: "Showreel", room: SITE.showreel.title || "", reel: true });
const reelIndex = films.findIndex((f) => f.reel);
const workFilms = films.filter((f) => !f.reel);
/* posters are the full-size stills; p/ holds full-resolution silent previews (already trimmed)
   for hover and small autoplay boxes. Big players and the lightbox use the original film. */
const thumb = (f) => f.poster || "";
const prev = (f) => "p/" + f.src;
const pad2 = (n) => String(n).padStart(2, "0");

/* skip seconds per video file (some films open with a contact-sheet montage) */
const skipTo = {};
const endAt = {};
films.forEach((f) => { if (f.skip) skipTo[f.src] = f.skip; if (f.end) endAt[f.src] = f.end; });

/* hero: soft cross-fade through design stills */
const slides = $$("#heroSlides img");
if (slides.length > 1 && !reduced) {
  let cur = 0;
  setInterval(() => {
    if (document.hidden) return;
    slides[cur].classList.remove("is-on"); cur = (cur + 1) % slides.length; slides[cur].classList.add("is-on");
  }, 5200);
}

/* stats + nav count + client strip */
const stats = { films: SITE.stats.films || workFilms.length, clients: SITE.stats.clients || SITE.projects.length, years: SITE.stats.years || 1 };
$$("[data-stat]").forEach((b) => (b.dataset.count = stats[b.dataset.stat] || 0));
const whyF = $("#whyFilms"); if (whyF && whyF.firstChild) whyF.firstChild.textContent = stats.films; /* keeps the why section in step with projects.js */
const fc = $("#filmCount"); if (fc) fc.textContent = workFilms.length;
const names = [...new Set([...SITE.projects.map((p) => p.client).filter((n) => !/^private/i.test(n)), ...(SITE.extraClients || [])])];
const tk = $("#ticker");
if (tk && names.length) { const half = []; while (half.length < 6) half.push(...names); tk.innerHTML = [...half, ...half].map((n) => `<span>${esc(n)}</span>`).join(""); }

/* featured full-screen films */
const feats = $("#films");
films.forEach((f, i) => {
  if (!f.featured) return;
  const a = document.createElement("article");
  a.className = "feat"; a.dataset.i = i; a.dataset.view = "VIEW";
  const title = f.client.length > 10 ? esc(f.client).replace(" ", "<br>") : esc(f.client);
  a.innerHTML = `<img class="feat__blur" src="${esc(f.featured.blur || f.poster)}" alt="" loading="lazy" />
    <div class="feat__film"><video data-src="${esc(prev(f))}" poster="${esc(f.featured.blur || f.poster)}" muted loop playsinline preload="none"></video></div>
    <ul class="feat__meta mono">${(f.featured.tags || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
    <p class="feat__yr mono">YR/<br>${esc(f.year || "")}</p>
    <h3 class="feat__title">${title}<small class="mono">${esc(f.room)} · Interior film</small></h3>
    <button class="btn btn--light feat__btn" data-open="${i}">Play film</button>`;
  feats.appendChild(a);
});

/* showreel box in the hero */
const reelBtn = $("#reel"), reelV = $("#reelVideo");
if (reelBtn && reelIndex >= 0) {
  reelV.poster = thumb(films[reelIndex]); reelBtn.dataset.open = reelIndex;
  /* start the small preview only after the page has finished loading */
  const startReel = () => { if (reduced) return; reelV.src = prev(films[reelIndex]); reelV.play().catch(() => {}); };
  if (document.readyState === "complete") setTimeout(startReel, 600); else addEventListener("load", () => setTimeout(startReel, 600));
}
else if (reelBtn) reelBtn.hidden = true;

/* trim every video: skip the opening montage, and never show the outro / contact card.
   Previews loop back to the start; the lightbox pauses at the cut point. */
function trimVideo(v) {
  const fix = () => {
    const src = v.getAttribute("src") || ""; if (!src) return;
    const t = skipTo[src] || 0, e = endAt[src];
    if (v.currentTime < t) v.currentTime = t;
    else if (e && v.currentTime >= e) {
      if (v.id === "lightboxVideo") { v.pause(); v.currentTime = e - 0.05; }
      else v.currentTime = t;
    }
  };
  ["loadedmetadata", "timeupdate", "play", "seeked"].forEach((ev) => v.addEventListener(ev, fix));
  let raf = 0; const watch = () => { fix(); raf = v.paused ? 0 : requestAnimationFrame(watch); };
  v.addEventListener("playing", () => { if (!raf) raf = requestAnimationFrame(watch); });
}

/* ---------- start (no loader: the reference starts its choreography at load) ---------- */
document.body.classList.add("words-in");
requestAnimationFrame(() => { window.dispatchEvent(new Event("scroll")); if (location.hash.length > 1) { const t = document.getElementById(location.hash.slice(1)); if (t) scrollTo(0, t.getBoundingClientRect().top + scrollY - 44); } });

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


const bw = [];

/* rolling text */
$$(".bar__nav a,.bar__contact,.btn,.foot nav a,.lightbox__close").forEach((a) => {
  if (a.querySelector("img")) return;
  const sup = a.querySelector("sup");
  const t = [...a.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
  if (!t) return;
  a.innerHTML = `<span class="roll"><span>${t}</span><span aria-hidden="true">${t}</span></span>`;
  if (sup) a.appendChild(sup);
});

/* ---------- archive: an index of every film, grouped by studio, with a live preview stage ---------- */
const arcList = $("#arcList"), moreCount = $("#moreCount");
const clientsWithFilms = SITE.projects.map((p, pi) => ({ p, pi, list: films.map((f, i) => ({ f, i })).filter((x) => x.f.project === pi && !x.f.reel) })).filter((c) => c.list.length);
const allYears = [...new Set(workFilms.map((f) => f.year).filter(Boolean))].sort();
const yrSpan = (ys) => ys.length > 1 ? `${ys[0]}–${String(ys[ys.length - 1]).slice(-2)}` : String(ys[0] || "");
const statLine = $("#moreStats");
if (statLine) statLine.innerHTML = `<li><b>${stats.films}</b><span class="mono">films delivered</span></li><li><b>${stats.clients}</b><span class="mono">studios &amp; clients</span></li><li><b>${workFilms.length}</b><span class="mono">on show here</span></li><li><b>${yrSpan(allYears)}</b><span class="mono">years</span></li>`;
let an = 0;
const order = [];
if (arcList) {
  arcList.innerHTML = clientsWithFilms.map(({ p, list }, gi) => {
    const ys = [...new Set(list.map((x) => x.f.year).filter(Boolean))].sort();
    return `<section class="arc__group" aria-label="${esc(p.client)}">
      <header class="arc__ghead"><span class="mono arc__gno">${pad2(gi + 1)}</span><h3>${esc(p.client)}</h3><span class="mono arc__gmeta">${list.length} film${list.length === 1 ? "" : "s"} · ${esc(yrSpan(ys))}</span></header>
      ${list.map(({ f, i }) => { order.push(i); return `<button type="button" class="arc__row" data-i="${i}" data-view="PLAY">
        <span class="mono arc__no">${pad2(++an)}</span>
        <span class="arc__thumb"><img src="${esc(thumb(f))}" alt="" loading="lazy" width="1080" height="1920"></span>
        <span class="arc__room">${esc(f.room)}${f.featured ? ' <em class="mono">Featured</em>' : ""}</span>
        <span class="mono arc__kind">Interior film · 9:16</span>
        <span class="mono arc__yr">${esc(f.year || "")}</span>
        <span class="arc__go" aria-hidden="true">↗</span>
      </button>`; }).join("")}
    </section>`;
  }).join("") + (Math.max(0, stats.films - workFilms.length) ? `<a class="arc__more" href="#contact"><b>+${stats.films - workFilms.length}</b><span>more films delivered for studios and private clients</span><span class="mono">Ask for the full reel ↗</span></a>` : "");

  const stage = $("#arcStage"), sv = $("#arcVideo"), sp = $("#arcPoster"), sc = $("#arcClient"), sr = $("#arcRoom"), sn = $("#arcCount"), sw = $("#arcWatch");
  let curI = -1, tmr = 0;
  const show = (i) => {
    if (i === curI) return; curI = i;
    const f = films[i];
    $$(".arc__row", arcList).forEach((r) => r.classList.toggle("is-on", +r.dataset.i === i));
    stage.classList.add("is-swap");
    clearTimeout(tmr);
    tmr = setTimeout(() => {
      sp.src = thumb(f); sc.textContent = f.client + (f.year ? " · " + f.year : ""); sr.textContent = f.room;
      sn.textContent = `${pad2(order.indexOf(i) + 1)} / ${pad2(order.length)}`;
      sv.pause(); sv.removeAttribute("src");
      if (!reduced && fine) { sv.src = prev(f); sv.play().catch(() => {}); }
      stage.classList.remove("is-swap");
    }, 160);
  };
  $$(".arc__row", arcList).forEach((r) => {
    const i = +r.dataset.i;
    r.addEventListener("mouseenter", () => fine && show(i));
    r.addEventListener("focus", () => show(i));
    r.addEventListener("click", () => openBox(i));
  });
  sw.addEventListener("click", () => curI >= 0 && openBox(curI));
  $(".arc__frame", stage).addEventListener("click", () => curI >= 0 && openBox(curI));
  if (order.length) show(order[0]);
  /* play the stage only while the archive is on screen */
  new IntersectionObserver((es) => es.forEach((e) => { if (!fine || reduced) return; if (e.isIntersecting) sv.play().catch(() => {}); else sv.pause(); })).observe(stage);
}
if (moreCount) moreCount.textContent = `${workFilms.length} films · ${clientsWithFilms.length} clients`;

/* ---------- lightbox ---------- */
const box = $("#lightbox"), bv = $("#lightboxVideo"), bc = $("#lightboxClient"), bt = $("#lightboxTitle"), bx = $("#lightboxClose");
let lastF = null;
function openBox(i) {
  const f = films[i]; lastF = document.activeElement;
  bc.textContent = f.client; bt.textContent = f.room; bv.poster = thumb(f); bv.src = f.src;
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
/* buttons that name a film by its file, so they never point at the wrong one */
$$("[data-src]:not(video)").forEach((b) => b.addEventListener("click", () => { const i = films.findIndex((f) => f.src === b.dataset.src); if (i >= 0) openBox(i); }));
$$(".feat").forEach((f) => f.addEventListener("click", (e) => { if (!e.target.closest("button")) openBox(+f.dataset.i); }));

trimVideo(bv); /* previews are already trimmed; only the full film in the lightbox needs it */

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
$$(".row,.bc,.arc__group,[data-spell],.proof__title,.proc__title,.why__title,.book__title,.more__head h2,.feat__title,.step").forEach((el) => io.observe(el));
$$(".plus").forEach((ul) => $$("li", ul).forEach((li, i) => li.style.setProperty("--n", i)));
$$(".bc").forEach((b, i) => (b.style.transitionDelay = (i % 3) * 120 + "ms"));

/* feature videos play only in view */
const ioV = new IntersectionObserver((es) => es.forEach((e) => {
  const v = $("video", e.target); if (!v || reduced) return;
  if (e.isIntersecting && e.intersectionRatio > .5) { if (!v.getAttribute("src") && v.dataset.src) v.src = v.dataset.src; v.play().catch(() => {}); }
  else v.pause();
}), { threshold: [0, .5, .8] });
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

/* ---------- scrolling: native wheel/trackpad (no hijacking, which made the page feel heavy);
   in-page links glide with the browser's own smooth scroll (see scroll-padding in s2.css). */

/* ---------- scroll loop ---------- */
const heroBg = $(".hero__bg"), heroWord = $(".hero__word"), giant = $("#svcGiant"), badge = $("#badge"), track = $(".ticker__track"), footWord = $(".foot__word");
let ticking = false;
function frame() {
  ticking = false;
  const y = scrollY, vh = innerHeight;
  badge.classList.toggle("is-on", y > vh * .7);
  if (!reduced && fine && y < vh * 1.2) {
    heroBg.style.scale = String(1.05 + y / vh * .08); heroBg.style.translate = `0 ${y * .12}px`;
    heroWord.style.translate = `0 calc(-52% + ${y * -.18}px)`;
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

/* services: one open at a time; the stage plays the matching film */
(() => {
  const list = document.getElementById("svcList"); if (!list) return;
  const items = [...list.querySelectorAll(".sv")];
  const vids = [...document.querySelectorAll(".svc__stage video")];
  const no = document.getElementById("svcNo"), label = document.getElementById("svcLabel");
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cur = 0, inView = false;
  const sync = () => vids.forEach((v, i) => {
    const on = i === cur; v.classList.toggle("is-on", on);
    if (on && inView && !reduced && getComputedStyle(v.parentElement).display !== "none") { if (v.preload === "none") v.preload = "auto"; v.play().catch(() => {}); }
    else v.pause();
  });
  const open = (k, toggle) => {
    if (toggle && k === cur && !fine) k = -1;
    items.forEach((it, i) => { const on = i === k; it.classList.toggle("is-on", on); it.querySelector(".sv__btn").setAttribute("aria-expanded", String(on)); });
    if (k < 0) { cur = -1; return sync(); }
    cur = k;
    if (no) no.textContent = String(k + 1).padStart(2, "0");
    if (label) label.textContent = items[k].querySelector(".sv__kind").textContent;
    sync();
  };
  items.forEach((it, i) => {
    const b = it.querySelector(".sv__btn");
    b.addEventListener("click", () => open(i, true));
    b.addEventListener("focus", () => fine && open(i));
    if (fine) it.addEventListener("mouseenter", () => open(i));
  });
  new IntersectionObserver((es) => es.forEach((e) => { inView = e.isIntersecting; sync(); }), { threshold: .15 }).observe(list.closest(".svc"));
})();
