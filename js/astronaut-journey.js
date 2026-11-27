/* =====================================================================
 * Astronaut story — a calm, cinematic, scroll-directed overlay (2001 / Interstellar).
 *
 * Four scenes, nothing on screen in between:
 *   1 WORKING  → tethered at the photographed station edge (top-right), tool in hand
 *   2 CUT → DEPART → the tether snaps; he drifts away on pure inertia (straight line,
 *              constant spin) and recedes into depth until he is gone
 *   3 CAMEO    → mid-page, he crosses far behind the Experience timeline (small, dim)
 *   4 APPROACH → LANDING → SEATED: he comes in from deep space toward the viewer, brakes
 *              with thruster puffs, lands feet-first in 1/6 g with a dust plume, then sits
 *              down into the red lounge chair (feet planted, hips back and down) and looks up
 *   RETURN     → back at the very top: he flies home from the distance and re-clips
 *
 * Motion rules: in space nothing eases toward targets — velocity and spin are constant until
 * something visible changes them (snap, thruster). Depth (Z) is expressed as perspective scale.
 *
 * Page hooks: #space-station, #station-anchor, #moon, #moon-scene, #moon-parallax,
 *             #chair-seat-anchor, #chair-cushion, #astro-seat-slot, #experience (cameo).
 * One rAF loop, fixed-rate sub-steps, transform/opacity-only output, aria-hidden, no pointer events.
 * API: window.AstronautJourney.{ init(), destroy(), debug(), CONFIG }
 * ===================================================================== */
