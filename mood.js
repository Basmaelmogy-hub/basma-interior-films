/* =====================================================================
   Day / night mood switch — ported from basmaelmogy.com.
   The button in the top bar flips the site between night (default) and day.
   While it switches: the butterfly logo flaps, the neon ring draws itself in
   (to night) or powers down (to day), the signature writes itself, and a short
   piece of music plays (synthesised with Web Audio, no audio files).
   ===================================================================== */
(() => {
  const root = document.documentElement;
  const META = document.querySelector('meta[name="theme-color"]');
  const COLORS = { dark: "#0e0e10", light: "#f7f5ee" };
  const apply = (t) => { root.setAttribute("data-theme", t); if (META) META.setAttribute("content", COLORS[t]); };
  const save = (t) => { try { localStorage.setItem("mood", t); } catch (e) {} };
  const current = () => (root.getAttribute("data-theme") === "light" ? "light" : "dark");

  /* ---------------- music ---------------- */
  let ctx = null, noise = null, impulse = null;
  const getCtx = () => {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = ctx || new AC(); if (ctx.state === "suspended") ctx.resume(); return ctx;
  };
  const getNoise = (c) => {
    if (noise) return noise;
    noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return noise;
  };
  const getImpulse = (c) => {
    if (impulse) return impulse;
    const len = Math.floor(c.sampleRate * 2.6);
    impulse = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = impulse.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8); }
    return impulse;
  };
  const env = (g, t, peak, a, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
  function bell(B, f, t, peak, decay, warm) {
    const { c, dry, wet } = B;
    const partials = warm ? [[1, 1], [2, 0.18], [3, 0.05]] : [[1, 1], [2.76, 0.22], [5.4, 0.06]];
    const g = c.createGain(); env(g, t, peak, 0.008, decay);
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = warm ? 2600 : 7000;
    g.connect(lp); lp.connect(dry); lp.connect(wet);
    for (const [mul, amp] of partials) {
      const o = c.createOscillator(); o.type = "sine"; o.frequency.value = f * mul;
      const pg = c.createGain(); pg.gain.value = amp; o.connect(pg).connect(g); o.start(t); o.stop(t + decay + 0.1);
    }
  }
  function pad(B, freqs, t, dur, peak, cutoff) {
    const { c, dry, wet } = B;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + dur * 0.35);
    g.gain.setValueAtTime(peak, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const lp = c.createBiquadFilter(); lp.type = "lowpass";
    lp.frequency.setValueAtTime(cutoff * 0.5, t); lp.frequency.linearRampToValueAtTime(cutoff, t + dur * 0.5);
    g.connect(lp); lp.connect(dry); lp.connect(wet);
    for (const f of freqs) for (const cents of [-6, 6]) {
      const o = c.createOscillator(); o.type = "triangle"; o.frequency.value = f; o.detune.value = cents;
      const og = c.createGain(); og.gain.value = 1 / (freqs.length * 2); o.connect(og).connect(g); o.start(t); o.stop(t + dur + 0.1);
    }
  }
  function chirp(B, t, base) {
    const { c, dry, wet } = B;
    for (let k = 0; k < 2; k++) {
      const s = t + k * 0.11, o = c.createOscillator(); o.type = "sine";
      o.frequency.setValueAtTime(base, s); o.frequency.exponentialRampToValueAtTime(base * 1.45, s + 0.04); o.frequency.exponentialRampToValueAtTime(base * 1.1, s + 0.08);
      const g = c.createGain(); env(g, s, 0.05, 0.01, 0.08); o.connect(g); g.connect(dry); g.connect(wet); o.start(s); o.stop(s + 0.12);
    }
  }
  function neonOnSound(B, t, until) {
    const { c, dry, wet } = B;
    const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = 100;
    const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 380; bp.Q.value = 1.2;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    [[0, 0], [0.03, 0.09], [0.05, 0.02], [0.08, 0.1], [0.1, 0.04], [0.14, 0.08], [0.6, 0.035]].forEach(([dt, v]) => g.gain.linearRampToValueAtTime(v, t + dt));
    g.gain.setValueAtTime(0.035, until - 0.4); g.gain.linearRampToValueAtTime(0, until);
    o.connect(bp).connect(g); g.connect(dry); g.connect(wet); o.start(t); o.stop(until + 0.05);
    const s = c.createBufferSource(); s.buffer = getNoise(c);
    const hp = c.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 3500;
    const sg = c.createGain(); env(sg, t + 0.02, 0.12, 0.002, 0.06);
    s.connect(hp).connect(sg).connect(dry); s.start(t + 0.02, Math.random()); s.stop(t + 0.12);
  }
  function neonOffSound(B, t) {
    const { c, dry, wet } = B;
    const o = c.createOscillator(); o.type = "sawtooth";
    o.frequency.setValueAtTime(100, t); o.frequency.setValueAtTime(100, t + 0.3); o.frequency.exponentialRampToValueAtTime(32, t + 0.65);
    const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 340; bp.Q.value = 1;
    const g = c.createGain(); g.gain.setValueAtTime(0.06, t - 0.2);
    [[0, 0.06], [0.06, 0.015], [0.12, 0.07], [0.2, 0.01], [0.27, 0.05], [0.38, 0.03], [0.65, 0]].forEach(([dt, v]) => g.gain.linearRampToValueAtTime(v, t + dt));
    o.connect(bp).connect(g); g.connect(dry); g.connect(wet); o.start(t - 0.2); o.stop(t + 0.7);
    const s = c.createBufferSource(); s.buffer = getNoise(c);
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1800;
    const sg = c.createGain(); env(sg, t + 0.38, 0.1, 0.002, 0.05);
    s.connect(lp).connect(sg).connect(dry); s.start(t + 0.38, Math.random()); s.stop(t + 0.48);
  }
  function daybreak(B, t, length) {
    pad(B, [261.63, 329.63, 392, 493.88, 587.33], t, length + 0.6, 0.11, 2200);
    [[0.1, 523.25], [0.28, 659.25], [0.46, 783.99], [0.64, 880], [0.82, 1046.5], [1.05, 1318.5], [1.5, 1567.98], [1.9, 1318.5]]
      .forEach(([dt, f], i) => bell(B, f, t + dt, 0.11 - i * 0.006, 1.3));
    [1046.5, 1318.5, 1567.98].forEach((f) => bell(B, f, t + 2.25, 0.045, 1.8));
    chirp(B, t + 1.2, 3000); chirp(B, t + 1.62, 3400); chirp(B, t + 2.4, 2800);
  }
  function dusk(B, t, length) {
    pad(B, [110, 164.81, 196, 246.94, 261.63], t, length + 0.8, 0.13, 900);
    [[0.15, 659.25], [0.5, 523.25], [0.85, 440], [1.2, 392], [1.62, 329.63]].forEach(([dt, f], i) => bell(B, f, t + dt, 0.12 - i * 0.008, 1.8, true));
    [220, 261.63, 329.63].forEach((f) => bell(B, f, t + 2.1, 0.05, 2.2, true));
  }
  function playSound(toDark, neonAt, length) {
    const c = getCtx(); if (!c) return () => {};
    const master = c.createGain(); master.gain.value = 0.65; master.connect(c.destination);
    const verb = c.createConvolver(); verb.buffer = getImpulse(c);
    const wetG = c.createGain(); wetG.gain.value = 0.45; verb.connect(wetG).connect(master);
    const B = { c, dry: master, wet: verb };
    const now = c.currentTime + 0.03;
    if (toDark) { dusk(B, now, length); neonOnSound(B, now + neonAt, now + length); }
    else { daybreak(B, now, length); neonOffSound(B, now + neonAt); }
    let stopped = false;
    return () => {
      if (stopped) return; stopped = true;
      const t = c.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t);
      master.gain.linearRampToValueAtTime(0, t + 0.9); setTimeout(() => master.disconnect(), 1000);
    };
  }

  /* ---------------- timeline helpers ---------------- */
  const bez = (x1, y1, x2, y2) => {
    const A = (a, b) => 1 - 3 * b + 3 * a, Bq = (a, b) => 3 * b - 6 * a, C = (a) => 3 * a;
    const calc = (t, a, b) => ((A(a, b) * t + Bq(a, b)) * t + C(a)) * t;
    const slope = (t, a, b) => 3 * A(a, b) * t * t + 2 * Bq(a, b) * t + C(a);
    return (x) => {
      if (x <= 0) return 0; if (x >= 1) return 1;
      let t = x; for (let i = 0; i < 8; i++) { const s = slope(t, x1, x2); if (Math.abs(s) < 1e-6) break; t -= (calc(t, x1, x2) - x) / s; }
      t = Math.min(1, Math.max(0, t)); return calc(t, y1, y2);
    };
  };
  const LIN = (x) => x;
  /* value of a keyframe track at time t (seconds); times are absolute seconds */
  const kf = (values, times, eases, t) => {
    if (t <= times[0]) return values[0];
    for (let i = 1; i < times.length; i++) {
      if (t <= times[i]) { const span = times[i] - times[i - 1]; const p = span > 0 ? (t - times[i - 1]) / span : 1; const e = (eases && eases[i - 1]) || LIN; return values[i - 1] + (values[i] - values[i - 1]) * e(p); }
    }
    return values[values.length - 1];
  };

  /* ---------------- butterfly timeline (same numbers as the original) ---------------- */
  const BEATS = [
    { start: 0.55, dur: 0.42, amp: 74, over: -9 }, { start: 0.97, dur: 0.36, amp: 66, over: -7 }, { start: 1.33, dur: 0.44, amp: 77, over: -10 },
    { start: 1.84, dur: 0.18, amp: 16, over: -3 }, { start: 2.02, dur: 0.18, amp: 11, over: -2 }, { start: 2.24, dur: 0.5, amp: 56, over: -6 },
  ];
  const T = { ringStart: 0.15, ringDuration: 1.05, commitAt: BEATS[0].start + BEATS[0].dur * 0.4, exitAt: 3.05, total: 3.55 };
  const NEON_OFF_AT = T.commitAt - 0.15;
  const SMOOTH = bez(0.45, 0, 0.25, 1), FOLD = bez(0.32, 0, 0.12, 1), OPEN = bez(0.45, 0, 0.55, 1), SETTLE = bez(0.3, 0, 0.3, 1), HOLD = LIN;
  const track = (map, lag = 0) => {
    const v = [0], t = [0], e = [];
    for (const b of BEATS) { const m = map(b), s0 = b.start + lag; v.push(0, m.fold, m.over, 0); t.push(s0, s0 + b.dur * 0.4, s0 + b.dur * 0.78, s0 + b.dur); e.push(HOLD, FOLD, OPEN, SETTLE); }
    v.push(0); t.push(T.total); e.push(HOLD); return { v, t, e };
  };
  const flapT = track((b) => ({ fold: b.amp, over: b.over }));
  const lagT = track((b) => ({ fold: -7 * (b.amp / 74), over: 2 * (b.amp / 74) }), 0.06);
  const liftT = track((b) => ({ fold: -6 * (b.amp / 74), over: 1.5 * (b.amp / 74) }), 0.04);
  const farT = track((b) => ({ fold: -0.9 * b.amp, over: -0.9 * b.over }), 0.03);
  const HINGE = "0.54, 0.84, 0", KNOT = "45.94% 49.07%", FAR_REST = "rotate(-17deg) scale(0.93)";
  const RING_PATH = "M322 172 C335 162 374 126 400 110 C426 94 450 86 480 76 C510 66 545 58 580 53 C615 48 653 46 690 47 C727 48 768 55 800 62 C832 69 853 77 880 88 C907 99 933 110 960 128 C987 146 1017 171 1040 195 C1063 219 1082 241 1098 270 C1114 299 1128 337 1136 370 C1144 403 1150 435 1148 470 C1146 505 1138 545 1126 580 C1114 615 1097 648 1078 680 C1059 712 1036 742 1012 770 C988 798 963 824 936 845 C909 866 879 882 852 895 C825 908 785 917 772 921";
  const NEON_PAD = 120;
  const L = { ring: "mood/butterfly-ring.webp", body: "mood/butterfly-body.webp", wing: "mood/butterfly-wing.webp", neonBack: "mood/butterfly-neon-back.webp", neonFront: "mood/butterfly-neon-front.webp" };
  const SIG = { dark: "mood/signature-dark.webp", light: "mood/signature-light.webp" };
  const SIGN = { start: 1.0, firstEnd: 1.68, secondStart: 1.82, end: 2.62 }, SPLIT = 0.4554;
  const PEN_Y = [0.5, 0.615, 0.525, 0.422, 0.287, 0.393, 0.631, 0.508, 0.426, 0.34, 0.463, 0.234, 0.598, 0.324, 0.406, 0.471, 0.443, 0.406, 0.398, 0.402, 0.426, 0.426, 0.566, 0.516, 0.471, 0.43, 0.447, 0.504, 0.504, 0.504, 0.504, 0.574, 0.443, 0.283, 0.197, 0.32, 0.541, 0.488, 0.475, 0.336, 0.23, 0.475, 0.406, 0.43, 0.373, 0.463, 0.52, 0.504, 0.377, 0.48, 0.41, 0.459, 0.365, 0.533, 0.525, 0.766, 0.648, 0.611, 0.508, 0.389, 0.463, 0.434, 0.434, 0.434];
  const penY = (v) => { const f = Math.min(Math.max(v, 0), 1) * (PEN_Y.length - 1), i = Math.floor(f), t = f - i; return PEN_Y[i] * (1 - t) + PEN_Y[Math.min(i + 1, PEN_Y.length - 1)] * t; };
  const SPARKS = [{ x: 64, y: 14, dx: 30, dy: -60, s: 1, d: 0 }, { x: 82, y: 6, dx: 70, dy: -40, s: 0.7, d: 0.05 }, { x: 92, y: 22, dx: 80, dy: 10, s: 0.9, d: 0.1 }, { x: 74, y: 34, dx: 60, dy: 40, s: 0.6, d: 0.02 }, { x: 58, y: 28, dx: -20, dy: -70, s: 0.8, d: 0.12 }, { x: 86, y: 40, dx: 50, dy: 70, s: 0.7, d: 0.08 }, { x: 70, y: 20, dx: 10, dy: -90, s: 0.5, d: 0.15 }, { x: 52, y: 44, dx: -50, dy: 20, s: 0.6, d: 0.06 }];

  /* preload + decode the layers so the logo paints on the first frame */
  let ready = null; const keep = [];
  const preload = () => (ready = ready || Promise.all([...Object.values(L), SIG.dark, SIG.light].map((src) => { const im = new Image(); im.decoding = "async"; im.src = src; keep.push(im); return im.decode().catch(() => {}); })));
  const readyOr = (ms) => Promise.race([preload(), new Promise((r) => setTimeout(r, ms))]);

  function overlay(toDark, onCommit, onDone) {
    const ns = "http://www.w3.org/2000/svg";
    const el = document.createElement("div");
    el.className = "mood" + (toDark ? " mood--dark" : " mood--light");
    el.setAttribute("aria-hidden", "true");
    const pad2 = NEON_PAD * 2, W = 1280 + pad2, H = 966 + pad2;
    const stack = (id, list) => list.map((m) => `<path class="mr-${id}" d="${RING_PATH}" fill="none" stroke="#fff" stroke-opacity="${m[1]}" stroke-width="${m[0]}" stroke-linecap="round"/>`).join("");
    el.innerHTML = `<div class="mood__inner">
      <div class="mood__logo">
        <div class="mood__light"></div>
        <div class="mood__wig"><div class="mood__lift">
          <svg class="mood__layer" viewBox="0 0 1280 966" style="overflow:visible">
            <defs>
              <mask id="mwide" maskUnits="userSpaceOnUse" x="${-NEON_PAD}" y="${-NEON_PAD}" width="${W}" height="${H}">${stack("w", [[250, .22], [205, .3], [165, .45], [125, .7], [90, 1]])}</mask>
              <mask id="mnarrow" maskUnits="userSpaceOnUse" x="${-NEON_PAD}" y="${-NEON_PAD}" width="${W}" height="${H}">${stack("n", [[110, .4], [80, 1]])}</mask>
            </defs>
            <g mask="url(#mwide)" class="mood__neon"><image href="${L.neonBack}" x="${-NEON_PAD}" y="${-NEON_PAD}" width="${W}" height="${H}"/></g>
            <g mask="url(#mnarrow)"><image href="${L.ring}" width="1280" height="966"/></g>
            <g mask="url(#mnarrow)" class="mood__neon"><image href="${L.neonFront}" x="${-NEON_PAD}" y="${-NEON_PAD}" width="${W}" height="${H}"/></g>
            ${toDark ? `<g class="mood__tip">${[[54, "#ffcf7a", .18, .05], [30, "#ff9ef0", .45, .04], [13, "#ffffff", 1, .025]].map((t) => `<path class="mt" data-len="${t[3]}" d="${RING_PATH}" fill="none" stroke="${t[1]}" stroke-opacity="${t[2]}" stroke-width="${t[0]}" stroke-linecap="round"/>`).join("")}</g>` : ""}
          </svg>
          <div class="mood__far"><img src="${L.wing}" alt="" class="mood__layer" style="filter:brightness(.72) saturate(1.15)"></div>
          <img src="${L.body}" alt="" class="mood__layer">
          <div class="mood__lag"><div class="mood__wing"><img src="${L.wing}" alt="" class="mood__layer"></div></div>
          ${SPARKS.map((p, i) => `<span class="mood__spark" style="left:${p.x}%;top:${p.y}%;color:${i % 2 ? "#f2b9ff" : "#ffe6a8"}">✦</span>`).join("")}
        </div></div>
      </div>
      <div class="mood__sig"><div class="mood__ink"><img src="${toDark ? SIG.dark : SIG.light}" alt=""></div><span class="mood__pen"></span></div>
    </div>`;
    document.body.appendChild(el);
    const q = (s) => el.querySelector(s), qa = (s) => [...el.querySelectorAll(s)];
    const logo = q(".mood__logo"), wig = q(".mood__wig"), lift = q(".mood__lift"), far = q(".mood__far"), lag = q(".mood__lag"), wing = q(".mood__wing");
    const neons = qa(".mood__neon"), ink = q(".mood__ink"), pen = q(".mood__pen"), sparks = qa(".mood__spark");
    [far, lag, wing].forEach((n) => (n.style.transformOrigin = KNOT));
    const ringPaths = qa(".mr-w,.mr-n"), tips = qa(".mt");
    const RL = ringPaths[0].getTotalLength();
    ringPaths.forEach((p) => { p.style.strokeDasharray = `${RL} ${RL}`; });
    tips.forEach((p) => { const seg = RL * +p.dataset.len; p.style.strokeDasharray = `${seg} ${RL}`; });

    let committed = false, finished = false, raf = 0;
    const commit = () => { if (!committed) { committed = true; onCommit(); } };
    const finish = () => { if (finished) return; finished = true; cancelAnimationFrame(raf); commit(); el.remove(); removeEventListener("keydown", onKey); onDone(); };
    const onKey = (e) => { if (e.key === "Escape") finish(); };
    addEventListener("keydown", onKey);
    el.addEventListener("click", (e) => { if (!e.target.closest(".mood__inner")) finish(); });

    const t0 = performance.now();
    const frame = (now) => {
      const t = (now - t0) / 1000;
      if (t >= T.commitAt) commit();
      if (t >= T.total) return finish();
      el.style.opacity = kf([0, 1, 1, 0], [0, 0.07 * T.total, T.exitAt, T.total], [SMOOTH, LIN, SMOOTH], t);
      const sc = kf([0.9, 1, 1, 1.04], [0, 0.18 * T.total, 0.8 * T.total, T.total], [SMOOTH, SMOOTH, SMOOTH], t);
      const ty = kf([16, 0, -8, -14], [0, 0.18 * T.total, 0.8 * T.total, T.total], [SMOOTH, SMOOTH, SMOOTH], t);
      logo.style.opacity = Math.min(1, t / 0.35);
      logo.style.transform = `translateY(${ty}px) scale(${sc})`;
      wig.style.transform = `translate(${(2.8 * (Math.sin(t * 1.9) + 0.6 * Math.sin(t * 3.3 + 1.3) + 0.3 * Math.sin(t * 5.1 + 0.4))) / 1.9}px,${(2.4 * (Math.sin(t * 1.5 + 0.7) + 0.5 * Math.sin(t * 3.7 + 2.1) + 0.3 * Math.sin(t * 4.6 + 1.1))) / 1.8}px) rotate(${(1.1 * (Math.sin(t * 1.2 + 0.3) + 0.5 * Math.sin(t * 2.6 + 1.7))) / 1.5}deg)`;
      lift.style.transform = `translateY(${kf(liftT.v, liftT.t, liftT.e, t)}px)`;
      wing.style.transform = `perspective(1100px) rotate3d(${HINGE}, ${kf(flapT.v, flapT.t, flapT.e, t)}deg)`;
      far.style.transform = `${FAR_REST} perspective(1100px) rotate3d(${HINGE}, ${kf(farT.v, farT.t, farT.e, t)}deg)`;
      lag.style.transform = `rotate(${kf(lagT.v, lagT.t, lagT.e, t)}deg)`;
      /* ring: draws itself in (to night) or is already lit (to day) */
      const drawn = toDark ? SMOOTH(Math.min(1, Math.max(0, (t - T.ringStart) / T.ringDuration))) : 1;
      ringPaths.forEach((p) => (p.style.strokeDashoffset = RL * (1 - drawn)));
      /* neon */
      let nOp;
      if (toDark) { const d = T.exitAt - T.ringStart; nOp = t < T.ringStart ? 0 : kf([0, 1, 0.3, 1, 0.6, 1, 1, 0.82, 1], [0, 0.03, 0.05, 0.08, 0.1, 0.13, 0.5, 0.75, 1].map((x) => T.ringStart + x * d), null, t); }
      else nOp = kf([0, 1, 1, 0.35, 0.95, 0.15, 0.7, 0.05, 0, 0], [0, 0.25, NEON_OFF_AT, NEON_OFF_AT + 0.06, NEON_OFF_AT + 0.12, NEON_OFF_AT + 0.2, NEON_OFF_AT + 0.27, NEON_OFF_AT + 0.38, NEON_OFF_AT + 0.5, T.total], null, t);
      neons.forEach((g) => (g.style.opacity = nOp));
      /* bright tip racing ahead of the line (to night only) */
      if (tips.length) {
        const dp = Math.min(1, Math.max(0, (t - T.ringStart) / T.ringDuration));
        q(".mood__tip").style.opacity = kf([0, 1, 1, 0], [0, 0.06, 0.88, 1], null, dp);
        tips.forEach((p) => { const len = +p.dataset.len; p.style.strokeDashoffset = -RL * (1 - len) * SMOOTH(dp); });
      }
      /* sparkles burst as the colours change */
      sparks.forEach((s, i) => {
        const p = SPARKS[i], st = T.commitAt - 0.1 + p.d, u = (t - st) / 1.1;
        if (u <= 0 || u >= 1) { s.style.opacity = 0; return; }
        const e = 1 - Math.pow(1 - u, 2);
        s.style.opacity = u < 0.5 ? u * 2 : (1 - u) * 2;
        const scl = (u < 0.5 ? u * 2 : (1 - u) * 2) * p.s * 1.4;
        s.style.transform = `translate(${p.dx * e}px,${p.dy * e}px) scale(${scl}) rotate(${90 * e}deg)`;
      });
      /* signature writes itself, with a glowing pen tip */
      const v = kf([0, 0, SPLIT, SPLIT, 1], [0, SIGN.start, SIGN.firstEnd, SIGN.secondStart, SIGN.end], [LIN, bez(0.35, 0.1, 0.4, 1), LIN, bez(0.3, 0.05, 0.35, 1)], t);
      const pp = v * 104 - 2;
      const m = `linear-gradient(100deg,#000 ${pp}%,rgba(0,0,0,.35) ${pp + 1.5}%,transparent ${pp + 3}%)`;
      ink.style.maskImage = m; ink.style.webkitMaskImage = m;
      pen.style.left = v * 100 + "%"; pen.style.top = penY(v) * 100 + "%";
      const col = v < SPLIT ? (toDark ? "rgba(255,226,180,.95)" : "rgba(214,150,50,.95)") : "rgba(196,120,255,.95)";
      pen.style.background = col; pen.style.boxShadow = `0 0 10px 3px ${col}, 0 0 22px 6px ${col.replace(".95", ".35")}`;
      const pe = SIGN.end + 0.15;
      pen.style.opacity = kf([0, 0, 1, 1, 0.2, 1, 1, 0], [0, SIGN.start, SIGN.start + 0.05, SIGN.firstEnd, (SIGN.firstEnd + SIGN.secondStart) / 2, SIGN.secondStart, SIGN.end, pe], null, t);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  }

  /* ---------------- the toggle button ---------------- */
  const btn = document.getElementById("moodBtn");
  if (!btn) return;
  const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1500));
  idle(() => preload(), { timeout: 2500 });
  btn.addEventListener("pointerenter", preload); btn.addEventListener("focus", preload);
  let busy = false;
  btn.addEventListener("click", async () => {
    if (busy) return;
    const next = current() === "light" ? "dark" : "light";
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { apply(next); save(next); return; }
    busy = true;
    getCtx(); /* inside the click, so the browser allows audio */
    await readyOr(4000);
    const toDark = next === "dark";
    const stop = playSound(toDark, toDark ? T.ringStart : NEON_OFF_AT, T.total);
    overlay(toDark, () => { apply(next); save(next); }, () => { stop(); busy = false; });
  });
})();
