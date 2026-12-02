/* Loader: a galaxy of video colour blocks → PRESS START → slit-scan zoom → hard cut to the hero.
 *
 * Standby: the "stars" are small clip-shaped colour blocks (Premiere Pro's original label colours
 * plus Claude's Clay), slowly turning around a soft galaxy core.
 * Start (any key, click, tap or wheel; or by itself 6 s after the page is ready): the core pulls
 * into a vertical slit, the camera flies forward, the blocks stream past on the left and right
 * and stretch into two walls of light, then one white frame and a hard cut to the hero.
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

  const T = {
    autoStart: 6000, // ms after ready with no input
    charge: 600,     // core → slit, camera starts moving
    jump: 1400,      // light speed
    flash: 90,       // the white frame
    readyCap: 5000,  // treat the page as ready this long after DOMContentLoaded, whatever is still loading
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
  let flashing = false;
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
  if (document.readyState === 'complete') markReady();
  else window.addEventListener('load', markReady, { once: true });
  document.addEventListener('DOMContentLoaded', () => setTimeout(markReady, T.readyCap), { once: true });

  // ---------- input ----------
  function start() {
    if (phase !== 'standby' || finished) return;
    phase = 'charge';
    phaseAt = performance.now();
    el.classList.add('ldr-go');
    if (soundOn) playWhoosh();
    // phases run on timers (not animation frames), so the hand-over always happens
    setTimeout(() => {
      if (finished) return;
      phase = 'jump';
      phaseAt = performance.now();
    }, T.charge);
    setTimeout(() => {
      jumpDone = true;
      if (ready) cutNow(); // otherwise markReady() cuts as soon as the page is ready
    }, T.charge + T.jump);
  }

  // one white frame, then the hard cut
  function cutNow() {
    if (finished || flashing) return;
    flashing = true;
    setTimeout(() => finish(false), T.flash);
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
  function count() {
    return Math.max(180, Math.min(520, Math.round((W * H) / 2600)));
  }

  function gauss() {
    return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; // roughly −1..1, centre-weighted
  }

  // standby: a centre-weighted field; jump: two walls, left and right
  function spawn(p, far, mode) {
    if (mode === 'wall') {
      const side = Math.random() < 0.5 ? -1 : 1;
      p.x = side * (0.22 + Math.random() * 0.9);
      p.y = (Math.random() * 2 - 1) * 0.55;
    } else {
      p.x = gauss() * 1.1;
      p.y = gauss() * 0.75;
    }
    p.z = far ? 1 : 0.08 + Math.random() * 0.92;
    p.color = PALETTE[(Math.random() * PALETTE.length) | 0];
    p.dot = Math.random() < 0.3;          // ~30% plain white star dots for depth
    p.size = 0.6 + Math.random() * 1.1;   // world size
    p.tw = Math.random() * Math.PI * 2;   // twinkle phase
    return p;
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    CX = W / 2;
    CY = H / 2;
    FOCAL = Math.max(W, H) * 0.5;
    const n = count();
    while (parts.length < n) parts.push(spawn({}, false, 'field'));
    parts.length = n;
  }

  // ---------- drawing ----------
  function project(x, y, z, rot) {
    const c = Math.cos(rot), s = Math.sin(rot);
    const rx = x * c - y * s;
    const ry = x * s + y * c;
    return [CX + (rx / z) * FOCAL, CY + (ry / z) * FOCAL];
  }

  function clipBlock(x, y, w, h, color, alpha) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    if (w < 3) { ctx.fillRect(x - w / 2, y - h / 2, w, h); return; }
    const r = Math.min(h * 0.22, 4);
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(x - w / 2, y - h / 2, w, h, r);
      ctx.fill();
    } else {
      ctx.fillRect(x - w / 2, y - h / 2, w, h);
    }
    if (h > 7) {
      // the clip's name strip: a lighter band along the top, like a timeline clip
      ctx.globalAlpha = alpha * 0.55;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - w / 2 + r * 0.5, y - h / 2 + 1, w - r, Math.max(1, h * 0.2));
    }
  }

  function core(k, slit) {
    // galaxy core; with slit → 1 it pulls into a thin vertical line of light
    const rx = (W * 0.16) * (1 - slit * 0.97);
    const ry = (H * 0.09) * (1 + slit * 4.5);
    ctx.save();
    ctx.translate(CX, CY);
    ctx.scale(rx / 100, ry / 100);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 100);
    g.addColorStop(0, `rgba(255,244,236,${0.55 * k})`);
    g.addColorStop(0.18, `rgba(217,119,87,${0.32 * k})`);
    g.addColorStop(0.5, `rgba(166,144,224,${0.12 * k})`);
    g.addColorStop(1, 'rgba(114,154,204,0)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 100, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function walls(amount, t) {
    // soft glow along the left and right edges that grows at light speed
    if (amount <= 0) return;
    const w = W * 0.42;
    const ci = Math.floor(t / 140) % PALETTE.length;
    for (const side of [-1, 1]) {
      const x0 = side < 0 ? 0 : W;
      const g = ctx.createLinearGradient(x0, 0, x0 - side * w, 0);
      g.addColorStop(0, PALETTE[(ci + (side < 0 ? 0 : 4)) % PALETTE.length]);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.28 * amount;
      ctx.fillStyle = g;
      ctx.fillRect(side < 0 ? 0 : W - w, 0, w, H);
    }
    // keep the top and bottom dark: the walls are tall curtains on either side
    const v = ctx.createLinearGradient(0, 0, 0, H);
    v.addColorStop(0, 'rgba(2,3,10,0.85)');
    v.addColorStop(0.22, 'rgba(2,3,10,0)');
    v.addColorStop(0.78, 'rgba(2,3,10,0)');
    v.addColorStop(1, 'rgba(2,3,10,0.85)');
    ctx.globalAlpha = amount;
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
  }

  function drawStatic() {
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#02030a';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    core(1, 0);
    for (const p of parts) {
      const [sx, sy] = project(p.x, p.y, p.z, 0);
      const s = (p.size / p.z) * 1.6;
      if (p.dot) clipBlock(sx, sy, s * 0.6, s * 0.6, '#dfe8ff', 0.6);
      else clipBlock(sx, sy, s * 2.4, s, p.color, 0.85);
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  // ---------- loop ----------
  let last = performance.now();
  let rot = 0;
  let speed = 0.018;

  function frame() {
    const now = performance.now();
    if (finished) return;
    if (flashing) {
      // the one white frame before the cut
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);
      requestAnimationFrame(frame);
      return;
    }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const pt = now - phaseAt;

    // phases switch on timers (see start()); here they only shape the picture
    let slit = 0, wallAmt = 0, mode = 'field', targetSpeed = 0.018;
    if (phase === 'charge') {
      const k = Math.min(1, pt / T.charge);
      slit = k * k;
      targetSpeed = 0.018 + k * 0.35;
      mode = k > 0.5 ? 'wall' : 'field';
    } else if (phase === 'jump') {
      // past the end (page still loading) it keeps cruising at light speed
      const k = Math.min(1, pt / T.jump);
      slit = 1;
      wallAmt = Math.min(1, k * 1.6);
      targetSpeed = 0.4 + Math.pow(k, 2.2) * 7.5;
      mode = 'wall';
    }

    speed += (targetSpeed - speed) * Math.min(1, dt * 6);
    rot += dt * (phase === 'standby' ? 0.035 : 0.01);

    // clear: a little persistence at speed gives longer light trails
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = phase === 'jump' ? 0.55 : 1;
    ctx.fillStyle = '#02030a';
    ctx.fillRect(0, 0, W, H);

    ctx.globalCompositeOperation = 'lighter';
    core(phase === 'jump' ? 1.4 : 1, slit);

    const streak = phase !== 'standby';
    for (const p of parts) {
      p.z -= speed * dt;
      if (p.z <= 0.02) { spawn(p, true, mode); continue; }
      const [sx, sy] = project(p.x, p.y, p.z, rot);
      if (sx < -120 || sx > W + 120 || sy < -120 || sy > H + 120) { spawn(p, true, mode); continue; }
      const near = 1 - p.z;
      const s = Math.min(34, (p.size / p.z) * 1.6); // capped: blocks right at the lens stay readable
      const fadeIn = Math.min(1, near * 6);         // new far blocks fade in, no popping
      if (streak && speed > 0.25) {
        const tz = Math.min(1, p.z + Math.min(speed * 0.05, 0.35));
        const [tx, ty] = project(p.x, p.y, tz, rot);
        ctx.globalAlpha = Math.min(0.85, 0.3 + near * 0.6) * fadeIn;
        ctx.strokeStyle = p.dot ? '#e8efff' : p.color;
        ctx.lineWidth = p.dot ? Math.min(2.5, Math.max(1, s * 0.3)) : Math.min(7, Math.max(1, s * 0.45));
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      } else {
        const tw = 0.6 + 0.4 * Math.sin(now / 520 + p.tw);
        if (p.dot) clipBlock(sx, sy, s * 0.6, s * 0.6, '#dfe8ff', 0.55 * tw * fadeIn);
        else clipBlock(sx, sy, s * 2.4, s, p.color, (0.55 + 0.35 * tw) * fadeIn);
      }
    }

    // the slit itself: a bright vertical line of light at the centre
    if (slit > 0) {
      const h = H * (0.15 + slit * 0.75);
      const g = ctx.createLinearGradient(0, CY - h / 2, 0, CY + h / 2);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, 'rgba(255,250,244,1)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = slit;
      ctx.fillStyle = g;
      const w = 1.5 + wallAmt * 3;
      ctx.fillRect(CX - w / 2, CY - h / 2, w, h);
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
      const total = (T.charge + T.jump) / 1000 + 0.4;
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