(function () {
  'use strict';

  /* =====================================================================
   * CONFIG — every tunable value lives here.
   * ===================================================================== */
  const CONFIG = {
    breakpoint: 768,
    figureWidth: { desktop: 140, mobile: 80 },

    // Scene 1 → 2
    cutScroll: 60,                   // px scrolled before the tether snaps
    cutTension: 0.4,                 // s the rope draws taut before it parts
    reattachScroll: 14,              // px from the top where he flies home and re-clips
    returnDuration: 4.5,             // s, flight home from the distance

    // Scene 2: inertial departure (time-based, independent of scroll)
    depart: {
      duration: 7,                   // s until he has vanished
      velocity: [-36, 26],           // px/s on screen — constant (no easing)
      recede: 0.8,                   // depth growth per second (scale = 1 / depth)
      spin: 7,                       // deg/s, constant
      fadeLast: 2.2,                 // s of fade at the end
    },

    // Scene 3: cameo behind the Experience section (scroll-scrubbed)
    cameo: {
      enabled: true,
      sectionId: 'experience',
      from: [1.08, 0.26],            // viewport fractions (enters right)
      to: [-0.08, 0.6],              // exits left
      scale: [0.28, 0.34],           // far away — a slight approach while crossing
      roll: [-38, 38],               // constant-rate rotation across the pass
      opacity: 0.55,
    },

    // Scene 4: approach from deep space toward the viewer (scroll-scrubbed)
    approach: {
      lead: 2.0,                     // starts when the moon top is this many viewport-heights below
      start: [0.6, 0.08],            // viewport fractions, far away
      startScale: 0.22,
      startRoll: 32,
      hoverAbove: 95,                // px above the stand point at the end of the scrub
      follow: 6,                     // critically damped follow of the scrubbed path (1/s)
    },

    // Landing + sitting (time-based once he reaches the hover point)
    landing: {
      descend: 1.5,                  // s, last braking descent to touchdown (1/6 g)
      absorb: 0.6,                   // s, knees absorb the touchdown
      pause: 0.5,                    // s, standing still in front of the chair
      sit: 2.0,                      // s, lowering into the chair
      settle: 1.2,                   // s, lean back + look up at the Earth
      abortGap: 60,                  // px back up before touchdown → floats back up
      liftoffGap: 140,               // px back up once seated → stands and lifts off
    },

    breath: 0.012,                   // chest/backpack scale pulse

    // Tether rope (verlet chain)
    ropePoints: 12, ropeSlack: 1.2, ropeIterations: 8, ropeDamping: 0.985, ropeSag: 28, ropeCutIndex: 7,

    // Limb motion: one continuous spring system, sub-stepped at a fixed rate
    limb: {
      stiffness: 7.5,
      dampingRatio: 0.85,
      stiffnessScale: { torso: 1.15, head: 0.95, up: 1, fo: 0.85, ha: 0.75, fi: 0.7, th: 1, sh: 0.85, bo: 0.75 },
      lag: { torso: 0.06, head: 0.12, up: 0.09, fo: 0.15, ha: 0.21, fi: 0.25, th: 0.08, sh: 0.14, bo: 0.2 },
      targetSmoothing: 0.4,          // s (shortened during the landing so the feet stay planted)
      noiseSpeed: 0.75,              // calm: slower swells
      noiseAmp: 0.6,                 // calm: small sway — the suit is stiff
      maxAngVel: 120,
      maxAngAcc: 1000,
      substepHz: 120,
    },

    moonParallax: 0.08, moonParallaxMax: 24,
    slowFrameMs: 24, slowFrameCount: 90,
  };

  /* =====================================================================
   * RIG — joint pivots (SVG units, viewBox 0 0 200 300). Degrees, clockwise-positive.
   * He faces right: for a hanging limb, negative swings it forward (right).
   * N = near side (drawn in front), F = far side (behind the torso).
   * ===================================================================== */
  const PIVOTS = {
    torso: [100, 162], head: [100, 92],
    aN_up: [70, 106], aN_fo: [69.5, 145], aN_ha: [69.5, 180], aN_fi: [70, 196],
    aF_up: [130, 106], aF_fo: [130.5, 145], aF_ha: [130.5, 180], aF_fi: [130.5, 196],
    lN_th: [89, 180], lN_sh: [89.5, 225], lN_bo: [91, 262],
    lF_th: [111, 180], lF_sh: [111.5, 225], lF_bo: [113, 262],
  };
  const JOINTS = Object.keys(PIVOTS);
  const HIP = [100, 180]; // root pivot — this point lands on #chair-seat-anchor
  const jointType = (j) => (j === 'torso' || j === 'head' ? j : j.split('_')[1]);
  const pose = (o) => Object.assign(Object.fromEntries(JOINTS.map((j) => [j, 0])), o);

  const POSES = {
    // Microgravity neutral body posture: relaxed, slightly curled
    NEUTRAL_FLOAT: pose({ torso: 8, head: -4, aN_up: -28, aN_fo: -38, aN_ha: -10, aN_fi: 8, aF_up: -18, aF_fo: -46, aF_ha: -6, aF_fi: 10, lN_th: -26, lN_sh: 34, lN_bo: -6, lF_th: -14, lF_sh: 28, lF_bo: -4 }),
    WORKING: pose({ torso: 12, head: -14, aN_up: -118, aN_fo: -28, aN_ha: 6, aN_fi: 4, aF_up: -150, aF_fo: -14, aF_ha: 10, aF_fi: 18, lN_th: 14, lN_sh: 22, lN_bo: 8, lF_th: 24, lF_sh: 14, lF_bo: 6 }),
    // Snap: a small, startled opening of the arms (calm, not a flail)
    RELEASE: pose({ torso: -4, head: -8, aN_up: 24, aN_fo: -34, aN_fi: -6, aF_up: -60, aF_fo: -10, aF_fi: -6, lN_th: -30, lN_sh: 30, lF_th: 6, lF_sh: 24 }),
    // Feet-down for the landing, arms slightly out for balance
    UPRIGHT: pose({ head: -6, aN_up: 18, aN_fo: -16, aN_fi: 6, aF_up: -20, aF_fo: -12, aF_fi: 6, lN_th: -6, lN_sh: 10, lN_bo: -4, lF_th: 4, lF_sh: 6, lF_bo: -4 }),
    // Knees soak up the touchdown
    ABSORB: pose({ torso: 12, head: -2, aN_up: 22, aN_fo: -24, aF_up: -24, aF_fo: -20, lN_th: -30, lN_sh: 44, lN_bo: -12, lF_th: -26, lF_sh: 40, lF_bo: -12 }),
    // Standing on the ground, arms relaxed
    STAND: pose({ head: -4, aN_up: 6, aN_fo: -14, aN_fi: 8, aF_up: -4, aF_fo: -12, aF_fi: 8 }),
    // Mid-sit: hips going back, torso forward to balance, arms reaching for the armrests
    CROUCH: pose({ torso: 24, head: -12, aN_up: 34, aN_fo: -28, aN_ha: -6, aF_up: 26, aF_fo: -30, aF_ha: -6, lN_th: -56, lN_sh: 70, lN_bo: -14, lF_th: -52, lF_sh: 66, lF_bo: -14 }),
    // Reclined in the lounge chair, hands on the armrests, boots flat on the ground
    SEATED: pose({ torso: -22, head: -6, aN_up: -20, aN_fo: -20, aN_ha: 12, aN_fi: 16, aF_up: -14, aF_fo: -26, aF_ha: 10, aF_fi: 16, lN_th: -82, lN_sh: 74, lN_bo: -6, lF_th: -76, lF_sh: 70, lF_bo: -6 }),
  };

  const PARENT = {
    torso: null, head: 'torso',
    aN_up: 'torso', aN_fo: 'aN_up', aN_ha: 'aN_fo', aN_fi: 'aN_ha',
    aF_up: 'torso', aF_fo: 'aF_up', aF_ha: 'aF_fo', aF_fi: 'aF_ha',
    lN_th: null, lN_sh: 'lN_th', lN_bo: 'lN_sh',
    lF_th: null, lF_sh: 'lF_th', lF_bo: 'lF_sh',
  };
  const LIMITS = { torso: [-35, 35], head: [-45, 35], up: [-178, 118], fo: [-152, 28], ha: [-58, 52], fi: [-26, 42], th: [-118, 58], sh: [-12, 142], bo: [-42, 42] };
  const IDLE_AMP = { torso: 3, head: 4, up: 13, fo: 16, ha: 11, fi: 7, th: 9, sh: 12, bo: 8 };
  const softLimit = (x, range) => {
    const c = (range[0] + range[1]) / 2;
    const h = (range[1] - range[0]) / 2;
    return c + h * Math.tanh((x - c) / h);
  };

  /* =====================================================================
   * SVG ART — astronaut, shaded as a lit 3D figure (key light upper-left,
   * cool Earthshine rim on the right, ambient occlusion at the joints).
   * ===================================================================== */
  const ASTRONAUT_SVG = `
<svg viewBox="0 0 200 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="astCyl" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#d9e1eb"/><stop offset="0.14" stop-color="#ffffff"/><stop offset="0.36" stop-color="#eef2f7"/>
      <stop offset="0.62" stop-color="#c3cddb"/><stop offset="0.83" stop-color="#8797ae"/><stop offset="0.93" stop-color="#7a8aa2"/><stop offset="1" stop-color="#a9c7ee"/>
    </linearGradient>
    <linearGradient id="astCylFar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#c3ccd8"/><stop offset="0.16" stop-color="#e4e9f0"/><stop offset="0.42" stop-color="#ccd4df"/>
      <stop offset="0.68" stop-color="#9eabbe"/><stop offset="0.88" stop-color="#6f7f97"/><stop offset="1" stop-color="#8aa6cc"/>
    </linearGradient>
    <linearGradient id="astBootCyl" x1="0" y1="0" x2="1" y2="0.4">
      <stop offset="0" stop-color="#e9edf2"/><stop offset="0.3" stop-color="#f7f9fb"/><stop offset="0.7" stop-color="#aab5c5"/><stop offset="1" stop-color="#7d8aa0"/>
    </linearGradient>
    <radialGradient id="astTorso" cx="0.34" cy="0.26" r="0.9">
      <stop offset="0" stop-color="#ffffff"/><stop offset="0.32" stop-color="#f1f4f8"/><stop offset="0.66" stop-color="#ccd5e1"/>
      <stop offset="0.9" stop-color="#8e9db4"/><stop offset="1" stop-color="#7f90aa"/>
    </radialGradient>
    <radialGradient id="astSphere" cx="0.32" cy="0.28" r="0.8">
      <stop offset="0" stop-color="#ffffff"/><stop offset="0.45" stop-color="#e8edf3"/><stop offset="0.85" stop-color="#9aa8bc"/><stop offset="1" stop-color="#8396b3"/>
    </radialGradient>
    <radialGradient id="astSphereFar" cx="0.32" cy="0.28" r="0.8">
      <stop offset="0" stop-color="#eef2f6"/><stop offset="0.5" stop-color="#cfd7e1"/><stop offset="1" stop-color="#7486a2"/>
    </radialGradient>
    <radialGradient id="astAO" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#1a2438" stop-opacity=".42"/><stop offset="1" stop-color="#1a2438" stop-opacity="0"/>
    </radialGradient>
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
    <radialGradient id="astHelmet" cx="0.3" cy="0.24" r="0.92">
      <stop offset="0" stop-color="#ffffff"/><stop offset="0.28" stop-color="#f5f7fa"/><stop offset="0.6" stop-color="#d3dae5"/>
      <stop offset="0.85" stop-color="#97a5bb"/><stop offset="1" stop-color="#6c7c96"/>
    </radialGradient>
    <radialGradient id="astVisor" cx="0.62" cy="0.3" r="0.85">
      <stop offset="0" stop-color="#d9a24c"/><stop offset="0.22" stop-color="#9a5f1c"/>
      <stop offset="0.52" stop-color="#5a3410"/><stop offset="0.8" stop-color="#24140a"/><stop offset="1" stop-color="#0b0604"/>
    </radialGradient>
    <linearGradient id="astEarth" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#cfe9ff" stop-opacity="0"/><stop offset="0.4" stop-color="#9fd0ff"/><stop offset="1" stop-color="#3f86ff" stop-opacity="0.2"/>
    </linearGradient>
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
    <path d="M101 178C100 194 101 210 103 224H120C122 210 122 194 121 178Z" fill="url(#astCylFar)" stroke="#7f8ca2" stroke-width=".7"/><path d="M103.6 182C102.6 196 103.1 210 105 221" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" fill="none" opacity="0.3"/><path d="M119.2 182C120.2 196 119.9 210 118.2 221" stroke="#9cc6ff" stroke-width="1.2" stroke-linecap="round" fill="none" opacity="0.27"/>
    <path d="M102 203C108 205.5 114 205.5 120.5 203" stroke="#e8742b" stroke-width="1.7" fill="none"/>
    <path d="M104 215C109 218 114 218 119 215" stroke="rgba(60,75,100,.35)" stroke-width="1" fill="none"/>
    <g data-j="lF_sh">
      <ellipse cx="111.5" cy="225" rx="9.6" ry="5" fill="#c6cfdb" stroke="#7f8ca2" stroke-width=".7"/>
      <path d="M103 226C102 238 103 250 105 262H119C121 250 121 238 120 226Z" fill="url(#astCylFar)" stroke="#7f8ca2" stroke-width=".7"/><path d="M105.6 229C104.7 240 105.2 250 107 259" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" fill="none" opacity="0.3"/><path d="M117.6 229C118.6 240 118.4 250 117 259" stroke="#9cc6ff" stroke-width="1.2" stroke-linecap="round" fill="none" opacity="0.27"/>
      <path d="M105 241C110 243 114 243 118 241M105 250C110 252 114 252 118 250" stroke="rgba(60,75,100,.3)" stroke-width="1" fill="none"/>
      <g data-j="lF_bo">
        <path d="M102 260H120L122 269C128 271 131 275 130 279C129 282 126 284 121 284H103C100 284 99 281 100 277Z" fill="url(#astBootCyl)" stroke="#7f8ca2" stroke-width=".7"/>
        <path d="M100 282H130" stroke="#55606f" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M104 266H118M104 271H120" stroke="rgba(60,75,100,.35)" stroke-width="1"/>
      </g>
    </g>
  </g>

  <!-- Far arm + torso shell -->
  <g data-j="torso">
    <g data-j="aF_up">
      <circle cx="130" cy="106" r="11" fill="url(#astSphereFar)" stroke="#7f8ca2" stroke-width=".7"/>
      <path d="M121 106C120 120 120 132 122 144H139C141 132 141 120 140 106Z" fill="url(#astCylFar)" stroke="#7f8ca2" stroke-width=".7"/><path d="M123.6 110C122.6 122 122.6 132 124 141" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" fill="none" opacity="0.3"/><path d="M138.6 110C139.6 122 139.6 132 138.2 141" stroke="#9cc6ff" stroke-width="1.2" stroke-linecap="round" fill="none" opacity="0.27"/>
      <path d="M122 125C128 127 134 127 139 125M122 134C128 136 134 136 139 134" stroke="rgba(60,75,100,.3)" stroke-width="1" fill="none"/>
      <g data-j="aF_fo">
        <ellipse cx="130.5" cy="145" rx="9" ry="4.6" fill="#c6cfdb" stroke="#7f8ca2" stroke-width=".7"/>
        <path d="M123 146C122 157 123 168 124 177H137C139 168 139 157 138 146Z" fill="url(#astCylFar)" stroke="#7f8ca2" stroke-width=".7"/><path d="M125.2 149C124.3 159 124.7 168 125.7 174" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" fill="none" opacity="0.3"/><path d="M136.4 149C137.4 159 137.2 168 136 174" stroke="#9cc6ff" stroke-width="1.2" stroke-linecap="round" fill="none" opacity="0.27"/>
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
      <path d="M70 100C82 90 118 90 130 100L136 114C138 130 130 148 122 160H78C70 148 62 130 64 114Z" fill="url(#astTorso)" stroke="#8796ad" stroke-width=".8"/>
      <ellipse cx="100" cy="99" rx="24" ry="6.5" fill="url(#astAO)"/><ellipse cx="73" cy="113" rx="10" ry="16" fill="url(#astAO)"/><ellipse cx="128" cy="113" rx="9" ry="15" fill="url(#astAO)"/><ellipse cx="100" cy="155" rx="26" ry="5" fill="url(#astAO)"/>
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
  <path d="M80 163H120C124 172 123 182 117 189H83C77 182 76 172 80 163Z" fill="url(#astCyl)" stroke="#8796ad" stroke-width=".7"/>
  <ellipse cx="100" cy="167" rx="22" ry="5" fill="url(#astAO)"/><ellipse cx="89" cy="187" rx="11" ry="5" fill="url(#astAO)"/><ellipse cx="111" cy="187" rx="11" ry="5" fill="url(#astAO)"/>
  <path d="M100 166V187" stroke="rgba(70,90,120,.25)" stroke-width=".8" stroke-dasharray="2 2"/>

  <!-- Near leg -->
  <g data-j="lN_th">
    <path d="M79 178C78 194 79 210 81 224H98C100 210 100 194 99 178Z" fill="url(#astCyl)" stroke="#8796ad" stroke-width=".7"/><path d="M81.6 182C80.6 196 81.1 210 83 221" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" fill="none" opacity="0.55"/><path d="M97.2 182C98.2 196 97.9 210 96.2 221" stroke="#9cc6ff" stroke-width="1.2" stroke-linecap="round" fill="none" opacity="0.50"/>
    <path d="M80 203C86 205.5 92 205.5 98.5 203" stroke="#e8742b" stroke-width="1.7" fill="none"/>
    <path d="M82 215C87 218 92 218 97 215" stroke="rgba(60,75,100,.35)" stroke-width="1" fill="none"/>
    <rect x="82" y="185" width="9" height="11" rx="1.5" fill="#e4e9f0" stroke="#9aa6b8" stroke-width=".6"/>
    <g data-j="lN_sh">
      <ellipse cx="89.5" cy="225" rx="9.8" ry="5.2" fill="#d4dbe5" stroke="#8796ad" stroke-width=".7"/>
      <path d="M81 226C80 238 81 250 83 262H97C99 250 99 238 98 226Z" fill="url(#astCyl)" stroke="#8796ad" stroke-width=".7"/><path d="M83.6 229C82.7 240 83.2 250 85 259" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" fill="none" opacity="0.55"/><path d="M95.6 229C96.6 240 96.4 250 95 259" stroke="#9cc6ff" stroke-width="1.2" stroke-linecap="round" fill="none" opacity="0.50"/>
      <path d="M83 241C88 243 92 243 96 241M83 250C88 252 92 252 96 250" stroke="rgba(60,75,100,.3)" stroke-width="1" fill="none"/>
      <g data-j="lN_bo">
        <path d="M80 260H98L100 269C106 271 109 275 108 279C107 282 104 284 99 284H81C78 284 77 281 78 277Z" fill="url(#astBootCyl)" stroke="#8796ad" stroke-width=".7"/>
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
      <ellipse cx="100" cy="88" rx="23" ry="6.5" fill="url(#astAO)"/><path d="M80 44Q90 36 104 35" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" fill="none" opacity=".75"/>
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
    </g>

    <g data-j="aN_up">
      <circle cx="70" cy="106" r="11.5" fill="url(#astSphere)" stroke="#8796ad" stroke-width=".7"/>
      <path d="M60 106C59 120 59 132 61 144H79C81 132 81 120 80 106Z" fill="url(#astCyl)" stroke="#8796ad" stroke-width=".7"/><path d="M62.6 110C61.6 122 61.6 132 63 141" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" fill="none" opacity="0.55"/><path d="M78.6 110C79.6 122 79.6 132 78.2 141" stroke="#9cc6ff" stroke-width="1.2" stroke-linecap="round" fill="none" opacity="0.50"/>
      <g transform="translate(63.5 112)">
        <rect width="10" height="6.5" fill="#f4f6fa" stroke="#9aa6b8" stroke-width=".5"/>
        <path d="M0 1.3H10M0 2.6H10M0 3.9H10M0 5.2H10" stroke="#d2453a" stroke-width=".65"/>
        <rect width="4.4" height="3.4" fill="#22408f"/>
      </g>
      <path d="M61 134C67 136 73 136 79 134" stroke="#e8742b" stroke-width="1.6" fill="none"/>
      <path d="M61 126C67 128 73 128 79 126" stroke="rgba(60,75,100,.3)" stroke-width="1" fill="none"/>
      <g data-j="aN_fo">
        <ellipse cx="69.5" cy="145" rx="9.4" ry="4.8" fill="#d4dbe5" stroke="#8796ad" stroke-width=".7"/>
        <path d="M61 146C60 157 61 168 62 177H77C79 168 79 157 78 146Z" fill="url(#astCyl)" stroke="#8796ad" stroke-width=".7"/><path d="M63.2 149C62.3 159 62.7 168 63.7 174" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" fill="none" opacity="0.55"/><path d="M76.6 149C77.6 159 77.4 168 76.2 174" stroke="#9cc6ff" stroke-width="1.2" stroke-linecap="round" fill="none" opacity="0.50"/>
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

  // Floating tool sprite (released at the snap)
  const TOOL_SPRITE = '<rect x="-8" y="-3" width="17" height="6" rx="1.5" fill="#5d687a" stroke="#3d4656" stroke-width=".5"/><rect x="7" y="-1.5" width="8" height="3" fill="#aab4c3"/><rect x="-7" y="1.5" width="5" height="9" rx="1.5" fill="#3d4656"/>';

  /* =====================================================================
   * Utilities
   * ===================================================================== */
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); };
  const easeInOut = (t) => { const x = clamp(t, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const easeOutQuad = (t) => { const x = clamp(t, 0, 1); return 1 - (1 - x) * (1 - x); };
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
  function blendPoses(a, b, t) {
    const out = {};
    JOINTS.forEach((j) => { out[j] = lerp(a[j], b[j], t); });
    return out;
  }

  /* =====================================================================
   * State
   * ===================================================================== */
  let S = null;
  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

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
    hooks.parallax = document.getElementById('moon-parallax');
    hooks.cameo = document.getElementById(CONFIG.cameo.sectionId);

    S = {
      hooks,
      listeners: [],
      rafId: 0,
      time: 0,
      lastNow: 0,
      state: 'WORKING',
      vw: 0, vh: 0, sy: 0, lastSy: 0, scrollVel: 0, maxScroll: 0, docH: 0, isMobile: false,
      figW: 140, scale: 0.7,
      anchor: { x: 0, y: 0 }, workPoint: { x: 0, y: 0 },
      seat: { x: 0, y: 0 }, seatBase: { x: 0, y: 0 }, sceneOrigin: { x: 0, y: 0 }, sceneBase: { x: 0, y: 0 }, moonOffset: 0,
      moonTop: 0, approachStart: 0, landStart: 0, cam: null,
      // figure (page space, hip pivot)
      pos: { x: 0, y: 0 }, vel: { x: 0, y: 0 }, acc: { x: 0, y: 0 },
      rot: 0, rotVel: 0, depthScale: 1, opacity: 1, render: { x: 0, y: 0 },
      appliedOpacity: -1, appliedZ: '',
      // joints
      J: Object.fromEntries(JOINTS.map((j) => [j, { a: 0, v: 0 }])),
      T: Object.fromEntries(JOINTS.map((j) => [j, { x: 0, v: 0 }])),
      noise: Object.fromEntries(JOINTS.map((j) => [j, [
        { amp: 0.7, period: rand(4, 9), ph: rand(0, TAU) },
        { amp: 0.3, period: rand(5, 11), ph: rand(0, TAU) },
      ]])),
      // scenes
      cut: null, depart: null, ret: null, landing: null, inScene: false, release: 0, releaseGoal: 0,
      ropes: [], astroStubOpacity: 1,
      particles: [], tool: null, toolInHand: true,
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
    if (S.ro) S.ro.disconnect();
    if (S.overlay) S.overlay.remove();
    if (S.figure) S.figure.remove();
    if (S.hooks.cushion) S.hooks.cushion.classList.remove('is-compressed');
    if (S.hooks.parallax) S.hooks.parallax.style.transform = '';
    document.documentElement.classList.remove('astro-lowq');
    S = null;
  }

  /* =====================================================================
   * DOM: overlay (rope + particles + figure)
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
    const particleEls = Array.from({ length: 40 }, () => {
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

    overlay.append(rope, figure);
    document.body.appendChild(overlay);

    const jointEls = {};
    JOINTS.forEach((j) => { jointEls[j] = Array.from(figure.querySelectorAll(`[data-j="${j}"]`)); });

    Object.assign(S, {
      overlay, figure, tensionPath: tension, ropePaths, particleEls, toolEl, jointEls,
      breatheEls: Array.from(figure.querySelectorAll('[data-breathe]')),
      toolInHandEl: figure.querySelector('#astro-tool'),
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

    const a = pageRect(S.hooks.anchor);
    S.anchor = { x: a.cx, y: a.cy };
    const k = S.scale / 0.7;
    S.workPoint = { x: a.cx - 74 * k, y: a.cy + 104 * k }; // far glove on the handrail by the anchor

    const seat = pageRect(S.hooks.seat);
    S.seatBase = { x: seat.cx, y: seat.cy - S.moonOffset };
    const scene = pageRect(S.hooks.scene);
    S.sceneBase = { x: scene.left, y: scene.top };
    S.seat = { x: S.seatBase.x, y: S.seatBase.y + S.moonOffset };
    S.sceneOrigin = { x: S.sceneBase.x, y: S.sceneBase.y + S.moonOffset };
    S.moonTop = pageRect(S.hooks.moon).top - S.moonOffset;
    S.cam = S.hooks.cameo ? pageRect(S.hooks.cameo) : null;

    S.docH = doc.scrollHeight;
    recomputeThresholds();
  }

  // Thresholds depend on viewport height (changes with the mobile URL bar, often without a resize event)
  function recomputeThresholds() {
    S.maxScroll = Math.max(0, S.docH - S.vh);
    S.approachStart = clamp(S.moonTop - S.vh * CONFIG.approach.lead, CONFIG.cutScroll + S.vh * 0.5, Math.max(CONFIG.cutScroll + 1, S.maxScroll - 40));
    const land = Math.max(S.approachStart + 40, Math.min(S.maxScroll - 6, S.seat.y - S.vh * 0.5));
    // While landing/seated, never move the threshold past where he actually landed (no false lift-off)
    S.landStart = (S.state === 'LANDING' || S.state === 'SEATED') && S.landStart ? Math.min(land, S.landStart) : land;
  }

  function reachedPageBottom() {
    const visible = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    return S.sy + visible >= document.documentElement.scrollHeight - 6;
  }

  // Hip position when standing on the regolith directly in front of the seat. His boots then sit
  // exactly where they will rest once seated, so his feet never slide while he sits down.
  function standPoint() {
    const k = S.scale / 0.7;
    return { x: S.seat.x + 34 * k, y: S.seat.y - 25 * k };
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
      // Mid-page load: he has long since drifted away
      S.state = S.sy >= S.approachStart ? 'APPROACH' : 'HIDDEN';
      S.opacity = 0;
      S.toolInHand = false;
      S.toolInHandEl.style.display = 'none';
      snapJoints(POSES.NEUTRAL_FLOAT);
      S.pos = { x: S.vw * 0.6, y: S.sy + S.vh * 0.2 };
    }
  }

  function setSeatedImmediately() {
    S.state = 'SEATED';
    S.pos = { ...S.seat };
    S.vel = { x: 0, y: 0 };
    S.rot = 0;
    S.depthScale = 1;
    S.opacity = 1;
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
    setSeatedImmediately();
    renderFigure(1);
    renderJoints();
    const onResize = () => { measure(); S.pos = { ...S.seat }; renderFigure(1); };
    listen(window, 'resize', onResize);
  }

  function snapJoints(p) {
    JOINTS.forEach((j) => { S.J[j].a = p[j]; S.J[j].v = 0; });
    snapTargets();
  }

  function snapTargets() {
    JOINTS.forEach((j) => { S.T[j].x = S.J[j].a; S.T[j].v = 0; });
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
      S.ro = new ResizeObserver(onResize); // late-loading images change the page height
      S.ro.observe(document.body);
    }
    listen(document, 'visibilitychange', () => {
      if (document.hidden) {
        cancelAnimationFrame(S.rafId);
        S.rafId = 0;
      } else if (!S.rafId) {
        S.lastNow = performance.now();
        S.rafId = requestAnimationFrame(frame);
      }
    });
  }

  /* =====================================================================
   * Main loop — one rAF, clamped dt, fixed-rate sub-steps
   * ===================================================================== */
  function frame(now) {
    if (!S) return;
    S.rafId = requestAnimationFrame(frame);
    const rawDt = (now - S.lastNow) / 1000;
    S.lastNow = now;
    if (rawDt <= 0) return;
    const dt = Math.min(rawDt, 0.05);
    S.time += dt;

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
    S.scrollVel = damp(S.scrollVel, (S.sy - S.lastSy) / dt, 8, dt);
    S.lastSy = S.sy;

    updateMoonParallax();
    updateState(dt);

    if (S.state !== 'HIDDEN') {
      const steps = Math.max(1, Math.ceil(dt * CONFIG.limb.substepHz));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        updateMotion(h);
        updatePose(h);
      }
    } else {
      S.opacity = damp(S.opacity, 0, 6, dt);
    }

    updateRope(dt);
    updateParticles(dt);
    renderFigure(dt);
    if (S.opacity > 0.01) renderJoints();
    renderRope(dt);
  }

  function setState(next) {
    S.state = next;
  }

  /* =====================================================================
   * Scene director (state machine with hysteresis)
   * ===================================================================== */
  function cameoProgress() {
    if (!CONFIG.cameo.enabled || S.isMobile || !S.cam) return -1;
    return (S.sy + S.vh - S.cam.top) / (S.cam.height + S.vh);
  }

  function updateState(dt) {
    const sy = S.sy;
    const L = CONFIG.landing;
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
          startDepart();
        }
        break;
      case 'DEPART':
        S.depart.t += dt;
        if (sy <= CONFIG.reattachScroll) startReturn();
        else if (sy >= S.approachStart) enterApproach();
        else if (S.depart.t >= CONFIG.depart.duration) { S.ropes = S.ropes.filter((r) => r.kind !== 'astro'); setState('HIDDEN'); }
        break;
      case 'HIDDEN':
      case 'CAMEO': {
        if (sy <= CONFIG.reattachScroll) { startReturn(); break; }
        if (sy >= S.approachStart) { enterApproach(); break; }
        const c = cameoProgress();
        const next = c > 0 && c < 1 ? 'CAMEO' : 'HIDDEN';
        if (next !== S.state) setState(next);
        break;
      }
      case 'RETURN':
        S.ret.t += dt;
        if (sy > CONFIG.cutScroll) startDepart();
        else if (S.ret.t >= CONFIG.returnDuration) reattach();
        break;
      case 'APPROACH':
        if (sy < S.approachStart - 40) setState('HIDDEN');
        else if (sy >= S.landStart - 2 || reachedPageBottom()) startLanding();
        break;
      case 'LANDING': {
        const Lg = S.landing;
        Lg.t += dt;
        const total = L.descend + L.absorb + L.pause + L.sit + L.settle;
        if (!Lg.handed && sy < S.landStart - L.abortGap) { S.landing = null; setState('APPROACH'); break; }
        if (Lg.handed && sy < S.landStart - L.liftoffGap) { liftOff(); break; }
        if (Lg.t >= total) setState('SEATED');
        break;
      }
      case 'SEATED':
        if (sy < S.landStart - L.liftoffGap) liftOff();
        break;
      default:
        break;
    }
  }

  function screenPos() {
    return { x: S.render.x, y: S.render.y - S.sy };
  }

  function startDepart() {
    const p = S.state === 'WORKING' || S.state === 'CUT' ? { x: S.pos.x, y: S.pos.y - S.sy } : screenPos();
    S.depart = { t: 0, p0: p, z0: 1 / Math.max(0.05, S.depthScale), r0: S.rot, o0: Math.max(S.opacity, 0.001) };
    setState('DEPART');
  }

  function startReturn() {
    // Fly home from wherever he is (or from the far distance if he had vanished)
    const visible = S.opacity > 0.05;
    const p = visible ? screenPos() : { x: S.vw * 0.55, y: S.vh * 0.18 };
    S.ret = { t: 0, p0: p, z0: visible ? 1 / Math.max(0.05, S.depthScale) : 1 / 0.14, r0: S.rot, o0: S.opacity };
    S.ropes = S.ropes.filter((r) => r.kind !== 'astro');
    setState('RETURN');
  }

  function enterApproach() {
    S.ropes = S.ropes.filter((r) => r.kind !== 'astro');
    setState('APPROACH');
  }

  function startLanding() {
    S.landStart = Math.min(S.landStart, S.sy);
    S.landing = { t: 0, from: { ...S.pos }, z0: 1 / Math.max(0.05, S.depthScale), r0: S.rot, handed: false, touched: false, compressed: false, lastPuff: 0 };
    setState('LANDING');
  }

  function liftOff() {
    if (S.inScene) handBack();
    S.landing = null;
    setState('APPROACH');
    emitThrusterPuff(0, 1, 6);
  }

  function handOff() {
    // Into the moon scene, between chair-back and chair-front: he now scrolls natively with it
    S.hooks.slot.appendChild(S.figure);
    S.inScene = true;
  }

  function handBack() {
    S.overlay.appendChild(S.figure);
    S.inScene = false;
  }

  /* =====================================================================
   * Motion per scene (page space for the hip; screen space for far-away shots)
   * ===================================================================== */
  function setScreen(x, y, dt) {
    const nx = x;
    const ny = S.sy + y;
    S.vel.x = (nx - S.pos.x) / dt;
    S.vel.y = (ny - S.pos.y) / dt;
    S.pos.x = nx;
    S.pos.y = ny;
  }

  function updateMotion(dt) {
    const prevVx = S.vel.x;
    const prevVy = S.vel.y;
    const prevRot = S.rot;
    const t = S.time;

    switch (S.state) {
      case 'WORKING':
      case 'CUT': {
        const pull = S.state === 'CUT' ? smooth(S.cut.t / CONFIG.cutTension) : 0;
        const tx = S.workPoint.x - 14 * pull;
        const ty = S.workPoint.y + 22 * pull;
        S.vel.x += (14 * (tx - S.pos.x) - 7 * S.vel.x) * dt;
        S.vel.y += (14 * (ty - S.pos.y) - 7 * S.vel.y) * dt;
        S.pos.x += S.vel.x * dt;
        S.pos.y += S.vel.y * dt;
        S.rot = damp(S.rot, 8 + Math.sin((t * TAU) / 7.3) * 1.2, 2.6, dt);
        S.depthScale = 1;
        S.opacity = damp(S.opacity, 1, 4, dt);
        break;
      }
      case 'DEPART': {
        // Pure inertia: constant velocity, constant spin, receding in depth (scale = 1 / depth)
        const D = CONFIG.depart;
        const d = S.depart;
        setScreen(d.p0.x + D.velocity[0] * d.t, d.p0.y + D.velocity[1] * d.t, dt);
        S.depthScale = 1 / (d.z0 + D.recede * d.t);
        S.rot = d.r0 + D.spin * d.t;
        S.opacity = d.o0 * (1 - smooth((d.t - (D.duration - D.fadeLast)) / D.fadeLast));
        break;
      }
      case 'CAMEO': {
        // Far behind the timeline: constant-rate crossing scrubbed by scroll
        const C = CONFIG.cameo;
        const c = clamp(cameoProgress(), 0, 1);
        setScreen(lerp(C.from[0], C.to[0], c) * S.vw, lerp(C.from[1], C.to[1], c) * S.vh, dt);
        S.depthScale = lerp(C.scale[0], C.scale[1], c);
        S.rot = lerp(C.roll[0], C.roll[1], c);
        S.opacity = C.opacity * smooth(c / 0.08) * smooth((1 - c) / 0.08);
        break;
      }
      case 'RETURN': {
        const r = S.ret;
        const u = easeInOut(r.t / CONFIG.returnDuration);
        const end = { x: S.workPoint.x, y: S.workPoint.y - S.sy };
        setScreen(lerp(r.p0.x, end.x, u), lerp(r.p0.y, end.y, u), dt);
        S.depthScale = 1 / lerp(r.z0, 1, u);
        S.rot = lerp(r.r0, 8, u);
        S.opacity = Math.max(r.o0, smooth(r.t / 0.6));
        if (Math.random() < dt * 2) emitThrusterPuff(-0.6, 0.4, 2);
        break;
      }
      case 'APPROACH': {
        // From deep space toward the viewer: far end is screen-fixed, near end is anchored above the chair
        const A = CONFIG.approach;
        const a = clamp((S.sy - S.approachStart) / Math.max(1, S.landStart - S.approachStart), 0, 1);
        const e = easeOutQuad(a); // braking: fast while far, slow as he nears
        const k = S.scale / 0.7;
        const st = standPoint();
        const endX = st.x;
        const endY = st.y - A.hoverAbove * k - S.sy;
        const tx = lerp(A.start[0] * S.vw, endX, e);
        const ty = S.sy + lerp(A.start[1] * S.vh, endY, e);
        if (S.opacity < 0.05) { S.pos.x = tx; S.pos.y = ty; S.vel.x = 0; S.vel.y = 0; }
        // critically damped follow keeps entry, reversal and lift-off continuous (no overshoot)
        const w = A.follow;
        S.vel.x += (w * w * (tx - S.pos.x) - 2 * w * S.vel.x) * dt;
        S.vel.y += (w * w * (ty - S.pos.y) - 2 * w * (S.vel.y - S.scrollVel)) * dt;
        S.pos.x += S.vel.x * dt;
        S.pos.y += S.vel.y * dt;
        S.depthScale = damp(S.depthScale, 1 / lerp(1 / A.startScale, 1, e), 5, dt);
        S.rot = damp(S.rot, A.startRoll * (1 - e), 3, dt);
        S.opacity = damp(S.opacity, smooth(a / 0.05), 4, dt);
        if (a > 0.35 && a < 0.99 && S.scrollVel > 20 && Math.random() < dt * 3) emitThrusterPuff(0, 1, 3);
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
        S.rot = 0;
        S.depthScale = 1;
        S.opacity = 1;
        break;
      default:
        break;
    }

    const ax = (S.vel.x - prevVx) / dt;
    const ay = (S.vel.y - prevVy) / dt;
    S.acc.x = damp(S.acc.x, clamp(ax, -3000, 3000), 4, dt);
    S.acc.y = damp(S.acc.y, clamp(ay, -3000, 3000), 4, dt);
    S.rotVel = (S.rot - prevRot) / dt;
  }

  // Touchdown on the regolith in front of the chair, absorb, stand, then sit down like a person:
  // boots stay planted while the hips travel back and down into the seat.
  function landingTimes() {
    const L = CONFIG.landing;
    const t1 = L.descend;
    const t2 = t1 + L.absorb;
    const t3 = t2 + L.pause;
    const t4 = t3 + L.sit;
    return { t1, t2, t3, t4, t5: t4 + L.settle };
  }

  function landingMotion(dt) {
    const Lg = S.landing;
    const T = landingTimes();
    const t = Lg.t;
    const k = S.scale / 0.7;
    const st = standPoint();
    const seat = S.seat;
    let x;
    let y;
    if (t < T.t1) {
      // Final braking descent in 1/6 g: decelerates to a gentle touchdown, feet first
      const u = t / T.t1;
      x = lerp(Lg.from.x, st.x, smooth(Math.min(1, u * 1.3)));
      y = lerp(Lg.from.y, st.y, easeOutQuad(u));
      S.depthScale = 1 / lerp(Lg.z0, 1, smooth(u));
      S.rot = lerp(Lg.r0, 0, smooth(u * 1.4));
      if (u < 0.85 && t - Lg.lastPuff > 0.26) { Lg.lastPuff = t; emitThrusterPuff(0, 1, 4); }
    } else if (t < T.t2) {
      if (!Lg.touched) { Lg.touched = true; emitDust(); }
      const q = (t - T.t1) / (T.t2 - T.t1);
      x = st.x;
      y = st.y + 7 * k * Math.sin(Math.PI * q); // knees soak up the impact
      S.depthScale = 1;
      S.rot = 0;
    } else if (t < T.t3) {
      x = st.x;
      y = st.y;
    } else if (t < T.t4) {
      const q = (t - T.t3) / (T.t4 - T.t3);
      // hips travel back over the seat, then lower into it
      x = lerp(st.x, seat.x, easeInOut(q));
      y = lerp(st.y, seat.y, smooth((q - 0.12) / 0.88));
      if (!Lg.handed && q >= 0.55) { Lg.handed = true; handOff(); }
      if (!Lg.compressed && q >= 0.92) {
        Lg.compressed = true;
        S.hooks.cushion.classList.add('is-compressed');
        setTimeout(() => S && S.hooks.cushion.classList.remove('is-compressed'), 420);
      }
    } else {
      if (!Lg.handed) { Lg.handed = true; handOff(); }
      x = seat.x;
      y = seat.y;
    }
    S.vel.x = (x - S.pos.x) / dt;
    S.vel.y = (y - S.pos.y) / dt;
    S.pos.x = x;
    S.pos.y = y;
    S.opacity = 1;
  }

  /* =====================================================================
   * Pose animator: scene pose + small layers → low-pass → hierarchical lag → spring
   * ===================================================================== */
  function updatePose(dt) {
    const L = CONFIG.limb;
    const t = S.time;
    const raw = {};
    let base;
    let idleW = 0.7;
    let landing = false;
    switch (S.state) {
      case 'WORKING':
      case 'CUT':
        base = POSES.WORKING;
        idleW = 0.3;
        break;
      case 'RETURN':
        base = blendPoses(POSES.NEUTRAL_FLOAT, POSES.WORKING, smooth((S.ret.t / CONFIG.returnDuration - 0.6) / 0.4));
        break;
      case 'APPROACH': {
        const a = clamp((S.sy - S.approachStart) / Math.max(1, S.landStart - S.approachStart), 0, 1);
        base = blendPoses(POSES.NEUTRAL_FLOAT, POSES.UPRIGHT, smooth(a / 0.8));
        idleW = 0.7 * (1 - a);
        break;
      }
      case 'LANDING': {
        landing = true;
        idleW = 0.05;
        const T = landingTimes();
        const lt = S.landing ? S.landing.t : 0;
        if (lt < T.t1) base = POSES.UPRIGHT;
        else if (lt < T.t2) {
          const q = (lt - T.t1) / (T.t2 - T.t1);
          base = blendPoses(blendPoses(POSES.UPRIGHT, POSES.STAND, q), POSES.ABSORB, Math.sin(Math.PI * q));
        } else if (lt < T.t3) base = POSES.STAND;
        else if (lt < T.t4) {
          const q = (lt - T.t3) / (T.t4 - T.t3);
          base = q < 0.5 ? blendPoses(POSES.STAND, POSES.CROUCH, smooth(q / 0.5)) : blendPoses(POSES.CROUCH, POSES.SEATED, smooth((q - 0.5) / 0.5));
        } else base = POSES.SEATED;
        break;
      }
      case 'SEATED':
        base = POSES.SEATED;
        idleW = 0.08;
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

    // The snap: a small startled opening that relaxes (eased in and out)
    S.releaseGoal = damp(S.releaseGoal, 0, 0.9, dt);
    S.release = damp(S.release, S.releaseGoal, 6, dt);
    if (S.release > 0.001) JOINTS.forEach((j) => { raw[j] = lerp(raw[j], POSES.RELEASE[j], S.release); });

    // Limbs trail opposite the body's acceleration (only changes when something pushes him)
    if (!landing && S.state !== 'SEATED') {
      const kx = 10 * Math.tanh((S.acc.x * 0.01) / 10);
      const ky = 10 * Math.tanh((S.acc.y * 0.01) / 10);
      ['aN_up', 'aN_fo', 'lN_th', 'lN_sh'].forEach((j) => { raw[j] += kx + ky; });
      ['aF_up', 'aF_fo', 'lF_th', 'lF_sh'].forEach((j) => { raw[j] += kx - ky; });
    }

    // Very slow, small, asymmetric sway — a stiff pressurised suit barely moves on its own
    const sway = idleW * L.noiseAmp * (S.isMobile ? 0.6 : 1);
    if (sway > 0.001) {
      JOINTS.forEach((j) => {
        if ((j === 'aN_fi' || j === 'aF_fi') && S.lowQuality) return;
        let n = 0;
        for (const c of S.noise[j]) n += c.amp * Math.sin((t * TAU * L.noiseSpeed) / c.period + c.ph);
        raw[j] += sway * IDLE_AMP[jointType(j)] * n;
      });
    }

    // Head steadies itself against a slow spin
    if (S.state !== 'SEATED' && !landing) raw.head -= 0.25 * clamp(S.rot, -30, 30);

    // Seated: helmet tilts back toward the Earth, with a rare slow pan
    if (S.state === 'SEATED' || landing) {
      const T = landingTimes();
      const lt = S.state === 'SEATED' ? 99 : (S.landing ? S.landing.t : 0);
      const gaze = smooth((lt - T.t4) / (T.t5 - T.t4));
      raw.head += gaze * (-14 + 3 * Math.sin(t * 0.17) + 2 * Math.sin(t * 0.07 + 1));
    }

    // Integrate: soft limits → low-pass target → hierarchical lag → spring
    const zeta = L.dampingRatio;
    const smoothing = landing ? 0.14 : L.targetSmoothing; // tight during the sit so boots stay planted
    const stiff = landing ? 1.6 : 1;
    const wT = 2 / Math.max(0.05, smoothing);
    const absVel = {};
    JOINTS.forEach((j) => {
      const type = jointType(j);
      const goal = softLimit(raw[j], LIMITS[type]);
      const T = S.T[j];
      T.v += (wT * wT * (goal - T.x) - 2 * wT * T.v) * dt;
      T.x += T.v * dt;
      const parent = PARENT[j];
      const parentVel = parent ? absVel[parent] : S.rotVel;
      const target = T.x - parentVel * L.lag[type];
      const st = S.J[j];
      const w = L.stiffness * L.stiffnessScale[type] * stiff;
      let acc = w * w * (target - st.a) - 2 * zeta * w * st.v;
      acc = clamp(acc, -L.maxAngAcc * stiff, L.maxAngAcc * stiff);
      st.v = clamp(st.v + acc * dt, -L.maxAngVel * stiff, L.maxAngVel * stiff);
      st.a += st.v * dt;
      absVel[j] = st.v + parentVel;
    });
  }

  /* =====================================================================
   * Forward kinematics (local SVG point → page coordinates)
   * ===================================================================== */
  function localToPage(pt, chain) {
    let p = pt;
    for (const j of chain) p = rotAbout(p, PIVOTS[j], S.J[j].a);
    const dx = (p[0] - HIP[0]) * S.scale * S.depthScale;
    const dy = (p[1] - HIP[1]) * S.scale * S.depthScale;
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
    S.releaseGoal = 0.6;
    releaseTool();
  }

  function reattach() {
    S.toolInHand = true;
    S.toolInHandEl.style.display = '';
    S.tool = null;
    S.toolEl.setAttribute('opacity', '0');
    S.ret = null;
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
          const seg = rope.kind === 'astro' ? rope.seg * S.depthScale : rope.seg;
          if (d <= seg && rope.kind !== 'full') continue;
          const diff = (d - seg) / d;
          const aPinned = i === 0 && pinA;
          const bPinned = i + 1 === n - 1 && pinB;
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
    // The loose end at his waist recedes and fades with him
    S.astroStubOpacity = S.state === 'DEPART' ? S.opacity : damp(S.astroStubOpacity, 0, 3, dt);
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

  function renderRope(dt) {
    const paths = S.ropePaths;
    for (let i = 0; i < 2; i++) {
      const rope = S.ropes[i];
      const d = rope ? ropeD(rope.pts) : '';
      const op = rope && rope.kind === 'astro' ? S.astroStubOpacity : 1;
      const width = rope && rope.kind === 'astro' ? Math.max(0.3, S.depthScale) : 1;
      paths[i].outer.setAttribute('d', d);
      paths[i].inner.setAttribute('d', d);
      paths[i].outer.setAttribute('opacity', op.toFixed(3));
      paths[i].inner.setAttribute('opacity', op.toFixed(3));
      paths[i].outer.setAttribute('stroke-width', (3.4 * width).toFixed(2));
      paths[i].inner.setAttribute('stroke-width', (1.8 * width).toFixed(2));
    }
    if (S.state === 'CUT' && S.ropes[0]) {
      S.tensionPath.setAttribute('d', ropeD(S.ropes[0].pts));
      S.tensionPath.setAttribute('opacity', (0.4 * smooth(S.cut.t / CONFIG.cutTension)).toFixed(3));
    } else {
      S.tensionPath.setAttribute('opacity', '0');
    }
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
    S.tool = { x: h.x, y: h.y, vx: rand(14, 26), vy: rand(-20, -10), ang: rand(-20, 20), va: rand(-24, 24), life: 9 };
  }

  /* =====================================================================
   * Particles: thruster puffs, snap spark, lunar dust (ballistic in 1/6 g, no air)
   * ===================================================================== */
  function emitThrusterPuff(dirX, dirY, count) {
    const nozzles = [localToPage([60.5, 183], ['torso']), localToPage([114.5, 183], ['torso'])];
    const k = (S.scale / 0.7) * S.depthScale;
    for (let i = 0; i < count; i++) {
      const n = nozzles[i % 2];
      spawnParticle({
        x: n.x, y: n.y,
        vx: (dirX * rand(40, 80) + rand(-16, 16)) * S.depthScale,
        vy: (dirY * rand(40, 80) + rand(-10, 10)) * S.depthScale,
        life: rand(0.35, 0.55), r0: rand(1.2, 2.2) * k, r1: rand(4, 7) * k,
        color: '#dcefff', alpha: 0.5 * Math.max(0.3, S.opacity), drag: 0.2, g: 0,
      });
    }
  }

  function emitSpark(x, y) {
    for (let i = 0; i < 10; i++) {
      const a = rand(0, TAU);
      const sp = rand(50, 180);
      spawnParticle({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rand(0.18, 0.34), r0: rand(1, 2), r1: 0.4, color: i % 3 ? '#ffd28a' : '#ffffff', alpha: 0.9, drag: 0.2, g: 0 });
    }
  }

  function emitDust() {
    // Kicked-up regolith: no air on the Moon, so grains fly in clean ballistic arcs and fall back
    const feet = [localToPage([94, 283], ['lN_bo', 'lN_sh', 'lN_th']), localToPage([116, 283], ['lF_bo', 'lF_sh', 'lF_th'])];
    const k = S.scale / 0.7;
    for (let i = 0; i < 18; i++) {
      const f = feet[i % 2];
      spawnParticle({
        x: f.x + rand(-6, 6) * k, y: f.y,
        vx: rand(-75, 75) * k, vy: rand(-70, -18) * k,
        life: rand(1.3, 2.1), r0: rand(0.9, 2.2) * k, r1: rand(0.6, 1.4) * k,
        color: i % 3 ? '#8f959e' : '#b4b9c0', alpha: 0.7, drag: 1, g: 80 * k, floor: f.y + 1,
      });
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
      p.vy += (p.g || 0) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.floor != null && p.y > p.floor) { p.y = p.floor; p.vx *= 0.3; p.vy = 0; }
      if (p.drag !== 1) {
        p.vx *= Math.pow(p.drag, dt);
        p.vy *= Math.pow(p.drag, dt);
      }
      const kk = p.t / p.life;
      el.setAttribute('cx', p.x.toFixed(1));
      el.setAttribute('cy', (p.y - S.sy).toFixed(1));
      el.setAttribute('r', lerp(p.r0, p.r1, kk).toFixed(2));
      el.setAttribute('fill', p.color);
      el.setAttribute('opacity', (p.alpha * (1 - kk * kk)).toFixed(3));
    });
  }

  /* =====================================================================
   * Rendering
   * ===================================================================== */
  function renderFigure() {
    // Only a breath of float while close to the camera; none when far away (it would read as wobble)
    const t = S.time;
    const near = S.state === 'WORKING' || S.state === 'CUT' ? 1 : 0;
    const fx = near * 3 * Math.sin((t * TAU) / 6.1);
    const fy = near * 4 * Math.sin((t * TAU) / 7.7 + 0.4);
    S.render.x = S.pos.x + fx;
    S.render.y = S.pos.y + fy;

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
    S.figure.style.transform = `translate3d(${(x - px).toFixed(3)}px, ${(y - py).toFixed(3)}px, 0) rotate(${S.rot.toFixed(3)}deg) scale(${ds.toFixed(4)})`;

    const op = clamp(S.opacity, 0, 1) * (S.isMobile ? 0.9 : 1);
    if (Math.abs(op - S.appliedOpacity) > 0.004) {
      S.appliedOpacity = op;
      S.figure.style.opacity = op.toFixed(3);
      S.figure.style.visibility = op < 0.01 ? 'hidden' : '';
    }
    // The cameo passes BEHIND the page content (overlay drops below <main>)
    const z = S.state === 'CAMEO' ? '5' : '';
    if (z !== S.appliedZ) {
      S.appliedZ = z;
      S.overlay.style.zIndex = z;
    }
  }

  function renderJoints() {
    JOINTS.forEach((j) => {
      const [px, py] = PIVOTS[j];
      const v = `rotate(${S.J[j].a.toFixed(3)} ${px} ${py})`;
      S.jointEls[j].forEach((el) => el.setAttribute('transform', v));
    });
    const b = 1 + CONFIG.breath * Math.sin((S.time * TAU) / 4);
    const bt = `translate(${(100 * (1 - b)).toFixed(3)} ${(130 * (1 - b)).toFixed(3)}) scale(${b.toFixed(4)})`;
    S.breatheEls.forEach((el) => el.setAttribute('transform', bt));
  }

  /* Moon parallax: the ground layer (photo, chair, seat slot) moves slightly slower than the page */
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

  /* =====================================================================
   * Boot + live reduced-motion switching
   * ===================================================================== */
  const onReducedChange = () => { destroy(); init(); };
  if (reducedQuery.addEventListener) reducedQuery.addEventListener('change', onReducedChange);
  else if (reducedQuery.addListener) reducedQuery.addListener(onReducedChange);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  const debug = () => (S ? {
    state: S.state, scrollY: Math.round(S.sy), approachStart: Math.round(S.approachStart), landStart: Math.round(S.landStart),
    maxScroll: Math.round(S.maxScroll), seat: S.seat, pos: { x: Math.round(S.pos.x), y: Math.round(S.pos.y) },
    depthScale: +S.depthScale.toFixed(3), opacity: +S.opacity.toFixed(2), rot: +S.rot.toFixed(1), inScene: S.inScene, mobile: S.isMobile,
    landingT: S.landing ? +S.landing.t.toFixed(2) : null,
  } : null);

  window.AstronautJourney = { init, destroy, debug, CONFIG };
})();
