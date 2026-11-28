/* =====================================================================
 * Astronaut story — a calm, cinematic, scroll-directed overlay (2001 / Interstellar).
 *
 * Four scenes, nothing on screen in between:
 *   1 WORKING  → tethered at the photographed station edge (top-right), tool in hand
 *   2 CUT → DEPART → his grip slips; he drifts until the steel tether comes taut, the tug
 *              jolts him and its hook pops off the handrail. He drifts away on pure inertia
 *              (straight line, constant spin), trailing the cable, and recedes until he is gone
 *   3 CAMEO    → mid-page, he crosses far behind the Experience timeline (small, dim)
 *   4 APPROACH → LANDING → SEATED: he comes in from deep space toward the viewer, floats down
 *              beside the laptop table, glides in behind it on his thrusters, sets down in front of
 *              the red lounge chair (which faces the camera), reaches back for the armrests, lowers
 *              himself into the seat, looks up at Earth — then reaches for the laptop and edits
 *
 * The story runs one way, on its own clock: scrolling only starts each scene, it never moves him.
 * Scenes 1–2 live IN the page (#astro-page, next to the station), so the browser scrolls him, the
 * station and the tether together in the same frame — no scroll lag, nothing stretches. The later
 * scenes use the fixed overlay (far away, screen space) and finally the moon scene itself.
 *
 * Motion rules: in space nothing eases toward targets — velocity and spin are constant until
 * something visible changes them (the tether's tug, thrusters). Depth (Z) is expressed as perspective scale.
 * While floating he always drifts a little (slow bob + roll), even when the page is still.
 *
 * Hooks (all built by this file): #astro-station, #astro-station-anchor, #moon, #astro-moon-scene, #astro-moon-parallax,
 *             #astro-seat-anchor, .astro-sit, #astro-ground-shadow, #astro-seat-slot, #experience (cameo).
 * One rAF loop, fixed-rate sub-steps, transform/opacity-only output, aria-hidden, no pointer events.
 * API: window.AstronautJourney.{ init(), destroy(), debug(), CONFIG }
 * ===================================================================== */
