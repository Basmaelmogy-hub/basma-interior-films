/* Motion values below are the ones published in the reference site's own data
   (createstudio.framer.media: appear-animation table, page transitions) so timing, easing,
   delays and travel distances match it. Engine: open-source Motion (motion.js). */
(() => {
  const M = window.Motion; if (!M || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const E = { nav: [.29, .84, .56, 1], hero: [.68, 0, .2, .89], line: [.55, .58, .34, 1.04], pop: [0, 1.2, .56, 1], sec: [.68, 0, .16, .97], soft: [.02, .79, .56, 1] };
  const tw = (delay, duration, ease) => ({ delay, duration, ease, type: "tween" });
  const sp = (delay, duration, bounce = .2) => ({ delay, duration, bounce, type: "spring" });
  const heavy = (delay) => ({ delay, type: "spring", stiffness: 100, mass: .3, damping: 27 });
  const REST = { opacity: 1, x: 0, y: 0, scale: 1 };
  const hold = (el, f) => { const o = f.opacity, x = f.x || 0, y = f.y || 0, sc = f.scale == null ? 1 : f.scale; if (o != null) el.style.opacity = o; if (x || y || sc !== 1) el.style.transform = "translate(" + x + "px," + y + "px) scale(" + sc + ")"; };
  const kf = (f) => { const k = {}; for (const p in f) k[p] = [f[p], REST[p]]; return k; };
  const put = hold;
  const run = (el, f, tr) => M.animate(el, kf(f), tr);
  const play = (el, f, tr) => { if (!el) return; hold(el, f); return run(el, f, tr); };
  const OP = .001;

  /* ---- page-load choreography (same ids/timings as the reference hero) ---- */
  play($(".bar"), { opacity: OP, y: -57 }, tw(.5, 1, E.nav));
  play($(".hero__bg"), { opacity: OP, scale: 1.3, y: 40 }, tw(0, 1, E.hero));
  $$(".hero__rail span").forEach((e) => play(e, { x: -30 }, tw(0, 1, E.line)));
  play($(".hero__kicker"), { opacity: OP }, sp(1.2, .6));
  play($(".hero__lead"), { opacity: OP, y: 80 }, tw(1, 2, E.pop));
  play($(".hero__count"), { opacity: OP }, tw(1, .6, E.pop));
  play($(".hero__word"), { opacity: OP, y: 140 }, heavy(.3));
  play($(".hero__foot > p"), { opacity: OP }, sp(.7, .4));
  play($(".hero__time"), { y: 40 }, tw(.6, 1, E.pop));
  $$(".hero__btns a").forEach((e, i) => play(e, { y: 70 }, tw(1 + i * .2, 1, E.pop)));
  play($(".reel"), { opacity: OP }, sp(1.3, .2, 0));
  play($(".hero__award"), { opacity: OP }, tw(.4, 1, E.soft));

  /* ---- scroll reveals (once, when ~20% in view) ---- */
  const jobs = [];
  const add = (sel, from, tr, after) => $$(sel).forEach((el, i) => { put(el, from); el.classList.add("fxr"); jobs.push([el, tr(i, el), from]); });
  add(".mono.spaced", { opacity: OP, scale: 1.14 }, () => tw(0, .5, E.sec));
  add(".proof__title,.proc__title,.why__title,.book__title,.studio__title,.more__head h2,.proc__big h3", { opacity: OP, y: 140 }, () => heavy(.3));
  add(".proof__lede,.proc__lede,.book__lede,.more__intro,.proc__big p,.studio__body p,.case__txt", { opacity: OP, y: 140 }, () => heavy(.5));
  add(".proof__lede i,.proc__lede i", { x: -100 }, () => tw(0, 1, E.line));
  add(".stats li", { opacity: OP }, () => tw(.8, .6, E.pop));
  add(".card,.bc,.step,.row,.book__list li,.studio__facts li,.why__item,.fmt", { opacity: OP, y: 40 }, (i, el) => sp(.2 + (([...el.parentElement.children].indexOf(el)) % 3) * .1, 1));
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const j = jobs.find((x) => x[0] === e.target); if (j) run(j[0], j[2], j[1]);
  }), { threshold: .2 });
  jobs.forEach(([el]) => io.observe(el));
})();
