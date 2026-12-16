/* Loader: a starfield of video colour bars → PRESS START → pulled in to light speed → release,
 * and the landing page opens from the centre of the tunnel.
 *
 * Standby: the "stars" are tiny bars in Premiere Pro's original label colours plus Claude's Clay,
 * slowly turning.
 * Start (any key, click, tap or wheel; or by itself 6 s after the page is ready): pulled in, the
 * view draws toward the vanishing point while speed builds, and every star glides out into a
 * left or right stream of horizontal light (2001 Star Gate slit-scan walls). Release (after
 * Codrops' Hyperspeed: speed and field of view ease back): the view springs back, the walls
 * burst past and dim, and the landing page opens from the vanishing point.
 *
 * Plays once per browser session (add ?intro to the URL to see it again).
 * Reduced motion: no jump; the intro fades out as soon as the page is ready.
 * Self-contained: everything is ldr-prefixed; the only global is window.Loader. */
(function () {
  'use strict';

  const root = document.documentElement;
  const SEEN_KEY = 'ldr-seen';
  const SOUND_KEY = 'ldr-sound';
  const forced = /[?&]intro\b/.test(location.search);
  // outro: 'j' = the page opens through a widening horizontal slit; 'k' = a shockwave ring
  // bursts out and the page shows where it has passed. Choose with ?outro=j or ?outro=k.
  const OUTRO = ((location.search.match(/[?&]outro=([jk])\b/) || [])[1]) || 'j';
  let seen = false;
  try { seen = sessionStorage.getItem(SEEN_KEY) === '1'; } catch (e) { /* storage blocked */ }
  if (seen && !forced) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = window.matchMedia('(hover: none)').matches;

  // Video colour blocks: Premiere Pro's original label colours + Claude "Clay" (weighted a little higher)
  const PALETTE = [
    '#A690E0', // Violet
    '#729ACC', // Iris
    '#29D698', // Caribbean
    '#E384E3', // Lavender
    '#2FBFDE', // Cerulean
    '#51B858', // Forest
    '#F76FA4', // Rose
    '#EDA63B', // Mango
    '#D97757', // Claude Clay
    '#D97757',
  ];
  // the light walls split by temperature, like Hyperspeed's two lanes of lights
  const WARM = ['#D97757', '#D97757', '#EDA63B', '#F76FA4', '#E384E3']; // left: Clay, Mango, Rose, Lavender
  const COOL = ['#729ACC', '#2FBFDE', '#29D698', '#A690E0', '#51B858']; // right: Iris, Cerulean, Caribbean, Violet, Forest

  const T = {
    autoStart: 6000, // ms after ready with no input
    charge: 900,     // pulled in: the view draws toward the centre, stars glide into the side streams
    jump: 1400,      // light speed
    release: 1300,   // the view springs back, speed falls away, the landing page opens from the centre
    readyCap: 1500,  // after DOMContentLoaded, wait at most this long for the fonts
    maxWait: 1200,   // after the jump, wait at most this long for the page, then release anyway
  };

  root.classList.add('ldr-on');

  // ---------- markup ----------
  const el = document.createElement('div');
  el.id = 'ldr';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', 'Intro');
  el.innerHTML =
    '<canvas aria-hidden="true"></canvas>' +
    '<div class="ldr-vignette" aria-hidden="true"></div>' +
    '<div class="ldr-grain" aria-hidden="true"></div>' +
    '<div class="ldr-bar ldr-bar-t" aria-hidden="true"></div>' +
    '<div class="ldr-bar ldr-bar-b" aria-hidden="true"></div>' +
    '<div class="ldr-hud ldr-tl" aria-hidden="true"><span class="ldr-dot"></span>Arun · Edit Bay</div>' +
    '<div class="ldr-hud ldr-bl" aria-live="polite"><span class="ldr-status">Loading</span></div>' +
    '<button type="button" class="ldr-hud ldr-tr ldr-btn ldr-skip">Skip</button>' +
    '<button type="button" class="ldr-hud ldr-br ldr-btn ldr-sound" aria-pressed="false">Sound off</button>' +
    '<button type="button" class="ldr-start">' + (touch ? 'Tap to start' : 'Press start') + '</button>';

  const canvas = el.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const statusEl = el.querySelector('.ldr-status');
  const startBtn = el.querySelector('.ldr-start');
  const skipBtn = el.querySelector('.ldr-skip');
  const soundBtn = el.querySelector('.ldr-sound');

  // canvas state (declared up front: the reduced-motion path draws one static frame)
  let W = 0, H = 0, DPR = 1, CX = 0, CY = 0, FOCAL = 0;
  let parts = [];
  // offscreen scene buffer keeps trails separate from bloom so glow never feeds back and smears
  const scene = document.createElement('canvas');
  const sctx = scene.getContext('2d');
  // bloom: a softer copy of the crisp scene, scaled back up additively = glow without feedback loss
  const bloom = document.createElement('canvas');
  const bctx = bloom.getContext('2d');
  let roll = 0;

  function mount() {
    if (finished) return;
    document.body.prepend(el);
    // no auto-focus: any key starts it anyway, and Tab reaches Skip / Sound / Press start
  }

  // ---------- state ----------
  let phase = 'standby'; // standby → charge → jump → done
  let phaseAt = 0;
  let ready = false;
  let finished = false;
  let jumpDone = false;
  let braking = false;
  let soundOn = false;
  try { soundOn = localStorage.getItem(SOUND_KEY) === '1'; } catch (e) { /* ignore */ }
  setSoundLabel();

  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount, { once: true });

  function markReady() {
    if (ready) return;
    ready = true;
    statusEl.textContent = 'Ready';
    if (reduce) { finish(true); return; }
    if (jumpDone) cutNow(); // the jump was waiting for the page
    // nobody pressed anything: start by itself (?intro=go starts at once, for testing)
    setTimeout(start, /[?&]intro=go\b/.test(location.search) ? 0 : T.autoStart);
  }
  // ready = the page's structure plus its fonts; images and other files can keep loading behind the
  // intro (waiting for the full 'load' kept the jump cruising for seconds, which looked like a loop)
  function whenDomReady() {
    const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.race([fonts, new Promise((r) => setTimeout(r, T.readyCap))]).then(markReady, markReady);
  }
  if (document.readyState !== 'loading') whenDomReady();
  else document.addEventListener('DOMContentLoaded', whenDomReady, { once: true });
  window.addEventListener('load', markReady, { once: true });

  // ---------- input ----------
  function start() {
    if (phase !== 'standby' || finished) return;
    phase = 'charge';
    phaseAt = performance.now();
    el.classList.add('ldr-go');
    // the sky only reaches down to depth 0.3; fill the space in front with fading-in lights so
    // they arrive evenly instead of in one wave followed by a gap
    for (const p of parts) if (Math.random() < 0.3) { p.z = 0.05 + Math.random() * 0.25; p.age = 0; }
    if (soundOn) playWhoosh();
    // phases run on timers (not animation frames), so the hand-over always happens
    setTimeout(() => {
      if (finished) return;
      phase = 'jump';
      phaseAt = performance.now();
    }, T.charge);
    setTimeout(() => {
      jumpDone = true;
      if (ready) cutNow(); // otherwise markReady() releases as soon as the page is ready…
      else setTimeout(cutNow, T.maxWait); // …but never cruise for long: release anyway
    }, T.charge + T.jump);
  }

  // release: the view springs back, the walls burst past, and the landing page opens from the
  // centre of the tunnel (an iris on the vanishing point) while the hero settles in underneath
  function cutNow() {
    if (finished || braking) return;
    braking = true;
    phase = 'release';
    phaseAt = performance.now();
    if (OUTRO === 'k') {
      el.style.setProperty('--ldr-r', '0px');
      el.classList.add('ldr-iris');
    } else {
      el.style.setProperty('--ldr-h', '0px');
      el.classList.add('ldr-slit');
    }
    root.classList.add('ldr-arrive');
    setTimeout(() => root.classList.remove('ldr-arrive'), T.release + 1700);
    setTimeout(() => finish(true), T.release); // 'true': the arrival is already running
  }

  function block(e) {
    if (finished) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!reduce) start();
  }
  function onKey(e) {
    if (finished) return;
    if (e.key === 'Tab' || e.key === 'Shift' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target === skipBtn || e.target === soundBtn) return; // let Enter/Space press them
    if (e.key === 'Escape') { e.preventDefault(); finish(true); return; }
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!reduce) start();
  }
  // capture on window: runs before the page's smooth scroll (Lenis) and stops it scrolling behind
  window.addEventListener('wheel', block, { capture: true, passive: false });
  window.addEventListener('touchmove', block, { capture: true, passive: false });
  window.addEventListener('keydown', onKey, { capture: true });
  startBtn.addEventListener('click', () => start());
  el.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) start(); });
  skipBtn.addEventListener('click', () => finish(true));
  soundBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    try { localStorage.setItem(SOUND_KEY, soundOn ? '1' : '0'); } catch (e) { /* ignore */ }
    setSoundLabel();
  });
  function setSoundLabel() {
    soundBtn.textContent = soundOn ? 'Sound on' : 'Sound off';
    soundBtn.setAttribute('aria-pressed', String(soundOn));
  }

  // ---------- finish (hard cut) ----------
  function finish(skipped) {
    if (finished) return;
    finished = true;
    phase = 'done';
    try { sessionStorage.setItem(SEEN_KEY, '1'); } catch (e) { /* ignore */ }
    window.removeEventListener('wheel', block, { capture: true });
    window.removeEventListener('touchmove', block, { capture: true });
    window.removeEventListener('keydown', onKey, { capture: true });

    window.scrollTo(0, 0);
    if (window.lenis) { window.lenis.scrollTo(0, { immediate: true }); window.lenis.start(); }

    const cut = () => {
      el.remove();
      root.classList.remove('ldr-on');
      if (skipped || reduce) return; // the arrival plays only after the full jump
      root.classList.add('ldr-arrive');
      setTimeout(() => root.classList.remove('ldr-arrive'), 1700);
    };
    if (reduce) {
      el.classList.add('ldr-fade');
      setTimeout(cut, 420);
    } else {
      cut();
    }
    // focus was on our (now removed) buttons: hand it back to the page
    if (document.activeElement && el.contains(document.activeElement)) document.activeElement.blur();
  }

  window.Loader = { start, skip: () => finish(true) };

  if (reduce) {
    // static frame only; finish() runs on ready
    resize();
    drawStatic();
    window.addEventListener('resize', () => { resize(); drawStatic(); });
    return;
  }

  // ---------- particles ----------
  // Every particle has two places: a star in the sky (perspective in every direction) and a spot on
  // a light wall (2001 slit-scan style: perspective sideways only, streaming out to the left or
  // right from a band at the horizon). A single blend value w (0 = sky, 1 = walls) moves them all
  // between the two, so the stars glide into the side streams instead of popping.
  function count() {
    return Math.max(200, Math.min(700, Math.round((W * H) / 2000)));
  }

  function spawn(p, far) {
    p.x = (Math.random() * 2 - 1) * 1.5;
    p.y = (Math.random() * 2 - 1) * 1.0;
    p.side = p.x < 0 ? -1 : 1;                   // a star on the left joins the left wall
    p.a = 0.03 + Math.random() * 0.3;            // the wall's distance from the centre line
    p.v = Math.max(-0.92, Math.min(0.92, p.y * 0.9 + (Math.random() - 0.5) * 0.2)); // height on the wall
    // far respawns get a random depth, so streaks never travel in batches (that read as a pulse/loop)
    p.z = far ? 0.5 + Math.random() * 0.5 : 0.3 + Math.random() * 0.7;
    p.age = far ? 0 : 1;                         // seconds since spawn, for a gentle fade-in
    p.color = PALETTE[(Math.random() * PALETTE.length) | 0];
    const lane = p.side < 0 ? WARM : COOL;
    p.wcol = lane[(Math.random() * lane.length) | 0];
    p.dot = Math.random() < 0.3;                 // ~30% plain white stars for depth
    p.size = 0.6 + Math.random() * 1.1;
    p.tw = Math.random() * Math.PI * 2;          // twinkle phase
    return p;
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    scene.width = canvas.width;
    scene.height = canvas.height;
    sctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    sctx.fillStyle = '#02030a';
    sctx.fillRect(0, 0, W, H);
    CX = W / 2;
    CY = H / 2;
    FOCAL = Math.max(W, H) * 0.5;
    bloom.width = Math.max(1, Math.round(canvas.width / 3));
    bloom.height = Math.max(1, Math.round(canvas.height / 3));
    const n = count();
    while (parts.length < n) parts.push(spawn({}, false));
    parts.length = n;
  }

  // ---------- drawing ----------
  // F: focal length × the field-of-view factor (smaller = wider view = everything drawn in)
  function place(p, z, w, rot, F) {
    const c = Math.cos(rot), s = Math.sin(rot);
    const fx = CX + ((p.x * c - p.y * s) / z) * F;
    const fy = CY + ((p.x * s + p.y * c) / z) * F;
    const off = (p.a / z) * F * 0.85;
    const open = 0.18 + 0.82 * Math.min(1, off / (W * 0.5));
    const wx = CX + p.side * off;
    const wy = CY + p.v * (H * 0.5) * open;
    return [fx + (wx - fx) * w, fy + (wy - fy) * w];
  }

  function bar(c, x, y, w, h, color, alpha) {
    c.globalAlpha = alpha;
    c.fillStyle = color;
    c.fillRect(x - w / 2, y - h / 2, w, h);
  }

  // a star: a tiny bar that twinkles, with a faint halo
  function star(c, p, sx, sy, z, a) {
    const s = Math.min(5, (p.size / z) * 1.25);
    if (p.dot) bar(c, sx, sy, Math.max(1.2, s * 0.55), Math.max(1.2, s * 0.55), '#eef3ff', Math.min(1, a * 1.1));
    else {
      const w = Math.max(1.6, s * 1.6), h = Math.max(1.2, s * 0.55);
      bar(c, sx, sy, w * 2.2, h * 2.2, p.color, a * 0.12);
      bar(c, sx, sy, w, h, p.color, Math.min(1, a * 1.15));
    }
  }

  function walls(amount, t) {
    // soft colour along the left and right edges while the walls are up
    if (amount <= 0.01) return;
    const w = W * 0.4;
    for (const side of [-1, 1]) {
      const x0 = side < 0 ? 0 : W;
      const g = ctx.createLinearGradient(x0, 0, x0 - side * w, 0);
      g.addColorStop(0, side < 0 ? '#D97757' : '#729ACC'); // steady: Clay on the left, Iris on the right
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.16 * amount;
      ctx.fillStyle = g;
      ctx.fillRect(side < 0 ? 0 : W - w, 0, w, H);
    }
  }

  function drawStatic() {
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#02030a';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (const p of parts) {
      const [sx, sy] = place(p, p.z, 0, 0, FOCAL);
      star(ctx, p, sx, sy, p.z, 0.85);
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  // ---------- easing ----------
  const smooth = (k) => k * k * (3 - 2 * k);
  const easeInCubic = (k) => k * k * k;
  const easeOutBack = (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  // frame-rate independent approach, as in Hyperspeed's lerp(current, target, coefficient)
  const approach = (cur, target, rate, dt) => cur + (target - cur) * (1 - Math.exp(-rate * dt));

  // ---------- loop ----------
  let last = performance.now();
  let rot = 0;
  let speed = 0.018;
  let fov = 1;      // field-of-view factor
  let w = 0;        // sky → walls blend
  let releaseFrom = { fov: 0.6, w: 1 };

  function frame() {
    const now = performance.now();
    if (finished) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const pt = now - phaseAt;

    let targetSpeed = 0.018, rate = 3, wallAmt = 0, trail = 1, shockR = -1, shockK = 0;
    // One continuous move from start to release (no zoom in-then-out, no snap): the view draws
    // in gently and holds; speed builds on a single curve across the pull and the jump.
    if (phase === 'charge' || phase === 'jump') {
      const t = phase === 'charge' ? pt : T.charge + pt;          // time since start
      const k = Math.min(1, t / (T.charge + T.jump));             // 0 → 1 over pull + jump
      const kc = Math.min(1, t / T.charge);                       // 0 → 1 over the pull
      w = smooth(kc);
      fov = 1 - 0.16 * smooth(Math.min(1, t / (T.charge + T.jump * 0.5)));
      targetSpeed = 0.05 + 5.2 * Math.pow(k, 1.6);
      rate = 4;
      wallAmt = w;
      trail = 1 - 0.14 * w;
      releaseFrom = { fov, w };
    } else if (phase === 'release') {
      // release: the view eases back out, speed falls away, the walls dim
      const k = Math.min(1, pt / T.release);
      fov = releaseFrom.fov + (1 - releaseFrom.fov) * smooth(k);
      targetSpeed = 0.02;
      rate = 3.2;
      wallAmt = 1 - smooth(k);
      trail = 0.86 + 0.14 * k;
      if (OUTRO === 'k') {
        // K: a shockwave ring bursts out (fast, then easing); the page shows where it has passed
        const maxR = Math.hypot(W, H) * 0.5 + 120;
        const kk = Math.min(1, k / 0.85);
        shockR = (1 - Math.pow(1 - kk, 3)) * maxR;
        shockK = k;
        el.style.setProperty('--ldr-r', Math.max(0, shockR - 60).toFixed(1) + 'px');
      } else {
        // J: the page opens through a thin horizontal slit along the horizon, widening up and down
        const kj = Math.max(0, Math.min(1, (k - 0.12) / 0.88));
        const e = kj < 0.5 ? 4 * kj * kj * kj : 1 - Math.pow(-2 * kj + 2, 3) / 2;
        el.style.setProperty('--ldr-h', (e * (H * 0.5 + 60)).toFixed(1) + 'px');
      }
    } else {
      rot += dt * 0.03; // standby: the sky turns slowly
    }

    speed = approach(speed, targetSpeed, rate, dt);
    const F = FOCAL * fov;

    // clear scene buffer: slight persistence at speed without baking bloom into next frame
    sctx.globalCompositeOperation = 'source-over';
    sctx.globalAlpha = trail;
    sctx.fillStyle = '#02030a';
    sctx.fillRect(0, 0, W, H);
    sctx.globalCompositeOperation = 'lighter';

    // a slow camera roll while you travel: one gentle drift (about 2°), never a wobble
    const rollTarget = phase === 'standby' ? 0 : phase === 'release' ? 0 : 0.035 * (phase === 'jump' ? 1 : w);
    roll = approach(roll, rollTarget, 1.6, dt);
    sctx.save();
    if (roll) { sctx.translate(CX, CY); sctx.rotate(roll); sctx.translate(-CX, -CY); }

    const dz = Math.min(speed * 0.042, 0.34); // streak length, in depth
    for (const p of parts) {
      p.z -= speed * dt;
      if (p.z <= 0.02) { spawn(p, true); continue; }
      let [sx, sy] = place(p, p.z, w, rot, F);
      if (sx < -80 || sx > W + 80 || sy < -80 || sy > H + 80) { spawn(p, true); continue; }
      const near = 1 - p.z;
      p.age += dt;
      let fadeIn = Math.min(1, p.age / 0.3); // new ones fade in, no popping
      let [tx, ty] = place(p, Math.min(1, p.z + dz), w, rot, F);
      if (shockR >= 0) {
        // the shockwave pushes the lights outward as it passes; behind it they settle and dim
        const dxh = sx - CX, dyh = sy - CY;
        const d = Math.hypot(dxh, dyh) || 1;
        const bump = Math.exp(-Math.pow((d - shockR) / 70, 2));
        const push = bump * 60 * (1 - shockK);
        sx += (dxh / d) * push; sy += (dyh / d) * push;
        tx += (dxh / d) * push * 0.6; ty += (dyh / d) * push * 0.6;
        if (d < shockR) fadeIn *= 0.45;
      }
      const len = Math.hypot(sx - tx, sy - ty);

      if (len < 2.5) {
        const tw = phase === 'standby' ? 0.55 + 0.45 * Math.sin(now / 480 + p.tw) : 1;
        star(sctx, p, sx, sy, p.z, (0.55 + 0.45 * tw) * fadeIn);
        continue;
      }
      // a light trail: a soft glow along its whole length and a bright core at the head,
      // thickening as it nears; warm on the left wall, cool on the right
      const th = Math.min(4, 0.8 + near * 3.2) * (p.dot ? 0.7 : 1);
      const a = Math.min(0.85, 0.18 + near * 0.7) * fadeIn;
      sctx.strokeStyle = p.dot ? '#eef3ff' : (w > 0.5 ? p.wcol : p.color);
      sctx.lineCap = 'round';
      sctx.globalAlpha = a * 0.2;
      sctx.lineWidth = th * 2.4;
      sctx.beginPath();
      sctx.moveTo(tx, ty);
      sctx.lineTo(sx, sy);
      sctx.stroke();
      sctx.globalAlpha = a;
      sctx.lineWidth = th;
      sctx.beginPath();
      sctx.moveTo(tx + (sx - tx) * 0.55, ty + (sy - ty) * 0.55);
      sctx.lineTo(sx, sy);
      sctx.stroke();
    }
    sctx.restore();

    // the shockwave ring itself: a thin bright edge with a soft glow
    if (shockR > 0) {
      sctx.globalCompositeOperation = 'lighter';
      sctx.strokeStyle = '#ffffff';
      sctx.globalAlpha = 0.08 * (1 - shockK);
      sctx.lineWidth = 26;
      sctx.beginPath(); sctx.arc(CX, CY, shockR, 0, Math.PI * 2); sctx.stroke();
      sctx.globalAlpha = 0.5 * (1 - shockK);
      sctx.lineWidth = 2;
      sctx.beginPath(); sctx.arc(CX, CY, shockR, 0, Math.PI * 2); sctx.stroke();
    }

    // present crisp scene to display canvas
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.drawImage(scene, 0, 0, W, H);

    // bloom (sampled from crisp scene only, never fed back into next frame)
    const glowAmt = Math.max(wallAmt, Math.min(1, speed / 2));
    if (glowAmt > 0.05) {
      bctx.clearRect(0, 0, bloom.width, bloom.height);
      bctx.imageSmoothingEnabled = true;
      bctx.imageSmoothingQuality = 'high';
      bctx.drawImage(scene, 0, 0, bloom.width, bloom.height);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.28 * glowAmt;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(bloom, 0, 0, W, H);
    }

    ctx.globalCompositeOperation = 'source-over';
    walls(wallAmt, now);

    requestAnimationFrame(frame);
  }

  // ---------- sound (Web Audio, synthesised: no files) ----------
  function playWhoosh() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ac = new AC();
      const total = (T.charge + T.jump + T.release * 0.6) / 1000;
      const t0 = ac.currentTime;

      const len = Math.ceil(ac.sampleRate * total);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const noise = ac.createBufferSource();
      noise.buffer = buf;
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 0.9;
      bp.frequency.setValueAtTime(180, t0);
      bp.frequency.exponentialRampToValueAtTime(4200, t0 + total - 0.3);
      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.0001, t0);
      ng.gain.exponentialRampToValueAtTime(0.22, t0 + total - 0.35);
      ng.gain.exponentialRampToValueAtTime(0.0001, t0 + total);
      noise.connect(bp).connect(ng).connect(ac.destination);

      const hum = ac.createOscillator();
      hum.type = 'sine';
      hum.frequency.setValueAtTime(48, t0);
      hum.frequency.exponentialRampToValueAtTime(110, t0 + total);
      const hg = ac.createGain();
      hg.gain.setValueAtTime(0.0001, t0);
      hg.gain.exponentialRampToValueAtTime(0.12, t0 + 0.4);
      hg.gain.exponentialRampToValueAtTime(0.0001, t0 + total);
      hum.connect(hg).connect(ac.destination);

      noise.start(t0); noise.stop(t0 + total);
      hum.start(t0); hum.stop(t0 + total);
      setTimeout(() => ac.close(), (total + 0.5) * 1000);
    } catch (e) { /* sound is optional */ }
  }

  // ---------- go ----------
  try {
    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', () => { last = performance.now(); });
    requestAnimationFrame(frame);
  } catch (e) {
    finish(true); // never leave the page covered
  }
})();