(function () {
  'use strict';

  /* =====================================================================
   * Self-contained module: this file builds its own markup. The page only needs
   *   <link rel="stylesheet" href="astronaut/astronaut.css">
   *   <div data-astronaut="moon"></div>            (where the moon scene goes — full width, page bottom)
   *   <script src="astronaut/astronaut.js" defer></script>
   * Optional: <div data-astronaut="station"></div> (else the station sits at the page's top-right corner)
   *           data-astronaut-cameo on the section he drifts behind (else #experience; none → no cameo)
   * Images load from ./images/ next to this file (override: data-astronaut-base="path/" on the script tag).
   * ===================================================================== */
  const SCRIPT = document.currentScript;
  const BASE = (SCRIPT && SCRIPT.dataset.astronautBase) || (SCRIPT && SCRIPT.src ? new URL('.', SCRIPT.src).href : 'astronaut/');
  const IMG = BASE.replace(/\/?$/, '/') + 'images/';

  const STATION_MARKUP = `
      <div id="astro-station" aria-hidden="true">
        <!-- Orbital station segment (original vector design): a pressurised module in white
             insulation blankets, entering from the top-right corner. Key light: upper left;
             cool Earth-light from below. The tether hook clips to the handrail at #station-anchor. -->
        <svg viewBox="0 0 720 701" xmlns="http://www.w3.org/2000/svg" focusable="false">
          <defs>
            <linearGradient id="astro-stBody" gradientUnits="userSpaceOnUse" x1="0" y1="-120" x2="0" y2="120">
              <stop offset="0" stop-color="#7d8696"/><stop offset=".05" stop-color="#d9dee5"/><stop offset=".2" stop-color="#fbfcfd"/>
              <stop offset=".42" stop-color="#e9ecf0"/><stop offset=".66" stop-color="#b8bfc9"/><stop offset=".86" stop-color="#6f7886"/>
              <stop offset=".95" stop-color="#4e5664"/><stop offset="1" stop-color="#7fa6d8"/>
            </linearGradient>
            <linearGradient id="astro-stEnd" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#c9ced6"/><stop offset=".55" stop-color="#8c94a1"/><stop offset="1" stop-color="#525a68"/>
            </linearGradient>
            <linearGradient id="astro-stRing" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#f2f4f7"/><stop offset=".5" stop-color="#9aa2ae"/><stop offset="1" stop-color="#444b57"/>
            </linearGradient>
            <linearGradient id="astro-stCells" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#22305a"/><stop offset=".5" stop-color="#121b38"/><stop offset="1" stop-color="#2b3d70"/>
            </linearGradient>
            <pattern id="astro-stQuilt" width="18" height="18" patternUnits="userSpaceOnUse">
              <path d="M0 9H18M9 0V18" stroke="#000" stroke-opacity=".025" stroke-width="1"/>
              <circle cx="9" cy="9" r="1" fill="#000" fill-opacity=".09"/><circle cx="0" cy="0" r=".8" fill="#fff" fill-opacity=".5"/>
            </pattern>
            <pattern id="astro-stGrid" width="22" height="14" patternUnits="userSpaceOnUse">
              <rect width="22" height="14" fill="none" stroke="#6c7fb0" stroke-opacity=".45" stroke-width=".8"/>
            </pattern>
          </defs>

          <!-- Solar array edge, far behind (gold frame, blue cells) -->
          <path d="M392 0H720V44L446 86Z" fill="url(#astro-stCells)"/>
          <path d="M392 0H720V44L446 86Z" fill="url(#astro-stGrid)"/>
          <path d="M392 0L446 86L720 44" fill="none" stroke="#c9a352" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M408 12L700 0M420 38L720 14M434 62L720 30" stroke="#8fa6e0" stroke-opacity=".25" stroke-width="1"/>

          <g transform="translate(103 521) rotate(-32)">
            <!-- Truss rising from the module top toward the array -->
            <g stroke="#9aa2ae" stroke-width="5" stroke-linecap="square" fill="none">
              <path d="M322 -120V-640M378 -120V-640"/>
            </g>
            <path d="M322 -150L378 -200L322 -250L378 -300L322 -350L378 -400L322 -450L378 -500L322 -550L378 -600" stroke="#6f7784" stroke-width="2.6" fill="none"/>
            <path d="M322 -150H378M322 -250H378M322 -350H378M322 -450H378M322 -550H378" stroke="#c3c9d2" stroke-width="2"/>
            <path d="M324 -120V-640" stroke="#fff" stroke-opacity=".6" stroke-width="1.4"/>

            <!-- Module body: one shaded cylinder -->
            <rect x="0" y="-120" width="920" height="240" fill="url(#astro-stBody)"/>
            <rect x="0" y="-120" width="920" height="240" fill="url(#astro-stQuilt)"/>
            <!-- longitudinal blanket seams (projected circumference lines) -->
            <g fill="none" stroke-width="1.2">
              <path d="M0 -104H920M0 -60H920M0 0H920M0 60H920M0 104H920" stroke="#56606f" stroke-opacity=".28"/>
              <path d="M0 -102.6H920M0 -58.6H920M0 1.4H920M0 61.4H920" stroke="#fff" stroke-opacity=".45"/>
            </g>
            <!-- circumferential seams with raised straps -->
            <g fill="none">
              <path d="M70 -120V120M210 -120V120M360 -120V120M520 -120V120M680 -120V120M840 -120V120" stroke="#4f5866" stroke-opacity=".35" stroke-width="3"/>
              <path d="M68.5 -118V118M208.5 -118V118M358.5 -118V118M518.5 -118V118M678.5 -118V118M838.5 -118V118" stroke="#fff" stroke-opacity=".55" stroke-width="1"/>
            </g>
            <!-- debris-shield panels with bolt heads -->
            <g>
              <rect x="226" y="-96" width="118" height="30" fill="#f6f7f9" opacity=".6"/>
              <rect x="226" y="-52" width="118" height="44" fill="#dfe3e8" opacity=".55"/>
              <rect x="536" y="-48" width="128" height="40" fill="#f4f5f7" opacity=".5"/>
              <rect x="380" y="12" width="124" height="40" fill="#a9b0bb" opacity=".35"/>
              <g fill="#5b6472" opacity=".55">
                <circle cx="230" cy="-92" r="1.6"/><circle cx="340" cy="-92" r="1.6"/><circle cx="230" cy="-70" r="1.6"/><circle cx="340" cy="-70" r="1.6"/>
                <circle cx="540" cy="-44" r="1.6"/><circle cx="660" cy="-44" r="1.6"/><circle cx="540" cy="-12" r="1.6"/><circle cx="660" cy="-12" r="1.6"/>
                <circle cx="384" cy="16" r="1.6"/><circle cx="500" cy="16" r="1.6"/><circle cx="384" cy="48" r="1.6"/><circle cx="500" cy="48" r="1.6"/>
              </g>
            </g>
            <!-- small equipment on top: antenna box and camera boom -->
            <path d="M600 -120V-146H646V-120Z" fill="#cfd4db" stroke="#6b7380" stroke-width="1"/>
            <path d="M600 -146H646" stroke="#fff" stroke-width="1.4" opacity=".8"/>
            <path d="M150 -120L150 -158L178 -170" stroke="#8d95a2" stroke-width="3" fill="none" stroke-linecap="round"/>
            <rect x="172" y="-178" width="22" height="14" rx="2" fill="#3b4250" transform="rotate(-20 183 -171)"/>

            <!-- EVA handrails (gold) on standoffs -->
            <g stroke-linecap="round" fill="none">
              <path d="M120 38V30M200 38V30M410 -26V-34M500 -26V-34" stroke="#6b5426" stroke-width="3"/>
              <path d="M120 30H200M410 -34H500" stroke="#7a5e22" stroke-width="5"/>
              <path d="M120 29H200M410 -35H500" stroke="#e6bf5c" stroke-width="2.6"/>
              <path d="M120 28H200M410 -36H500" stroke="#fff3c9" stroke-width=".8" opacity=".8"/>
              <!-- the handrail his tether hook clips to, just under the module's lower edge -->
              <path d="M46 116V128M94 116V128" stroke="#5a4720" stroke-width="3.2"/>
              <path d="M46 128H94" stroke="#7a5e22" stroke-width="5.4"/>
              <path d="M46 127H94" stroke="#e6bf5c" stroke-width="2.8"/>
              <path d="M46 126H94" stroke="#fff3c9" stroke-width=".9" opacity=".8"/>
            </g>

            <!-- edge light: sunlit top rim, cool Earth-light along the underside -->
            <path d="M0 -118.5H920" stroke="#fff" stroke-width="1.6" opacity=".7"/>
            <path d="M0 118H920" stroke="#9cc6ff" stroke-width="3" opacity=".45"/>

            <!-- End cone + docking hatch, facing lower-left -->
            <ellipse cx="0" cy="0" rx="44" ry="120" fill="url(#astro-stEnd)" stroke="#5a6270" stroke-width="1.2"/>
            <ellipse cx="-2" cy="0" rx="31" ry="84" fill="none" stroke="url(#astro-stRing)" stroke-width="11"/>
            <ellipse cx="-2" cy="0" rx="31" ry="84" fill="none" stroke="#2f3540" stroke-width="1" opacity=".6"/>
            <ellipse cx="-3" cy="0" rx="20" ry="56" fill="#b7bdc6" stroke="#596170" stroke-width="1.2"/>
            <ellipse cx="-3" cy="0" rx="20" ry="56" fill="url(#astro-stQuilt)"/>
            <path d="M-6 -22V22" stroke="#e6bf5c" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M-6 -22V22" stroke="#7a5e22" stroke-width="1" stroke-linecap="round" opacity=".6" transform="translate(1.6 0)"/>
            <g fill="#3c434f">
              <circle cx="-1" cy="-76" r="2.2"/><circle cx="-1" cy="76" r="2.2"/><circle cx="-27" cy="-40" r="2"/><circle cx="-27" cy="40" r="2"/><circle cx="24" cy="-40" r="2"/><circle cx="24" cy="40" r="2"/>
            </g>
            <path d="M-30 -96Q-42 -40 -38 30" stroke="#fff" stroke-width="2" fill="none" opacity=".45" stroke-linecap="round"/>
          </g>
        </svg>
        <span id="astro-station-anchor"></span>
      </div>`;

  const MOON_MARKUP = `
  <div id="astro-moon-scene" aria-hidden="true">
    <div class="astro-moon-earth"></div>
    <div id="astro-moon-parallax">
      <div id="astro-moon" class="astro-moon-photo">
        <svg class="astro-moon-fallback" viewBox="0 0 1600 300" preserveAspectRatio="xMidYMin slice" xmlns="http://www.w3.org/2000/svg" focusable="false">
      <defs>
        <linearGradient id="astro-mGround" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#a7adb7"/><stop offset="0.22" stop-color="#80868f"/><stop offset="0.6" stop-color="#555b66"/><stop offset="1" stop-color="#30353d"/>
        </linearGradient>
        <linearGradient id="astro-mSide" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#ffffff" stop-opacity=".1"/><stop offset="0.5" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity=".22"/>
        </linearGradient>
        <linearGradient id="astro-mCraterIn" x1="0" y1="0" x2=".85" y2="1">
          <stop offset="0" stop-color="#25292f"/><stop offset="0.5" stop-color="#3c414a"/><stop offset="1" stop-color="#868c97"/>
        </linearGradient>
        <radialGradient id="astro-mRim" cx="0.6" cy="0.62" r="0.6">
          <stop offset="0.7" stop-color="#b7bcc4" stop-opacity=".55"/><stop offset="1" stop-color="#b7bcc4" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="astro-mRock" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stop-color="#c3c8cf"/><stop offset="1" stop-color="#4d535d"/>
        </radialGradient>
        <linearGradient id="astro-mShine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#6cb8ff" stop-opacity=".28"/><stop offset="1" stop-color="#6cb8ff" stop-opacity="0"/>
        </linearGradient>
        <clipPath id="astro-mClip"><path d="M0 70Q800 -10 1600 70V300H0Z"/></clipPath>
        <filter id="astro-mNoise" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/>
          <feColorMatrix type="saturate" values="0"/>
          <feComponentTransfer><feFuncA type="table" tableValues="0 0.3"/></feComponentTransfer>
        </filter>
      </defs>
      <path d="M0 70Q800 -10 1600 70" fill="none" stroke="#6cb8ff" stroke-width="10" opacity=".08"/>
      <path d="M0 70Q800 -10 1600 70V300H0Z" fill="url(#astro-mGround)"/>
      <g clip-path="url(#astro-mClip)">
        <rect width="1600" height="300" fill="url(#astro-mSide)"/>
        <rect width="1600" height="300" filter="url(#astro-mNoise)"/>
        <g transform="translate(180 150)"><ellipse rx="68.4" ry="25.0" fill="url(#astro-mRim)"/><ellipse rx="60" ry="19.2" fill="url(#astro-mCraterIn)"/><ellipse cx="6.0" cy="2.9" rx="36.0" ry="9.6" fill="#454b56" opacity=".35"/><path d="M12.0 19.2A60 19.2 0 0 0 60 0" fill="none" stroke="#c6cbd3" stroke-width="2.0" opacity=".55"/></g><g transform="translate(420 215)"><ellipse rx="108.3" ry="39.5" fill="url(#astro-mRim)"/><ellipse rx="95" ry="30.4" fill="url(#astro-mCraterIn)"/><ellipse cx="9.5" cy="4.6" rx="57.0" ry="15.2" fill="#454b56" opacity=".35"/><path d="M19.0 30.4A95 30.4 0 0 0 95 0" fill="none" stroke="#c6cbd3" stroke-width="3.2" opacity=".55"/></g><g transform="translate(640 130)"><ellipse rx="43.3" ry="15.8" fill="url(#astro-mRim)"/><ellipse rx="38" ry="12.2" fill="url(#astro-mCraterIn)"/><ellipse cx="3.8" cy="1.8" rx="22.8" ry="6.1" fill="#454b56" opacity=".35"/><path d="M7.6 12.2A38 12.2 0 0 0 38 0" fill="none" stroke="#c6cbd3" stroke-width="1.3" opacity=".55"/></g><g transform="translate(760 255)"><ellipse rx="79.8" ry="29.1" fill="url(#astro-mRim)"/><ellipse rx="70" ry="22.4" fill="url(#astro-mCraterIn)"/><ellipse cx="7.0" cy="3.4" rx="42.0" ry="11.2" fill="#454b56" opacity=".35"/><path d="M14.0 22.4A70 22.4 0 0 0 70 0" fill="none" stroke="#c6cbd3" stroke-width="2.3" opacity=".55"/></g><g transform="translate(990 168)"><ellipse rx="59.3" ry="21.6" fill="url(#astro-mRim)"/><ellipse rx="52" ry="16.6" fill="url(#astro-mCraterIn)"/><ellipse cx="5.2" cy="2.5" rx="31.2" ry="8.3" fill="#454b56" opacity=".35"/><path d="M10.4 16.6A52 16.6 0 0 0 52 0" fill="none" stroke="#c6cbd3" stroke-width="1.7" opacity=".55"/></g><g transform="translate(1335 252)"><ellipse rx="125.4" ry="45.8" fill="url(#astro-mRim)"/><ellipse rx="110" ry="35.2" fill="url(#astro-mCraterIn)"/><ellipse cx="11.0" cy="5.3" rx="66.0" ry="17.6" fill="#454b56" opacity=".35"/><path d="M22.0 35.2A110 35.2 0 0 0 110 0" fill="none" stroke="#c6cbd3" stroke-width="3.7" opacity=".55"/></g><g transform="translate(1488 138)"><ellipse rx="52.4" ry="19.1" fill="url(#astro-mRim)"/><ellipse rx="46" ry="14.7" fill="url(#astro-mCraterIn)"/><ellipse cx="4.6" cy="2.2" rx="27.6" ry="7.4" fill="#454b56" opacity=".35"/><path d="M9.2 14.7A46 14.7 0 0 0 46 0" fill="none" stroke="#c6cbd3" stroke-width="1.5" opacity=".55"/></g><g transform="translate(1525 255)"><ellipse rx="68.4" ry="25.0" fill="url(#astro-mRim)"/><ellipse rx="60" ry="19.2" fill="url(#astro-mCraterIn)"/><ellipse cx="6.0" cy="2.9" rx="36.0" ry="9.6" fill="#454b56" opacity=".35"/><path d="M12.0 19.2A60 19.2 0 0 0 60 0" fill="none" stroke="#c6cbd3" stroke-width="2.0" opacity=".55"/></g><g transform="translate(300 272)"><ellipse rx="45.6" ry="16.6" fill="url(#astro-mRim)"/><ellipse rx="40" ry="12.8" fill="url(#astro-mCraterIn)"/><ellipse cx="4.0" cy="1.9" rx="24.0" ry="6.4" fill="#454b56" opacity=".35"/><path d="M8.0 12.8A40 12.8 0 0 0 40 0" fill="none" stroke="#c6cbd3" stroke-width="1.3" opacity=".55"/></g><g transform="translate(880 112)"><ellipse rx="25.1" ry="9.2" fill="url(#astro-mRim)"/><ellipse rx="22" ry="7.0" fill="url(#astro-mCraterIn)"/><ellipse cx="2.2" cy="1.1" rx="13.2" ry="3.5" fill="#454b56" opacity=".35"/><path d="M4.4 7.0A22 7.0 0 0 0 22 0" fill="none" stroke="#c6cbd3" stroke-width="1.0" opacity=".55"/></g><g transform="translate(1065 284)"><ellipse rx="38.8" ry="14.1" fill="url(#astro-mRim)"/><ellipse rx="34" ry="10.9" fill="url(#astro-mCraterIn)"/><ellipse cx="3.4" cy="1.6" rx="20.4" ry="5.4" fill="#454b56" opacity=".35"/><path d="M6.8 10.9A34 10.9 0 0 0 34 0" fill="none" stroke="#c6cbd3" stroke-width="1.1" opacity=".55"/></g><g transform="translate(560 182)"><ellipse rx="27.4" ry="10.0" fill="url(#astro-mRim)"/><ellipse rx="24" ry="7.7" fill="url(#astro-mCraterIn)"/><ellipse cx="2.4" cy="1.2" rx="14.4" ry="3.8" fill="#454b56" opacity=".35"/><path d="M4.8 7.7A24 7.7 0 0 0 24 0" fill="none" stroke="#c6cbd3" stroke-width="1.0" opacity=".55"/></g><g transform="translate(1290 190)"><ellipse rx="22.8" ry="8.3" fill="url(#astro-mRim)"/><ellipse rx="20" ry="6.4" fill="url(#astro-mCraterIn)"/><ellipse cx="2.0" cy="1.0" rx="12.0" ry="3.2" fill="#454b56" opacity=".35"/><path d="M4.0 6.4A20 6.4 0 0 0 20 0" fill="none" stroke="#c6cbd3" stroke-width="1.0" opacity=".55"/></g><g transform="translate(90 236)"><ellipse rx="34.2" ry="12.5" fill="url(#astro-mRim)"/><ellipse rx="30" ry="9.6" fill="url(#astro-mCraterIn)"/><ellipse cx="3.0" cy="1.4" rx="18.0" ry="4.8" fill="#454b56" opacity=".35"/><path d="M6.0 9.6A30 9.6 0 0 0 30 0" fill="none" stroke="#c6cbd3" stroke-width="1.0" opacity=".55"/></g><g transform="translate(1462 200)"><ellipse rx="29.6" ry="10.8" fill="url(#astro-mRim)"/><ellipse rx="26" ry="8.3" fill="url(#astro-mCraterIn)"/><ellipse cx="2.6" cy="1.2" rx="15.6" ry="4.2" fill="#454b56" opacity=".35"/><path d="M5.2 8.3A26 8.3 0 0 0 26 0" fill="none" stroke="#c6cbd3" stroke-width="1.0" opacity=".55"/></g><g transform="translate(705 206)"><ellipse rx="18.2" ry="6.7" fill="url(#astro-mRim)"/><ellipse rx="16" ry="5.1" fill="url(#astro-mCraterIn)"/><ellipse cx="1.6" cy="0.8" rx="9.6" ry="2.6" fill="#454b56" opacity=".35"/><path d="M3.2 5.1A16 5.1 0 0 0 16 0" fill="none" stroke="#c6cbd3" stroke-width="1.0" opacity=".55"/></g><g transform="translate(1010 224)"><ellipse rx="16.0" ry="5.8" fill="url(#astro-mRim)"/><ellipse rx="14" ry="4.5" fill="url(#astro-mCraterIn)"/><ellipse cx="1.4" cy="0.7" rx="8.4" ry="2.2" fill="#454b56" opacity=".35"/><path d="M2.8 4.5A14 4.5 0 0 0 14 0" fill="none" stroke="#c6cbd3" stroke-width="1.0" opacity=".55"/></g><g transform="translate(245 196)"><ellipse rx="20.5" ry="7.5" fill="url(#astro-mRim)"/><ellipse rx="18" ry="5.8" fill="url(#astro-mCraterIn)"/><ellipse cx="1.8" cy="0.9" rx="10.8" ry="2.9" fill="#454b56" opacity=".35"/><path d="M3.6 5.8A18 5.8 0 0 0 18 0" fill="none" stroke="#c6cbd3" stroke-width="1.0" opacity=".55"/></g>
        <ellipse cx="138.0" cy="191.8" rx="13.0" ry="2.2" fill="#1c1f26" opacity=".55"/><ellipse cx="130" cy="190" rx="5" ry="3.5" fill="url(#astro-mRock)"/><ellipse cx="358.4" cy="161.4" rx="10.4" ry="1.8" fill="#1c1f26" opacity=".55"/><ellipse cx="352" cy="160" rx="4" ry="2.8" fill="url(#astro-mRock)"/><ellipse cx="521.6" cy="242.1" rx="15.6" ry="2.7" fill="#1c1f26" opacity=".55"/><ellipse cx="512" cy="240" rx="6" ry="4.2" fill="url(#astro-mRock)"/><ellipse cx="617.6" cy="206.2" rx="9.1" ry="1.6" fill="#1c1f26" opacity=".55"/><ellipse cx="612" cy="205" rx="3.5" ry="2.4" fill="url(#astro-mRock)"/><ellipse cx="828.0" cy="191.8" rx="13.0" ry="2.2" fill="#1c1f26" opacity=".55"/><ellipse cx="820" cy="190" rx="5" ry="3.5" fill="url(#astro-mRock)"/><ellipse cx="936.4" cy="263.4" rx="10.4" ry="1.8" fill="#1c1f26" opacity=".55"/><ellipse cx="930" cy="262" rx="4" ry="2.8" fill="url(#astro-mRock)"/><ellipse cx="1114.6" cy="200.1" rx="15.6" ry="2.7" fill="#1c1f26" opacity=".55"/><ellipse cx="1105" cy="198" rx="6" ry="4.2" fill="url(#astro-mRock)"/><ellipse cx="1245.6" cy="161.2" rx="9.1" ry="1.6" fill="#1c1f26" opacity=".55"/><ellipse cx="1240" cy="160" rx="3.5" ry="2.4" fill="url(#astro-mRock)"/><ellipse cx="1343.0" cy="271.8" rx="13.0" ry="2.2" fill="#1c1f26" opacity=".55"/><ellipse cx="1335" cy="270" rx="5" ry="3.5" fill="url(#astro-mRock)"/><ellipse cx="1566.4" cy="181.4" rx="10.4" ry="1.8" fill="#1c1f26" opacity=".55"/><ellipse cx="1560" cy="180" rx="4" ry="2.8" fill="url(#astro-mRock)"/><ellipse cx="476.4" cy="287.4" rx="10.4" ry="1.8" fill="#1c1f26" opacity=".55"/><ellipse cx="470" cy="286" rx="4" ry="2.8" fill="url(#astro-mRock)"/><ellipse cx="44.0" cy="281.8" rx="13.0" ry="2.2" fill="#1c1f26" opacity=".55"/><ellipse cx="36" cy="280" rx="5" ry="3.5" fill="url(#astro-mRock)"/><ellipse cx="864.8" cy="147.1" rx="7.8" ry="1.4" fill="#1c1f26" opacity=".55"/><ellipse cx="860" cy="146" rx="3" ry="2.1" fill="url(#astro-mRock)"/>
        <rect width="1600" height="80" fill="url(#astro-mShine)"/>
      </g>
      <path d="M0 70Q800 -10 1600 70" fill="none" stroke="#9fd0ff" stroke-width="1.6" opacity=".45"/>
    </svg>
        <picture>
          <source type="image/avif" srcset="${IMG}moon-surface-1920.avif 1920w, ${IMG}moon-surface.avif 3840w" sizes="100vw">
          <source type="image/webp" srcset="${IMG}moon-surface-1920.webp 1920w, ${IMG}moon-surface.webp 3840w" sizes="100vw">
          <img class="astro-moon-photo-img" src="${IMG}moon-surface.jpg" width="3840" height="658" alt="" loading="lazy" decoding="async"
               onerror="this.closest('#astro-moon-scene').classList.add('astro-moon-photo-failed')">
        </picture>
        <div class="astro-moon-grade"></div>
      </div>

    <!-- Red lounge chair (original design, a nod to 2001's station-lobby chairs), three-quarter front view
         facing the viewer: back layer, behind the astronaut. Key light: low sun from the left. -->
    <div id="astro-chair" class="astro-chair-layer">
      <svg viewBox="0 0 230 205" xmlns="http://www.w3.org/2000/svg" focusable="false">
        <defs>
          <linearGradient id="astro-chBackFace" x1="0" y1="0" x2="1" y2="0.15">
            <stop offset="0" stop-color="#d23a45"/><stop offset="0.28" stop-color="#c02c37"/><stop offset="0.7" stop-color="#9a1c26"/><stop offset="1" stop-color="#6c0f17"/>
          </linearGradient>
          <linearGradient id="astro-chBackShade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="0.75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1a0205" stop-opacity=".55"/>
          </linearGradient>
          <linearGradient id="astro-chSide" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#e2505a"/><stop offset="1" stop-color="#a9222c"/>
          </linearGradient>
          <linearGradient id="astro-chSeatTop" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#d9424d"/><stop offset="0.6" stop-color="#b42632"/><stop offset="1" stop-color="#7d131c"/>
          </linearGradient>
          <linearGradient id="astro-chSeatFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#b52733"/><stop offset="0.55" stop-color="#8a1820"/><stop offset="1" stop-color="#4c070d"/>
          </linearGradient>
          <linearGradient id="astro-chArmFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#cf3843"/><stop offset="0.6" stop-color="#951b24"/><stop offset="1" stop-color="#580a11"/>
          </linearGradient>
          <linearGradient id="astro-chArmTop" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stop-color="#e65c66"/><stop offset="1" stop-color="#b52a35"/>
          </linearGradient>
          <linearGradient id="astro-chMetal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#f4f6f9"/><stop offset="0.35" stop-color="#c3c9d2"/><stop offset="1" stop-color="#6d7480"/>
          </linearGradient>
          <linearGradient id="astro-chCast" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#000" stop-opacity=".62"/><stop offset="0.55" stop-color="#000" stop-opacity=".34"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
          </linearGradient>
          <radialGradient id="astro-chShadow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stop-color="#000" stop-opacity=".62"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="astro-chSoft" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stop-color="#1a0205" stop-opacity=".7"/><stop offset=".6" stop-color="#1a0205" stop-opacity=".35"/><stop offset="1" stop-color="#1a0205" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <!-- Cast shadow: long and sharp-edged, falling right (sun low on the left, as in the photo) -->
        <path d="M92 191Q150 185 238 187Q264 191 238 198Q150 205 92 200Q82 195 92 191Z" fill="url(#astro-chCast)"/>
        <ellipse cx="110" cy="198" rx="72" ry="6.5" fill="url(#astro-chShadow)"/>
        <!-- The astronaut's own shadow on the regolith (placed by JS while he descends, stands and sits) -->
        <ellipse id="astro-ground-shadow" cx="110" cy="200" rx="24" ry="4" fill="url(#astro-chShadow)" opacity="0"/>
        <!-- Bootprints pressed into the regolith at his touchdown spot (placed by JS) -->
        <g class="astro-print" opacity="0"><ellipse rx="5.2" ry="1.5" fill="#2e3136"/><ellipse cy="-.5" rx="4.2" ry=".7" fill="#8d939b" opacity=".5"/></g>
        <g class="astro-print" opacity="0"><ellipse rx="5.2" ry="1.5" fill="#2e3136"/><ellipse cy="-.5" rx="4.2" ry=".7" fill="#8d939b" opacity=".5"/></g>

        <!-- Rear legs (in the chair's own shadow) -->
        <path d="M72 160L70 192M148 158L151 190" stroke="#4d535d" stroke-width="2.6" stroke-linecap="round"/>

        <!-- Backrest: one wide moulded cushion that frames him; we see its face and, on the left, its lit side -->
        <path d="M47 152C44 126 44 100 48 84Q50 74 58 71L60 71Q53 76 52 86C49 104 49 128 52 152Z" fill="url(#astro-chSide)"/>
        <path d="M52 152C49 128 49 104 52 86Q54 73 66 71Q110 61 154 68Q167 70 168 82C170 104 170 128 168 152Z" fill="url(#astro-chBackFace)"/>
        <path d="M52 152C49 128 49 104 52 86Q54 73 66 71Q110 61 154 68Q167 70 168 82C170 104 170 128 168 152Z" fill="url(#astro-chBackShade)"/>
        <!-- soft horizontal channels -->
        <g fill="none" stroke-linecap="round">
          <path d="M55 96Q110 89 166 95" stroke="#5a0a11" stroke-width="1.3" opacity=".45"/>
          <path d="M55 97.6Q110 90.6 166 96.6" stroke="#f07a83" stroke-width=".9" opacity=".3"/>
          <path d="M54 118Q110 111 167 117" stroke="#5a0a11" stroke-width="1.3" opacity=".45"/>
          <path d="M54 119.6Q110 112.6 167 118.6" stroke="#f07a83" stroke-width=".9" opacity=".28"/>
        </g>
        <path d="M58 75Q100 64 152 69" stroke="#f59aa1" stroke-width="1.6" fill="none" opacity=".55" stroke-linecap="round"/>
        <!-- His shadow on the backrest (low sun from the left throws it to the right); shown once he sits -->
        <ellipse class="astro-sit" cx="141" cy="116" rx="21" ry="38" fill="url(#astro-chSoft)" opacity="0"/>

        <!-- Seat cushion (deep, wide) -->
        <g id="astro-chair-cushion">
          <path d="M56 148Q56 139 67 138Q110 134 154 137Q164 138 164 147L164 150H56Z" fill="url(#astro-chSeatTop)"/>
          <path d="M56 148H164Q165 160 163 167Q110 172 58 168Q55 160 56 148Z" fill="url(#astro-chSeatFront)"/>
          <path d="M58 148.4Q110 145.6 162 148.4" stroke="#f38a92" stroke-width="1.2" fill="none" opacity=".55" stroke-linecap="round"/>
          <path d="M59 167.5Q110 171.5 162 166.8" stroke="#2a0306" stroke-width="1.4" fill="none" opacity=".6"/>
        </g>
        <!-- The chair never moves: his weight shows as a contact shadow and fabric creases under his hips -->
        <g class="astro-sit" opacity="0">
          <ellipse cx="112" cy="145.5" rx="38" ry="5" fill="url(#astro-chSoft)"/>
          <path d="M70 146.5Q84 143.2 95 144.2M127 144Q140 143.4 152 146.2" stroke="#5a0a11" stroke-width="1" fill="none" opacity=".55" stroke-linecap="round"/>
          <path d="M70 147.6Q84 144.4 95 145.4M127 145.2Q140 144.6 152 147.4" stroke="#f07a83" stroke-width=".6" fill="none" opacity=".3" stroke-linecap="round"/>
        </g>

        <!-- Far armrest (right, turned slightly away, in shade) -->
        <path d="M139 128L141 117Q143 113 149 113L153 113.5Q158 115 157.5 120L157 128Z" fill="#8e1a23"/>
        <path d="M135 131Q135 126 140.5 126H155Q161 126 161 131V154Q161 158.5 156 158.5H140Q135 158.5 135 154Z" fill="url(#astro-chArmFront)"/>
        <path d="M137 128Q148 126.6 159 128" stroke="#e66871" stroke-width="1" fill="none" opacity=".5" stroke-linecap="round"/>

        <!-- Near armrest (left, nearer the camera and lit): top surface receding into the backrest -->
        <path d="M60 129L63 116Q65 112 71 112L76 112Q81 113 81.5 118L84 129Z" fill="url(#astro-chArmTop)"/>
        <path d="M57 132Q57 126.5 63 126.5H80Q86 126.5 86 132V157Q86 162.5 80 162.5H63Q57 162.5 57 157Z" fill="url(#astro-chArmFront)"/>
        <path d="M59.5 128.8Q71.5 127.2 83.5 128.8" stroke="#f6a0a7" stroke-width="1.2" fill="none" opacity=".65" stroke-linecap="round"/>
        <path d="M58 134V156" stroke="#ef7c85" stroke-width="1" opacity=".45" stroke-linecap="round"/>

        <!-- Front legs: brushed aluminium, lit from the left -->
        <path d="M60 167L56 201" stroke="url(#astro-chMetal)" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M160 165L164 198" stroke="#8a919c" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M59.2 168L55.6 199" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".8"/>
        <!-- Stretcher bar under the seat -->
        <path d="M60 179Q110 183 162 177" stroke="#8d95a1" stroke-width="2" fill="none" stroke-linecap="round"/>
      </svg>
      <span id="astro-seat-anchor"></span>
    </div>
        <!-- The astronaut is handed into this slot at touchdown (he is always in front of the chair) -->
      <div id="astro-seat-slot"></div>
    <!-- Front layer: regolith the chair feet and his boots press into -->
    <div id="astro-chair-front" class="astro-chair-layer">
      <svg viewBox="0 0 230 205" xmlns="http://www.w3.org/2000/svg" focusable="false">
        <defs>
          <linearGradient id="astro-ltTop" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#6e4a31"/><stop offset=".55" stop-color="#553621"/><stop offset="1" stop-color="#3b2415"/>
          </linearGradient>
          <linearGradient id="astro-ltLid" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#b9c0c9"/><stop offset=".4" stop-color="#8d959f"/><stop offset="1" stop-color="#565d67"/>
          </linearGradient>
          <linearGradient id="astro-ltCast" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <!-- Laptop table in front of the chair (nearer the camera than him). Low sun from the left. -->
        <g id="astro-laptop-table">
          <path d="M86 210.5Q130 206.5 192 208.5Q202 211.5 192 214Q130 217 86 214.5Q80 212.5 86 210.5Z" fill="url(#astro-ltCast)"/>
          <path d="M85 164L83 207M136 164L138.5 207" stroke="#5f6670" stroke-width="1.7" stroke-linecap="round"/>
          <path d="M81 167L78 213" stroke="#d9dde3" stroke-width="2.3" stroke-linecap="round"/>
          <path d="M80.4 167.5L77.6 211" stroke="#fff" stroke-width=".7" stroke-linecap="round" opacity=".8"/>
          <path d="M139 167L143 212" stroke="#868d98" stroke-width="2.1" stroke-linecap="round"/>
          <path d="M83 158.5H137L141.5 164.5H78.5Z" fill="url(#astro-ltTop)"/>
          <path d="M78.5 164.5H141.5V167.3H78.5Z" fill="#2f1c10"/>
          <path d="M83.5 158.9H136.5" stroke="#9a7254" stroke-width=".7" opacity=".8"/>
          <!-- Laptop: thin silver base, lid open toward him (we see its plain back) -->
          <path d="M92.5 159.4H127.5L128.8 161.5H91.2Z" fill="#9aa2ac"/>
          <path d="M91.2 161.5H128.8V162.5H91.2Z" fill="#3f454d"/>
          <path d="M92.6 159.5H127.4" stroke="#d5dae0" stroke-width=".5" opacity=".8"/>
          <!-- lid (space grey), tilted back: we see its plain back and its top edge -->
          <path d="M95.5 143.4Q95.5 142.3 96.6 142.3H123.4Q124.5 142.3 124.5 143.4L125.8 159.4H94.2Z" fill="url(#astro-ltLid)"/>
          <path d="M96.4 142.2H123.6" stroke="#3b4048" stroke-width="1.1" stroke-linecap="round"/>
          <path d="M95.8 143.6L94.6 158.8" stroke="#dfe3e8" stroke-width=".6" opacity=".75"/>
          <path d="M94.2 159.2H125.8" stroke="#2c3036" stroke-width=".8"/>
          <!-- screen light spilling past the lid's top edge toward him (no air: only a thin rim) -->
          <path id="astro-laptop-rim" d="M96.6 141.5Q110 140.4 123.4 141.5" stroke="#dcefff" stroke-width="1.1" fill="none" stroke-linecap="round" opacity="0"/>
        </g>
        <image href="${IMG}moon-regolith-patch.webp" x="40" y="196" width="34" height="9" preserveAspectRatio="none" opacity=".5"/>
        <image href="${IMG}moon-regolith-patch.webp" x="148" y="193" width="32" height="9" preserveAspectRatio="none" opacity=".45"/>
      </svg>
    </div>

      <!-- Closer, higher-contrast regolith band for depth -->
      <img class="astro-moon-foreground" src="${IMG}moon-foreground.webp" width="3840" height="263" alt="" loading="lazy" decoding="async">
    </div>
    <p class="astro-credit">Lunar surface: NASA / Apollo 17 panorama (public domain)</p>
  </div>`;

  // Insert the station and moon scene once. Returns false (module stays silent) without a moon mount.
  function mountMarkup() {
    const moonMount = document.querySelector('[data-astronaut="moon"]');
    if (!moonMount) return false;
    if (!document.getElementById('astro-moon-scene')) moonMount.innerHTML = MOON_MARKUP;
    if (!document.getElementById('astro-station')) {
      const stMount = document.querySelector('[data-astronaut="station"]');
      if (stMount) stMount.innerHTML = STATION_MARKUP;
      else document.body.insertAdjacentHTML('afterbegin', STATION_MARKUP);
    }
    return true;
  }

  /* =====================================================================
   * CONFIG — every tunable value lives here.
   * ===================================================================== */
  const CONFIG = {
    breakpoint: 768,
    figureWidth: { desktop: 140, mobile: 80 },

    // Scene 1 → 2
    cutScroll: 60,                   // px scrolled before his grip slips off the handrail
    autoSlip: 4,                     // s after load: the slip also starts on its own (visitors who don't scroll see it)
    slipVelocity: [-27, 19],         // px/s slow drift after the slip (page space; the tug slows him further)
    slipMaxTime: 7,                  // s safety cap before the hook lets go regardless

    // Scene 2: inertial departure (time-based, independent of scroll)
    depart: {
      duration: 7,                   // s until he has vanished
      velocity: [-22, 16],           // px/s in the page — constant (no easing)
      recede: 0.6,                   // depth growth per second (scale = 1 / depth)
      spin: 5,                       // deg/s, constant
      fadeLast: 2.2,                 // s of fade at the end
    },

    // Scene 3: cameo behind the Experience section (scroll-scrubbed)
    cameo: {
      enabled: true,
      sectionId: 'experience',      // fallback when no [data-astronaut-cameo] section exists
      zIndex: 5,                     // the overlay drops to this z while he passes BEHIND the page content
      from: [1.08, 0.26],            // viewport fractions (enters right)
      to: [-0.08, 0.6],              // exits left
      scale: [0.28, 0.34],           // far away — a slight approach while crossing
      roll: [-38, 38],               // constant-rate rotation across the pass
      opacity: 0.55,
      follow: 1.6,                   // 1/s — critically damped glide toward the scroll position (no steps)
      drift: 0.006,                  // progress/s he keeps drifting on his own, even when scrolling stops
      driftMax: 0.12,
    },

    // Scene 4: approach from deep space toward the viewer (time-based once the moon is near)
    approach: {
      duration: 6,                   // s from deep space to the hover point above the chair
      lead: 2.0,                     // starts when the moon top is this many viewport-heights below
      start: [0.6, 0.08],            // viewport fractions, far away
      startScale: 0.22,
      startRoll: 32,
      hoverAbove: 170,               // px above the stand point where he hovers before the descent
      sideIn: 118,                   // px to the right of the chair where the descent begins (clear of the backrest)
      follow: 6,                     // critically damped follow of the scrubbed path (1/s)
    },

    // Landing + sitting (time-based once he reaches the hover point)
    landing: {
      descend: 3.4,                  // s, slow floating descent to touchdown (1/6 g, thrusters braking)
      absorb: 1.0,                   // s, knees soak up the touchdown, slow low-gravity rebound
      pause: 0.35,                   // s, standing still
      step: 1.3,                     // s, two small steps back until his calves meet the seat
      reach: 0.7,                    // s, hands reach back for the armrests
      sit: 1.7,                      // s, lowers himself on his arms into the seat
      settle: 1.4,                   // s, settles back and looks up at the Earth (the chair itself never moves)
    },

    breath: 0.012,                   // chest/backpack scale pulse
    float: { x: 3, y: 4.5, roll: 1.6, rate: 1.2 }, // always-on zero-g drift (px, px, deg; blend rate 1/s)
    // Seated: he reaches for the laptop and edits — typing bursts, watching, scrubbing, a look up at the Earth
    work: {
      reach: [1.2, 1.6],             // s after sitting: start, duration of the reach to the keyboard
      wake: [2.6, 1.5],              // s: screen glow fades in
      keys: { near: [-9, 4], far: [9, 4] }, // wrist targets at the keyboard, relative to the seat anchor
      armFore: 0.5,                  // forearms reaching forward over the table
      glance: [20, 30],              // s between looks up at the Earth
      glow: { visor: 0.55, chest: 0.32, rim: 0.85 },
    },
    // His shadow on the regolith: low sun from the left throws it to the right as he comes down
    groundShadow: { lean: 0.9, fadeHeight: 300, opacity: 0.6 },

    // Safety tether: thin steel cable from a reel on his hip to a hook on the station handrail.
    // Verlet chain in microgravity: no gravity, inextensible, bending stiffness, light damping.
    tether: {
      points: 26,
      slack: 2.1,                    // cable length / straight distance: a long, loose loop while he works
      iterations: 14,
      damping: 0.992,                // per 1/60 s (internal friction only — it is a vacuum)
      maxBend: 34,                   // deg between neighbouring segments (steel cable can't kink)
      recoil: 150,                   // px/s the freed hook springs back when it pops off (gentle)
      jolt: 4,                       // px the tug pulls his hips back toward the station
    },

    // Seated geometry (chair-layer px at desktop scale; the chair layer is 230 × 205)
    seatFore: 0.42,                  // thigh foreshortening when seated (thighs point at the camera)
    armFore: 0.3,                    // forearm foreshortening when seated (forearms along the armrests)
    feetSeatedY: 54,                 // boots below the seat anchor (seated = standing after the step back)
    stepBack: 0,                     // px: the table is in front, so he sets down right at the seat edge
    touchdownSide: 9,                // px right of the seat where he sets down, then shuffles in (bootprints stay)
    lowHover: 30,                    // px above the ground where he holds beside the table before gliding in
    armrest: { near: [-31, -21], far: [31, -22] }, // wrist targets relative to the seat anchor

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
  const HIP = [100, 180]; // root pivot — this point lands on #astro-seat-anchor
  const jointType = (j) => (j === 'torso' || j === 'head' ? j : j.split('_')[1]);
  const pose = (o) => Object.assign(Object.fromEntries(JOINTS.map((j) => [j, 0])), o);

  const POSES = {
    // Microgravity neutral body posture: relaxed, slightly curled
    NEUTRAL_FLOAT: pose({ torso: 8, head: -4, aN_up: -28, aN_fo: -38, aN_ha: -10, aN_fi: 8, aF_up: -18, aF_fo: -46, aF_ha: -6, aF_fi: 10, lN_th: -26, lN_sh: 34, lN_bo: -6, lF_th: -14, lF_sh: 28, lF_bo: -4 }),
    WORKING: pose({ torso: 12, head: -14, aN_up: -118, aN_fo: -28, aN_ha: 6, aN_fi: 4, aF_up: -150, aF_fo: -14, aF_ha: 10, aF_fi: 18, lN_th: 14, lN_sh: 22, lN_bo: 8, lF_th: 24, lF_sh: 14, lF_bo: 6 }),
    // Slip / tug: a small, startled opening of the arms (calm, not a flail)
    RELEASE: pose({ torso: -4, head: -8, aN_up: 24, aN_fo: -34, aN_fi: -6, aF_up: -60, aF_fo: -10, aF_fi: -6, lN_th: -30, lN_sh: 30, lF_th: 6, lF_sh: 24 }),
    // Feet-down for the landing, arms slightly out for balance
    UPRIGHT: pose({ head: -6, aN_up: 18, aN_fo: -16, aN_fi: 6, aF_up: -20, aF_fo: -12, aF_fi: 6, lN_th: -6, lN_sh: 10, lN_bo: -4, lF_th: 4, lF_sh: 6, lF_bo: -4 }),
    // On the ground he faces the camera (three-quarter view), so knee bends are drawn as thigh
    // foreshortening (see S.fore), never as sideways rotations. Legs here only splay slightly.
    // Knees soak up the touchdown, arms out a little for balance
    ABSORB: pose({ head: 3, aN_up: 16, aN_fo: -10, aN_fi: 8, aF_up: -16, aF_fo: 8, aF_fi: 8, lN_th: 3, lN_sh: -3, lF_th: -3, lF_sh: 3 }),
    // Standing on the ground, arms relaxed at his sides
    STAND: pose({ aN_up: 5, aN_fo: -6, aN_fi: 10, aF_up: -5, aF_fo: 4, aF_fi: 10, lN_th: 2, lN_sh: -2, lF_th: -2, lF_sh: 2 }),
    // Seated: knees apart a touch, shins vertical, boots flat. Arms come from IK (hands on armrests).
    SEATED: pose({ head: 0, aN_fi: 18, aF_fi: 18, lN_th: 5, lN_sh: -5, lF_th: -5, lF_sh: 5 }),
  };

  const PARENT = {
    torso: null, head: 'torso',
    aN_up: 'torso', aN_fo: 'aN_up', aN_ha: 'aN_fo', aN_fi: 'aN_ha',
    aF_up: 'torso', aF_fo: 'aF_up', aF_ha: 'aF_fo', aF_fi: 'aF_ha',
    lN_th: null, lN_sh: 'lN_th', lN_bo: 'lN_sh',
    lF_th: null, lF_sh: 'lF_th', lF_bo: 'lF_sh',
  };
  const LIMITS = { torso: [-35, 35], head: [-45, 35], up: [-178, 118], fo: [-152, 80], ha: [-58, 52], fi: [-26, 42], th: [-118, 58], sh: [-12, 142], bo: [-42, 42] };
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
  // The thing he loses at the station: a film clapperboard (it turns up again behind the Experience section)
  const TOOL_SPRITE = '<rect x="-8" y="-4" width="16" height="11" rx="1" fill="#1d2027" stroke="#0b0c0f" stroke-width=".5"/><path d="M-6 0H6M-6 3H6" stroke="#e9edf2" stroke-width=".5" opacity=".7"/><rect x="-8" y="-5.4" width="16.5" height="1.3" fill="#f2f4f7"/><g transform="rotate(-16 -8 -5.6)"><rect x="-8" y="-8.6" width="16.5" height="3" fill="#1d2027"/><path d="M-6 -8.6l2 3h2.2l-2-3zM-1.6 -8.6l2 3h2.2l-2-3zM2.8 -8.6l2 3h2.2l-2-3z" fill="#f2f4f7"/></g>';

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
    <radialGradient id="astScreenGlow" cx="0.5" cy="0.85" r="0.75">
      <stop offset="0" stop-color="#e4f2ff" stop-opacity=".95"/><stop offset="0.5" stop-color="#a9d4ff" stop-opacity=".4"/><stop offset="1" stop-color="#a9d4ff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="astVisor" cx="0.62" cy="0.3" r="0.85">
      <stop offset="0" stop-color="#d9a24c"/><stop offset="0.22" stop-color="#9a5f1c"/>
      <stop offset="0.52" stop-color="#5a3410"/><stop offset="0.8" stop-color="#24140a"/><stop offset="1" stop-color="#0b0604"/>
    </radialGradient>
    <linearGradient id="astEarth" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#cfe9ff" stop-opacity="0"/><stop offset="0.4" stop-color="#9fd0ff"/><stop offset="1" stop-color="#3f86ff" stop-opacity="0.2"/>
    </linearGradient>
    <linearGradient id="astLap" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4b586e" stop-opacity=".75"/><stop offset=".22" stop-color="#c9d2de" stop-opacity=".25"/>
      <stop offset=".7" stop-color="#ffffff" stop-opacity=".55"/><stop offset="1" stop-color="#ffffff" stop-opacity=".95"/>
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

  <!-- Far leg (soft limb: tube redrawn every frame from the joint chain) -->
  <g data-limb="lF">
    <path data-p="body" fill="#c7cfda" stroke="#7f8ca2" stroke-width=".7" stroke-linejoin="round"/>
    <path data-p="shade" fill="none" stroke="#76849b" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>
    <path data-p="rim" fill="none" stroke="#9cc6ff" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/>
    <path data-p="hi" fill="none" stroke="#ffffff" stroke-linecap="round" stroke-linejoin="round" opacity=".45"/>
    <path data-p="spec" fill="none" stroke="#ffffff" stroke-width=".8" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>
    <path data-p="fold" fill="none" stroke="#4a5870" stroke-width="1" stroke-linecap="round" opacity="0"/>
    <path data-p="stripe" fill="none" stroke="#e8742b" stroke-width="1.7"/>
    <g data-p="lap" opacity="0"><path data-p="lapfill" fill="url(#astLap)"/><ellipse data-p="knee" rx="9.4" ry="5.8" fill="#e6ebf2" opacity=".7"/></g>
    <g data-p="end"><path d="M102 260H120L122 269C128 271 131 275 130 279C129 282 126 284 121 284H103C100 284 99 281 100 277Z" fill="url(#astBootCyl)" stroke="#7f8ca2" stroke-width=".7"/><path d="M100 282H130" stroke="#55606f" stroke-width="2.6" stroke-linecap="round"/><path d="M104 266H118M104 271H120" stroke="rgba(60,75,100,.35)" stroke-width="1"/></g>
  </g>

  <!-- Far arm + torso shell -->
  <g data-j="torso">
    <g data-limb="aF">
      <path data-p="body" fill="#c7cfda" stroke="#7f8ca2" stroke-width=".7" stroke-linejoin="round"/>
      <path data-p="shade" fill="none" stroke="#76849b" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>
      <path data-p="rim" fill="none" stroke="#9cc6ff" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/>
      <path data-p="hi" fill="none" stroke="#ffffff" stroke-linecap="round" stroke-linejoin="round" opacity=".45"/>
      <path data-p="spec" fill="none" stroke="#ffffff" stroke-width=".8" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>
      <path data-p="fold" fill="none" stroke="#4a5870" stroke-width="1" stroke-linecap="round" opacity="0"/>
      <path data-p="stripe" fill="none" stroke="#e8742b" stroke-width="1.7"/>
      <circle cx="130" cy="106" r="11" fill="url(#astSphereFar)" stroke="#7f8ca2" stroke-width=".7"/>
      <g data-p="end"><rect x="122" y="175.5" width="17" height="5.5" rx="2" fill="#a9b5c6" stroke="#7f8ca2" stroke-width=".6"/>
            <path d="M123.5 181C122.5 188 123.5 194 127 197.5H134C137.5 194 138.5 188 137.5 181Z" fill="url(#astGlove)" stroke="#7f8ca2" stroke-width=".6"/>
            <g data-j="aF_fi">
              <rect x="124.6" y="195" width="3" height="8.5" rx="1.5" fill="#cbd3de"/><rect x="127.8" y="196" width="3" height="9.5" rx="1.5" fill="#cbd3de"/>
              <rect x="131" y="196" width="3" height="9" rx="1.5" fill="#cbd3de"/><rect x="134.2" y="195" width="2.8" height="7.5" rx="1.4" fill="#cbd3de"/>
              <rect x="137" y="185" width="3" height="8" rx="1.5" transform="rotate(-25 138.5 189)" fill="#cbd3de"/>
            </g></g>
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
      <!-- Safety-tether reel housing on the hip; the cable pays out from its slot -->
      <rect x="110" y="158.5" width="12.5" height="12" rx="3" fill="url(#astPack)" stroke="#6b778a" stroke-width=".8"/>
      <circle cx="116.2" cy="164.5" r="3.4" fill="#d7dde6" stroke="#6b778a" stroke-width=".7"/>
      <circle cx="116.2" cy="164.5" r="1.3" fill="#3d4656"/>
      <path d="M111.5 160.2Q116 158.6 121 160.2" stroke="#fff" stroke-width=".8" fill="none" opacity=".7"/>
      <ellipse data-glow="chest" cx="100" cy="146" rx="30" ry="22" fill="url(#astScreenGlow)" opacity="0"/>
    </g>
  </g>

  <!-- Pelvis / lower torso (root) -->
  <path d="M80 163H120C124 172 123 182 117 189H83C77 182 76 172 80 163Z" fill="url(#astCyl)" stroke="#8796ad" stroke-width=".7"/>
  <ellipse cx="100" cy="167" rx="22" ry="5" fill="url(#astAO)"/><ellipse cx="89" cy="187" rx="11" ry="5" fill="url(#astAO)"/><ellipse cx="111" cy="187" rx="11" ry="5" fill="url(#astAO)"/>
  <path d="M100 166V187" stroke="rgba(70,90,120,.25)" stroke-width=".8" stroke-dasharray="2 2"/>

  <!-- Near leg -->
  <g data-limb="lN">
    <path data-p="body" fill="#e3e8ef" stroke="#8796ad" stroke-width=".7" stroke-linejoin="round"/>
    <path data-p="shade" fill="none" stroke="#8f9db3" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>
    <path data-p="rim" fill="none" stroke="#9cc6ff" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/>
    <path data-p="hi" fill="none" stroke="#ffffff" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>
    <path data-p="spec" fill="none" stroke="#ffffff" stroke-width=".8" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>
    <path data-p="fold" fill="none" stroke="#4a5870" stroke-width="1" stroke-linecap="round" opacity="0"/>
    <path data-p="stripe" fill="none" stroke="#e8742b" stroke-width="1.7"/>
    <g data-p="lap" opacity="0"><path data-p="lapfill" fill="url(#astLap)"/><ellipse data-p="knee" rx="9.4" ry="5.8" fill="#fff" opacity=".7"/></g>
    <g data-p="end"><path d="M80 260H98L100 269C106 271 109 275 108 279C107 282 104 284 99 284H81C78 284 77 281 78 277Z" fill="url(#astBootCyl)" stroke="#8796ad" stroke-width=".7"/><path d="M78 282H108" stroke="#55606f" stroke-width="2.6" stroke-linecap="round"/><path d="M82 266H96M82 271H98" stroke="rgba(60,75,100,.35)" stroke-width="1"/></g>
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
      <ellipse data-glow="visor" cx="106.5" cy="77" rx="18" ry="11" fill="url(#astScreenGlow)" opacity="0"/>
    </g>

    <g data-limb="aN">
      <path data-p="body" fill="#e3e8ef" stroke="#8796ad" stroke-width=".7" stroke-linejoin="round"/>
      <path data-p="shade" fill="none" stroke="#8f9db3" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>
      <path data-p="rim" fill="none" stroke="#9cc6ff" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/>
      <path data-p="hi" fill="none" stroke="#ffffff" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>
      <path data-p="spec" fill="none" stroke="#ffffff" stroke-width=".8" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>
      <path data-p="fold" fill="none" stroke="#4a5870" stroke-width="1" stroke-linecap="round" opacity="0"/>
      <path data-p="stripe" fill="none" stroke="#e8742b" stroke-width="1.7"/>
      <g data-p="flag"><rect x="-5" y="-3.25" width="10" height="6.5" fill="#f4f6fa" stroke="#9aa6b8" stroke-width=".5"/><path d="M-5 -1.95H5M-5 -.65H5M-5 .65H5M-5 1.95H5" stroke="#d2453a" stroke-width=".65"/><rect x="-5" y="-3.25" width="4.4" height="3.4" fill="#22408f"/></g>
      <circle cx="70" cy="106" r="11.5" fill="url(#astSphere)" stroke="#8796ad" stroke-width=".7"/>
      <g data-p="end"><rect x="60.5" y="175.5" width="18" height="5.5" rx="2" fill="#b8c3d3" stroke="#8796ad" stroke-width=".6"/>
            <path d="M62 181C61 188 62 194 65.5 197.5H73.5C77 194 78 188 77 181Z" fill="url(#astGlove)" stroke="#8796ad" stroke-width=".6"/>
            <g id="astro-tool" transform="translate(81 190)">${TOOL_SPRITE}</g>
            <g data-j="aN_fi">
              <rect x="63" y="195" width="3" height="8.5" rx="1.5" fill="#d6dce5"/><rect x="66.2" y="196" width="3" height="9.5" rx="1.5" fill="#d6dce5"/>
              <rect x="69.4" y="196" width="3" height="9" rx="1.5" fill="#d6dce5"/><rect x="72.6" y="195" width="2.8" height="7.5" rx="1.4" fill="#d6dce5"/>
              <rect x="75.5" y="185" width="3" height="8" rx="1.5" transform="rotate(-25 77 189)" fill="#d6dce5"/>
            </g></g>
    </g>
  </g>
</svg>`;

  // Steel snap hook, drawn pointing along +x from its eye at the origin (cable attaches at 0,0)
  const HOOK_SPRITE = `
    <path d="M0 0L2.5 0" stroke="#3a4352" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M2 -2.6Q2 -3.6 3.2 -3.6H10.5Q14.2 -3.6 14.2 0Q14.2 3.6 10.5 3.6H6.8" fill="none" stroke="#5b6574" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M2 -2.6Q2 -3.6 3.2 -3.6H10.5Q14.2 -3.6 14.2 0Q14.2 3.6 10.5 3.6H6.8" fill="none" stroke="#e3e8ef" stroke-width="0.9" stroke-linecap="round"/>
    <path d="M2 -2.4V2.2Q2 3.6 3.4 3.6H5.6" fill="none" stroke="#8a94a3" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M3.4 -3.3H10.2" stroke="#fff" stroke-width=".5" opacity=".9"/>
    <circle cx="1.2" cy="0" r="1.6" fill="#7b8596" stroke="#2f3744" stroke-width=".5"/>`;

  // Floating tool sprite (released when his grip slips)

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
    if (!mountMarkup()) return; // no [data-astronaut="moon"] on this page
    const hooks = {
      station: document.getElementById('astro-station'),
      anchor: document.getElementById('astro-station-anchor'),
      moon: document.getElementById('astro-moon'),
      scene: document.getElementById('astro-moon-scene'),
      seat: document.getElementById('astro-seat-anchor'),
      slot: document.getElementById('astro-seat-slot'),
      chair: document.getElementById('astro-chair'),
      groundShadow: document.getElementById('astro-ground-shadow'),
    };
    if (Object.values(hooks).some((h) => !h)) return; // page not wired up: stay silent
    hooks.parallax = document.getElementById('astro-moon-parallax');
    hooks.cameo = document.querySelector('[data-astronaut-cameo]') || document.getElementById(CONFIG.cameo.sectionId);
    hooks.sitEls = Array.from(document.querySelectorAll('.astro-sit'));
    hooks.prints = Array.from(document.querySelectorAll('.astro-print'));
    hooks.laptopRim = document.getElementById('astro-laptop-rim');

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
      cut: null, depart: null, appr: null, landing: null, inScene: false, host: 'overlay', release: 0, releaseGoal: 0,
      floatW: 1, renderRot: 0, pageOrigin: { x: 0, y: 0 },
      sitW: 0, appliedSitW: -1, onMoon: false, chairK: 1, breathBoost: 0, shadowShown: false,
      work: null, kb: 0, glow: 0, look: 1, headDip: 0, appliedGlow: -1, earthrise: false,
      keyOff: { aN: { x: 0, y: 0 }, aF: { x: 0, y: 0 } },
      rope: null, fore: { lN: 1, lF: 1, aN: 1, aF: 1 }, ik: 0, camP: 0, camV: 0, camDrift: 0,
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
    if (S.pageLayer) S.pageLayer.remove();
    if (S.figure) S.figure.remove();
    S.hooks.sitEls.forEach((el) => el.setAttribute('opacity', '0'));
    S.hooks.groundShadow.setAttribute('opacity', '0');
    S.hooks.prints.forEach((el) => el.setAttribute('opacity', '0'));
    if (S.hooks.laptopRim) S.hooks.laptopRim.setAttribute('opacity', '0');
    S.hooks.scene.classList.remove('astro-earthrise');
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
    // Steel cable: dark body, lit core, a fine specular line offset toward the key light (upper-left)
    const ropeGroup = svgEl('g', { opacity: '0' });
    const cable = {
      body: svgEl('path', { fill: 'none', stroke: '#3a4352', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
      core: svgEl('path', { fill: 'none', stroke: '#b9c3cf', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
      spec: svgEl('path', { fill: 'none', stroke: '#ffffff', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: '0.75', transform: 'translate(-0.35 -0.45)' }),
    };
    // Snap hook at the station end (steel, with its spring gate)
    const hook = svgEl('g');
    hook.innerHTML = HOOK_SPRITE;
    ropeGroup.append(cable.body, cable.core, cable.spec, hook);
    const particleGroup = svgEl('g');
    const particleEls = Array.from({ length: 40 }, () => {
      const c = svgEl('circle', { r: '0', fill: '#cbe9fd', opacity: '0' });
      particleGroup.appendChild(c);
      return c;
    });
    const toolEl = svgEl('g', { opacity: '0' });
    toolEl.innerHTML = TOOL_SPRITE;
    // The lost clapperboard, tumbling past far behind the Experience section with him
    const cameoTool = svgEl('g', { opacity: '0' });
    cameoTool.innerHTML = TOOL_SPRITE;
    rope.append(particleGroup, cameoTool);

    // In-page layer for the station scenes: scrolled by the browser together with the station
    const pageLayer = document.createElement('div');
    pageLayer.id = 'astro-page';
    pageLayer.setAttribute('aria-hidden', 'true');
    const pageSvg = svgEl('svg', { class: 'astro-page-svg', 'aria-hidden': 'true', focusable: 'false' });
    pageSvg.append(ropeGroup, toolEl);
    pageLayer.append(pageSvg);
    document.body.appendChild(pageLayer);

    const figure = document.createElement('div');
    figure.className = 'astro-figure';
    figure.innerHTML = ASTRONAUT_SVG;

    overlay.append(rope, figure);
    document.body.appendChild(overlay);

    const jointEls = {};
    JOINTS.forEach((j) => { jointEls[j] = Array.from(figure.querySelectorAll(`[data-j="${j}"]`)); });

    Object.assign(S, {
      overlay, pageLayer, figure, ropeGroup, cable, cameoTool, cameoToolShown: false, hookEl: hook, particleEls, toolEl, jointEls,
      breatheEls: Array.from(figure.querySelectorAll('[data-breathe]')),
      limbEls: collectLimbs(figure),
      glowEls: Array.from(figure.querySelectorAll('[data-glow]')),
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
    S.chairK = (pageRect(S.hooks.chair).width / 230) || 1; // chair SVG units → px (scaled down on mobile)
    S.cam = S.hooks.cameo ? pageRect(S.hooks.cameo) : null;

    S.docH = doc.scrollHeight;
    // The page layer only needs to cover the station scenes near the top (never lengthens the page)
    S.pageLayer.style.height = `${Math.round(Math.min(S.docH, Math.max(S.vh * 2.2, 1500)))}px`;
    const po = pageRect(S.pageLayer);
    S.pageOrigin = { x: po.left, y: po.top };
    recomputeThresholds();
  }

  // Thresholds depend on viewport height (changes with the mobile URL bar, often without a resize event)
  function recomputeThresholds() {
    S.maxScroll = Math.max(0, S.docH - S.vh);
    S.approachStart = clamp(S.moonTop - S.vh * CONFIG.approach.lead, CONFIG.cutScroll + S.vh * 0.5, Math.max(CONFIG.cutScroll + 1, S.maxScroll - 40));
    const land = Math.max(S.approachStart + 40, Math.min(S.maxScroll - 6, S.seat.y - S.vh * 0.5));
    S.landStart = land;
  }

  function reachedPageBottom() {
    const visible = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    return S.sy + visible >= document.documentElement.scrollHeight - 6;
  }

  // On the ground he faces the camera, so he stands directly in front of the seat. Leg length on
  // screen depends on how far the thighs point at the camera (f = 1 straight down, < 1 foreshortened).
  const legLen = (f) => (45 * f + 59) * S.scale;          // hip → boot sole, figure units → px
  const feetY = () => S.seat.y + CONFIG.feetSeatedY * (S.scale / 0.7); // where his boots rest when seated
  function standPoint() {
    return { x: S.seat.x, y: feetY() - legLen(1) };
  }

  // Wrist on an armrest: two-bone IK in the figure's own (unrotated) frame. Elbows point outward.
  function armIK(side, target) {
    const sh = PIVOTS[side + '_up'];
    const el = PIVOTS[side + '_fo'];
    const wr = PIVOTS[side + '_ha'];
    const L1 = Math.hypot(el[0] - sh[0], el[1] - sh[1]);
    const L2 = Math.hypot(wr[0] - el[0], wr[1] - el[1]) * S.fore[side];
    const ds = S.scale * S.depthScale;
    const tx = HIP[0] + (target.x - S.pos.x) / ds - sh[0];
    const ty = HIP[1] + (target.y - S.pos.y) / ds - sh[1];
    const d = clamp(Math.hypot(tx, ty), Math.abs(L1 - L2) + 0.5, L1 + L2 - 0.01);
    const deg = 180 / Math.PI;
    const theta = Math.atan2(-tx, ty) * deg;
    const alpha = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)) * deg;
    const beta = Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1)) * deg;
    const sgn = side === 'aN' ? 1 : -1; // near arm is on the left: its elbow bows out to the left
    const up = theta + sgn * alpha;
    const fo = -sgn * (180 - beta);
    return { up, fo, ha: -(up + fo) * 0.85 };
  }
  function armrestTargets() {
    const k = S.scale / 0.7;
    const A = CONFIG.armrest;
    return {
      aN: { x: S.seat.x + A.near[0] * k, y: S.seat.y + A.near[1] * k },
      aF: { x: S.seat.x + A.far[0] * k, y: S.seat.y + A.far[1] * k },
    };
  }
  function keyboardTargets() {
    const k = S.scale / 0.7;
    const K = CONFIG.work.keys;
    const o = S.keyOff;
    return {
      aN: { x: S.seat.x + (K.near[0] + o.aN.x) * k, y: S.seat.y + (K.near[1] + o.aN.y) * k },
      aF: { x: S.seat.x + (K.far[0] + o.aF.x) * k, y: S.seat.y + (K.far[1] + o.aF.y) * k },
    };
  }
  function applyArmIK(raw, w) {
    if (w <= 0.001) return;
    const A = armrestTargets();
    const B = keyboardTargets();
    const T = {
      aN: { x: lerp(A.aN.x, B.aN.x, S.kb), y: lerp(A.aN.y, B.aN.y, S.kb) },
      aF: { x: lerp(A.aF.x, B.aF.x, S.kb), y: lerp(A.aF.y, B.aF.y, S.kb) },
    };
    ['aN', 'aF'].forEach((side) => {
      const r = armIK(side, T[side]);
      raw[side + '_up'] = lerp(raw[side + '_up'], r.up, w);
      raw[side + '_fo'] = lerp(raw[side + '_fo'], r.fo, w);
      raw[side + '_ha'] = lerp(raw[side + '_ha'], r.ha, w);
    });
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
      S.state = 'HIDDEN';
      S.opacity = 0;
      S.toolInHand = false;
      S.toolInHandEl.style.display = 'none';
      snapJoints(POSES.NEUTRAL_FLOAT);
      S.pos = { x: S.vw * 0.6, y: S.sy + S.vh * 0.2 };
      if (S.sy >= S.approachStart) enterApproach();
    }
  }

  function setSeatedImmediately() {
    S.state = 'SEATED';
    S.pos = { ...S.seat };
    S.vel = { x: 0, y: 0 };
    S.rot = 0;
    S.depthScale = 1;
    S.opacity = 1;
    S.fore = { lN: CONFIG.seatFore, lF: CONFIG.seatFore, aN: CONFIG.armFore, aF: CONFIG.armFore };
    S.ik = 1;
    S.sitW = 1;
    S.work = { t0: -1000, beat: null, nextGlance: 1e9, flick: 1, flickGoal: 1, flickAt: 0 };
    S.kb = 1;
    S.glow = 1;
    S.look = 0;
    S.headDip = 1.5;
    S.fore.aN = S.fore.aF = CONFIG.work.armFore;
    const p = { ...POSES.SEATED };
    applyArmIK(p, 1);
    snapJoints(p);
    S.toolInHand = false;
    S.toolInHandEl.style.display = 'none';
    S.rope = null;
    handOff();
  }

  function staticComposition() {
    // prefers-reduced-motion: station at the top, astronaut already seated, no rope, no loop.
    setSeatedImmediately();
    renderFigure(1);
    renderJoints();
    renderGroundShadow();
    const onResize = () => { measure(); S.pos = { ...S.seat }; renderFigure(1); renderGroundShadow(); };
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

    renderFigure(dt);
    renderGroundShadow();
    renderCameoTool();
    updateRope(dt);
    updateParticles(dt);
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
    switch (S.state) {
      case 'WORKING':
        if (sy > CONFIG.cutScroll || S.time >= CONFIG.autoSlip) {
          // His glove slips off the handrail: he drifts away until the tether comes taut
          S.cut = { t: 0, p0: { ...S.pos } };
          S.releaseGoal = 0.6;
          releaseTool();
          setState('CUT');
        }
        break;
      case 'CUT': {
        S.cut.t += dt;
        if (sy >= S.approachStart) { hookRelease(); S.rope = null; enterApproach(); break; } // jumped far down the page
        const w = waistPage();
        const taut = S.rope && Math.hypot(w.x - S.anchor.x, w.y - S.anchor.y) >= S.rope.len * 0.975;
        if (taut || S.cut.t >= CONFIG.slipMaxTime) {
          const dir = { x: S.anchor.x - w.x, y: S.anchor.y - w.y };
          hookRelease();
          startDepart(dir);
        }
        break;
      }
      case 'DEPART':
        S.depart.t += dt;
        if (sy >= S.approachStart) enterApproach();
        else if (S.depart.t >= CONFIG.depart.duration) { S.rope = null; setState('HIDDEN'); }
        break;
      case 'HIDDEN':
      case 'CAMEO': {
        if (sy >= S.approachStart) { enterApproach(); break; }
        const c = cameoProgress();
        // Stay in the cameo while he is still gliding across, even if the scroll has left the section
        const gliding = S.state === 'CAMEO' && S.camP > 0.002 && S.camP < 0.998;
        const next = (c > 0 && c < 1) || gliding ? 'CAMEO' : 'HIDDEN';
        if (next === 'CAMEO' && S.state !== 'CAMEO') {
          S.camP = clamp(c, 0, 1);
          S.camV = 0;
          S.camDrift = 0;
          S.opacity = 0;
        }
        if (next !== S.state) setState(next);
        break;
      }
      case 'APPROACH':
        // Time-based: he keeps coming in on his own; once he is hovering he waits for the chair to be in view
        S.appr.t += dt;
        // exit line frozen at entry: mobile URL-bar resizes move approachStart and must not flicker him
        if (sy < S.appr.exitY) { S.appr = null; setState('HIDDEN'); }
        else if (S.appr.t >= CONFIG.approach.duration && (sy >= S.landStart - 2 || reachedPageBottom())) startLanding();
        break;
      case 'LANDING': {
        // Committed: the landing plays to the end whatever the scroll does, and he stays seated
        const Lg = S.landing;
        Lg.t += dt;
        if (Lg.t >= landingTimes().t7) {
          S.work = { t0: S.time, beat: null, nextGlance: S.time + rand(CONFIG.work.glance[0], CONFIG.work.glance[1]), flick: 1, flickGoal: 1, flickAt: 0 };
          setState('SEATED');
        }
        break;
      }
      default:
        break;
    }
  }

  function startDepart(tug) {
    const p = { x: S.pos.x, y: S.pos.y }; // page space: he drifts away inside the scene, scrolled with it
    const tl = tug ? Math.hypot(tug.x, tug.y) || 1 : 1;
    S.depart = { t: 0, p0: p, z0: 1 / Math.max(0.05, S.depthScale), r0: S.rot, o0: Math.max(S.opacity, 0.001), tug: tug ? { x: tug.x / tl, y: tug.y / tl } : null };
    setState('DEPART');
  }

  function enterApproach() {
    S.rope = null;
    S.opacity = 0; // fades in from deep space
    S.appr = { t: 0, exitY: Math.min(S.approachStart, S.sy) - Math.max(120, S.vh * 0.6) };
    setState('APPROACH');
  }

  const apprProgress = () => (S.appr ? clamp(S.appr.t / CONFIG.approach.duration, 0, 1) : 1);

  function startLanding() {
    S.landStart = Math.min(S.landStart, S.sy);
    S.landing = { t: 0, from: { ...S.pos }, z0: 1 / Math.max(0.05, S.depthScale), r0: S.rot, handed: false, touched: false, compressed: false, lastPuff: 0 };
    setState('LANDING');
  }

  function handOff() {
    // Into the moon scene, between chair-back and chair-front: he now scrolls natively with it
    S.hooks.slot.appendChild(S.figure);
    S.inScene = true;
    S.host = 'scene';
  }

  // Which layer the figure lives in: in the page by the station, the fixed overlay far away, or the moon scene
  function syncHost() {
    const h = S.inScene ? 'scene' : S.state === 'WORKING' || S.state === 'CUT' || S.state === 'DEPART' ? 'page' : 'overlay';
    if (h === S.host) return;
    S.host = h;
    if (h === 'page') S.pageLayer.appendChild(S.figure);
    else if (h === 'overlay') S.overlay.appendChild(S.figure);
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
      case 'WORKING': {
        S.vel.x += (14 * (S.workPoint.x - S.pos.x) - 7 * S.vel.x) * dt;
        S.vel.y += (14 * (S.workPoint.y - S.pos.y) - 7 * S.vel.y) * dt;
        S.pos.x += S.vel.x * dt;
        S.pos.y += S.vel.y * dt;
        S.rot = damp(S.rot, 8 + Math.sin((t * TAU) / 7.3) * 1.2, 2.6, dt);
        S.depthScale = 1;
        S.opacity = damp(S.opacity, 1, 4, dt);
        break;
      }
      case 'CUT': {
        // Slipped free: straight-line drift (page space — the tether still holds him to the station)
        const c = S.cut;
        const tt = c.t < 0.35 ? (c.t * c.t) / 0.7 : c.t - 0.175; // eases up to full drift speed in 0.35 s
        S.pos.x = c.p0.x + CONFIG.slipVelocity[0] * tt;
        S.pos.y = c.p0.y + CONFIG.slipVelocity[1] * tt;
        S.rot = damp(S.rot, 4, 1.2, dt);
        S.depthScale = 1;
        S.opacity = 1;
        break;
      }
      case 'DEPART': {
        // Pure inertia: constant velocity, constant spin, receding in depth (scale = 1 / depth)
        const D = CONFIG.depart;
        const d = S.depart;
        // The tug as the cable came taut: hips yanked back toward the station, then released
        const jk = d.tug ? (d.t < 0.09 ? smooth(d.t / 0.09) : Math.exp(-(d.t - 0.09) * 4.5)) : 0;
        const J = CONFIG.tether.jolt * (S.scale / 0.7) * jk;
        const nx = d.p0.x + D.velocity[0] * d.t + (d.tug ? d.tug.x * J : 0);
        const ny = d.p0.y + D.velocity[1] * d.t + (d.tug ? d.tug.y * J : 0);
        S.vel.x = (nx - S.pos.x) / dt;
        S.vel.y = (ny - S.pos.y) / dt;
        S.pos.x = nx;
        S.pos.y = ny;
        S.depthScale = 1 / (d.z0 + D.recede * d.t);
        S.rot = d.r0 + D.spin * d.t + 7 * jk;
        S.opacity = d.o0 * (1 - smooth((d.t - (D.duration - D.fadeLast)) / D.fadeLast));
        break;
      }
      case 'CAMEO': {
        // Far behind the timeline: constant-rate crossing scrubbed by scroll
        // Scroll only sets where he should be; he glides there (critically damped), so wheel
        // steps, trackpads and touch all give one continuous drift. He also drifts on his own.
        const C = CONFIG.cameo;
        const c = clamp(cameoProgress(), 0, 1);
        S.camDrift = Math.min(C.driftMax, S.camDrift + C.drift * dt);
        const goal = clamp(c + S.camDrift, 0, 1);
        const w = C.follow;
        S.camV += (w * w * (goal - S.camP) - 2 * w * S.camV) * dt;
        S.camP += S.camV * dt;
        const p = clamp(S.camP, 0, 1);
        setScreen(lerp(C.from[0], C.to[0], p) * S.vw, lerp(C.from[1], C.to[1], p) * S.vh, dt);
        S.depthScale = lerp(C.scale[0], C.scale[1], p);
        S.rot = lerp(C.roll[0], C.roll[1], p);
        S.opacity = damp(S.opacity, C.opacity * smooth(p / 0.08) * smooth((1 - p) / 0.08), 3, dt);
        break;
      }
      case 'APPROACH': {
        // From deep space toward the viewer: far end is screen-fixed, near end is anchored above the chair
        const A = CONFIG.approach;
        const a = apprProgress();
        const e = easeOutQuad(a); // braking: fast while far, slow as he nears
        const k = S.scale / 0.7;
        const st = standPoint();
        const endX = st.x + A.sideIn * k; // comes in from the right, clear of the chair
        const endY = st.y - A.hoverAbove * k - S.sy;
        const tx = lerp(A.start[0] * S.vw, endX, e);
        const ty = S.sy + lerp(A.start[1] * S.vh, endY, e);
        if (S.opacity < 0.05) { S.pos.x = tx; S.pos.y = ty; S.vel.x = 0; S.vel.y = 0; }
        // critically damped follow keeps entry, reversal and lift-off continuous (no overshoot)
        const w = A.follow;
        S.vel.x += (w * w * (tx - S.pos.x) - 2 * w * S.vel.x) * dt;
        // far away he rides with the screen, near the chair with the page
        S.vel.y += (w * w * (ty - S.pos.y) - 2 * w * (S.vel.y - S.scrollVel * (1 - e))) * dt;
        S.pos.x += S.vel.x * dt;
        S.pos.y += S.vel.y * dt;
        S.depthScale = damp(S.depthScale, 1 / lerp(1 / A.startScale, 1, e), 5, dt);
        S.rot = damp(S.rot, A.startRoll * (1 - e), 3, dt);
        S.opacity = damp(S.opacity, smooth(a / 0.12), 2.5, dt);
        if (a > 0.4 && a < 0.97 && Math.random() < dt * 1.6) emitThrusterPuff(0, 1, 3);
        break;
      }
      case 'LANDING':
        landingMotion(dt);
        break;
      case 'SEATED':
        S.fore.lN = S.fore.lF = CONFIG.seatFore;
        S.fore.aN = S.fore.aF = lerp(CONFIG.armFore, CONFIG.work.armFore, S.kb);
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

    // Off the ground the thighs swing back to their normal (unforeshortened) length
    if (S.state !== 'LANDING' && S.state !== 'SEATED') {
      ['lN', 'lF', 'aN', 'aF'].forEach((l) => { S.fore[l] = damp(S.fore[l], 1, 5, dt); });
    }

    const ax = (S.vel.x - prevVx) / dt;
    const ay = (S.vel.y - prevVy) / dt;
    S.acc.x = damp(S.acc.x, clamp(ax, -3000, 3000), 4, dt);
    S.acc.y = damp(S.acc.y, clamp(ay, -3000, 3000), 4, dt);
    S.rotVel = (S.rot - prevRot) / dt;
  }

  // Touchdown a step in front of the chair, absorb, step back to the seat edge, reach back for the
  // armrests, then lower on his arms. Boots stay planted: the hip height is always derived from
  // the planted feet and the current thigh foreshortening, so nothing slides.
  function landingTimes() {
    const L = CONFIG.landing;
    const t1 = L.descend;
    const t2 = t1 + L.absorb;
    const t3 = t2 + L.pause;
    const t4 = t3 + L.step;
    const t5 = t4 + L.reach;
    const t6 = t5 + L.sit;
    return { t1, t2, t3, t4, t5, t6, t7: t6 + L.settle };
  }

  const TD_DEPTH = 1; // he sets down at the seat edge (the laptop table is in front)

  function landingMotion(dt) {
    const Lg = S.landing;
    const T = landingTimes();
    const t = Lg.t;
    const k = S.scale / 0.7;
    const seat = S.seat;
    const fy = feetY();
    const tdFeet = fy + CONFIG.stepBack * k;
    let x = seat.x;
    let y;
    let fN = 1;
    let fF = 1;
    let ds = 1;
    if (t < T.t1) {
      // Slow floating descent in 1/6 g, feet first: eases off the hover, drifts over the chair,
      // and the thrusters bleed off the last of the speed so the boots kiss the regolith
      // Two parts: straight down beside the table to a low hover, then a short thruster glide in
      // behind the table (it hides his legs) and a soft set-down at the seat edge
      const u = t / T.t1;
      const U = 0.58;
      const tdX = seat.x + CONFIG.touchdownSide * k;
      const tdY = tdFeet - legLen(1) * TD_DEPTH;
      const lowY = tdY - CONFIG.lowHover * k;
      ds = 1 / lerp(Lg.z0, 1 / TD_DEPTH, smooth(u));
      if (u < U) {
        const v = u / U;
        x = Lg.from.x;
        y = lerp(Lg.from.y, lowY, 1 - Math.pow(1 - smooth(v), 1.6));
        if (t - Lg.lastPuff > 0.42) { Lg.lastPuff = t; emitThrusterPuff(0, 1, 3); }
      } else {
        const v = (u - U) / (1 - U);
        if (!Lg.handed) { Lg.handed = true; handOff(); } // now behind the table, in the moon scene
        x = lerp(Lg.from.x, tdX, smooth(v));
        y = lerp(lowY, tdY, smooth(clamp((v - 0.3) / 0.7, 0, 1)));
        if (v < 0.6 && t - Lg.lastPuff > 0.3) { Lg.lastPuff = t; emitThrusterPuff(0.9, 0.3, 3); }
        else if (v >= 0.6 && t - Lg.lastPuff > 0.4) { Lg.lastPuff = t; emitThrusterPuff(0, 1, 2); }
      }
      S.rot = lerp(Lg.r0, 0, smooth(u * 1.3));
    } else if (t < T.t3) {
      if (!Lg.touched) { Lg.touched = true; emitDust(); if (!Lg.handed) handOff(); Lg.handed = true; placePrints(); }
      x = seat.x + CONFIG.touchdownSide * k;
      // Knees take the load slowly (low gravity), then straighten with no snap
      const q = clamp((t - T.t1) / (T.t2 - T.t1), 0, 1);
      const c = q < 0.32 ? Math.sin((Math.PI / 2) * (q / 0.32)) : 1 - smooth((q - 0.32) / 0.68);
      fN = fF = 1 - 0.22 * c;
      ds = TD_DEPTH;
      y = tdFeet - legLen(fN) * ds;
      S.rot = 0;
    } else if (t < T.t4) {
      // Two small steps back: near boot, then far boot. The lifted thigh swings toward the camera;
      // the weight shifts over the standing leg.
      const q = (t - T.t3) / (T.t4 - T.t3);
      const s1 = clamp(q / 0.5, 0, 1);
      const s2 = clamp((q - 0.5) / 0.5, 0, 1);
      fN = 1 - 0.24 * Math.sin(Math.PI * s1);
      fF = 1 - 0.24 * Math.sin(Math.PI * s2);
      const prog = 0.5 * smooth(s1) + 0.5 * smooth(s2);
      ds = lerp(TD_DEPTH, 1, prog);
      // a small sidestep in from the touchdown spot (his bootprints stay behind)
      x = lerp(seat.x + CONFIG.touchdownSide * k, seat.x, prog) + (1.4 * Math.sin(Math.PI * s1) - 1.4 * Math.sin(Math.PI * s2)) * k;
      y = lerp(tdFeet, fy, prog) - legLen(1) * ds;
      fN = q < 0.5 ? fN : 1;
      fF = q < 0.5 ? 1 : fF;
    } else if (t < T.t6) {
      // Reach back (knees just starting to give), then lower into the seat on his arms
      const reachQ = clamp((t - T.t4) / (T.t5 - T.t4), 0, 1);
      const sitQ = clamp((t - T.t5) / (T.t6 - T.t5), 0, 1);
      fN = fF = lerp(1 - 0.06 * smooth(reachQ), CONFIG.seatFore, easeInOut(sitQ));
      S.fore.aN = S.fore.aF = lerp(1, CONFIG.armFore, easeInOut(sitQ)); // forearms come to lie along the armrests
      y = fy - legLen(fN);
      y = lerp(y, seat.y, smooth((sitQ - 0.85) / 0.15)); // tiny rounding: finish exactly on the seat
      S.sitW = smooth((sitQ - 0.6) / 0.4); // his weight shows on the fabric, the chair stays put
    } else {
      // Seated: the chair holds him rigidly; he only relaxes and looks up
      fN = fF = CONFIG.seatFore;
      S.fore.aN = S.fore.aF = CONFIG.armFore;
      y = seat.y;
      S.sitW = 1;
    }
    if (!Lg.handed && t >= T.t1) { Lg.handed = true; handOff(); }
    S.fore.lN = fN;
    S.fore.lF = fF;
    S.depthScale = ds;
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
      case 'APPROACH': {
        const a = apprProgress();
        base = blendPoses(POSES.NEUTRAL_FLOAT, POSES.UPRIGHT, smooth(a / 0.8));
        idleW = lerp(0.7, 0.4, a); // still drifting gently while he hovers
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
          base = blendPoses(blendPoses(POSES.UPRIGHT, POSES.STAND, smooth(q)), POSES.ABSORB, Math.sin(Math.PI * Math.min(1, q * 1.3)));
        } else if (lt < T.t4) base = POSES.STAND;
        else base = blendPoses(POSES.STAND, POSES.SEATED, smooth((lt - T.t4) / (T.t6 - T.t4)));
        S.ik = smooth((lt - T.t4) / (T.t5 - T.t4));
        break;
      }
      case 'SEATED':
        base = POSES.SEATED;
        idleW = 0.08;
        S.ik = 1;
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

    // The slip and the tug: a small startled opening that relaxes (eased in and out)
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

    // Hands on the armrests (IK), blended in as he reaches back
    if (S.state !== 'LANDING' && S.state !== 'SEATED') S.ik = damp(S.ik, 0, 4, dt);
    applyArmIK(raw, S.ik);

    // Settled: helmet turns up toward the Earth (upper right), with a rare slow pan
    if (S.state === 'SEATED' || landing) {
      const T = landingTimes();
      const lt = S.state === 'SEATED' ? 99 : (S.landing ? S.landing.t : 0);
      const gaze = smooth((lt - T.t6) / (T.t7 - T.t6));
      const look = S.state === 'SEATED' ? S.look : 1;
      raw.head += gaze * look * (7 + 2.5 * Math.sin(t * 0.17) + 1.5 * Math.sin(t * 0.07 + 1));
    }
    workLoop(raw, t, dt);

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
    const r = (S.renderRot * Math.PI) / 180;
    return {
      x: S.render.x + dx * Math.cos(r) - dy * Math.sin(r),
      y: S.render.y + dx * Math.sin(r) + dy * Math.cos(r),
    };
  }
  const waistPage = () => localToPage([116, 164.5], ['torso']);
  const handPage = () => localToPage(endToParent('aN', [80, 190]), ['torso']);

  /* =====================================================================
   * Tether rope (verlet chain)
   * ===================================================================== */
  // Cable laid in a lazy S-curve between the handrail hook and his hip reel, `slack` times longer
  // than the straight distance. In microgravity it simply holds whatever shape it was given.
  function makeTether(A, B) {
    const n = CONFIG.tether.points;
    const dx = B.x - A.x;
    const dy = B.y - A.y;
    const dist = Math.hypot(dx, dy) || 1;
    // Bow the loop out into open space (to the right of him), never across his body
    const flip = -dy / dist < 0 ? -1 : 1;
    const nx = (-dy / dist) * flip;
    const ny = (dx / dist) * flip;
    const shape = (b, m = 240) => {
      const pts = [];
      for (let i = 0; i < m; i++) {
        const t = i / (m - 1);
        const off = b * Math.sin(Math.PI * t) + b * 0.3 * Math.sin(TAU * t);
        pts.push({ x: A.x + dx * t + nx * off, y: A.y + dy * t + ny * off });
      }
      return pts;
    };
    const length = (pts) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) : 0), 0);
    const want = dist * CONFIG.tether.slack;
    let lo = 0;
    let hi = dist;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (length(shape(mid)) < want) lo = mid; else hi = mid;
    }
    // Resample at equal arc length so every segment starts exactly at rest length (no initial tension)
    const fine = shape(lo);
    const len = length(fine);
    const seg = len / (n - 1);
    const pts = [{ ...fine[0] }];
    let acc = 0;
    for (let i = 1; i < fine.length && pts.length < n - 1; i++) {
      const a = fine[i - 1];
      const b = fine[i];
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      while (acc + d >= seg * pts.length && pts.length < n - 1) {
        const u = (seg * pts.length - acc) / d;
        pts.push({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) });
      }
      acc += d;
    }
    pts.push({ ...fine[fine.length - 1] });
    pts.forEach((p) => { p.px = p.x; p.py = p.y; });
    return { pts, len, seg, space: 'page', free: false };
  }

  function attachRope() {
    S.render = { x: S.pos.x, y: S.pos.y };
    S.rope = makeTether(S.anchor, waistPage());
  }

  // The cable came taut under his drift: the snap hook's gate gives and it pops off the handrail.
  // The cable keeps its stored stretch, so the freed end springs back toward him, then coasts.
  function hookRelease() {
    const R = S.rope;
    if (!R) return;
    R.free = true;
    const p0 = R.pts[0];
    const p1 = R.pts[3];
    const d = Math.hypot(p1.x - p0.x, p1.y - p0.y) || 1;
    const per = CONFIG.tether.recoil / 60;
    for (let i = 0; i < 5; i++) {
      const f = 1 - i / 5;
      const p = R.pts[i];
      p.px = p.x - ((p1.x - p0.x) / d) * per * f;
      p.py = p.y - ((p1.y - p0.y) / d) * per * f;
    }
    S.releaseGoal = Math.max(S.releaseGoal, 0.5);
  }

  function updateRope(dt) {
    const R = S.rope;
    if (!R) return;
    const C = CONFIG.tether;
    const pts = R.pts;
    const n = pts.length;
    const iterations = S.lowQuality ? 5 : C.iterations;
    const dampF = Math.pow(C.damping, dt * 60);
    const pinB = waistPage();
    const pinA = R.free ? null : S.anchor;
    // He recedes in depth, so the cable he trails shrinks with him
    const seg = R.seg * (R.free ? S.depthScale : 1);
    const minSpan = 2 * seg * Math.cos(((C.maxBend / 2) * Math.PI) / 180);

    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const vx = (p.x - p.px) * dampF;
      const vy = (p.y - p.py) * dampF;
      p.px = p.x;
      p.py = p.y;
      p.x += vx;
      p.y += vy;
    }
    const pin = () => {
      if (pinA) { pts[0].x = pinA.x; pts[0].y = pinA.y; }
      pts[n - 1].x = pinB.x;
      pts[n - 1].y = pinB.y;
    };
    const inv = (i) => ((i === 0 && pinA) || i === n - 1 ? 0 : 1);
    for (let it = 0; it < iterations; it++) {
      pin();
      // Inextensible steel: every segment keeps its length
      for (let i = 0; i < n - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const wa = inv(i);
        const wb = inv(i + 1);
        if (!wa && !wb) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.0001;
        const k = (d - seg) / d / (wa + wb);
        a.x += dx * k * wa; a.y += dy * k * wa;
        b.x -= dx * k * wb; b.y -= dy * k * wb;
      }
      // Bending stiffness: neighbours two apart can't come closer than the max bend allows
      for (let i = 0; i < n - 2; i++) {
        const a = pts[i];
        const c = pts[i + 2];
        const wa = inv(i);
        const wc = inv(i + 2);
        if (!wa && !wc) continue;
        const dx = c.x - a.x;
        const dy = c.y - a.y;
        const d = Math.hypot(dx, dy) || 0.0001;
        if (d >= minSpan) continue;
        const k = (0.5 * (d - minSpan)) / d / (wa + wc);
        a.x += dx * k * wa; a.y += dy * k * wa;
        c.x -= dx * k * wc; c.y -= dy * k * wc;
      }
    }
    pin();
  }

  function ropeD(pts, ox, oy) {
    const X = (v) => (v - ox).toFixed(1);
    const Y = (v) => (v - oy).toFixed(1);
    let d = `M${X(pts[0].x)} ${Y(pts[0].y)}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) / 2;
      const my = (pts[i].y + pts[i + 1].y) / 2;
      d += ` Q${X(pts[i].x)} ${Y(pts[i].y)} ${X(mx)} ${Y(my)}`;
    }
    const l = pts[pts.length - 1];
    return `${d} L${X(l.x)} ${Y(l.y)}`;
  }

  function renderRope(dt) {
    const R = S.rope;
    const op = !R ? 0 : R.free ? S.opacity : 1;
    if (op < 0.01) {
      if (S.ropeShown) { S.ropeGroup.setAttribute('opacity', '0'); S.ropeShown = false; }
    } else {
      S.ropeShown = true;
      const o = S.pageOrigin;
      const d = ropeD(R.pts, o.x, o.y);
      const w = (S.scale / 0.7) * (R.free ? Math.max(0.35, S.depthScale) : 1);
      const C = S.cable;
      C.body.setAttribute('d', d);
      C.core.setAttribute('d', d);
      C.spec.setAttribute('d', d);
      C.body.setAttribute('stroke-width', (2.2 * w).toFixed(2));
      C.core.setAttribute('stroke-width', (1.2 * w).toFixed(2));
      C.spec.setAttribute('stroke-width', (0.45 * w).toFixed(2));
      const p0 = R.pts[0];
      const p1 = R.pts[1];
      const ang = (Math.atan2(p0.y - p1.y, p0.x - p1.x) * 180) / Math.PI;
      S.hookEl.setAttribute('transform', `translate(${(p0.x - o.x).toFixed(1)} ${(p0.y - o.y).toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${(0.95 * w).toFixed(3)})`);
      S.ropeGroup.setAttribute('opacity', op.toFixed(3));
    }
    if (S.tool) {
      const tl = S.tool;
      tl.x += tl.vx * dt;
      tl.y += tl.vy * dt;
      tl.ang += tl.va * dt;
      tl.life -= dt;
      S.toolEl.setAttribute('transform', `translate(${(tl.x - S.pageOrigin.x).toFixed(1)} ${(tl.y - S.pageOrigin.y).toFixed(1)}) rotate(${tl.ang.toFixed(1)}) scale(${(S.scale / 0.7).toFixed(3)})`);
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
   * Particles: thruster puffs, lunar dust (ballistic in 1/6 g, no air)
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

  function emitDust() {
    // Kicked-up regolith: no air on the Moon, so grains fly in clean ballistic arcs and fall back
    const feet = [localToPage(endToParent('lN', [94, 283]), []), localToPage(endToParent('lF', [116, 283]), [])];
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
  // How much free-floating drift each scene gets (1 = full). On the ground it is zero.
  function floatTarget() {
    switch (S.state) {
      case 'WORKING': case 'CUT': case 'DEPART': return 1;
      case 'CAMEO': return 0.5;
      case 'APPROACH': return lerp(0.4, 1, smooth(apprProgress()));
      default: return 0;
    }
  }

  function renderFigure(dt) {
    // Zero g: he never stops dead — a slow, layered bob and roll keeps going when the page is still
    const t = S.time;
    const F = CONFIG.float;
    if (S.state === 'LANDING' && S.landing) {
      // fades out over the descent so the boots meet the ground exactly
      const T1 = landingTimes().t1;
      S.floatW = Math.min(S.floatW, 1 - smooth(S.landing.t / (T1 * 0.85)));
    } else {
      S.floatW = damp(S.floatW, floatTarget(), F.rate, dt || 0.016);
    }
    const fw = S.floatW * (S.isMobile ? 0.7 : 1);
    const fx = fw * F.x * (Math.sin((t * TAU) / 6.1) + 0.35 * Math.sin((t * TAU) / 11.3 + 1.1));
    const fy = fw * F.y * (Math.sin((t * TAU) / 7.7 + 0.4) + 0.3 * Math.sin((t * TAU) / 13.1 + 2.3));
    S.render.x = S.pos.x + fx;
    S.render.y = S.pos.y + fy;
    S.renderRot = S.rot + fw * F.roll * Math.sin((t * TAU) / 9.4 + 0.8);

    syncHost();
    // Contact shading on the chair (opacity only — the chair never moves)
    if (S.state !== 'LANDING' && S.state !== 'SEATED') S.sitW = 0;
    if (Math.abs(S.sitW - S.appliedSitW) > 0.01) {
      S.appliedSitW = S.sitW;
      S.hooks.sitEls.forEach((el) => el.setAttribute('opacity', S.sitW.toFixed(3)));
    }
    // Laptop screen light on his visor and chest (and a thin rim past the lid edge)
    if (Math.abs(S.glow - S.appliedGlow) > 0.01) {
      S.appliedGlow = S.glow;
      const G = CONFIG.work.glow;
      S.glowEls.forEach((el) => el.setAttribute('opacity', (S.glow * G[el.dataset.glow]).toFixed(3)));
      if (S.hooks.laptopRim) S.hooks.laptopRim.setAttribute('opacity', (S.glow * G.rim).toFixed(3));
    }
    if (!S.earthrise && S.state === 'SEATED' && S.glow > 0.5 && reachedPageBottom()) {
      S.earthrise = true;
      S.hooks.scene.classList.add('astro-earthrise');
    }
    // Moon light: hard and airless once he is coming down onto the surface
    const onMoon = S.state === 'LANDING' || S.state === 'SEATED';
    if (onMoon !== S.onMoon) {
      S.onMoon = onMoon;
      S.figure.classList.toggle('on-moon', onMoon);
    }
    let x;
    let y;
    if (S.host === 'scene') {
      x = S.render.x - S.sceneOrigin.x;
      y = S.render.y - S.sceneOrigin.y;
    } else if (S.host === 'page') {
      x = S.render.x - S.pageOrigin.x;
      y = S.render.y - S.pageOrigin.y;
    } else {
      x = S.render.x;
      y = S.render.y - S.sy;
    }
    const px = HIP[0] * S.scale;
    const py = HIP[1] * S.scale;
    const ds = S.depthScale;
    S.figure.style.transform = `translate3d(${(x - px).toFixed(3)}px, ${(y - py).toFixed(3)}px, 0) rotate(${S.renderRot.toFixed(3)}deg) scale(${ds.toFixed(4)})`;

    const op = clamp(S.opacity, 0, 1) * (S.isMobile ? 0.9 : 1);
    if (Math.abs(op - S.appliedOpacity) > 0.004) {
      S.appliedOpacity = op;
      S.figure.style.opacity = op.toFixed(3);
      S.figure.style.visibility = op < 0.01 ? 'hidden' : '';
    }
    // The cameo passes BEHIND the page content (overlay drops below <main>)
    const z = S.state === 'CAMEO' ? String(CONFIG.cameo.zIndex) : '';
    if (z !== S.appliedZ) {
      S.appliedZ = z;
      S.overlay.style.zIndex = z;
    }
  }

  /* =====================================================================
   * Soft limbs: each arm/leg is one continuous suit tube, rebuilt every frame from its joint chain.
   * The centreline is a smooth curve through shoulder/hip → elbow/knee → wrist/ankle, so bends are
   * rounded (no visible pivots); fabric bunches on the inside of a bend. Gloves and boots ride on the end.
   * ===================================================================== */
  const LIMB_DEF = {
    aN: { arm: true, j: ['aN_up', 'aN_fo', 'aN_ha'], w: [9.8, 8.8, 7.6], stripe: 0.74 },
    aF: { arm: true, j: ['aF_up', 'aF_fo', 'aF_ha'], w: [9.4, 8.4, 7.2], stripe: 0.74 },
    lN: { arm: false, j: ['lN_th', 'lN_sh', 'lN_bo'], w: [10.2, 8.9, 8.2], stripe: 0.55 },
    lF: { arm: false, j: ['lF_th', 'lF_sh', 'lF_bo'], w: [10, 8.7, 8], stripe: 0.55 },
  };
  const LIGHT = [-0.55, -0.83]; // key light from the upper left (limb-local frame)
  const LIMB_SAMPLES = 7;       // per segment
  const rotV = (v, deg) => {
    const r = (deg * Math.PI) / 180;
    const c = Math.cos(r);
    const s = Math.sin(r);
    return [v[0] * c - v[1] * s, v[0] * s + v[1] * c];
  };

  // Forward kinematics in the limb's parent frame (torso frame for arms, root frame for legs).
  // Thighs / forearms pointing at the camera are foreshortened along their own axis.
  function limbFK(side) {
    const d = LIMB_DEF[side];
    const [j1, j2, j3] = d.j;
    const P0 = PIVOTS[j1];
    const P1r = PIVOTS[j2];
    const P2r = PIVOTS[j3];
    const f = clamp(S.fore[side], 0.2, 1);
    const a1 = S.J[j1].a;
    const a12 = a1 + S.J[j2].a;
    const v1 = rotV([P1r[0] - P0[0], (P1r[1] - P0[1]) * (d.arm ? 1 : f)], a1);
    const P1 = [P0[0] + v1[0], P0[1] + v1[1]];
    const v2 = rotV([P2r[0] - P1r[0], (P2r[1] - P1r[1]) * (d.arm ? f : 1)], a12);
    const P2 = [P1[0] + v2[0], P1[1] + v2[1]];
    return { P0, P1, P2, endAng: a12 + S.J[j3].a, end0: P2r, f };
  }

  // A point drawn in the glove/boot's rest coordinates → the limb's parent frame
  function endToParent(side, pt) {
    const k = limbFK(side);
    const r = rotAbout(pt, k.end0, k.endAng);
    return [r[0] + k.P2[0] - k.end0[0], r[1] + k.P2[1] - k.end0[1]];
  }

  function hermite(p0, p1, m0, m1, t) {
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;
    return [h00 * p0[0] + h10 * m0[0] + h01 * p1[0] + h11 * m1[0], h00 * p0[1] + h10 * m0[1] + h01 * p1[1] + h11 * m1[1]];
  }

  function tubeSamples(P0, P1, P2, w) {
    const L1 = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]) || 0.001;
    const L2 = Math.hypot(P2[0] - P1[0], P2[1] - P1[1]) || 0.001;
    const dx = P2[0] - P0[0];
    const dy = P2[1] - P0[1];
    const dl = Math.hypot(dx, dy) || 0.001;
    const mid = [dx / dl, dy / dl];
    // Tangent at the elbow/knee shares one direction; magnitudes per segment keep short
    // (foreshortened) segments from overshooting.
    const m0 = [P1[0] - P0[0], P1[1] - P0[1]];
    const m1a = [mid[0] * L1, mid[1] * L1];
    const m1b = [mid[0] * L2, mid[1] * L2];
    const m2 = [P2[0] - P1[0], P2[1] - P1[1]];
    const n = LIMB_SAMPLES;
    const pts = [];
    const ws = [];
    for (let i = 0; i < n; i++) { pts.push(hermite(P0, P1, m0, m1a, i / n)); ws.push(lerp(w[0], w[1], i / n)); }
    for (let i = 0; i <= n; i++) { pts.push(hermite(P1, P2, m1b, m2, i / n)); ws.push(lerp(w[1], w[2], i / n)); }
    const nm = pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)];
      const b = pts[Math.min(pts.length - 1, i + 1)];
      const tx = b[0] - a[0];
      const ty = b[1] - a[1];
      const tl = Math.hypot(tx, ty) || 1;
      return [-ty / tl, tx / tl];
    });
    return { pts, ws, nm };
  }

  const fmt = (v) => v.toFixed(2);
  function offsetPath(T, k, from, to) {
    let d = '';
    for (let i = from; i <= to; i++) {
      const p = T.pts[i];
      const w = T.ws[i] * k;
      d += `${i === from ? 'M' : 'L'}${fmt(p[0] + T.nm[i][0] * w)} ${fmt(p[1] + T.nm[i][1] * w)}`;
    }
    return d;
  }
  function outlinePath(T, from, to) {
    let d = '';
    for (let i = from; i <= to; i++) d += `${i === from ? 'M' : 'L'}${fmt(T.pts[i][0] + T.nm[i][0] * T.ws[i])} ${fmt(T.pts[i][1] + T.nm[i][1] * T.ws[i])}`;
    for (let i = to; i >= from; i--) d += `L${fmt(T.pts[i][0] - T.nm[i][0] * T.ws[i])} ${fmt(T.pts[i][1] - T.nm[i][1] * T.ws[i])}`;
    return `${d}Z`;
  }

  function collectLimbs(figure) {
    const out = {};
    Object.keys(LIMB_DEF).forEach((side) => {
      const g = figure.querySelector(`[data-limb="${side}"]`);
      const part = (n) => g.querySelector(`[data-p="${n}"]`);
      out[side] = {
        body: part('body'), shade: part('shade'), rim: part('rim'), hi: part('hi'), spec: part('spec'),
        fold: part('fold'), stripe: part('stripe'), end: part('end'), flag: part('flag'),
        lap: part('lap'), lapfill: part('lapfill'), knee: part('knee'),
      };
    });
    return out;
  }

  function renderLimbs() {
    Object.keys(LIMB_DEF).forEach((side) => {
      const d = LIMB_DEF[side];
      const E = S.limbEls[side];
      const k = limbFK(side);
      const T = tubeSamples(k.P0, k.P1, k.P2, d.w);
      const last = T.pts.length - 1;
      const n = LIMB_SAMPLES;
      // which side of the tube faces the light
      const nmid = T.nm[n];
      const sgn = nmid[0] * LIGHT[0] + nmid[1] * LIGHT[1] >= 0 ? 1 : -1;
      const wMid = d.w[1];
      E.body.setAttribute('d', outlinePath(T, 0, last));
      E.shade.setAttribute('d', offsetPath(T, -sgn * 0.5, 1, last - 1));
      E.shade.setAttribute('stroke-width', fmt(wMid * 0.85));
      E.rim.setAttribute('d', offsetPath(T, -sgn * 0.86, 1, last - 1));
      E.hi.setAttribute('d', offsetPath(T, sgn * 0.36, 1, last - 1));
      E.hi.setAttribute('stroke-width', fmt(wMid * 0.5));
      E.spec.setAttribute('d', offsetPath(T, sgn * 0.5, 2, last - 2));

      // Fabric bunching on the inside of the bend
      const v1 = [k.P1[0] - k.P0[0], k.P1[1] - k.P0[1]];
      const v2 = [k.P2[0] - k.P1[0], k.P2[1] - k.P1[1]];
      const bend = Math.abs(Math.atan2(v1[0] * v2[1] - v1[1] * v2[0], v1[0] * v2[0] + v1[1] * v2[1])) * (180 / Math.PI);
      const fo = clamp((bend - 12) / 50, 0, 1);
      if (fo > 0.01) {
        const inn = [(k.P0[0] + k.P2[0]) / 2 - k.P1[0], (k.P0[1] + k.P2[1]) / 2 - k.P1[1]];
        const il = Math.hypot(inn[0], inn[1]) || 1;
        const ix = inn[0] / il;
        const iy = inn[1] / il;
        const tx = -iy;
        const ty = ix;
        const c = k.P1;
        let fd = '';
        [-3.2, 0, 3.2].forEach((o, i) => {
          const a0 = 0.15 * wMid;
          const a1 = (i === 1 ? 0.95 : 0.75) * wMid;
          fd += `M${fmt(c[0] + ix * a0 + tx * o)} ${fmt(c[1] + iy * a0 + ty * o)}Q${fmt(c[0] + ix * (a0 + a1) * 0.5 + tx * (o + 1.6))} ${fmt(c[1] + iy * (a0 + a1) * 0.5 + ty * (o + 1.6))} ${fmt(c[0] + ix * a1 + tx * o * 1.3)} ${fmt(c[1] + iy * a1 + ty * o * 1.3)}`;
        });
        E.fold.setAttribute('d', fd);
        E.fold.setAttribute('opacity', fmt(0.6 * fo));
      } else {
        E.fold.setAttribute('opacity', '0');
      }

      // Suit stripe, wrapped around the tube (bowed slightly along the limb)
      const si = Math.round(d.stripe * n);
      const sp = T.pts[si];
      const sn = T.nm[si];
      const sw = T.ws[si] * 0.97;
      const st = [sn[1], -sn[0]];
      E.stripe.setAttribute('d', `M${fmt(sp[0] + sn[0] * sw)} ${fmt(sp[1] + sn[1] * sw)}Q${fmt(sp[0] - st[0] * 2.2)} ${fmt(sp[1] - st[1] * 2.2)} ${fmt(sp[0] - sn[0] * sw)} ${fmt(sp[1] - sn[1] * sw)}`);
      E.stripe.setAttribute('opacity', d.arm || k.f > 0.6 ? '1' : '0');

      if (E.flag) {
        const fi = Math.round(0.22 * n);
        const fp = T.pts[fi];
        const ang = (Math.atan2(-T.nm[fi][0], T.nm[fi][1]) * 180) / Math.PI;
        E.flag.setAttribute('transform', `translate(${fmt(fp[0] - T.nm[fi][0] * 1.5)} ${fmt(fp[1] - T.nm[fi][1] * 1.5)}) rotate(${fmt(ang)})`);
      }
      if (E.lap) {
        const o = clamp((1 - k.f) / 0.6, 0, 1);
        E.lap.setAttribute('opacity', fmt(o));
        if (o > 0.01) {
          E.lapfill.setAttribute('d', outlinePath(T, 0, n));
          E.knee.setAttribute('cx', fmt(k.P1[0]));
          E.knee.setAttribute('cy', fmt(k.P1[1] - 1));
        }
      }
      E.end.setAttribute('transform', `translate(${fmt(k.P2[0] - k.end0[0])} ${fmt(k.P2[1] - k.end0[1])}) rotate(${fmt(k.endAng)} ${k.end0[0]} ${k.end0[1]})`);
    });
  }

  // Editing on the Moon. Thick pressurised gloves: slow, deliberate key presses in short bursts,
  // pauses to watch, a finger sliding along the trackpad, and now and then a long look up at the Earth.
  function workLoop(raw, t, dt) {
    const C = CONFIG.work;
    const W = S.work;
    if (S.state !== 'SEATED' || !W) {
      S.kb = 0; S.glow = 0; S.look = 1; S.headDip = 0;
      S.keyOff.aN.x = S.keyOff.aN.y = S.keyOff.aF.x = S.keyOff.aF.y = 0;
      return;
    }
    const w = t - W.t0;
    S.kb = smooth((w - C.reach[0]) / C.reach[1]);
    const wake = smooth((w - C.wake[0]) / C.wake[1]);
    let lookGoal = 1 - smooth((w - C.reach[0] + 0.3) / 1.2); // from the Earth down to the screen
    // beats
    if (wake >= 1) {
      if (!W.beat || t >= W.beat.t0 + W.beat.dur) {
        let kind;
        if (t >= W.nextGlance) { kind = 'glance'; W.nextGlance = t + rand(C.glance[0], C.glance[1]); }
        else {
          const r = Math.random();
          kind = r < 0.45 ? 'type' : r < 0.8 ? 'watch' : 'scrub';
          if (W.beat && W.beat.kind === kind && kind !== 'watch') kind = 'watch';
        }
        const dur = { type: rand(1.6, 2.8), watch: rand(2.5, 5), scrub: rand(1.6, 2.4), glance: rand(3.2, 4.2) }[kind];
        W.beat = { kind, t0: t, dur, ph: rand(0, TAU) };
      }
    }
    const B = W.beat;
    const q = B ? clamp((t - B.t0) / B.dur, 0, 1) : 0;
    const env = Math.pow(Math.sin(Math.PI * q), 2);
    let nx = 0, ny = 0, fx = 0, fy = 0, finN = 0, finF = 0;
    if (B && B.kind === 'type') {
      // alternating single presses, ~2 per second per hand, each a small dip of the wrist
      const tau = t - B.t0;
      const pN = Math.pow(Math.max(0, Math.sin(TAU * 1.9 * tau + B.ph)), 6);
      const pF = Math.pow(Math.max(0, Math.sin(TAU * 1.9 * tau + B.ph + Math.PI * 0.9)), 6);
      const e = smooth(q / 0.12) * smooth((1 - q) / 0.12);
      ny = 1.3 * pN * e; fy = 1.3 * pF * e;
      finN = 14 * pN * e; finF = 14 * pF * e;
    } else if (B && B.kind === 'scrub') {
      nx = 3.2 * Math.sin(Math.PI * q) * Math.sin(Math.PI * q * 2 - 0.4); // finger slides, comes back
      ny = 0.4 * env;
    } else if (B && B.kind === 'glance') {
      lookGoal = Math.max(lookGoal, smooth(q / 0.25) * smooth((1 - q) / 0.25));
      ny = -0.6 * env; fy = -0.6 * env; // hands rest on the keys
    }
    const ko = S.keyOff;
    ko.aN.x = damp(ko.aN.x, nx, 14, dt); ko.aN.y = damp(ko.aN.y, ny, 18, dt);
    ko.aF.x = damp(ko.aF.x, fx, 14, dt); ko.aF.y = damp(ko.aF.y, fy, 18, dt);
    raw.aN_fi += finN * S.kb;
    raw.aF_fi += finF * S.kb;
    // glance at the Earth; otherwise the helmet tips down toward the screen
    S.look = damp(S.look, lookGoal, 2.2, dt);
    S.headDip = damp(S.headDip, 1.6 * S.kb * (1 - S.look), 2.5, dt);
    // screen light: steady while typing, gently changing with the picture while watching or scrubbing
    if (t >= W.flickAt) {
      const busy = B && (B.kind === 'watch' || B.kind === 'scrub');
      W.flickGoal = busy ? rand(0.7, 1) : rand(0.9, 1);
      W.flickAt = t + (busy ? rand(0.5, 1.4) : rand(1.5, 3));
    }
    W.flick = damp(W.flick, W.flickGoal, 6, dt);
    S.glow = wake * W.flick;
  }

  function renderCameoTool() {
    const el = S.cameoTool;
    if (S.state !== 'CAMEO' || S.opacity < 0.02) {
      if (S.cameoToolShown) { el.setAttribute('opacity', '0'); S.cameoToolShown = false; }
      return;
    }
    const C = CONFIG.cameo;
    const p = S.camP * 1.08 + 0.12; // a little ahead of him, on its own slow tumble
    const x = lerp(C.from[0], C.to[0], p) * S.vw;
    const y = (lerp(C.from[1], C.to[1], p) + 0.09) * S.vh;
    const sc = (S.scale / 0.7) * S.depthScale * 1.8;
    el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(S.time * 16).toFixed(1)}) scale(${sc.toFixed(3)})`);
    el.setAttribute('opacity', (S.opacity * 0.95).toFixed(3));
    S.cameoToolShown = true;
  }

  // Bootprints where his boots first touched the regolith (chair-layer SVG units, so they stay put)
  function placePrints() {
    const soles = [localToPage(endToParent('lN', [93, 283]), []), localToPage(endToParent('lF', [115, 283]), [])];
    S.hooks.prints.forEach((el, i) => {
      const p = soles[i];
      if (!p) return;
      const cx = 110 + (p.x - S.seat.x) / S.chairK;
      const cy = 150 + (p.y - S.seat.y) / S.chairK - 0.5;
      el.setAttribute('transform', `translate(${cx.toFixed(1)} ${cy.toFixed(1)})`);
      el.setAttribute('opacity', '0.55');
    });
  }

  // His shadow on the regolith (drawn in the chair layer, so it moves with the ground)
  function renderGroundShadow() {
    const el = S.hooks.groundShadow;
    const G = CONFIG.groundShadow;
    const st = S.state;
    const active = (st === 'APPROACH' && apprProgress() > 0.3) || st === 'LANDING' || st === 'SEATED';
    if (!active || S.opacity < 0.02) {
      if (S.shadowShown) { el.setAttribute('opacity', '0'); S.shadowShown = false; }
      return;
    }
    const a = localToPage(endToParent('lN', [94, 283]), []);
    const b = localToPage(endToParent('lF', [116, 283]), []);
    const sole = { x: (a.x + b.x) / 2, y: Math.max(a.y, b.y) };
    const k = S.scale / 0.7;
    const grounded = st === 'SEATED' || (S.landing && S.landing.touched);
    const ground = grounded ? sole.y : feetY() + CONFIG.stepBack * k;
    const h = Math.max(0, ground - sole.y) / S.chairK;   // height above the ground, chair-SVG units
    const cx = 110 + (sole.x - S.seat.x) / S.chairK + 6 + h * G.lean;
    const cy = 150 + (ground - S.seat.y) / S.chairK;
    const rx = 24 + h * 0.12;
    const op = G.opacity * (1 - smooth(h / G.fadeHeight)) * clamp(S.opacity, 0, 1) * (st === 'SEATED' ? 0.75 : 1);
    el.setAttribute('cx', cx.toFixed(1));
    el.setAttribute('cy', cy.toFixed(1));
    el.setAttribute('rx', rx.toFixed(1));
    el.setAttribute('ry', (rx * 0.16).toFixed(2));
    el.setAttribute('opacity', op.toFixed(3));
    S.shadowShown = true;
  }

  const RIGID_JOINTS = ['torso', 'head', 'aN_fi', 'aF_fi'];
  function renderJoints() {
    RIGID_JOINTS.forEach((j) => {
      const [px, py] = PIVOTS[j];
      const v = j === 'head' && S.headDip > 0.01
        ? `translate(0 ${S.headDip.toFixed(3)}) rotate(${S.J[j].a.toFixed(3)} ${px} ${py})`
        : `rotate(${S.J[j].a.toFixed(3)} ${px} ${py})`;
      S.jointEls[j].forEach((el) => el.setAttribute('transform', v));
    });
    renderLimbs();
    const b = 1 + CONFIG.breath * (1 + 2.2 * S.breathBoost) * Math.sin((S.time * TAU) / 4);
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
    depthScale: +S.depthScale.toFixed(3), opacity: +S.opacity.toFixed(2), rot: +S.rot.toFixed(1), inScene: S.inScene, host: S.host, mobile: S.isMobile,
    landingT: S.landing ? +S.landing.t.toFixed(2) : null,
  } : null);

  window.AstronautJourney = { init, destroy, debug, CONFIG };
})();
