/* =====================================================================
 * Astronaut story journey — a decorative, scroll-driven overlay.
 *
 *   WORKING  → tethered at the station (top-right), tool in hand
 *   CUT      → first scroll: rope tightens and snaps, tool drifts off
 *   DRIFT    → reading-paced zero-g descent in the margin opposite the text
 *   APPROACH → moon in view: turns feet-down, brakes, lines up with the chair
 *   LANDING  → scroll-scrubbed, then self-finishing touchdown on the chair
 *   SEATED   → sits back and gazes up at the Earth
 *   RETURN   → back at the very top: floats home and re-clips the rope
 *
 * Page hooks: #space-station, #station-anchor, #moon, #moon-scene,
 *             #moon-chair, #moon-chair-front, #chair-seat-anchor,
 *             #chair-cushion, #astro-seat-slot.  Headings: main section h2, #gallery h3.
 *
 * One rAF loop, transform-only updates, aria-hidden, pointer-events: none.
 * API: window.AstronautJourney.{ setPreset(name), destroy(), init() }
 * ===================================================================== */
(function () {
  'use strict';

  /* =====================================================================
   * CONFIG — every tunable value lives here.
   * ===================================================================== */
  const CONFIG = {
    breakpoint: 768,                 // px: below this the mobile behaviour kicks in
    figureWidth: { desktop: 140, mobile: 80 },

    // Story thresholds
    cutScroll: 60,                   // px scrolled before the tether snaps
    reattachScroll: 14,              // px from the top where he flies home and re-clips
    approachLead: 2.0,               // approach starts when the moon top is this many viewport-heights below the viewport top
    maxLift: 60,                     // px he may trail above his path during very fast scrolling
    maxSink: 90,                     // px he may trail below his path when scrolling back up fast

    // Body follow physics (page space). Lower stiffness = floatier, laggier.
    followStiffness: 5.5,
    followDamping: 4.0,
    maxSpeed: 1300,                  // px/s cap so motion always reads as slow motion

    // Whole-body idle float
    idleDriftX: 10, idleDriftY: 8,   // px
    idleRoll: 4.5,                   // deg
    idleYaw: 0.03,                   // scaleX dip (0.97–1.0)
    breath: 0.012,                   // chest/backpack scale pulse

    // Occasional slow tumble while drifting
    tumbleGapMin: 20, tumbleGapMax: 40,      // s between tumbles
    tumbleDegMin: 15, tumbleDegMax: 25,
    tumbleDuration: 5.5,                     // s, out and back

    // Lean from motion
    maxTilt: 15,                     // deg
    tiltFromVx: 0.03,                // deg per px/s horizontal velocity
    tiltFromScroll: 0.006,           // deg per px/s scroll velocity

    // Cursor reactions (zero-g parallax)
    cursorMaxOffset: 24,             // px
    cursorStiffness: 16, cursorDamping: 7.5,
    waveRadius: 150, waveCooldown: 10, waveDuration: 2.2,
    puffRadius: 200, puffMouseSpeed: 1600, puffCooldown: 2.5, puffImpulse: 150,

    // Section-heading inspection
    inspectIn: 0.7, inspectHold: 0.45, inspectOut: 0.85,  // s
    inspectCooldown: 4,
    inspectReach: 0.6,               // 0..1 how far toward the heading he travels

    // Tether rope (verlet chain)
    ropePoints: 12,
    ropeSlack: 1.2,                  // rope length vs. straight distance when clipped
    ropeIterations: 8,
    ropeDamping: 0.985,
    ropeSag: 28,                     // px/s² gentle settle so it reads as a soft cord
    ropeCutIndex: 7,
    cutTension: 0.4,                 // s of tightening before the snap

    // ---- Limb motion: one continuous spring system, sub-stepped at a fixed rate ----
    limb: {
      stiffness: 7.5,                // rad/s natural frequency of the joint springs (higher = tighter)
      dampingRatio: 0.8,             // 0.7–0.9: slightly underdamped = soft, organic settle
      stiffnessScale: { torso: 1.15, head: 0.95, up: 1, fo: 0.85, ha: 0.75, fi: 0.7, th: 1, sh: 0.85, bo: 0.75 },
      lag: { torso: 0.06, head: 0.12, up: 0.09, fo: 0.15, ha: 0.21, fi: 0.25, th: 0.08, sh: 0.14, bo: 0.2 }, // s, grows toward the extremities
      targetSmoothing: 0.35,         // s, low-pass on every target so no pose change can step
      noiseSpeed: 1,                 // < 1 slower swells, > 1 livelier
      noiseAmp: 1,                   // overall sway amplitude
      speedGain: 0.45,               // extra sway at ~600 px/s body speed
      newtonGain: 0.012,             // deg of limb trail per px/s² of body acceleration
      maxAngVel: 160,                // deg/s — no limb can ever snap
      maxAngAcc: 1400,               // deg/s²
      substepHz: 120,                // fixed-rate physics sub-steps
    },

    // ---- Roaming: slow wandering path across the whole viewport ----
    roam: {
      xMin: 0.1, xMax: 0.9,          // fraction of viewport width
      verticalBand: [0.2, 0.68],     // fraction of viewport height (comfort band)
      speed: 1,                      // wander speed multiplier
      periodsX: [29, 17],            // s, two incommensurate swells (Lissajous-style)
      periodsY: [23, 13],
      spread: 1.8,                   // evens out time per screen third; 1 = no spreading, higher = more edge time
      stiffness: 3.2, damping: 3.0,  // body spring toward the wander point
      textOpacity: 0.48,             // opacity while crossing text
      textMaxLinger: 0.8,            // s over text before the avoidance push triples
      avoidStrength: 900,            // px/s² push out of text blocks
      scrollSway: 0.035,             // lateral push per px/s of scroll
      wallMargin: 0.03,              // soft walls (fraction of width) left/right/top
      wallStiffness: 16,
    },

    // ---- Idle sink + soft bottom bounce (DRIFT only) ----
    idle: {
      delayBeforeSink: 0.75,         // s without scrolling before he starts to sink
      sinkAccel: 380,                // px/s²
      maxSinkSpeed: 260,             // px/s
      restitution: 0.4,              // scales the bounce heights below
      firstBounce: [60, 140],        // px rise after the first touch (by impact speed)
      secondBounceRatio: 0.3,        // second rise ≈ 20–40 px
      floorMargin: 8,                // px between boots and the real viewport edge
      settleHoverTime: 2.5,          // s hovering near the floor before buoyancy
      hoverGap: 16,                  // px boots-to-floor while hovering
      buoyancyY: 0.68,               // hip rises back toward this fraction of viewport height
    },

    // ---- Thumbnail carousel: he flies at the screen glass ----
    glassHit: {
      cooldown: 1.5,                 // s between hits
      anticipationMs: 200, approachMs: 550, impactMs: 120, recoilMs: 620,
      reactionMs: 850,               // ripple / crack / glare fade
      maxScale: 2.6, maxScaleMobile: 1.8,
      impactXRange: [0.78, 0.92],    // fraction of viewport width
      impactYRange: [0.35, 0.65],    // helmet height, fraction of viewport height
      squash: 0.08,                  // 6–10% flatten at impact
      shake: 5, shakeMobile: 2, shakeMs: 200,
      crackEnabled: true,
      soundEnabled: true,            // default for visitors without a stored choice
      volume: 0.2,                   // master gain (0.15–0.25)
      soundFileUrl: null,            // e.g. 'sounds/glass-hit.mp3' to use a recorded sample instead
    },

    // Landing
    landDuration: 3.4,               // s, total self-finishing sequence
    landTouchdown: 1.5,              // s, hips meet the cushion
    landHandoff: 1.36,               // s, figure moves from overlay into the moon scene
    landRebound: 6,                  // px low-gravity bounce
    landAbortGap: 60,                // px scrolled back up that aborts a landing before touchdown
    liftoffGap: 140,                 // px scrolled back up that lifts him off the chair

    // Moon parallax (moves slightly slower than the page; transform only)
    moonParallax: 0.08, moonParallaxMax: 24,

    // Performance guard
    slowFrameMs: 24, slowFrameCount: 90,
  };

  /* Named feels — window.AstronautJourney.setPreset('floaty') */
  const PRESETS = {
    calm: { followStiffness: 4, followDamping: 3.6, idleDriftX: 7, idleDriftY: 6, idleRoll: 3, maxSpeed: 1000, tumbleGapMin: 30, tumbleGapMax: 50, limb: { noiseAmp: 0.75, noiseSpeed: 0.8 }, roam: { speed: 0.8 } },
    floaty: { followStiffness: 3, followDamping: 2.2, idleDriftX: 13, idleDriftY: 11, idleRoll: 6, maxSpeed: 1100, limb: { noiseAmp: 1.25, noiseSpeed: 0.85, dampingRatio: 0.7, stiffness: 6 }, idle: { sinkAccel: 300, maxSinkSpeed: 210 } },
    snappy: { followStiffness: 9, followDamping: 5.5, idleDriftX: 8, idleDriftY: 6, maxSpeed: 2000, limb: { stiffness: 10, dampingRatio: 0.9, noiseSpeed: 1.25 }, roam: { speed: 1.3 }, idle: { sinkAccel: 480, maxSinkSpeed: 320 } },
  };
  const DEFAULTS = JSON.parse(JSON.stringify(CONFIG));
  const deepAssign = (target, src) => {
    Object.entries(src || {}).forEach(([k, v]) => {
      if (v && typeof v === 'object' && !Array.isArray(v) && target[k] && typeof target[k] === 'object') deepAssign(target[k], v);
      else target[k] = v;
    });
    return target;
  };

  /* =====================================================================
   * RIG — joint pivots (SVG user units, viewBox 0 0 200 300) and poses.
   * Angles are degrees, clockwise-positive (SVG). He faces right, so for a
   * hanging limb: negative swings it forward (right), positive swings it back.
   * N = near side (drawn in front), F = far side (drawn behind the torso).
   * ===================================================================== */
  const PIVOTS = {
    torso: [100, 162], head: [100, 92],
    aN_up: [70, 106], aN_fo: [69.5, 145], aN_ha: [69.5, 180], aN_fi: [70, 196],
    aF_up: [130, 106], aF_fo: [130.5, 145], aF_ha: [130.5, 180], aF_fi: [130.5, 196],
    lN_th: [89, 180], lN_sh: [89.5, 225], lN_bo: [91, 262],
    lF_th: [111, 180], lF_sh: [111.5, 225], lF_bo: [113, 262],
  };
  const JOINTS = Object.keys(PIVOTS);
  const HIP = [100, 180]; // root pivot: hip centre — this point lands on #chair-seat-anchor
  const jointType = (j) => (j === 'torso' || j === 'head' ? j : j.split('_')[1]);
  const pose = (o) => Object.assign(Object.fromEntries(JOINTS.map((j) => [j, 0])), o);

  const POSES = {
    // Relaxed microgravity "neutral body posture": slight fetal curl
    NEUTRAL_FLOAT: pose({ torso: 8, head: -4, aN_up: -28, aN_fo: -38, aN_ha: -10, aN_fi: 8, aF_up: -18, aF_fo: -46, aF_ha: -6, aF_fi: 10, lN_th: -26, lN_sh: 34, lN_bo: -6, lF_th: -14, lF_sh: 28, lF_bo: -4 }),
    // Reaching up-right to the station: far hand on the handrail, near hand working with the tool
    WORKING: pose({ torso: 12, head: -14, aN_up: -118, aN_fo: -28, aN_ha: 6, aN_fi: 4, aF_up: -150, aF_fo: -14, aF_ha: 10, aF_fi: 18, lN_th: 14, lN_sh: 22, lN_bo: 8, lF_th: 24, lF_sh: 14, lF_bo: 6 }),
    // Startled splay at the snap
    FLAILING_RELEASE: pose({ torso: -6, head: -10, aN_up: 70, aN_fo: -30, aN_fi: -10, aF_up: -110, aF_fo: 25, aF_fi: -10, lN_th: -34, lN_sh: 18, lF_th: 26, lF_sh: 30 }),
    // Feet-down, arms out for balance
    UPRIGHT_APPROACH: pose({ head: -6, aN_up: 22, aN_fo: -18, aN_fi: 6, aF_up: -24, aF_fo: -12, aF_fi: 6, lN_th: -8, lN_sh: 12, lN_bo: -4, lF_th: 4, lF_sh: 8, lF_bo: -4 }),
    // Reclined in the lounge chair, hands resting forward
    SEATED: pose({ torso: -22, head: -6, aN_up: -12, aN_fo: -62, aN_ha: -8, aN_fi: 12, aF_up: -6, aF_fo: -70, aF_ha: -6, aF_fi: 12, lN_th: -82, lN_sh: 74, lN_bo: -6, lF_th: -76, lF_sh: 70, lF_bo: -6 }),
  };
  // Additive overlays (only the joints listed are affected)
  const POINT_BACK = { torso: -4, head: 8, aN_up: 95, aN_fo: -8, aN_ha: 0, aN_fi: -6 };    // heading on his left
  const POINT_FWD = { torso: 6, head: -6, aN_up: -100, aN_fo: -10, aN_ha: 4, aN_fi: -6 };  // heading on his right
  const TUCK_LAYER = { torso: 10, head: 4, aN_up: -40, aN_fo: -72, aF_up: -30, aF_fo: -78, lN_th: -48, lN_sh: 72, lF_th: -40, lF_sh: 66 };
  const KICK_LAYER = { torso: 6, head: 10, aN_up: -46, aF_up: -38, aN_fo: -30, aF_fo: -26, lN_th: -30, lF_th: -24, lN_sh: 38, lF_sh: 30 };
  const IMPACT_LAYER = { torso: -6, head: 10, aN_up: -128, aN_fo: -22, aN_ha: 10, aF_up: -140, aF_fo: -12, aF_ha: 12, lN_th: -20, lF_th: 10 };

  // Hierarchy for follow-through: each child lags its parent's absolute rotation.
  const PARENT = {
    torso: null, head: 'torso',
    aN_up: 'torso', aN_fo: 'aN_up', aN_ha: 'aN_fo', aN_fi: 'aN_ha',
    aF_up: 'torso', aF_fo: 'aF_up', aF_ha: 'aF_fo', aF_fi: 'aF_ha',
    lN_th: null, lN_sh: 'lN_th', lN_bo: 'lN_sh',
    lF_th: null, lF_sh: 'lF_th', lF_bo: 'lF_sh',
  };
  // Natural joint ranges (deg) — targets are softly squashed into these with tanh, never hard-clamped.
  const LIMITS = { torso: [-35, 35], head: [-45, 35], up: [-178, 118], fo: [-152, 28], ha: [-58, 52], fi: [-26, 42], th: [-118, 58], sh: [-12, 142], bo: [-42, 42] };
  // Idle sway amplitude per joint type (deg) — large, slow swells.
  const IDLE_AMP = { torso: 3, head: 4, up: 13, fo: 16, ha: 11, fi: 7, th: 9, sh: 12, bo: 8 };
  const softLimit = (x, range) => {
    const c = (range[0] + range[1]) / 2;
    const h = (range[1] - range[0]) / 2;
    return c + h * Math.tanh((x - c) / h);
  };

  /* =====================================================================
   * SVG ART — astronaut (inline, layered for the rig)
   * Key light from the upper-left (sun), cool rim light on the right (Earthshine).
   * ===================================================================== */
  const ASTRONAUT_SVG = `
<svg viewBox="0 0 200 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="astSuit" x1="0" y1="0" x2="1" y2="0.35">
      <stop offset="0" stop-color="#ffffff"/><stop offset="0.45" stop-color="#eef2f7"/>
      <stop offset="0.8" stop-color="#c3cddb"/><stop offset="1" stop-color="#93a3ba"/>
    </linearGradient>
    <linearGradient id="astSuitFar" x1="0" y1="0" x2="1" y2="0.35">
      <stop offset="0" stop-color="#e2e8f0"/><stop offset="0.55" stop-color="#c2ccd9"/><stop offset="1" stop-color="#8191a9"/>
    </linearGradient>
    <linearGradient id="astPack" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f4f6fa"/><stop offset="0.55" stop-color="#c9d2de"/><stop offset="1" stop-color="#8f9eb4"/>
    </linearGradient>
    <radialGradient id="astHelmet" cx="0.35" cy="0.3" r="0.8">
      <stop offset="0" stop-color="#ffffff"/><stop offset="0.45" stop-color="#edf1f6"/>
      <stop offset="0.8" stop-color="#c5cedb"/><stop offset="1" stop-color="#8d9bb1"/>
    </radialGradient>
    <radialGradient id="astVisor" cx="0.62" cy="0.3" r="0.85">
      <stop offset="0" stop-color="#d9a24c"/><stop offset="0.22" stop-color="#9a5f1c"/>
      <stop offset="0.52" stop-color="#5a3410"/><stop offset="0.8" stop-color="#24140a"/><stop offset="1" stop-color="#0b0604"/>
    </radialGradient>
    <linearGradient id="astEarth" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#cfe9ff" stop-opacity="0"/><stop offset="0.4" stop-color="#9fd0ff"/><stop offset="1" stop-color="#3f86ff" stop-opacity="0.2"/>
    </linearGradient>
    <radialGradient id="astFlash" cx="0.45" cy="0.4" r="0.6">
      <stop offset="0" stop-color="#ffffff"/><stop offset="0.45" stop-color="#eaf6ff" stop-opacity=".85"/><stop offset="1" stop-color="#cbe9fd" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="astGlove" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f1f4f8"/><stop offset="1" stop-color="#aeb9c9"/>
    </linearGradient>
    <linearGradient id="astBoot" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#eef1f5"/><stop offset="1" stop-color="#9eaabd"/>
    </linearGradient>
  </defs>

  <!-- Backpack (PLSS), behind everything -->
  <g data-j="torso"><g data-breathe>
    <rect x="52" y="84" width="74" height="90" rx="9" fill="url(#astPack)" stroke="#7d8aa0" stroke-width="1"/>
    <rect x="56" y="90" width="22" height="30" rx="3" fill="#dfe5ee" stroke="#8b98ad" stroke-width=".8"/>
    <path d="M58 127H76M58 132H76M58 137H76" stroke="#8b98ad" stroke-width="1.3"/>
    <rect x="56" y="146" width="16" height="16" rx="2" fill="#cfd7e2" stroke="#8b98ad" stroke-width=".8"/>
    <circle cx="64" cy="154" r="3" fill="#8b98ad"/>
    <path d="M52 108H48V148H52" fill="none" stroke="#9aa6b8" stroke-width="1.6"/>
    <g id="thruster-left"><path d="M56 174H65L67 182H54Z" fill="#6f7b8f"/><ellipse cx="60.5" cy="182" rx="6.5" ry="1.6" fill="#3d4656"/></g>
    <g id="thruster-right"><path d="M110 174H119L121 182H108Z" fill="#6f7b8f"/><ellipse cx="114.5" cy="182" rx="6.5" ry="1.6" fill="#3d4656"/></g>
  </g></g>

  <!-- Far leg -->
  <g data-j="lF_th">
    <path d="M101 178C100 194 101 210 103 224H120C122 210 122 194 121 178Z" fill="url(#astSuitFar)" stroke="#7f8ca2" stroke-width=".7"/>
    <path d="M102 203C108 205.5 114 205.5 120.5 203" stroke="#e8742b" stroke-width="1.7" fill="none"/>
    <path d="M104 215C109 218 114 218 119 215" stroke="rgba(60,75,100,.35)" stroke-width="1" fill="none"/>
    <g data-j="lF_sh">
      <ellipse cx="111.5" cy="225" rx="9.6" ry="5" fill="#c6cfdb" stroke="#7f8ca2" stroke-width=".7"/>
      <path d="M103 226C102 238 103 250 105 262H119C121 250 121 238 120 226Z" fill="url(#astSuitFar)" stroke="#7f8ca2" stroke-width=".7"/>
      <path d="M105 241C110 243 114 243 118 241M105 250C110 252 114 252 118 250" stroke="rgba(60,75,100,.3)" stroke-width="1" fill="none"/>
      <g data-j="lF_bo">
        <path d="M102 260H120L122 269C128 271 131 275 130 279C129 282 126 284 121 284H103C100 284 99 281 100 277Z" fill="url(#astBoot)" stroke="#7f8ca2" stroke-width=".7"/>
        <path d="M100 282H130" stroke="#55606f" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M104 266H118M104 271H120" stroke="rgba(60,75,100,.35)" stroke-width="1"/>
      </g>
    </g>
  </g>

  <!-- Far arm + torso shell -->
  <g data-j="torso">
    <g data-j="aF_up">
      <circle cx="130" cy="106" r="11" fill="url(#astSuitFar)" stroke="#7f8ca2" stroke-width=".7"/>
      <path d="M121 106C120 120 120 132 122 144H139C141 132 141 120 140 106Z" fill="url(#astSuitFar)" stroke="#7f8ca2" stroke-width=".7"/>
      <path d="M122 125C128 127 134 127 139 125M122 134C128 136 134 136 139 134" stroke="rgba(60,75,100,.3)" stroke-width="1" fill="none"/>
      <g data-j="aF_fo">
        <ellipse cx="130.5" cy="145" rx="9" ry="4.6" fill="#c6cfdb" stroke="#7f8ca2" stroke-width=".7"/>
        <path d="M123 146C122 157 123 168 124 177H137C139 168 139 157 138 146Z" fill="url(#astSuitFar)" stroke="#7f8ca2" stroke-width=".7"/>
        <path d="M124 160C129 162 133 162 137 160" stroke="rgba(60,75,100,.3)" stroke-width="1" fill="none"/>
        <rect x="122" y="175.5" width="17" height="5.5" rx="2" fill="#a9b5c6" stroke="#7f8ca2" stroke-width=".6"/>
        <g data-j="aF_ha">
          <path d="M123.5 181C122.5 188 123.5 194 127 197.5H134C137.5 194 138.5 188 137.5 181Z" fill="url(#astGlove)" stroke="#7f8ca2" stroke-width=".6"/>
          <g data-j="aF_fi">
            <rect x="124.6" y="195" width="3" height="8.5" rx="1.5" fill="#cbd3de"/><rect x="127.8" y="196" width="3" height="9.5" rx="1.5" fill="#cbd3de"/>
            <rect x="131" y="196" width="3" height="9" rx="1.5" fill="#cbd3de"/><rect x="134.2" y="195" width="2.8" height="7.5" rx="1.4" fill="#cbd3de"/>
            <rect x="137" y="185" width="3" height="8" rx="1.5" transform="rotate(-25 138.5 189)" fill="#cbd3de"/>
          </g>
        </g>
      </g>
    </g>

    <g data-breathe>
      <path d="M70 100C82 90 118 90 130 100L136 114C138 130 130 148 122 160H78C70 148 62 130 64 114Z" fill="url(#astSuit)" stroke="#8796ad" stroke-width=".8"/>
      <path d="M130 100L136 114C138 130 130 148 122 160" stroke="#8fc2ff" stroke-width="1.6" fill="none" opacity=".55"/>
      <path d="M100 96V156" stroke="rgba(70,90,120,.28)" stroke-width=".8" stroke-dasharray="2 2"/>
      <path d="M72 146C84 151 116 151 128 146" stroke="rgba(70,90,120,.22)" stroke-width="1" fill="none"/>
      <rect x="86" y="117" width="32" height="21" rx="3" fill="#e4e9f0" stroke="#7d8aa0" stroke-width=".9"/>
      <rect x="89.5" y="120.5" width="13.5" height="7.5" rx="1" fill="#14223a"/>
      <rect x="91" y="122" width="7" height="1.4" fill="#6cb8ff"/><rect x="91" y="124.6" width="10" height="1.2" fill="#3b6fb6"/>
      <circle cx="108.5" cy="123.5" r="2" fill="#e8742b"/><circle cx="113.5" cy="123.5" r="2" fill="#3781fc"/>
      <circle cx="108.5" cy="131.5" r="1.8" fill="#9aa6b8"/><circle cx="113.5" cy="131.5" r="1.8" fill="#9aa6b8"/>
      <rect x="90" y="130.5" width="3" height="4.5" rx=".8" fill="#5d687a"/><rect x="95" y="130.5" width="3" height="4.5" rx=".8" fill="#5d687a"/>
      <circle cx="84" cy="107" r="5.2" fill="#1b2f6b" stroke="#cfd7e2" stroke-width="1"/>
      <path d="M84 103.8l.9 2.1 2.2.2-1.7 1.4.5 2.2-1.9-1.2-1.9 1.2.5-2.2-1.7-1.4 2.2-.2z" fill="#ffd98a"/>
      <path d="M119 138C125 144 125 151 119 156" stroke="#c0c9d6" stroke-width="2.2" fill="none"/>
      <rect x="78" y="155" width="44" height="9.5" rx="4" fill="#c4cdd9" stroke="#7d8aa0" stroke-width=".8"/>
      <circle cx="116" cy="164.5" r="3.1" fill="none" stroke="#6b778a" stroke-width="1.4"/>
    </g>
  </g>

  <!-- Pelvis / lower torso (root) -->
  <path d="M80 163H120C124 172 123 182 117 189H83C77 182 76 172 80 163Z" fill="url(#astSuit)" stroke="#8796ad" stroke-width=".7"/>
  <path d="M100 166V187" stroke="rgba(70,90,120,.25)" stroke-width=".8" stroke-dasharray="2 2"/>

  <!-- Near leg -->
  <g data-j="lN_th">
    <path d="M79 178C78 194 79 210 81 224H98C100 210 100 194 99 178Z" fill="url(#astSuit)" stroke="#8796ad" stroke-width=".7"/>
    <path d="M80 203C86 205.5 92 205.5 98.5 203" stroke="#e8742b" stroke-width="1.7" fill="none"/>
    <path d="M82 215C87 218 92 218 97 215" stroke="rgba(60,75,100,.35)" stroke-width="1" fill="none"/>
    <rect x="82" y="185" width="9" height="11" rx="1.5" fill="#e4e9f0" stroke="#9aa6b8" stroke-width=".6"/>
    <g data-j="lN_sh">
      <ellipse cx="89.5" cy="225" rx="9.8" ry="5.2" fill="#d4dbe5" stroke="#8796ad" stroke-width=".7"/>
      <path d="M81 226C80 238 81 250 83 262H97C99 250 99 238 98 226Z" fill="url(#astSuit)" stroke="#8796ad" stroke-width=".7"/>
      <path d="M83 241C88 243 92 243 96 241M83 250C88 252 92 252 96 250" stroke="rgba(60,75,100,.3)" stroke-width="1" fill="none"/>
      <g data-j="lN_bo">
        <path d="M80 260H98L100 269C106 271 109 275 108 279C107 282 104 284 99 284H81C78 284 77 281 78 277Z" fill="url(#astBoot)" stroke="#8796ad" stroke-width=".7"/>
        <path d="M78 282H108" stroke="#55606f" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M82 266H96M82 271H98" stroke="rgba(60,75,100,.35)" stroke-width="1"/>
      </g>
    </g>
  </g>

  <!-- Head + near arm (share the torso transform) -->
  <g data-j="torso">
    <g data-j="head">
      <ellipse cx="100" cy="93" rx="21" ry="6.5" fill="#c4cdd9" stroke="#7d8aa0" stroke-width=".8"/>
      <ellipse cx="100" cy="64" rx="28" ry="30" fill="url(#astHelmet)" stroke="#8796ad" stroke-width=".9"/>
      <path d="M120 42C131 53 132 75 122 88" stroke="#8fc2ff" stroke-width="1.6" fill="none" opacity=".55"/>
      <rect x="73" y="45" width="9" height="7" rx="1.6" fill="#dfe5ee" stroke="#7d8aa0" stroke-width=".7"/>
      <rect x="75" y="47" width="5" height="3" rx="1" fill="#ffe2a8"/>
      <rect x="95" y="33" width="11" height="6" rx="1.5" fill="#cfd7e2" stroke="#7d8aa0" stroke-width=".7"/>
      <circle cx="103.5" cy="36" r="1.6" fill="#24314a"/>
      <ellipse cx="106" cy="66" rx="22.5" ry="21.5" fill="#dfe5ee" stroke="#9aa6b8" stroke-width="1"/>
      <ellipse cx="106.5" cy="66.5" rx="20" ry="19" fill="url(#astVisor)"/>
      <ellipse cx="108" cy="71" rx="8" ry="10" fill="#c48a4a" opacity=".12"/>
      <g id="visor-reflection">
        <path d="M89 74Q106 63 124 71L124 75Q106 68 90 79Z" fill="url(#astEarth)" opacity=".6"/>
        <circle cx="114" cy="57" r=".7" fill="#fff" opacity=".6"/><circle cx="118" cy="62" r=".5" fill="#fff" opacity=".5"/>
        <circle cx="111" cy="52" r=".5" fill="#fff" opacity=".45"/>
        <ellipse cx="97" cy="56" rx="6" ry="3.2" transform="rotate(-32 97 56)" fill="#fff" opacity=".85"/>
        <circle cx="104" cy="52.5" r="1.3" fill="#fff" opacity=".7"/>
        <path d="M90 61Q95 51 107 48" stroke="#fff" stroke-width="1.2" opacity=".35" fill="none"/>
      </g>
      <ellipse id="visor-flash" cx="106.5" cy="66.5" rx="21" ry="20" fill="url(#astFlash)" opacity="0"/>
    </g>

    <g data-j="aN_up">
      <circle cx="70" cy="106" r="11.5" fill="url(#astSuit)" stroke="#8796ad" stroke-width=".7"/>
      <path d="M60 106C59 120 59 132 61 144H79C81 132 81 120 80 106Z" fill="url(#astSuit)" stroke="#8796ad" stroke-width=".7"/>
      <g transform="translate(63.5 112)">
        <rect width="10" height="6.5" fill="#f4f6fa" stroke="#9aa6b8" stroke-width=".5"/>
        <path d="M0 1.3H10M0 2.6H10M0 3.9H10M0 5.2H10" stroke="#d2453a" stroke-width=".65"/>
        <rect width="4.4" height="3.4" fill="#22408f"/>
      </g>
      <path d="M61 134C67 136 73 136 79 134" stroke="#e8742b" stroke-width="1.6" fill="none"/>
      <path d="M61 126C67 128 73 128 79 126" stroke="rgba(60,75,100,.3)" stroke-width="1" fill="none"/>
      <g data-j="aN_fo">
        <ellipse cx="69.5" cy="145" rx="9.4" ry="4.8" fill="#d4dbe5" stroke="#8796ad" stroke-width=".7"/>
        <path d="M61 146C60 157 61 168 62 177H77C79 168 79 157 78 146Z" fill="url(#astSuit)" stroke="#8796ad" stroke-width=".7"/>
        <path d="M62 160C67 162 72 162 77 160" stroke="rgba(60,75,100,.3)" stroke-width="1" fill="none"/>
        <rect x="60.5" y="175.5" width="18" height="5.5" rx="2" fill="#b8c3d3" stroke="#8796ad" stroke-width=".6"/>
        <g data-j="aN_ha">
          <path d="M62 181C61 188 62 194 65.5 197.5H73.5C77 194 78 188 77 181Z" fill="url(#astGlove)" stroke="#8796ad" stroke-width=".6"/>
          <g id="astro-tool">
            <rect x="71" y="185" width="17" height="6" rx="1.5" fill="#5d687a" stroke="#3d4656" stroke-width=".5"/>
            <rect x="86" y="186.5" width="8" height="3" fill="#aab4c3"/>
            <rect x="72" y="189.5" width="5" height="9" rx="1.5" fill="#3d4656"/>
            <circle cx="80" cy="188" r="1" fill="#e8742b"/>
          </g>
          <g data-j="aN_fi">
            <rect x="63" y="195" width="3" height="8.5" rx="1.5" fill="#d6dce5"/><rect x="66.2" y="196" width="3" height="9.5" rx="1.5" fill="#d6dce5"/>
            <rect x="69.4" y="196" width="3" height="9" rx="1.5" fill="#d6dce5"/><rect x="72.6" y="195" width="2.8" height="7.5" rx="1.4" fill="#d6dce5"/>
            <rect x="75.5" y="185" width="3" height="8" rx="1.5" transform="rotate(-25 77 189)" fill="#d6dce5"/>
          </g>
        </g>
      </g>
    </g>
  </g>
</svg>`;

  // Floating wrench sprite (after the tool is released)
  const TOOL_SPRITE = '<rect x="-8" y="-3" width="17" height="6" rx="1.5" fill="#5d687a" stroke="#3d4656" stroke-width=".5"/><rect x="7" y="-1.5" width="8" height="3" fill="#aab4c3"/><rect x="-7" y="1.5" width="5" height="9" rx="1.5" fill="#3d4656"/>';

  /* =====================================================================
   * Utilities
   * ===================================================================== */
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); };
  const easeInOut = (t) => { const x = clamp(t, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const damp = (cur, target, rate, dt) => lerp(cur, target, 1 - Math.exp(-rate * dt));
  const rand = (a, b) => a + Math.random() * (b - a);
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs) => {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    return el;
  };
  function rotAbout(pt, pivot, deg) {
    const r = (deg * Math.PI) / 180;
    const c = Math.cos(r);
    const s = Math.sin(r);
    const dx = pt[0] - pivot[0];
    const dy = pt[1] - pivot[1];
    return [pivot[0] + dx * c - dy * s, pivot[1] + dx * s + dy * c];
  }

  /* =====================================================================
   * Module state
   * ===================================================================== */
  let S = null; // everything for the live instance lives here (makes destroy() trivial)
  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(pointer: fine)');

  function init() {
    if (S) return;
    const hooks = {
      station: document.getElementById('space-station'),
      anchor: document.getElementById('station-anchor'),
      moon: document.getElementById('moon'),
      scene: document.getElementById('moon-scene'),
      seat: document.getElementById('chair-seat-anchor'),
      slot: document.getElementById('astro-seat-slot'),
      cushion: document.getElementById('chair-cushion'),
    };
    if (Object.values(hooks).some((h) => !h)) return; // page not wired up: stay silent
    hooks.parallax = document.getElementById('moon-parallax'); // optional
    hooks.main = document.querySelector('main');                // optional (glass-hit shake)

    S = {
      hooks,
      listeners: [],
      rafId: 0,
      time: 0,
      lastNow: 0,
      state: 'WORKING',
      stateTime: 0,
      // layout cache
      vw: 0, vh: 0, sy: 0, lastSy: 0, scrollVel: 0, maxScroll: 0, isMobile: false, lastScrollAt: 0,
      figW: 140, scale: 0.7,
      anchor: { x: 0, y: 0 }, workPoint: { x: 0, y: 0 }, seat: { x: 0, y: 0 }, sceneOrigin: { x: 0, y: 0 },
      seatBase: { x: 0, y: 0 }, sceneBase: { x: 0, y: 0 }, moonOffset: 0,
      moonTop: 0, approachStart: 0, landStart: 0,
      textRects: [],
      // figure physics (page space, hip pivot)
      pos: { x: 0, y: 0 }, vel: { x: 0, y: 0 }, acc: { x: 0, y: 0 },
      rot: 0, rotVel: 0, yaw: 1, depthScale: 1, squash: 0, render: { x: 0, y: 0 },
      cursorOff: { x: 0, y: 0, vx: 0, vy: 0 },
      // roaming + text protection + idle sink
      roam: { t: rand(0, 60), ph: [rand(0, TAU), rand(0, TAU), rand(0, TAU), rand(0, TAU)], sway: 0 },
      avoid: { x: 0, y: 0 }, overText: false, overTextTime: 0, opacity: 1, appliedOpacity: -1,
      idleState: { phase: 'roam', bounces: 0, lastRise: 0, hoverAt: 0 },
      // joints: spring state, low-passed targets, per-joint layered noise
      J: Object.fromEntries(JOINTS.map((j) => [j, { a: 0, v: 0 }])),
      T: Object.fromEntries(JOINTS.map((j) => [j, { x: 0, v: 0 }])),
      noise: Object.fromEntries(JOINTS.map((j) => [j, [
        { amp: 0.68, period: rand(3, 9), ph: rand(0, TAU) },     // dominant slow swell
        { amp: 0.3, period: rand(4.5, 9), ph: rand(0, TAU) },     // second swell (beats with the first)
        { amp: 0.06, period: rand(0.3, 1), ph: rand(0, TAU) },    // tiny fast ripple
      ]])),
      // story extras
      flail: 0, flailGoal: 0, legFlick: 0, wave: null, waveCooldownUntil: 0, wavePendingAt: 0,
      inspect: null, inspectCooldownUntil: 0,
      tumble: null, nextTumbleAt: 0,
      landing: null, inScene: false,
      cut: null, ropes: [], ropeLen: 0, astroStubOpacity: 1,
      particles: [], tool: null, toolInHand: true,
      mouse: { x: -9999, y: -9999, vx: 0, vy: 0, t: 0, active: false, speed: 0 },
      puffCooldownUntil: 0,
      // carousel glass hit
      glass: null, glassFx: null, glassCount: 0, glassCooldownUntil: 0, galleryVisible: false,
      visorFlash: 0, shake: null, soundOn: false, lastSoundAt: -99,
      // dev check (?debug): share of drift time per screen third
      dbg: { on: /[?&]debug\b/.test(window.location.search), samples: [], nextLog: 10 },
      // perf
      frameEma: 16, slowFrames: 0, lowQuality: false,
    };

    buildOverlay();
    measure();
    if (reducedQuery.matches) {
      staticComposition();
    } else {
      startStory();
      bindEvents();
      S.lastNow = performance.now();
      S.rafId = requestAnimationFrame(frame);
    }
  }

  function destroy() {
    if (!S) return;
    cancelAnimationFrame(S.rafId);
    S.listeners.forEach(([target, type, fn, opts]) => target.removeEventListener(type, fn, opts));
    if (S.io) S.io.disconnect();
    if (S.galleryIo) S.galleryIo.disconnect();
    if (S.ro) S.ro.disconnect();
    if (S.overlay) S.overlay.remove();
    if (S.figure) S.figure.remove();
    if (S.hooks.cushion) S.hooks.cushion.classList.remove('is-compressed');
    if (S.hooks.parallax) S.hooks.parallax.style.transform = '';
    if (S.hooks.main) S.hooks.main.style.transform = '';
    document.documentElement.classList.remove('astro-lowq');
    S = null;
  }

  function setPreset(name) {
    deepAssign(CONFIG, JSON.parse(JSON.stringify(DEFAULTS)));
    deepAssign(CONFIG, JSON.parse(JSON.stringify(PRESETS[name] || {})));
  }

  /* =====================================================================
   * DOM: overlay, figure, rope layer, particles
   * ===================================================================== */
  function buildOverlay() {
    const overlay = document.createElement('div');
    overlay.id = 'astro-overlay';
    overlay.setAttribute('aria-hidden', 'true');

    const rope = svgEl('svg', { id: 'astro-rope', 'aria-hidden': 'true', focusable: 'false' });
    const ropeGroup = svgEl('g');
    const tension = svgEl('path', { fill: 'none', stroke: '#ffb866', 'stroke-width': '6', 'stroke-linecap': 'round', opacity: '0' });
    const mkRopePaths = () => ({
      outer: svgEl('path', { fill: 'none', stroke: '#5b6678', 'stroke-width': '3.4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
      inner: svgEl('path', { fill: 'none', stroke: '#e9eef5', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': '5 2.2' }),
    });
    const ropePaths = [mkRopePaths(), mkRopePaths()];
    ropeGroup.append(tension, ...ropePaths.flatMap((p) => [p.outer, p.inner]));
    const particleGroup = svgEl('g');
    const particleEls = Array.from({ length: 30 }, () => {
      const c = svgEl('circle', { r: '0', fill: '#cbe9fd', opacity: '0' });
      particleGroup.appendChild(c);
      return c;
    });
    const toolEl = svgEl('g', { opacity: '0' });
    toolEl.innerHTML = TOOL_SPRITE;
    rope.append(ropeGroup, toolEl, particleGroup);

    const figure = document.createElement('div');
    figure.className = 'astro-figure';
    figure.innerHTML = ASTRONAUT_SVG;

    // Glass reaction layer (ripple, hairline cracks, glare) — in front of the astronaut, never clickable
    const glass = svgEl('svg', { id: 'astro-glass', 'aria-hidden': 'true', focusable: 'false' });
    const glassDefs = svgEl('defs');
    glassDefs.innerHTML = '<linearGradient id="astGlare" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cbe9fd" stop-opacity="0"/><stop offset="0.5" stop-color="#ffffff" stop-opacity=".9"/><stop offset="1" stop-color="#cbe9fd" stop-opacity="0"/></linearGradient>';
    const ring1 = svgEl('circle', { fill: 'none', stroke: '#cbe9fd', 'stroke-width': '1.4', opacity: '0', r: '0' });
    const ring2 = svgEl('circle', { fill: 'none', stroke: '#ffffff', 'stroke-width': '0.8', opacity: '0', r: '0' });
    const crackDark = svgEl('path', { fill: 'none', stroke: '#02030a', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: '0' });
    const crackLight = svgEl('path', { fill: 'none', stroke: '#eef6ff', 'stroke-width': '0.9', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: '0' });
    const glare = svgEl('rect', { x: '-40', y: '0', width: '80', height: '320', fill: 'url(#astGlare)', opacity: '0' });
    glass.append(glassDefs, ring1, ring2, crackDark, crackLight, glare);

    overlay.append(rope, figure, glass);
    document.body.appendChild(overlay);

    const jointEls = {};
    JOINTS.forEach((j) => { jointEls[j] = Array.from(figure.querySelectorAll(`[data-j="${j}"]`)); });

    Object.assign(S, {
      overlay, figure, ropeSvg: rope, tensionPath: tension, ropePaths, particleEls, toolEl,
      jointEls,
      breatheEls: Array.from(figure.querySelectorAll('[data-breathe]')),
      toolInHandEl: figure.querySelector('#astro-tool'),
      fingerEls: [...jointEls.aN_fi, ...jointEls.aF_fi],
      visorFlashEl: figure.querySelector('#visor-flash'),
      glassEls: { ring1, ring2, crackDark, crackLight, glare },
    });
  }

  /* =====================================================================
   * Layout measurement (cached; recomputed on resize / layout change)
   * ===================================================================== */
  function pageRect(el) {
    const r = el.getBoundingClientRect();
    return { left: r.left, right: r.right, top: r.top + window.scrollY, bottom: r.bottom + window.scrollY, width: r.width, height: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 + window.scrollY };
  }

  function measure() {
    const doc = document.documentElement;
    S.vw = doc.clientWidth;
    S.vh = window.innerHeight;
    S.sy = window.scrollY;
    S.isMobile = S.vw < CONFIG.breakpoint;
    S.figW = S.isMobile ? CONFIG.figureWidth.mobile : CONFIG.figureWidth.desktop;
    S.scale = S.figW / 200;
    S.figure.style.width = `${S.figW}px`;
    S.figure.style.transformOrigin = `${HIP[0] * S.scale}px ${HIP[1] * S.scale}px`;
    S.figure.classList.toggle('is-mobile', S.isMobile);

    const a = pageRect(S.hooks.anchor);
    S.anchor = { x: a.cx, y: a.cy };
    // Hip position that puts his far glove on the handrail just left of the anchor ring
    const k = S.scale / 0.7;
    S.workPoint = { x: a.cx - 74 * k, y: a.cy + 104 * k };

    // Seat + scene origin are stored without the moon parallax offset; the loop re-applies it.
    const seat = pageRect(S.hooks.seat);
    S.seatBase = { x: seat.cx, y: seat.cy - S.moonOffset };
    const scene = pageRect(S.hooks.scene);
    S.sceneBase = { x: scene.left, y: scene.top };
    S.seat = { x: S.seatBase.x, y: S.seatBase.y + S.moonOffset };
    S.sceneOrigin = { x: S.sceneBase.x, y: S.sceneBase.y + S.moonOffset };
    S.moonTop = pageRect(S.hooks.moon).top - S.moonOffset;

    S.docH = doc.scrollHeight;
    recomputeThresholds();

    // Text protection: cache text-block boxes (page coords), sorted by top for a cheap viewport filter
    S.textRects = Array.from(document.querySelectorAll('main h1, main h2, main h3, main h4, main p, main li, main button, main label, main blockquote, body > footer p'))
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 4 && r.height > 4)
      .map((r) => ({ l: r.left, r: r.right, t: r.top + window.scrollY, b: r.bottom + window.scrollY }))
      .sort((a, b) => a.t - b.t);

    S.headings = Array.from(document.querySelectorAll('main section h2, #gallery h3'));
    if (S.io) {
      S.io.disconnect();
      S.headings.forEach((h) => S.io.observe(h));
    }
  }

  // Scroll thresholds depend on the viewport height, which changes on mobile as the URL bar
  // shows/hides (often without a resize event), so this is cheap and re-run whenever it changes.
  function recomputeThresholds() {
    S.maxScroll = Math.max(0, S.docH - S.vh);
    S.approachStart = clamp(S.moonTop - S.vh * CONFIG.approachLead, CONFIG.cutScroll + S.vh * 0.5, Math.max(CONFIG.cutScroll + 1, S.maxScroll - 40));
    const land = Math.max(S.approachStart + 40, Math.min(S.maxScroll - 6, S.seat.y - S.vh * 0.5));
    // While landing/seated, never move the threshold past where he actually landed (no false lift-off)
    S.landStart = (S.state === 'LANDING' || S.state === 'SEATED') && S.landStart ? Math.min(land, S.landStart) : land;
  }

  /* =====================================================================
   * Roaming: a slow Lissajous-style wander over 10–90% of the viewport,
   * shaped by a soft text-avoidance field (no side is ever pinned).
   * ===================================================================== */
  function roamTarget(dt) {
    const R = CONFIG.roam;
    const r = S.roam;
    // Scrolling gently speeds up the wander and pushes him along his current direction
    r.t += dt * R.speed * (1 + Math.min(1.5, Math.abs(S.scrollVel) / 900));
    const a1 = (TAU * r.t) / R.periodsX[0] + r.ph[0];
    const sx = 0.64 * Math.sin(a1) + 0.36 * Math.sin((TAU * r.t) / R.periodsX[1] + r.ph[1]);
    // Two summed sines linger in the middle; a smooth odd curve spreads time evenly across thirds
    const nx = 0.5 + 0.5 * (Math.tanh(R.spread * sx) / Math.tanh(R.spread));
    const ny = 0.5 + 0.5 * (0.6 * Math.sin((TAU * r.t) / R.periodsY[0] + r.ph[2]) + 0.4 * Math.sin((TAU * r.t) / R.periodsY[1] + r.ph[3]));
    const dir = Math.cos(a1) >= 0 ? 1 : -1;
    r.sway = dt ? damp(r.sway, clamp(Math.abs(S.scrollVel) * R.scrollSway, 0, 90) * dir, 2.5, dt) : r.sway;
    const x = clamp(lerp(R.xMin, R.xMax, nx) * S.vw + r.sway, R.xMin * S.vw, R.xMax * S.vw);
    const screenY = lerp(R.verticalBand[0], R.verticalBand[1], ny) * S.vh;
    return { x, y: S.sy + screenY, screenY };
  }

  // Body box (viewport coords) used for text overlap — the torso/helmet region, not the limbs
  function bodyBox() {
    const w = S.figW * 0.34 * S.depthScale;
    const h = S.figW * 0.62 * S.depthScale;
    const cx = S.render.x;
    const cy = S.render.y - S.sy - S.figW * 0.32 * S.depthScale;
    return { l: cx - w, r: cx + w, t: cy - h, b: cy + h, cx, cy, area: 4 * w * h };
  }

  // Once per frame: opacity + a push out of any text block he overlaps (stronger if he lingers)
  function computeTextAvoidance(dt) {
    const box = bodyBox();
    const R = CONFIG.roam;
    let fx = 0;
    let fy = 0;
    let covered = 0;
    const top = S.sy - 40;
    const bottom = S.sy + S.vh + 40;
    for (const rect of S.textRects) {
      if (rect.b < top) continue;
      if (rect.t > bottom) break;
      const t = rect.t - S.sy;
      const b = rect.b - S.sy;
      const ox = Math.min(box.r, rect.r) - Math.max(box.l, rect.l);
      const oy = Math.min(box.b, b) - Math.max(box.t, t);
      if (ox <= 0 || oy <= 0) continue;
      covered += ox * oy;
      // Push along the axis of least penetration, away from the block's centre
      if (ox < oy * 1.6) fx += (box.cx < (rect.l + rect.r) / 2 ? -1 : 1) * Math.min(1, ox / 40);
      else fy += (box.cy < (t + b) / 2 ? -1 : 1) * Math.min(1, oy / 40);
    }
    // Never push him into a wall: near an edge, a sideways push becomes a vertical one
    const wallZone = CONFIG.roam.wallMargin * S.vw + S.figW * 0.9;
    if ((fx < 0 && box.cx < wallZone) || (fx > 0 && box.cx > S.vw - wallZone)) {
      fy += fy === 0 ? (box.cy < S.vh * 0.5 ? 1 : -1) * Math.abs(fx) : 0;
      fx = 0;
    }
    const free = S.state === 'DRIFT' || S.state === 'RETURN' || S.state === 'APPROACH';
    S.overText = free && covered / box.area > 0.12;
    S.overTextTime = S.overText ? S.overTextTime + dt : 0;
    const k = R.avoidStrength * (S.overTextTime > R.textMaxLinger ? 3 : 1);
    S.avoid.x = free ? fx * k : 0;
    S.avoid.y = free ? fy * k * 0.6 : 0;
    S.opacity = damp(S.opacity, S.overText ? R.textOpacity : 1, 5, dt);
  }

  // Soft, low-restitution walls (left / right / top): nudges, never a ball bounce
  function wallAccel(screenX, screenY) {
    const R = CONFIG.roam;
    const m = R.wallMargin * S.vw + S.figW * 0.4 * S.depthScale;
    let ax = 0;
    let ay = 0;
    if (screenX < m) ax += (m - screenX) * R.wallStiffness - S.vel.x * 2;
    if (screenX > S.vw - m) ax -= (screenX - (S.vw - m)) * R.wallStiffness + S.vel.x * 2;
    const topM = S.figW * 1.05;
    if (screenY < topM) ay += (topM - screenY) * R.wallStiffness - Math.min(0, S.vel.y - S.scrollVel) * 2;
    return { ax, ay };
  }

  // Lowest boot sole (viewport y) — the floor contact point for the idle bounce
  function bootBottomScreen() {
    // heel + toe of both boots (whichever is lowest touches first, whatever the body roll)
    const pts = [
      localToPage([80, 284], ['lN_bo', 'lN_sh', 'lN_th']), localToPage([106, 282], ['lN_bo', 'lN_sh', 'lN_th']),
      localToPage([102, 284], ['lF_bo', 'lF_sh', 'lF_th']), localToPage([128, 282], ['lF_bo', 'lF_sh', 'lF_th']),
    ];
    return Math.max(...pts.map((p) => p.y)) - S.sy;
  }

  /* =====================================================================
   * Story setup
   * ===================================================================== */
  function startStory() {
    S.sy = window.scrollY;
    if (S.sy <= CONFIG.cutScroll) {
      S.state = 'WORKING';
      S.pos = { ...S.workPoint };
      snapJoints(POSES.WORKING);
      S.rot = 8;
      attachRope();
    } else if (S.sy >= S.landStart || reachedPageBottom()) {
      S.landStart = Math.min(S.landStart, S.sy);
      setSeatedImmediately();
    } else {
      S.state = S.sy >= S.approachStart ? 'APPROACH' : 'DRIFT';
      const t = roamTarget(0);
      S.pos = { x: t.x, y: t.y };
      S.render = { ...S.pos };
      snapJoints(POSES.NEUTRAL_FLOAT);
      S.toolInHand = false;
      S.toolInHandEl.style.display = 'none';
      // A short loose rope end still trails from his waist
      const w = waistPage();
      S.ropes = [makeRope(5, w.x - 40, w.y - 30, w.x, w.y, 'astro')];
    }
    S.lastScrollAt = 0;
    S.nextTumbleAt = rand(CONFIG.tumbleGapMin, CONFIG.tumbleGapMax);
  }

  function setSeatedImmediately() {
    S.state = 'SEATED';
    S.pos = { ...S.seat };
    S.vel = { x: 0, y: 0 };
    S.rot = 0;
    snapJoints(POSES.SEATED);
    S.J.head.a = POSES.SEATED.head - 14;
    snapTargets();
    S.toolInHand = false;
    S.toolInHandEl.style.display = 'none';
    S.ropes = [];
    handOff();
  }

  function staticComposition() {
    // prefers-reduced-motion: station at the top, astronaut already seated, no rope, no loop.
    S.figure.style.transition = 'none';
    const toggle = document.getElementById('astroSoundToggle');
    if (toggle) toggle.hidden = true; // no glass hits under reduced motion, so no sound to control
    setSeatedImmediately();
    renderFigure();
    renderJoints(1);
    const onResize = () => { measure(); S.pos = { ...S.seat }; renderFigure(); };
    listen(window, 'resize', onResize);
  }

  function snapJoints(p) {
    JOINTS.forEach((j) => { S.J[j].a = p[j]; S.J[j].v = 0; });
    snapTargets();
  }

  /* =====================================================================
   * Events
   * ===================================================================== */
  function listen(target, type, fn, opts) {
    target.addEventListener(type, fn, opts);
    S.listeners.push([target, type, fn, opts]);
  }

  function bindEvents() {
    let resizeTimer = 0;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (!S) return;
        measure();
        if (S.state === 'WORKING') { S.pos = { ...S.workPoint }; attachRope(); }
        if (S.state === 'SEATED') S.pos = { ...S.seat };
      }, 150);
    };
    listen(window, 'resize', onResize, { passive: true });
    listen(window, 'orientationchange', onResize, { passive: true });
    if ('ResizeObserver' in window) {
      // Late-loading images change the page height: re-measure (debounced)
      S.ro = new ResizeObserver(onResize);
      S.ro.observe(document.body);
    }

    listen(window, 'mousemove', (e) => {
      if (!finePointer.matches) return;
      const m = S.mouse;
      const now = performance.now();
      const dt = Math.max(1, now - m.t) / 1000;
      if (m.active) {
        m.vx = (e.clientX - m.x) / dt;
        m.vy = (e.clientY - m.y) / dt;
        m.speed = Math.hypot(m.vx, m.vy);
      }
      m.x = e.clientX;
      m.y = e.clientY;
      m.t = now;
      m.active = true;
    }, { passive: true });
    listen(document, 'mouseleave', () => { S.mouse.active = false; }, { passive: true });

    listen(document, 'visibilitychange', () => {
      if (document.hidden) {
        cancelAnimationFrame(S.rafId);
        S.rafId = 0;
      } else if (!S.rafId) {
        S.lastNow = performance.now();
        S.rafId = requestAnimationFrame(frame);
      }
    });

    if ('IntersectionObserver' in window) {
      S.io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) startInspect(entry.target);
        });
      }, { rootMargin: '-30% 0px -58% 0px' });
      S.headings.forEach((h) => S.io.observe(h));
    }

    // Audio may only start after a user gesture: unlock on the first click / tap / key
    const unlock = () => Sound.unlock();
    ['pointerdown', 'keydown', 'touchstart'].forEach((type) => listen(window, type, unlock, { passive: true }));

    // Carousel → glass hit. The gallery script dispatches this on every slide change.
    listen(window, 'gallery:slidechange', requestGlassHit);
    const stage = document.getElementById('panoramicStage');
    if (stage && 'IntersectionObserver' in window) {
      S.galleryIo = new IntersectionObserver((entries) => {
        S.galleryVisible = entries[0].isIntersecting;
      }, { threshold: 0.35 });
      S.galleryIo.observe(stage);
    }
    initSoundToggle();
  }

  /* =====================================================================
   * Main loop — one rAF, clamped dt, fixed-rate sub-steps, transform-only output
   * ===================================================================== */
  function frame(now) {
    if (!S) return;
    S.rafId = requestAnimationFrame(frame);
    const rawDt = (now - S.lastNow) / 1000;
    S.lastNow = now;
    if (rawDt <= 0) return;
    const dt = Math.min(rawDt, 0.05);
    S.time += dt;
    S.stateTime += dt;

    // Performance guard
    S.frameEma = lerp(S.frameEma, rawDt * 1000, 0.05);
    if (!S.lowQuality) {
      S.slowFrames = S.frameEma > CONFIG.slowFrameMs ? S.slowFrames + 1 : 0;
      if (S.slowFrames > CONFIG.slowFrameCount) {
        S.lowQuality = true;
        document.documentElement.classList.add('astro-lowq');
      }
    }

    S.sy = window.scrollY;
    if (window.innerHeight !== S.vh) {
      S.vh = window.innerHeight;
      recomputeThresholds();
    }
    if (Math.abs(S.sy - S.lastSy) > 0.5) S.lastScrollAt = S.time;
    S.scrollVel = damp(S.scrollVel, (S.sy - S.lastSy) / dt, 8, dt);
    S.lastSy = S.sy;

    updateMoonParallax();
    updateState(dt);
    computeTextAvoidance(dt);
    updateCursor(dt);

    // Body + limbs integrate at a fixed rate (≈120 Hz) whatever the display refresh rate is
    const steps = Math.max(1, Math.ceil(dt * CONFIG.limb.substepHz));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      updateMotion(h);
      updatePose(h);
    }

    updateRope(dt);
    updateParticles(dt);
    renderFigure(dt);
    renderJoints();
    renderRope(dt);
    renderGlassFx(dt);
    updateShake(dt);
    debugThirds(dt);
  }

  function setState(next) {
    S.state = next;
    S.stateTime = 0;
  }

  /* =====================================================================
   * State machine (with hysteresis)
   * ===================================================================== */
  function updateState(dt) {
    const sy = S.sy;
    switch (S.state) {
      case 'WORKING':
        if (sy > CONFIG.cutScroll) {
          S.cut = { t: 0 };
          setState('CUT');
        }
        break;
      case 'CUT':
        S.cut.t += dt;
        if (S.cut.t >= CONFIG.cutTension) {
          snapRope();
          setState('DRIFT');
          S.wavePendingAt = S.time + 1.8;
        }
        break;
      case 'DRIFT':
        if (sy <= CONFIG.reattachScroll) { S.idleState.phase = 'roam'; setState('RETURN'); }
        else if (sy >= S.approachStart) { S.idleState.phase = 'roam'; setState('APPROACH'); }
        break;
      case 'GLASS': {
        const d = glassDur();
        if (S.glass && S.glass.t >= d.A + d.B + d.C + d.D) endGlass();
        break;
      }
      case 'RETURN': {
        if (sy > CONFIG.cutScroll) { setState('DRIFT'); break; }
        const d = Math.hypot(S.pos.x - S.workPoint.x, S.pos.y - S.workPoint.y);
        if (d < 10 && Math.hypot(S.vel.x, S.vel.y) < 40) reattach();
        break;
      }
      case 'APPROACH':
        if (sy < S.approachStart - 40) setState('DRIFT');
        else if (sy >= S.landStart - 2 || reachedPageBottom()) startLanding();
        break;
      case 'LANDING': {
        const L = S.landing;
        L.t += dt;
        if (!L.handed && sy < S.landStart - CONFIG.landAbortGap) {
          // Scrolled back up before touchdown: abort and float back up
          S.landing = null;
          S.vel = { x: 0, y: -60 };
          setState('APPROACH');
          break;
        }
        if (L.handed && sy < S.landStart - CONFIG.liftoffGap) { liftOff(); break; }
        if (L.t >= CONFIG.landDuration) setState('SEATED');
        break;
      }
      case 'SEATED':
        if (sy < S.landStart - CONFIG.liftoffGap) liftOff();
        break;
      default:
        break;
    }

    // Tumble scheduling (drift only)
    if (S.state === 'DRIFT' && S.idleState.phase === 'roam' && !S.tumble && S.time >= S.nextTumbleAt) {
      S.tumble = { t: 0, deg: (Math.random() < 0.5 ? -1 : 1) * rand(CONFIG.tumbleDegMin, CONFIG.tumbleDegMax) };
    }
    if (S.tumble) {
      S.tumble.t += dt * (S.state === 'DRIFT' ? 1 : 2.5); // finish quickly if the state changes
      if (S.tumble.t >= CONFIG.tumbleDuration) {
        S.tumble = null;
        S.nextTumbleAt = S.time + rand(CONFIG.tumbleGapMin, CONFIG.tumbleGapMax);
      }
    }

    // Pending friendly wave after the cut
    if (S.wavePendingAt && S.time >= S.wavePendingAt && S.state === 'DRIFT') {
      S.wavePendingAt = 0;
      startWave();
    }
  }

  /* =====================================================================
   * Body motion (page space)
   * ===================================================================== */
  function updateMotion(dt) {
    const prevVx = S.vel.x;
    const prevVy = S.vel.y;
    const prevRot = S.rot;
    let target = null;
    let k = CONFIG.followStiffness;
    let c = CONFIG.followDamping;
    let band = null;
    let extra = { ax: 0, ay: 0 };

    switch (S.state) {
      case 'WORKING':
        target = S.workPoint;
        k = 14; c = 7;
        break;
      case 'CUT': {
        // Rope tightens: he is drawn slightly away from the station before the snap
        const pull = smooth(S.cut.t / CONFIG.cutTension);
        target = { x: S.workPoint.x - 14 * pull, y: S.workPoint.y + 22 * pull };
        k = 18; c = 8;
        break;
      }
      case 'DRIFT':
        target = driftMotion(dt, (b) => { band = b; }, (kk, cc) => { k = kk; c = cc; });
        extra = wallAccel(S.pos.x, S.pos.y - S.sy);
        extra.ax += S.avoid.x;
        extra.ay += S.avoid.y;
        break;
      case 'GLASS':
        glassMotion(dt);
        break;
      case 'RETURN':
        target = S.workPoint;
        k = 4; c = 3.6;
        break;
      case 'APPROACH': {
        const d = roamTarget(dt);
        const raw = (S.sy - S.approachStart) / Math.max(1, S.landStart - S.approachStart);
        const a = smooth(raw);
        // Keep roaming until the moon is actually on screen, then glide across to the chair
        const moonVisible = smooth((S.sy + S.vh - S.moonTop) / (S.vh * 0.5));
        const ax = smooth(Math.max(raw - 0.45, 0) / 0.55) * moonVisible;
        const hoverY = S.seat.y - lerp(S.vh * 0.32, 70 * (S.scale / 0.7), a);
        target = { x: lerp(d.x, S.seat.x, ax), y: lerp(d.y, hoverY, a) };
        band = lerp(d.screenY, hoverY - S.sy, a);
        k = 7; c = 5;
        extra = { ax: S.avoid.x * (1 - a), ay: S.avoid.y * (1 - a) };
        // Small braking puffs while descending toward the chair
        if (S.vel.y > 25 && Math.random() < dt * 2.2) emitThrusterPuff(0, 1, 3);
        break;
      }
      case 'LANDING':
        landingMotion(dt);
        break;
      case 'SEATED':
        S.pos.x = S.seat.x;
        S.pos.y = S.seat.y;
        S.vel.x = 0;
        S.vel.y = 0;
        break;
      default:
        break;
    }

    if (target) {
      // Spring toward target (slight overshoot) + soft fields, capped to a slow-motion speed
      S.vel.x += (k * (target.x - S.pos.x) - c * S.vel.x + extra.ax) * dt;
      S.vel.y += (k * (target.y - S.pos.y) - c * S.vel.y + extra.ay) * dt;
      const sp = Math.hypot(S.vel.x, S.vel.y);
      if (sp > CONFIG.maxSpeed) {
        S.vel.x *= CONFIG.maxSpeed / sp;
        S.vel.y *= CONFIG.maxSpeed / sp;
      }
      S.pos.x += S.vel.x * dt;
      S.pos.y += S.vel.y * dt;
    }

    // Safety net (position only): the hip never leaves the viewport sideways
    if (S.state === 'DRIFT' || S.state === 'APPROACH') {
      const edge = S.figW * 0.5 + CONFIG.idleDriftX * 1.35; // covers the idle float offset too
      S.pos.x = clamp(S.pos.x, edge, S.vw - edge);
    }

    // Very fast scrolling: he may trail, but never leaves the band. Position only (velocity is
    // left untouched so the limbs never see a fake acceleration spike → no jitter).
    if (band != null) {
      const screenY = S.pos.y - S.sy;
      if (screenY < band - CONFIG.maxLift) S.pos.y = S.sy + band - CONFIG.maxLift;
      else if (screenY > band + CONFIG.maxSink) S.pos.y = S.sy + band + CONFIG.maxSink;
    }

    // Smoothed acceleration (drives Newton-style limb trail)
    const ax = (S.vel.x - prevVx) / dt;
    const ay = (S.vel.y - prevVy) / dt;
    S.acc.x = damp(S.acc.x, clamp(ax, -3000, 3000), 4, dt);
    S.acc.y = damp(S.acc.y, clamp(ay, -3000, 3000), 4, dt);

    // Whole-figure roll: lean into motion + idle roll + tumble (GLASS drives its own roll)
    if (S.state !== 'GLASS') {
      const floating = S.state === 'DRIFT' || S.state === 'APPROACH' || S.state === 'RETURN' || S.state === 'CUT';
      const t = S.time;
      const idleRoll = (Math.sin((t * TAU) / 7.3) * CONFIG.idleRoll + Math.sin((t * TAU) / 3.1 + 2) * CONFIG.idleRoll * 0.33);
      const tumble = S.tumble ? S.tumble.deg * Math.pow(Math.sin((Math.PI * S.tumble.t) / CONFIG.tumbleDuration), 2) : 0;
      let rotTarget = 0;
      if (S.state === 'WORKING') rotTarget = 8 + idleRoll * 0.25;
      else if (floating) {
        const lean = CONFIG.maxTilt * Math.tanh((S.vel.x * CONFIG.tiltFromVx + S.scrollVel * CONFIG.tiltFromScroll * 0.4) / CONFIG.maxTilt);
        const approachDamp = S.state === 'APPROACH' ? 1 - 0.8 * smooth((S.sy - S.approachStart) / Math.max(1, S.landStart - S.approachStart)) : 1;
        rotTarget = (lean + idleRoll) * approachDamp + tumble + (S.state === 'CUT' ? -6 : 0);
      }
      S.rot = damp(S.rot, rotTarget, S.state === 'LANDING' ? 5 : 2.6, dt);
      const yawTarget = floating ? 1 - CONFIG.idleYaw * (0.5 + 0.5 * Math.sin((t * TAU) / 9.7)) : 1;
      S.yaw = damp(S.yaw, yawTarget, 3, dt);
    }
    S.rotVel = (S.rot - prevRot) / dt;
  }

  /* DRIFT: roaming, plus the idle sink → bounce → hover → buoyancy cycle when scrolling stops */
  function driftMotion(dt, setBand, setSpring) {
    const I = S.idleState;
    const C = CONFIG.idle;
    const R = CONFIG.roam;
    const idleFor = S.time - S.lastScrollAt;
    const roam = roamTarget(dt);

    if (I.phase === 'roam') {
      if (idleFor > C.delayBeforeSink && !S.inspect) {
        I.phase = 'sink';
        I.bounces = 0;
        S.vel.y = Math.max(S.vel.y, -30); // drop leftover upward momentum: sinking starts right away
      }
    } else if (idleFor < 0.05) {
      // Visitor scrolls again: lift off smoothly back onto the roaming path (springs, no teleport)
      I.phase = 'roam';
      emitThrusterPuff(0, 1, 3);
    }

    if (I.phase === 'roam') {
      const t = applyInspect({ x: roam.x, y: roam.y }, dt);
      setBand(roam.screenY);
      setSpring(R.stiffness, R.damping);
      return t;
    }

    // Idle phases work in viewport space (the page is not scrolling)
    const floor = S.vh - C.floorMargin;
    // keep wandering sideways, slowly
    S.vel.x += (1.4 * (roam.x - S.pos.x) - 1.8 * S.vel.x) * dt;

    if (I.phase === 'sink') {
      S.vel.y = Math.min(S.vel.y + C.sinkAccel * dt, C.maxSinkSpeed);
      const boot = bootBottomScreen();
      if (boot >= floor && S.vel.y > 0) {
        // Soft touch: rise 60–140 px (first) then ~30% of that (second), then settle into a hover
        S.pos.y -= boot - floor;
        I.bounces += 1;
        const rise = I.bounces === 1
          ? lerp(C.firstBounce[0], C.firstBounce[1], clamp(S.vel.y / C.maxSinkSpeed, 0, 1)) * (C.restitution / 0.4)
          : I.lastRise * C.secondBounceRatio;
        I.lastRise = rise;
        S.vel.y = -Math.sqrt(2 * C.sinkAccel * rise);
        kickLimbs(I.bounces === 1 ? 1 : 0.45);
        if (I.bounces === 1) emitThrusterPuff(0, 1, 2);
        if (I.bounces >= 2) { I.phase = 'settle'; }
      }
    } else if (I.phase === 'settle') {
      // last little arc, then hover just above the floor
      S.vel.y = Math.min(S.vel.y + C.sinkAccel * dt, C.maxSinkSpeed);
      const boot = bootBottomScreen();
      if (S.vel.y > 0 && boot >= floor - C.hoverGap) { I.phase = 'hover'; I.hoverAt = S.time; }
    } else if (I.phase === 'hover' || I.phase === 'buoy') {
      const boot = bootBottomScreen();
      let goalHip = S.pos.y - S.sy - (boot - (floor - C.hoverGap));
      let kk = 4;
      let cc = 4;
      if (I.phase === 'hover' && S.time - I.hoverAt > C.settleHoverTime) I.phase = 'buoy';
      if (I.phase === 'buoy') { goalHip = Math.min(goalHip, S.vh * C.buoyancyY); kk = 0.9; cc = 1.8; }
      S.vel.y += (kk * (S.sy + goalHip - S.pos.y) - cc * S.vel.y) * dt;
    }

    const w = wallAccel(S.pos.x, S.pos.y - S.sy);
    S.vel.x += (w.ax + S.avoid.x) * dt;
    S.vel.y += (S.avoid.y * 0.5) * dt;
    S.pos.x += S.vel.x * dt;
    S.pos.y += S.vel.y * dt;
    // Never below the floor
    const boot = bootBottomScreen();
    if (boot > floor + 1) S.pos.y -= boot - floor;
    return null;
  }

  function kickLimbs(f) {
    // On the floor touch the limbs swing up and follow through — as a decaying pose layer, so it
    // passes through the same target filter + springs (no velocity step, no jolt)
    S.kick = Math.max(S.kick || 0, f);
  }

  function landingMotion(dt) {
    const L = S.landing;
    const td = CONFIG.landTouchdown;
    const s = S.seat;
    if (L.t < td) {
      // Feet-first descent with braking puffs, aligning over the seat
      const u = easeInOut(L.t / td);
      S.pos.x = lerp(L.from.x, s.x, smooth(L.t / (td * 0.8)));
      S.pos.y = lerp(L.from.y, s.y, u);
      if (L.t > 0.15 && L.t < td - 0.2 && L.t - L.lastPuff > 0.26) {
        L.lastPuff = L.t;
        emitThrusterPuff(0, 1, 4);
      }
    } else {
      // Touchdown: cushion compresses, a tiny low-gravity rebound, then settle
      const q = (L.t - td) / 0.6;
      S.pos.x = s.x;
      S.pos.y = s.y - (q < 1 ? CONFIG.landRebound * Math.sin(Math.PI * q) * (1 - q * 0.5) : 0);
      if (!L.compressed) {
        L.compressed = true;
        S.hooks.cushion.classList.add('is-compressed');
        setTimeout(() => S && S.hooks.cushion.classList.remove('is-compressed'), 380);
      }
    }
    if (!L.handed && L.t >= CONFIG.landHandoff) {
      L.handed = true;
      handOff();
    }
    S.vel.x = 0;
    S.vel.y = 0;
  }

  // Live check (only used near the end): visual viewport height is what really bounds scrolling on
  // mobile, where the URL bar makes innerHeight and the scrollable range disagree.
  function reachedPageBottom() {
    const visible = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    return S.sy + visible >= document.documentElement.scrollHeight - 6;
  }

  function startLanding() {
    // Abort / lift-off gaps are measured from where the landing actually began
    S.landStart = Math.min(S.landStart, S.sy);
    S.landing = { t: 0, from: { ...S.pos }, handed: false, compressed: false, lastPuff: 0 };
    S.tumble = null;
    setState('LANDING');
  }

  function liftOff() {
    if (S.inScene) handBack();
    S.landing = null;
    S.vel = { x: 0, y: -140 };
    setState('APPROACH');
    emitThrusterPuff(0, 1, 6);
  }

  function handOff() {
    // Move the figure into the moon scene between chair-back and chair-front, so it scrolls natively.
    S.hooks.slot.appendChild(S.figure);
    S.inScene = true;
  }

  function handBack() {
    S.overlay.appendChild(S.figure);
    S.inScene = false;
  }

  /* =====================================================================
   * Section inspection
   * ===================================================================== */
  function startInspect(heading) {
    if (!S || S.state !== 'DRIFT' || S.idleState.phase !== 'roam' || S.time < S.inspectCooldownUntil || S.inspect) return;
    const range = document.createRange();
    range.selectNodeContents(heading);
    const r = range.getBoundingClientRect();
    if (r.width < 2) return;
    // Float beside the heading on whichever side has more open space
    const openRight = S.vw - r.right;
    const openLeft = r.left;
    const right = openRight >= openLeft;
    const gap = 40 + S.figW * 0.45;
    const x = right ? clamp(r.right + gap, S.figW * 0.5, S.vw - S.figW * 0.5) : clamp(r.left - gap, S.figW * 0.5, S.vw - S.figW * 0.5);
    // He faces right: a heading on his left gets a backward point, on his right a forward point
    S.inspect = { t: 0, x, y: r.top + r.height / 2 + window.scrollY + S.figW * 0.35, layer: right ? POINT_BACK : POINT_FWD };
    S.inspectCooldownUntil = S.time + CONFIG.inspectCooldown;
  }

  function inspectWeight() {
    if (!S.inspect) return 0;
    const { t } = S.inspect;
    const a = CONFIG.inspectIn;
    const h = CONFIG.inspectHold;
    const o = CONFIG.inspectOut;
    if (t < a) return easeInOut(t / a);
    if (t < a + h) return 1;
    return 1 - easeInOut((t - a - h) / o);
  }

  function applyInspect(target, dt) {
    if (!S.inspect) return target;
    S.inspect.t += dt;
    const total = CONFIG.inspectIn + CONFIG.inspectHold + CONFIG.inspectOut;
    if (S.inspect.t >= total) { S.inspect = null; return target; }
    const w = inspectWeight() * CONFIG.inspectReach;
    return { x: lerp(target.x, S.inspect.x, w), y: lerp(target.y, S.inspect.y, w * 0.6) };
  }

  /* =====================================================================
   * Cursor (zero-g parallax, wave, thruster puff)
   * ===================================================================== */
  function figureScreenCentre() {
    // Roughly the chest, in viewport coordinates
    const y = S.inScene ? S.render.y - S.sy : S.render.y - S.sy;
    return { x: S.render.x, y: y - 50 * S.scale };
  }

  function updateCursor(dt) {
    const m = S.mouse;
    const floating = S.state === 'DRIFT' || S.state === 'APPROACH' || S.state === 'RETURN' || S.state === 'CUT';
    let tx = 0;
    let ty = 0;
    if (m.active && floating && !S.isMobile) {
      tx = ((m.x / S.vw) - 0.5) * 2 * CONFIG.cursorMaxOffset;
      ty = ((m.y / S.vh) - 0.5) * 2 * CONFIG.cursorMaxOffset * 0.75;
    }
    const o = S.cursorOff;
    o.vx += (CONFIG.cursorStiffness * (tx - o.x) - CONFIG.cursorDamping * o.vx) * dt;
    o.vy += (CONFIG.cursorStiffness * (ty - o.y) - CONFIG.cursorDamping * o.vy) * dt;
    o.x = clamp(o.x + o.vx * dt, -30, 30);
    o.y = clamp(o.y + o.vy * dt, -30, 30);

    if (!m.active || S.isMobile) return;
    m.speed = damp(m.speed, 0, 4, dt);
    const c = figureScreenCentre();
    const dist = Math.hypot(m.x - c.x, m.y - c.y);

    if ((S.state === 'DRIFT' || S.state === 'WORKING') && dist < CONFIG.waveRadius && S.time > S.waveCooldownUntil && !S.wave) startWave();

    if (floating && dist < CONFIG.puffRadius && m.speed > CONFIG.puffMouseSpeed && S.time > S.puffCooldownUntil) {
      S.puffCooldownUntil = S.time + CONFIG.puffCooldown;
      const nx = (c.x - m.x) / (dist || 1);
      const ny = (c.y - m.y) / (dist || 1);
      S.vel.x += nx * CONFIG.puffImpulse;
      S.vel.y += ny * CONFIG.puffImpulse;
      S.legFlick = 1;
      emitThrusterPuff(-nx, -ny, 6);
    }
  }

  function startWave() {
    S.wave = { t: 0 };
    S.waveCooldownUntil = S.time + CONFIG.waveCooldown;
  }

  /* =====================================================================
   * Pose animator: base pose blend + additive layers → per-joint springs
   * ===================================================================== */
  function updatePose(dt) {
    const L = CONFIG.limb;
    const t = S.time;
    const raw = {};
    let base;
    let idleW = 1;
    switch (S.state) {
      case 'WORKING':
      case 'CUT':
        base = POSES.WORKING;
        idleW = 0.35;
        break;
      case 'RETURN': {
        const d = Math.hypot(S.pos.x - S.workPoint.x, S.pos.y - S.workPoint.y);
        base = blendPoses(POSES.WORKING, POSES.NEUTRAL_FLOAT, smooth(d / 160));
        idleW = 0.8;
        break;
      }
      case 'APPROACH': {
        const a = smooth((S.sy - S.approachStart) / Math.max(1, S.landStart - S.approachStart));
        base = blendPoses(POSES.NEUTRAL_FLOAT, POSES.UPRIGHT_APPROACH, a);
        idleW = 1 - 0.8 * a;
        break;
      }
      case 'LANDING': {
        const lt = S.landing ? S.landing.t : 0;
        base = blendPoses(POSES.UPRIGHT_APPROACH, POSES.SEATED, smooth((lt - 1.2) / 1.4));
        idleW = 0.15 * (1 - smooth(lt / 1.2));
        break;
      }
      case 'SEATED':
        base = POSES.SEATED;
        idleW = 0.12; // just the faintest life in the hands and feet
        break;
      default:
        base = POSES.NEUTRAL_FLOAT;
    }
    JOINTS.forEach((j) => { raw[j] = base[j]; });

    // Purposeful work at the panel: turn, tighten, pause, check
    if (S.state === 'WORKING') {
      const busy = smooth((Math.sin(t * 0.55) + 0.3) * 2);
      raw.aN_fo += 7 * Math.sin(t * 1.7) * busy;
      raw.aN_ha += 14 * Math.sin(t * 3.1) * busy;
      raw.head += 4 * Math.sin(t * 0.43);
    }

    // Snap / recoil reaction: weight rises quickly then relaxes (both eased — never a step)
    S.flailGoal = damp(S.flailGoal, 0, 1.4, dt);
    S.flail = damp(S.flail, S.flailGoal, 10, dt);
    if (S.flail > 0.001) JOINTS.forEach((j) => { raw[j] = lerp(raw[j], POSES.FLAILING_RELEASE[j], S.flail); });

    // Inspect: extend an arm toward the heading (either side)
    const iw = S.state === 'DRIFT' && S.inspect ? inspectWeight() : 0;
    if (iw > 0.001) Object.entries(S.inspect.layer).forEach(([j, v]) => { raw[j] = lerp(raw[j], v, iw); });

    // Glass hit: tuck during anticipation, hands out against the glass at impact
    if (S.state === 'GLASS' && S.glass) {
      const g = S.glass;
      Object.entries(TUCK_LAYER).forEach(([j, v]) => { raw[j] = lerp(raw[j], v, g.tuck); });
      Object.entries(IMPACT_LAYER).forEach(([j, v]) => { raw[j] = lerp(raw[j], v, g.press); });
    }

    // Wave
    if (S.wave) {
      S.wave.t += dt;
      const d = CONFIG.waveDuration;
      const env = S.wave.t < 0.5 ? smooth(S.wave.t / 0.5) : 1 - smooth((S.wave.t - (d - 0.6)) / 0.6);
      const osc = Math.sin(S.wave.t * 9);
      raw.aN_up = lerp(raw.aN_up, -158, env);
      raw.aN_fo = lerp(raw.aN_fo, -18 + 26 * osc, env);
      raw.aN_ha = lerp(raw.aN_ha, 12 * Math.sin(S.wave.t * 9 + 1), env);
      raw.aN_fi = lerp(raw.aN_fi, -8, env);
      if (S.wave.t > d) S.wave = null;
    }

    // Floor-touch reaction: limbs swing upward, then settle (decaying layer)
    if (S.kick > 0.001) {
      Object.entries(KICK_LAYER).forEach(([j, v]) => { raw[j] += v * S.kick; });
      S.kick = damp(S.kick, 0, 2.2, dt);
    }

    // Leg flick on thruster puff
    if (S.legFlick > 0.001) {
      const f = S.legFlick * Math.sin(S.legFlick * 9);
      raw.lN_th -= 16 * f;
      raw.lN_sh += 18 * f;
      raw.lF_th += 12 * f;
      S.legFlick = damp(S.legFlick, 0, 3, dt);
    }

    // Newton: limbs trail opposite the body's (smoothed) acceleration, then swing back
    if (S.state !== 'SEATED' && S.state !== 'LANDING') {
      const kx = 14 * Math.tanh((S.acc.x * L.newtonGain) / 14);
      const ky = 14 * Math.tanh((S.acc.y * L.newtonGain) / 14);
      ['aN_up', 'aN_fo', 'lN_th', 'lN_sh'].forEach((j) => { raw[j] += kx + ky; });
      ['aF_up', 'aF_fo', 'lF_th', 'lF_sh'].forEach((j) => { raw[j] += kx - ky; });
    }

    // Lazy, asymmetric sway: per-joint layered sines (incommensurate periods, never mirrored),
    // slightly larger when the body moves faster
    const speed = Math.hypot(S.vel.x, S.vel.y - S.scrollVel * 0.5);
    const sway = idleW * L.noiseAmp * (S.isMobile ? 0.6 : 1) * (1 + L.speedGain * Math.min(1.5, speed / 600));
    if (sway > 0.001) {
      JOINTS.forEach((j) => {
        if ((j === 'aN_fi' || j === 'aF_fi') && S.lowQuality) return;
        const amp = IDLE_AMP[jointType(j)];
        let n = 0;
        for (const c of S.noise[j]) n += c.amp * Math.sin((t * TAU * L.noiseSpeed) / c.period + c.ph);
        raw[j] += sway * amp * n;
      });
    }

    // Fingers curl a little with wrist/forearm speed (smoothed below, so never flickers)
    raw.aN_fi += Math.min(22, (Math.abs(S.J.aN_ha.v) + Math.abs(S.J.aN_fo.v)) * 0.08);
    raw.aF_fi += Math.min(22, (Math.abs(S.J.aF_ha.v) + Math.abs(S.J.aF_fo.v)) * 0.08);

    // Head stabilization: counter-rotates ~35% of body roll
    if (S.state !== 'SEATED') raw.head -= 0.35 * S.rot;

    // Head turns toward the cursor (cursor height only, smoothed below)
    if (S.mouse.active && !S.isMobile && S.state !== 'GLASS') {
      const ch = figureScreenCentre();
      raw.head += clamp((S.mouse.y - ch.y) / 300, -1, 1) * (S.state === 'SEATED' ? 8 : 10);
    }

    // Seated gaze: helmet tilted back toward the sky, with an occasional slow pan
    if (S.state === 'SEATED' || S.state === 'LANDING') {
      const lt = S.state === 'SEATED' ? 99 : (S.landing ? S.landing.t : 0);
      const gaze = smooth((lt - 2.3) / 1.0);
      raw.head += gaze * (-14 + 4 * Math.sin(t * 0.21) + 2 * Math.sin(t * 0.07 + 1));
    }

    // ---- Integrate: soft limits → low-pass target → hierarchical lag → spring ----
    const zeta = L.dampingRatio;
    const wT = 2 / Math.max(0.05, L.targetSmoothing); // critically damped target filter
    const absVel = {};
    JOINTS.forEach((j) => {
      const type = jointType(j);
      const goal = softLimit(raw[j], LIMITS[type]);

      // Low-pass the target itself (critically damped): any pose/state change becomes a ~0.6–1s blend
      const T = S.T[j];
      T.v += (wT * wT * (goal - T.x) - 2 * wT * T.v) * dt;
      T.x += T.v * dt;

      // Follow-through: lag behind the parent's absolute rotation (root roll for torso/thighs)
      const parent = PARENT[j];
      const parentVel = parent ? absVel[parent] : S.rotVel;
      const target = T.x - parentVel * L.lag[type];

      const st = S.J[j];
      const w = L.stiffness * L.stiffnessScale[type];
      let acc = w * w * (target - st.a) - 2 * zeta * w * st.v;
      acc = clamp(acc, -L.maxAngAcc, L.maxAngAcc);
      st.v = clamp(st.v + acc * dt, -L.maxAngVel, L.maxAngVel);
      st.a += st.v * dt;
      absVel[j] = st.v + parentVel;
    });
  }

  function snapTargets() {
    // Keep the target filters in sync when a pose is set instantly (story start / seated load)
    JOINTS.forEach((j) => { S.T[j].x = S.J[j].a; S.T[j].v = 0; });
  }

  function blendPoses(a, b, t) {
    const out = {};
    JOINTS.forEach((j) => { out[j] = lerp(a[j], b[j], t); });
    return out;
  }

  /* =====================================================================
   * Forward kinematics helpers (local SVG point → page coordinates)
   * ===================================================================== */
  function localToPage(pt, chain) {
    let p = pt;
    for (const j of chain) p = rotAbout(p, PIVOTS[j], S.J[j].a);
    const dx = (p[0] - HIP[0]) * S.scale * S.yaw * S.depthScale * (1 + S.squash);
    const dy = (p[1] - HIP[1]) * S.scale * S.depthScale * (1 - S.squash);
    const r = (S.rot * Math.PI) / 180;
    return {
      x: S.render.x + dx * Math.cos(r) - dy * Math.sin(r),
      y: S.render.y + dx * Math.sin(r) + dy * Math.cos(r),
    };
  }
  const waistPage = () => localToPage([116, 164.5], ['torso']);
  const handPage = () => localToPage([80, 190], ['aN_ha', 'aN_fo', 'aN_up', 'torso']);

  /* =====================================================================
   * Tether rope (verlet chain)
   * ===================================================================== */
  function makeRope(n, ax, ay, bx, by, kind) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const x = lerp(ax, bx, t);
      const y = lerp(ay, by, t) + Math.sin(t * Math.PI) * 10;
      pts.push({ x, y, px: x, py: y });
    }
    const len = Math.hypot(bx - ax, by - ay);
    const seg = (len * (kind === 'full' ? CONFIG.ropeSlack : 1.05)) / (n - 1);
    return { pts, seg, baseSeg: seg, kind };
  }

  function attachRope() {
    S.render = { x: S.pos.x, y: S.pos.y };
    const w = waistPage();
    S.ropes = [makeRope(CONFIG.ropePoints, S.anchor.x, S.anchor.y, w.x, w.y, 'full')];
    S.astroStubOpacity = 1;
  }

  function snapRope() {
    const full = S.ropes.find((r) => r.kind === 'full');
    if (full) {
      const i = CONFIG.ropeCutIndex;
      const cutPt = full.pts[i];
      const station = { pts: full.pts.slice(0, i + 1).map((p) => ({ ...p })), seg: full.seg, kind: 'station' };
      const astro = { pts: full.pts.slice(i).map((p) => ({ ...p })), seg: full.seg, kind: 'astro' };
      // Recoil: the two loose ends whip back toward their owners
      const sEnd = station.pts[station.pts.length - 1];
      sEnd.px = sEnd.x + (sEnd.x - S.anchor.x) * 0.12;
      sEnd.py = sEnd.y + (sEnd.y - S.anchor.y) * 0.12;
      const aEnd = astro.pts[0];
      const w = waistPage();
      aEnd.px = aEnd.x + (aEnd.x - w.x) * 0.1;
      aEnd.py = aEnd.y + (aEnd.y - w.y) * 0.1;
      S.ropes = [station, astro];
      emitSpark(cutPt.x, cutPt.y);
    }
    // Nudged free: soft impulse away from the station, startled splay, tool drifts off
    S.vel.x -= 70;
    S.vel.y += 95;
    S.flailGoal = 1;
    releaseTool();
  }

  function reattach() {
    S.toolInHand = true;
    S.toolInHandEl.style.display = '';
    S.tool = null;
    S.toolEl.setAttribute('opacity', '0');
    setState('WORKING');
    attachRope();
  }

  function updateRope(dt) {
    if (!S.ropes.length) return;
    const iterations = S.lowQuality ? 3 : CONFIG.ropeIterations;
    const dampF = Math.pow(CONFIG.ropeDamping, dt * 60);
    const g = CONFIG.ropeSag * dt * dt;
    const w = waistPage();
    S.ropes.forEach((rope) => {
      const pts = rope.pts;
      const n = pts.length;
      // The cut: rope draws taut (segment length shrinks to the straight-line distance)
      if (rope.kind === 'full') {
        const pull = S.state === 'CUT' ? smooth(S.cut.t / CONFIG.cutTension) : 0;
        const straight = Math.hypot(w.x - S.anchor.x, w.y - S.anchor.y) / (n - 1);
        rope.seg = lerp(rope.baseSeg, straight * 0.995, pull);
      }
      for (let i = 0; i < n; i++) {
        const p = pts[i];
        const vx = (p.x - p.px) * dampF;
        const vy = (p.y - p.py) * dampF;
        p.px = p.x;
        p.py = p.y;
        // tiny drifting currents so loose ends float rather than hang
        const drift = rope.kind === 'full' ? 0 : Math.sin(S.time * 0.9 + i * 0.7) * 6 * dt * dt;
        p.x += vx + drift;
        p.y += vy + g;
      }
      const pinA = rope.kind === 'full' || rope.kind === 'station' ? S.anchor : null;
      const pinB = rope.kind === 'full' || rope.kind === 'astro' ? w : null;
      for (let it = 0; it < iterations; it++) {
        if (pinA) { pts[0].x = pinA.x; pts[0].y = pinA.y; }
        if (pinB) { pts[n - 1].x = pinB.x; pts[n - 1].y = pinB.y; }
        for (let i = 0; i < n - 1; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 0.0001;
          // Rope: only resists stretching (it may slacken freely)
          if (d <= rope.seg && rope.kind !== 'full') continue;
          const diff = (d - rope.seg) / d;
          const aPinned = (i === 0 && pinA);
          const bPinned = (i + 1 === n - 1 && pinB);
          const wa = aPinned ? 0 : bPinned ? 1 : 0.5;
          const wb = bPinned ? 0 : aPinned ? 1 : 0.5;
          a.x += dx * diff * wa;
          a.y += dy * diff * wa;
          b.x -= dx * diff * wb;
          b.y -= dy * diff * wb;
        }
      }
      if (pinA) { pts[0].x = pinA.x; pts[0].y = pinA.y; }
      if (pinB) { pts[n - 1].x = pinB.x; pts[n - 1].y = pinB.y; }
    });

    // The loose end at his waist settles and is stowed as he lines up with the chair
    const stowing = S.state === 'APPROACH' || S.state === 'LANDING' || S.state === 'SEATED';
    S.astroStubOpacity = damp(S.astroStubOpacity, stowing ? 0 : 1, 1.5, dt);
  }

  function ropeD(pts) {
    const sy = S.sy;
    if (pts.length < 2) return '';
    let d = `M${pts[0].x.toFixed(1)} ${(pts[0].y - sy).toFixed(1)}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) / 2;
      const my = (pts[i].y + pts[i + 1].y) / 2;
      d += ` Q${pts[i].x.toFixed(1)} ${(pts[i].y - sy).toFixed(1)} ${mx.toFixed(1)} ${(my - sy).toFixed(1)}`;
    }
    const l = pts[pts.length - 1];
    return `${d} L${l.x.toFixed(1)} ${(l.y - sy).toFixed(1)}`;
  }

  function renderRope(dt = 1 / 60) {
    const paths = S.ropePaths;
    for (let i = 0; i < 2; i++) {
      const rope = S.ropes[i];
      const d = rope ? ropeD(rope.pts) : '';
      const op = rope && rope.kind === 'astro' ? S.astroStubOpacity : 1;
      paths[i].outer.setAttribute('d', d);
      paths[i].inner.setAttribute('d', d);
      paths[i].outer.setAttribute('opacity', op.toFixed(3));
      paths[i].inner.setAttribute('opacity', op.toFixed(3));
    }
    // Tension glow just before the snap
    if (S.state === 'CUT' && S.ropes[0]) {
      S.tensionPath.setAttribute('d', ropeD(S.ropes[0].pts));
      S.tensionPath.setAttribute('opacity', (0.45 * smooth(S.cut.t / CONFIG.cutTension)).toFixed(3));
    } else {
      S.tensionPath.setAttribute('opacity', '0');
    }

    // Floating tool
    if (S.tool) {
      const tl = S.tool;
      tl.x += tl.vx * dt;
      tl.y += tl.vy * dt;
      tl.ang += tl.va * dt;
      tl.life -= dt;
      S.toolEl.setAttribute('transform', `translate(${tl.x.toFixed(1)} ${(tl.y - S.sy).toFixed(1)}) rotate(${tl.ang.toFixed(1)}) scale(${(S.scale / 0.7).toFixed(3)})`);
      S.toolEl.setAttribute('opacity', clamp(tl.life / 2, 0, 1).toFixed(3));
      if (tl.life <= 0) S.tool = null;
    }
  }

  function releaseTool() {
    if (!S.toolInHand) return;
    S.toolInHand = false;
    S.toolInHandEl.style.display = 'none';
    const h = handPage();
    S.tool = { x: h.x, y: h.y, vx: rand(18, 34), vy: rand(-26, -12), ang: rand(-20, 20), va: rand(-40, 40), life: 9 };
  }

  /* =====================================================================
   * Particles: thruster puffs and the snap spark
   * ===================================================================== */
  function emitThrusterPuff(dirX, dirY, count) {
    // Nozzles sit under the backpack; particles leave opposite to the thrust direction
    const nozzles = [localToPage([60.5, 183], ['torso']), localToPage([114.5, 183], ['torso'])];
    for (let i = 0; i < count; i++) {
      const n = nozzles[i % 2];
      spawnParticle({
        x: n.x, y: n.y,
        vx: dirX * rand(40, 80) + rand(-18, 18),
        vy: dirY * rand(40, 80) + rand(-12, 12),
        life: rand(0.35, 0.55), r0: rand(1.4, 2.4) * (S.scale / 0.7), r1: rand(4, 7) * (S.scale / 0.7),
        color: '#dcefff', alpha: 0.55,
      });
    }
  }

  function emitSpark(x, y) {
    for (let i = 0; i < 12; i++) {
      const a = rand(0, TAU);
      const sp = rand(60, 220);
      spawnParticle({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rand(0.18, 0.38), r0: rand(1, 2.2), r1: 0.4, color: i % 3 ? '#ffd28a' : '#ffffff', alpha: 1 });
    }
  }

  function spawnParticle(p) {
    if (S.particles.length >= S.particleEls.length) S.particles.shift();
    S.particles.push({ ...p, t: 0 });
  }

  function updateParticles(dt) {
    S.particles = S.particles.filter((p) => (p.t += dt) < p.life);
    S.particleEls.forEach((el, i) => {
      const p = S.particles[i];
      if (!p) { el.setAttribute('opacity', '0'); return; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.2, dt);
      p.vy *= Math.pow(0.2, dt);
      const k = p.t / p.life;
      el.setAttribute('cx', p.x.toFixed(1));
      el.setAttribute('cy', (p.y - S.sy).toFixed(1));
      el.setAttribute('r', lerp(p.r0, p.r1, k).toFixed(2));
      el.setAttribute('fill', p.color);
      el.setAttribute('opacity', (p.alpha * (1 - k)).toFixed(3));
    });
  }

  /* =====================================================================
   * Rendering
   * ===================================================================== */
  function renderFigure(dt = 1 / 60) {
    const t = S.time;
    const floating = S.state === 'DRIFT' || S.state === 'APPROACH' || S.state === 'RETURN' || S.state === 'CUT' || S.state === 'WORKING';
    const idleW = S.state === 'WORKING' ? 0.4 : (floating ? (S.state === 'APPROACH' ? 0.6 : 1) : 0);
    S.idleW = damp(S.idleW == null ? idleW : S.idleW, idleW, 2, dt);
    const ix = S.idleW * (Math.sin((t * TAU) / 5.3) * CONFIG.idleDriftX + Math.sin((t * TAU) / 2.1 + 1.3) * CONFIG.idleDriftX * 0.35);
    const iy = S.idleW * (Math.sin((t * TAU) / 6.1 + 0.4) * CONFIG.idleDriftY + Math.sin((t * TAU) / 2.7) * CONFIG.idleDriftY * 0.35);

    S.render.x = S.pos.x + ix + S.cursorOff.x;
    S.render.y = S.pos.y + iy + S.cursorOff.y;

    let x;
    let y;
    if (S.inScene) {
      x = S.render.x - S.sceneOrigin.x;
      y = S.render.y - S.sceneOrigin.y;
    } else {
      x = S.render.x;
      y = S.render.y - S.sy;
    }
    const px = HIP[0] * S.scale;
    const py = HIP[1] * S.scale;
    const ds = S.depthScale;
    const sqx = 1 + S.squash;
    const sqy = 1 - S.squash;
    S.figure.style.transform = `translate3d(${(x - px).toFixed(3)}px, ${(y - py).toFixed(3)}px, 0) rotate(${S.rot.toFixed(3)}deg) scale(${(S.yaw * ds * sqx).toFixed(4)}, ${(ds * sqy).toFixed(4)})`;

    // Semi-transparent while crossing text (eased in computeTextAvoidance)
    const op = (S.isMobile ? 0.86 : 1) * (S.state === 'GLASS' ? 1 : S.opacity);
    if (Math.abs(op - S.appliedOpacity) > 0.004) {
      S.appliedOpacity = op;
      S.figure.style.opacity = op.toFixed(3);
    }
    // Visor glare flash at the glass impact
    S.visorFlash = damp(S.visorFlash, 0, 5, dt);
    if (S.visorFlashEl) S.visorFlashEl.setAttribute('opacity', S.visorFlash.toFixed(3));
  }

  function renderJoints() {
    JOINTS.forEach((j) => {
      const [px, py] = PIVOTS[j];
      const v = `rotate(${S.J[j].a.toFixed(3)} ${px} ${py})`;
      S.jointEls[j].forEach((el) => el.setAttribute('transform', v));
    });
    // Breathing: ~1% chest/backpack pulse, 4s period
    const b = 1 + CONFIG.breath * Math.sin((S.time * TAU) / 4);
    const bt = `translate(${(100 * (1 - b)).toFixed(3)} ${(130 * (1 - b)).toFixed(3)}) scale(${b.toFixed(4)})`;
    S.breatheEls.forEach((el) => el.setAttribute('transform', bt));
  }

  /* =====================================================================
   * Carousel glass hit: anticipation → accelerating approach (grows in depth)
   * → impact (squash, glare, sound, crack) → recoil → rejoin the roaming path
   * ===================================================================== */
  const glassDur = () => {
    const G = CONFIG.glassHit;
    return { A: G.anticipationMs / 1000, B: G.approachMs / 1000, C: G.impactMs / 1000, D: G.recoilMs / 1000 };
  };

  function requestGlassHit() {
    if (!S || reducedQuery.matches || S.state !== 'DRIFT' || !S.galleryVisible) return;
    if (S.time < S.glassCooldownUntil) return;
    const G = CONFIG.glassHit;
    const d = glassDur();
    S.glassCooldownUntil = S.time + Math.max(G.cooldown, d.A + d.B + d.C + d.D);
    const maxScale = S.isMobile ? G.maxScaleMobile : G.maxScale * rand(0.92, 1.08);
    // Helmet lands at 35–65% of the screen height on the right side; hip sits below it in depth
    const helmetY = S.vh * rand(G.impactYRange[0], G.impactYRange[1]);
    const impact = { x: S.vw * rand(G.impactXRange[0], G.impactXRange[1]), y: helmetY + 116 * S.scale * maxScale };
    impact.x = Math.min(impact.x, S.vw - S.figW * 0.45 * maxScale);
    const start = { x: S.render.x, y: S.render.y - S.sy };
    const n = S.glassCount++;
    S.glass = {
      t: 0, start, impact, maxScale,
      back: { x: start.x - 26, y: start.y + 14 },
      roll0: S.rot,
      rollImpact: (n % 2 ? -1 : 1) * rand(6, 16),
      spin: (Math.random() < 0.5 ? -1 : 1) * rand(30, 55),
      yawImpact: 1 - rand(0, 0.08),               // a hint of pitch/yaw variation per hit
      pitch: 1 + rand(-0.05, 0.05),
      impacted: false, rejoin: null, tuck: 0, press: 0,
      last: { ...start },
    };
    S.idleState.phase = 'roam';
    S.inspect = null;
    S.tumble = null;
    S.wave = null;
    setState('GLASS');
  }

  function glassMotion(dt) {
    const g = S.glass;
    const G = CONFIG.glassHit;
    const { A, B, C, D } = glassDur();
    g.t += dt;
    const t = g.t;
    let p;
    let scale;
    let roll;
    let squash = 0;
    let yaw = 1;
    if (t < A) {
      // 1. Anticipation: ease back and away, limbs pull in
      const u = easeInOut(t / A);
      p = { x: lerp(g.start.x, g.back.x, u), y: lerp(g.start.y, g.back.y, u) };
      scale = 1 - 0.04 * u;
      roll = lerp(g.roll0, g.roll0 - 5, u);
      g.tuck = u;
    } else if (t < A + B) {
      // 2. Approach: ease-in (accelerating toward the viewer), grows in depth, limbs trail
      const u = (t - A) / B;
      const e = u * u * u;
      p = { x: lerp(g.back.x, g.impact.x, e), y: lerp(g.back.y, g.impact.y, e) - 34 * Math.sin(Math.PI * u) };
      scale = lerp(0.96, g.maxScale, e);
      roll = lerp(g.roll0 - 5, g.rollImpact, easeInOut(u));
      yaw = lerp(1, g.yawImpact, e);
      g.tuck = 1 - smooth(u * 1.4);
      g.press = smooth((u - 0.6) / 0.4);
    } else if (t < A + B + C) {
      // 3. Impact: pressed against the glass — squash, glare, sound, crack (first frame only)
      const u = (t - A - B) / C;
      p = { ...g.impact };
      scale = g.maxScale;
      roll = g.rollImpact;
      yaw = g.yawImpact;
      squash = G.squash * Math.sin(Math.PI * u);
      g.tuck = 0;
      g.press = 1;
      if (!g.impacted) glassImpact(g);
    } else {
      // 5. Recoil: rebound away, shrink back to 1.0 while spinning slowly, limbs flailing
      const u = clamp((t - A - B - C) / D, 0, 1);
      const e = 1 - Math.pow(1 - u, 3);
      if (!g.rejoin) {
        const r = roamTarget(0);
        g.rejoin = { x: r.x, y: r.screenY };
        S.flailGoal = 0.85;
      }
      p = { x: lerp(g.impact.x, g.rejoin.x, e), y: lerp(g.impact.y, g.rejoin.y, e) };
      scale = lerp(g.maxScale, 1, e);
      roll = g.rollImpact + g.spin * e;
      yaw = lerp(g.yawImpact, 1, e);
      g.press = 1 - smooth(u * 2);
    }
    // Screen space → page space, with a continuous velocity for the limb/rope physics
    S.vel.x = (p.x - g.last.x) / dt;
    S.vel.y = (p.y - g.last.y) / dt + S.scrollVel;
    g.last = p;
    S.pos.x = p.x;
    S.pos.y = S.sy + p.y;
    S.depthScale = scale;
    S.squash = squash;
    S.rot = roll;
    S.yaw = yaw;
  }

  function endGlass() {
    const g = S.glass;
    S.glass = null;
    S.depthScale = 1;
    S.squash = 0;
    S.yaw = 1;
    // Rejoin roaming with the recoil's (near-zero) velocity: springs take over, no teleport
    S.vel.x *= 0.3;
    S.vel.y = S.scrollVel * 0.3;
    S.lastScrollAt = S.time; // give him a moment before any idle sink
    if (g) S.roam.sway = 0;
    setState('DRIFT');
  }

  function glassImpact(g) {
    g.impacted = true;
    const G = CONFIG.glassHit;
    S.visorFlash = 1;
    // Helmet contact point on the "glass"
    const hx = clamp(g.impact.x + 8 * S.scale * g.maxScale, 20, S.vw - 20);
    const hy = clamp(g.impact.y - 112 * S.scale * g.maxScale, 20, S.vh - 20);
    spawnGlassFx(hx, hy);
    if (!reducedQuery.matches) {
      S.shake = { t: 0, amp: S.isMobile ? G.shakeMobile : G.shake };
    }
    if (S.soundOn && S.time - S.lastSoundAt > G.cooldown * 0.9) {
      S.lastSoundAt = S.time;
      Sound.play(g.pitch);
    }
  }

  /* Ripple + hairline crack + glare sweep, all in the overlay SVG (pointer-events: none). */
  function spawnGlassFx(x, y) {
    const G = CONFIG.glassHit;
    const k = S.isMobile ? 0.6 : 1;
    let d = '';
    if (G.crackEnabled) {
      const rays = 7 + Math.floor(Math.random() * 4);
      for (let i = 0; i < rays; i++) {
        let a = (i / rays) * TAU + rand(-0.25, 0.25);
        let px = x;
        let py = y;
        const len = rand(36, 118) * k;
        const segs = 3 + Math.floor(Math.random() * 2);
        d += `M${px.toFixed(1)} ${py.toFixed(1)}`;
        for (let s = 0; s < segs; s++) {
          a += rand(-0.22, 0.22);
          px += Math.cos(a) * (len / segs);
          py += Math.sin(a) * (len / segs);
          d += `L${px.toFixed(1)} ${py.toFixed(1)}`;
          if (s === 1 && Math.random() < 0.35) {
            const ba = a + rand(0.5, 0.9) * (Math.random() < 0.5 ? -1 : 1);
            d += `M${px.toFixed(1)} ${py.toFixed(1)}L${(px + Math.cos(ba) * len * 0.3).toFixed(1)} ${(py + Math.sin(ba) * len * 0.3).toFixed(1)}M${px.toFixed(1)} ${py.toFixed(1)}`;
          }
        }
      }
      // a small concentric fracture ring around the contact point
      const rr = rand(10, 16) * k;
      d += `M${(x + rr).toFixed(1)} ${y.toFixed(1)}A${rr.toFixed(1)} ${(rr * 0.92).toFixed(1)} 0 1 1 ${(x + rr - 0.1).toFixed(1)} ${(y - 2).toFixed(1)}`;
    }
    S.glassEls.crackDark.setAttribute('d', d);
    S.glassEls.crackLight.setAttribute('d', d);
    S.glassFx = { t: 0, x, y, dur: G.reactionMs / 1000, k };
  }

  function renderGlassFx(dt) {
    const fx = S.glassFx;
    const E = S.glassEls;
    if (!fx) return;
    fx.t += dt;
    const u = clamp(fx.t / fx.dur, 0, 1);
    const ripple = 1 - Math.pow(1 - u, 3);
    E.ring1.setAttribute('cx', fx.x.toFixed(1));
    E.ring1.setAttribute('cy', fx.y.toFixed(1));
    E.ring1.setAttribute('r', (14 + 170 * ripple * fx.k).toFixed(1));
    E.ring1.setAttribute('opacity', (0.5 * (1 - u)).toFixed(3));
    E.ring2.setAttribute('cx', fx.x.toFixed(1));
    E.ring2.setAttribute('cy', fx.y.toFixed(1));
    E.ring2.setAttribute('r', (8 + 100 * clamp(ripple * 1.3, 0, 1) * fx.k).toFixed(1));
    E.ring2.setAttribute('opacity', (0.35 * (1 - u)).toFixed(3));
    const crackOp = u < 0.25 ? 0.9 : 0.9 * (1 - smooth((u - 0.25) / 0.75));
    E.crackDark.setAttribute('opacity', (crackOp * 0.45).toFixed(3));
    E.crackLight.setAttribute('opacity', crackOp.toFixed(3));
    // Glare: a soft diagonal band sweeping across the impact zone
    const gx = fx.x - 220 + 440 * easeInOut(u);
    E.glare.setAttribute('transform', `translate(${gx.toFixed(1)} ${(fx.y - 160).toFixed(1)}) rotate(18)`);
    E.glare.setAttribute('opacity', (0.22 * Math.sin(Math.PI * u)).toFixed(3));
    if (u >= 1) {
      S.glassFx = null;
      [E.ring1, E.ring2, E.crackDark, E.crackLight, E.glare].forEach((el) => el.setAttribute('opacity', '0'));
    }
  }

  function updateShake(dt) {
    const sh = S.shake;
    const main = S.hooks.main;
    if (!sh || !main) return;
    sh.t += dt;
    const dur = CONFIG.glassHit.shakeMs / 1000;
    if (sh.t >= dur) {
      main.style.transform = '';
      S.shake = null;
      return;
    }
    const f = 1 - sh.t / dur;
    const x = Math.sin(sh.t * 95) * sh.amp * f;
    const y = Math.cos(sh.t * 120) * sh.amp * 0.6 * f;
    main.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
  }

  /* =====================================================================
   * Sound: synthesized glass hit (Web Audio), optional sample override,
   * unlocked on first gesture, silently skipped while locked or muted.
   * ===================================================================== */
  const Sound = {
    ctx: null,
    master: null,
    buffer: null,
    fileTried: false,
    unlock() {
      try {
        if (!this.ctx) {
          const Ctx = window.AudioContext || window.webkitAudioContext;
          if (!Ctx) return;
          this.ctx = new Ctx();
          const comp = this.ctx.createDynamicsCompressor();
          comp.threshold.value = -16;
          comp.knee.value = 8;
          comp.ratio.value = 12;
          comp.attack.value = 0.002;
          comp.release.value = 0.12;
          this.master = this.ctx.createGain();
          this.master.gain.value = CONFIG.glassHit.volume;
          this.master.connect(comp);
          comp.connect(this.ctx.destination);
          this.loadFile();
        }
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      } catch (_) { /* audio unavailable: stay silent */ }
    },
    loadFile() {
      const url = CONFIG.glassHit.soundFileUrl;
      if (!url || this.fileTried || !this.ctx) return;
      this.fileTried = true;
      fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
        .then((b) => this.ctx.decodeAudioData(b))
        .then((buf) => { this.buffer = buf; })
        .catch(() => { /* fall back to the synthesized sound */ });
    },
    play(pitch = 1) {
      try {
        const ctx = this.ctx;
        if (!ctx || ctx.state !== 'running') return; // locked: skip silently
        this.master.gain.value = CONFIG.glassHit.volume;
        const now = ctx.currentTime;
        const out = this.master;
        if (this.buffer) {
          const src = ctx.createBufferSource();
          src.buffer = this.buffer;
          src.playbackRate.value = pitch;
          src.connect(out);
          src.start(now);
          return;
        }
        // Click: 12 ms of decaying, high-passed noise
        const len = Math.floor(ctx.sampleRate * 0.012);
        const nb = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = nb.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
        const noise = ctx.createBufferSource();
        noise.buffer = nb;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 2400 * pitch;
        const ng = ctx.createGain();
        ng.gain.value = 0.7;
        noise.connect(hp).connect(ng).connect(out);
        noise.start(now);
        // Glass "ping" partials
        [[1200, 0.32, 0.24], [2900, 0.2, 0.17], [5100, 0.12, 0.12]].forEach(([f, g, decay]) => {
          const o = ctx.createOscillator();
          o.type = 'sine';
          o.frequency.value = f * pitch * rand(0.99, 1.01);
          const gn = ctx.createGain();
          gn.gain.setValueAtTime(0.0001, now);
          gn.gain.exponentialRampToValueAtTime(g, now + 0.004);
          gn.gain.exponentialRampToValueAtTime(0.0001, now + decay);
          o.connect(gn).connect(out);
          o.start(now);
          o.stop(now + decay + 0.02);
        });
        // Soft body thump
        const th = ctx.createOscillator();
        th.type = 'sine';
        th.frequency.setValueAtTime(90 * pitch, now);
        th.frequency.exponentialRampToValueAtTime(55, now + 0.08);
        const tg = ctx.createGain();
        tg.gain.setValueAtTime(0.0001, now);
        tg.gain.exponentialRampToValueAtTime(0.55, now + 0.006);
        tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
        th.connect(tg).connect(out);
        th.start(now);
        th.stop(now + 0.1);
      } catch (_) { /* never throw from a decorative sound */ }
    },
  };

  function initSoundToggle() {
    const btn = document.getElementById('astroSoundToggle');
    if (!btn) return;
    btn.hidden = false;
    let stored = null;
    try { stored = window.localStorage.getItem('astro.sound'); } catch (_) { /* storage blocked */ }
    setSoundOn(stored ? stored === 'on' : CONFIG.glassHit.soundEnabled && !reducedQuery.matches);
    listen(btn, 'click', () => {
      setSoundOn(!S.soundOn);
      try { window.localStorage.setItem('astro.sound', S.soundOn ? 'on' : 'off'); } catch (_) { /* storage blocked */ }
      Sound.unlock();
    });
  }

  function setSoundOn(on) {
    S.soundOn = on;
    const btn = document.getElementById('astroSoundToggle');
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(on));
    btn.title = on ? 'Space sound effects: on' : 'Space sound effects: off';
    const icon = btn.querySelector('.material-symbols-outlined');
    if (icon) icon.textContent = on ? 'volume_up' : 'volume_off';
  }

  /* =====================================================================
   * Moon parallax: the whole ground layer (photo, chair, seat slot) moves
   * slightly slower than the page. Transform only, written only when it changes.
   * ===================================================================== */
  function updateMoonParallax() {
    const el = S.hooks.parallax;
    if (!el) return;
    const max = S.isMobile ? CONFIG.moonParallaxMax * 0.55 : CONFIG.moonParallaxMax;
    const near = S.sy + S.vh * 2 > S.moonTop;
    const off = near ? clamp((S.sy - S.maxScroll) * CONFIG.moonParallax, -max, 0) : -max;
    if (Math.abs(off - S.moonOffset) > 0.02) {
      S.moonOffset = off;
      el.style.transform = `translate3d(0, ${off.toFixed(3)}px, 0)`;
    }
    S.seat.y = S.seatBase.y + S.moonOffset;
    S.sceneOrigin.y = S.sceneBase.y + S.moonOffset;
  }

  /* Dev check (?debug in the URL): share of drift time spent in the left / middle / right thirds */
  function debugThirds(dt) {
    const D = S.dbg;
    if (!D.on) return;
    if (S.state === 'DRIFT' || S.state === 'GLASS') {
      const third = S.render.x < S.vw / 3 ? 0 : S.render.x < (2 * S.vw) / 3 ? 1 : 2;
      D.samples.push([S.time, third, dt]);
    }
    while (D.samples.length && D.samples[0][0] < S.time - 60) D.samples.shift();
    if (S.time >= D.nextLog) {
      D.nextLog = S.time + 10;
      const tot = [0, 0, 0];
      D.samples.forEach(([, th, d]) => { tot[th] += d; });
      const sum = tot[0] + tot[1] + tot[2] || 1;
      // eslint-disable-next-line no-console
      console.info(`[astronaut] last 60s — left ${(100 * tot[0] / sum).toFixed(0)}% · middle ${(100 * tot[1] / sum).toFixed(0)}% · right ${(100 * tot[2] / sum).toFixed(0)}%`);
    }
  }

  /* =====================================================================
   * Boot + live reduced-motion switching
   * ===================================================================== */
  const onReducedChange = () => { destroy(); init(); };
  if (reducedQuery.addEventListener) reducedQuery.addEventListener('change', onReducedChange);
  else if (reducedQuery.addListener) reducedQuery.addListener(onReducedChange);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // Read-only snapshot for tuning in the console: AstronautJourney.debug()
  const debug = () => (S ? {
    state: S.state, scrollY: Math.round(S.sy), approachStart: Math.round(S.approachStart), landStart: Math.round(S.landStart),
    maxScroll: Math.round(S.maxScroll), seat: S.seat, pos: { x: Math.round(S.pos.x), y: Math.round(S.pos.y) }, inScene: S.inScene, mobile: S.isMobile,
    idle: S.idleState.phase, opacity: +S.opacity.toFixed(2), depthScale: +S.depthScale.toFixed(2), soundOn: S.soundOn, galleryVisible: S.galleryVisible,
  } : null);

  window.AstronautJourney = { init, destroy, setPreset, debug, CONFIG, PRESETS };
})();
