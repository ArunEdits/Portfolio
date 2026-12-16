(() => {
  'use strict';

  /**
   * Builds and drives the full-bleed 35mm Projector Sprocket Video Showcase (B1 + B2 + B5).
   * Mounts inside `#sprocketContainer` and delegates video playback to `onPlayCut`.
   */
  window.initSprocketReel = function initSprocketReel(config) {
    const {
      container,
      stories = [],
      getActiveWorkTab = () => 'videos',
      isModalOpen = () => false,
      onPlayCut = () => {},
    } = config || {};

    if (!container || !stories.length) return;

    container.innerHTML = `
      <div class="sp-stage" id="spStage">
        <div class="sp-wheel-atmosphere" aria-hidden="true">
          <div class="sp-beam" id="spBeam"></div>
          <div class="sp-beam-core" id="spBeamCore"></div>
          <div class="sp-reel-wrap">
            <div class="sp-reel-wheel" id="spReelWheel"
                 role="slider" aria-label="Drag 35mm projector sprocket to switch videos"
                 aria-valuemin="1" aria-valuemax="${stories.length}" aria-valuenow="1" tabindex="0">
              <div class="sp-drum-depth"></div>
              <div class="sp-teeth-ring"></div>
              <div class="sp-gate-marker"></div>
              <div class="sp-lamp-core"></div>
              <div class="sp-rotor" id="spRotor">
                <svg viewBox="0 0 800 800">
                  <defs>
                    <radialGradient id="spMetal" cx="76%" cy="48%" r="76%">
                      <stop offset="0%" stop-color="#2c3e73"></stop>
                      <stop offset="40%" stop-color="#111a36"></stop>
                      <stop offset="82%" stop-color="#070c1c"></stop>
                      <stop offset="100%" stop-color="#030612"></stop>
                    </radialGradient>
                    <mask id="spCenterHole">
                      <rect width="800" height="800" fill="white"></rect>
                      <circle cx="400" cy="400" r="236" fill="black"></circle>
                    </mask>
                  </defs>
                  <circle cx="400" cy="400" r="392" fill="url(#spMetal)" mask="url(#spCenterHole)"></circle>
                  <circle cx="400" cy="400" r="392" fill="none" stroke="#6cb8ff" stroke-opacity="0.5" stroke-width="3.5"></circle>
                  <circle cx="400" cy="400" r="348" fill="none" stroke="#3781fc" stroke-opacity="0.32" stroke-width="1.5"></circle>
                  <circle cx="400" cy="400" r="244" fill="none" stroke="#6cb8ff" stroke-opacity="0.55" stroke-width="3"></circle>
                  <g transform="rotate(90 400 400)">
                    <g fill="#02030a" stroke="#6cb8ff" stroke-opacity="0.65" stroke-width="1.5">
                      <rect x="392" y="24" width="16" height="22" rx="3" transform="rotate(-72 400 400)"></rect>
                      <rect x="392" y="24" width="16" height="22" rx="3" transform="rotate(-54 400 400)"></rect>
                      <rect x="392" y="24" width="16" height="22" rx="3" transform="rotate(-36 400 400)"></rect>
                      <rect x="392" y="24" width="16" height="22" rx="3" transform="rotate(-18 400 400)"></rect>
                      <rect x="392" y="24" width="16" height="22" rx="3" transform="rotate(0 400 400)"></rect>
                      <rect x="392" y="24" width="16" height="22" rx="3" transform="rotate(18 400 400)"></rect>
                      <rect x="392" y="24" width="16" height="22" rx="3" transform="rotate(36 400 400)"></rect>
                      <rect x="392" y="24" width="16" height="22" rx="3" transform="rotate(54 400 400)"></rect>
                      <rect x="392" y="24" width="16" height="22" rx="3" transform="rotate(72 400 400)"></rect>
                    </g>
                    <g stroke="#9fb3d9" stroke-opacity="0.55" stroke-width="2">
                      <line x1="400" y1="68" x2="400" y2="82" transform="rotate(-54 400 400)"></line>
                      <line x1="400" y1="68" x2="400" y2="86" stroke="#6cb8ff" stroke-width="2.5" transform="rotate(-36 400 400)"></line>
                      <line x1="400" y1="68" x2="400" y2="86" stroke="#6cb8ff" stroke-width="2.5" transform="rotate(-18 400 400)"></line>
                      <line x1="400" y1="68" x2="400" y2="86" stroke="#6cb8ff" stroke-width="2.5" transform="rotate(0 400 400)"></line>
                      <line x1="400" y1="68" x2="400" y2="86" stroke="#6cb8ff" stroke-width="2.5" transform="rotate(18 400 400)"></line>
                      <line x1="400" y1="68" x2="400" y2="86" stroke="#6cb8ff" stroke-width="2.5" transform="rotate(36 400 400)"></line>
                      <line x1="400" y1="68" x2="400" y2="82" transform="rotate(54 400 400)"></line>
                    </g>
                    <g font-family="JetBrains Mono, monospace" font-weight="700" text-anchor="middle">
                      <text x="400" y="108" fill="#9fb3d9" font-size="15" transform="rotate(-36 400 400)">5219</text>
                      <text x="400" y="108" fill="#cbe9fd" font-size="16" transform="rotate(-18 400 400)">35MM</text>
                      <text x="400" y="108" fill="#6cb8ff" font-size="18" transform="rotate(0 400 400)">GATE</text>
                      <text x="400" y="108" fill="#cbe9fd" font-size="16" transform="rotate(18 400 400)">24FPS</text>
                      <text x="400" y="108" fill="#9fb3d9" font-size="15" transform="rotate(36 400 400)">SYNC</text>
                    </g>
                    <g stroke="#3781fc" stroke-opacity="0.35" stroke-width="6" stroke-linecap="round">
                      <line x1="400" y1="156" x2="400" y2="244" transform="rotate(-36 400 400)"></line>
                      <line x1="400" y1="156" x2="400" y2="244" transform="rotate(0 400 400)"></line>
                      <line x1="400" y1="156" x2="400" y2="244" transform="rotate(36 400 400)"></line>
                    </g>
                  </g>
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div class="sp-hud-rail">
          <div class="sp-top-bar">
            <div class="sp-brand-mark">
              <span class="sp-brand-dot" aria-hidden="true"></span>
              <span id="spCutIndicator" class="sp-brand-label">CUT 01 / 0${stories.length}</span>
            </div>
            <div class="sp-reel-pill">
              <span>REEL</span>
              <span id="spTopCounter" class="sp-reel-fps">24 FPS · PROMO</span>
            </div>
          </div>

          <div class="sp-editorial-panel">
            <div class="sp-kicker-row">
              <span class="sp-kicker-line" aria-hidden="true"></span>
              <span id="spVertIndex" class="sp-kicker">IOF · PRIME VIDEO</span>
            </div>
            <h3 class="sp-heading reveal-text">FEATURED <br><span class="heading-accent text-blue-gradient" style="text-transform: none;">Video Reel</span></h3>
            <p class="sp-sub">"Spin the 35mm sprocket to switch cuts."</p>
            <div class="sp-quote-box">
              <span class="sp-quote-bar" aria-hidden="true"></span>
              <p id="spActiveQuote" class="sp-quote"></p>
            </div>
            <div class="sp-jump-wrap">
              <span class="sp-jump-label">Jump to cut</span>
              <div id="spCutDots" class="sp-cut-dots" role="group" aria-label="Jump to video cut"></div>
            </div>
            <p class="sp-hint">Hover wheel or cuts &amp; scroll · Drag sprocket · Click any cut</p>
          </div>

          <div id="spArcContainer" class="sp-arc-container"></div>

          <div class="sp-bottom-controls">
            <button id="spPrevBtn" type="button" aria-label="Previous video" class="sp-step-btn">↑</button>
            <span class="sp-film-pill">35MM · 24FPS</span>
            <button id="spNextBtn" type="button" aria-label="Next video" class="sp-step-btn">↓</button>
          </div>

          <div class="sp-scroll-hint" aria-hidden="true">
            <svg width="12" height="18" viewBox="0 0 12 18" fill="none"><rect x="1" y="1" width="10" height="16" rx="5" stroke="currentColor" stroke-width="1.2"/><line x1="6" y1="4" x2="6" y2="7" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>
            Scroll over wheel or cuts
          </div>
        </div>
      </div>
    `;

    const spCount = stories.length;
    const spStage        = container.querySelector('#spStage');
    const spArcContainer = container.querySelector('#spArcContainer');
    const spCutIndicator = container.querySelector('#spCutIndicator');
    const spActiveQuote  = container.querySelector('#spActiveQuote');
    const spVertIndex    = container.querySelector('#spVertIndex');
    const spTopCounter   = container.querySelector('#spTopCounter');
    const spReelWheel    = container.querySelector('#spReelWheel');
    const spRotor        = container.querySelector('#spRotor');
    const spPrevBtn      = container.querySelector('#spPrevBtn');
    const spNextBtn      = container.querySelector('#spNextBtn');
    const spBeamEl       = container.querySelector('#spBeam');
    const spBeamCoreEl   = container.querySelector('#spBeamCore');
    const spCutDots      = container.querySelector('#spCutDots');
    const spMobileMq     = window.matchMedia('(max-width: 767px)');
    const spReducedMq    = window.matchMedia('(prefers-reduced-motion: reduce)');

    const SP_SPRING_K = 120;   // critically damped (C ≈ 2√K): glides into each cut without wobble
    const SP_SPRING_C = 21;
    const DEG_PER_CUT = 24;

    let spActiveIdx    = -1;
    let spOrbitPos     = 0;
    let spOrbitTarget  = 0;
    let spOrbitVel     = 0;
    let spRotorAngle   = 0;
    let spRotorTarget  = 0;
    let spRotorVel     = 0;
    let spDragging     = false;
    let spDragStartY   = 0;
    let spDragRawPos   = 0;
    let spDragLastPos  = 0;
    let spDragLastTs   = 0;
    let spDragVel      = 0;
    let spWheelTimer   = null;
    let spWheelStart   = 0;
    let spLastTs       = 0;
    let spAnimRunning  = false;
    let spMobileScrollTick = false;

    function wrapCutIndex(i) {
      return ((i % spCount) + spCount) % spCount;
    }

    function clampCutPos(v) {
      return Math.max(0, Math.min(spCount - 1, v));
    }

    // AD3: Progressive rubber-band resistance at boundary edges
    function rubberbandPos(pos, min, max, span = 1.6, constant = 0.55) {
      if (pos < min) {
        const over = pos - min;
        return min + (over * span * constant) / (span + constant * Math.abs(over));
      }
      if (pos > max) {
        const over = pos - max;
        return max + (over * span * constant) / (span + constant * Math.abs(over));
      }
      return pos;
    }

    // AD3: Exponential momentum projection (Apple Fluid Interfaces deceleration formula)
    function projectEndpoint(currentPos, velocityUnitsPerSec, unitPx = 120, decel = 0.994) {
      const vPx = velocityUnitsPerSec * unitPx;
      const projectedPx = (vPx / 1000) * decel / (1 - decel);
      return currentPos + projectedPx / unitPx;
    }

    function spTriggerBeamPulse() {
      [spBeamEl, spBeamCoreEl].forEach((node) => {
        if (!node) return;
        node.classList.remove('sp-pulsing');
        void node.offsetWidth;
        node.classList.add('sp-pulsing');
      });
    }

    const spCardEls = stories.map((item, idx) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'sp-arc-card';
      el.setAttribute('aria-label', `${item.title} (${item.role}) — select or play`);
      el.style.cssText = 'background:transparent;border:0;padding:0;text-align:left;';
      const thumbSrc    = `https://i.ytimg.com/vi/${item.id}/maxresdefault.jpg`;
      const fallbackSrc = `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`;
      el.innerHTML = `
        <div class="sp-arc-card-inner">
          <div class="sp-thumb-box">
            <img src="${thumbSrc}" alt="${item.title}" class="sp-thumb-img" draggable="false">
            <div class="sp-scrim"></div>
            <div class="sp-preview-hud">
              <span class="sp-eq-wrap"><span class="sp-eq-bar"></span><span class="sp-eq-bar"></span><span class="sp-eq-bar"></span></span>
              <span class="sp-hud-label">PREVIEW</span>
            </div>
            <span class="sp-ratio-tag">16:9</span>
          </div>
          <div class="sp-card-meta">
            <div class="sp-card-rule"></div>
            <div class="sp-card-footer">
              <div class="sp-card-text">
                <div class="sp-card-title">${item.title}</div>
                <div class="sp-card-role">${item.role}</div>
              </div>
              <span class="sp-play-pill">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v14l11-7-11-7z"/></svg>
                <span>Play</span>
              </span>
            </div>
          </div>
        </div>`;
      const img = el.querySelector('img');
      img.addEventListener('error', () => {
        if (img.src !== fallbackSrc) img.src = fallbackSrc;
      }, { once: true });
      el.addEventListener('click', () => {
        if (spMobileMq.matches || idx === spActiveIdx) {
          spUpdateMeta(idx, false);
          onPlayCut(item, el);
        } else {
          spGoToIndex(idx);
        }
      });
      spArcContainer.appendChild(el);
      return el;
    });

    const spDotEls = stories.map((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = item.shortName || item.title;
      btn.className = 'sp-cut-btn';
      btn.setAttribute('aria-label', `Jump to ${item.title}`);
      btn.addEventListener('click', () => spGoToIndex(idx));
      spCutDots.appendChild(btn);
      return btn;
    });

    function spUpdateMeta(idx, withPulse) {
      if (idx === spActiveIdx) return;
      const hadActive = spActiveIdx >= 0;
      spActiveIdx = idx;
      const item = stories[idx];
      if (spCutIndicator) {
        spCutIndicator.innerHTML = `CUT 0${idx + 1} / 0${spCount}`;
      }
      spActiveQuote.textContent = item.quote;
      spVertIndex.textContent = item.role.toUpperCase();
      spTopCounter.textContent = item.meta;
      spReelWheel.setAttribute('aria-valuenow', String(idx + 1));
      spDotEls.forEach((btn, dotIdx) => btn.classList.toggle('sp-is-current', dotIdx === idx));
      if (hadActive && withPulse) spTriggerBeamPulse();
    }

    function spLayoutAt(pos) {
      const isMobile = spMobileMq.matches;
      spCardEls.forEach((el, idx) => {
        if (isMobile) {
          // P4: horizontal swipe strip on phones (< 768px) — reset desktop 3D transforms
          el.style.transform = '';
          el.style.opacity = '';
          el.style.filter = '';
          el.style.pointerEvents = 'auto';
          el.style.zIndex = '';
          el.classList.toggle('sp-is-active', idx === spActiveIdx);
          return;
        }
        let offset = (((idx - pos) % spCount) + spCount) % spCount;
        if (offset > spCount / 2) offset -= spCount;
        const abs = Math.abs(offset);
        // F3: tightened arc (16.5deg) + tapered outer opacity so ±2 cards fade softly before any edge
        const angle   = offset * 16.5;
        const scale   = abs <= 1 ? (1 - abs * 0.15) : Math.max(0.7, 0.85 - (abs - 1) * 0.15);
        const rotX    = offset * 7;
        const opacity = abs <= 1 ? (1 - abs * 0.38) : Math.max(0.18, 0.62 - (abs - 1) * 0.42);

        el.style.transform = `translateZ(0) rotate(${angle.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.pointerEvents = 'auto';
        el.style.zIndex = String(20 - Math.round(abs));
        el.classList.toggle('sp-is-active', abs < 0.4);
      });
      spRotor.style.transform = `translateZ(0px) rotate(${spRotorAngle.toFixed(2)}deg)`;
    }

    function spScrollMobileTo(targetIdx) {
      const card = spCardEls[targetIdx];
      if (!card) return;
      const targetLeft = card.offsetLeft - (spArcContainer.clientWidth - card.clientWidth) / 2;
      spArcContainer.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
      spUpdateMeta(targetIdx, false);
      spCardEls.forEach((el, idx) => el.classList.toggle('sp-is-active', idx === targetIdx));
    }

    function spStartLoop() {
      if (spAnimRunning) return;
      spAnimRunning = true;
      spLastTs = 0;
      requestAnimationFrame(spTick);
    }

    function spTick(ts) {
      if (!spAnimRunning) return;
      const dt = spLastTs ? Math.min((ts - spLastTs) / 1000, 0.04) : 0.016;
      spLastTs = ts;

      if (!spDragging) {
        if (spReducedMq.matches) {
          spOrbitPos = spOrbitTarget;
          spOrbitVel = 0;
          spRotorAngle = spRotorTarget;
          spRotorVel = 0;
        } else {
          const orbitAccel = SP_SPRING_K * (spOrbitTarget - spOrbitPos) - SP_SPRING_C * spOrbitVel;
          spOrbitVel += orbitAccel * dt;
          spOrbitPos += spOrbitVel * dt;

          const rotorAccel = SP_SPRING_K * (spRotorTarget - spRotorAngle) - SP_SPRING_C * spRotorVel;
          spRotorVel += rotorAccel * dt;
          spRotorAngle += spRotorVel * dt;
        }
      }

      spUpdateMeta(clampCutPos(Math.round(spOrbitPos)), true);
      spLayoutAt(spOrbitPos);

      const settled = !spDragging
        && Math.abs(spOrbitTarget - spOrbitPos) < 0.0008
        && Math.abs(spOrbitVel) < 0.002
        && Math.abs(spRotorTarget - spRotorAngle) < 0.02
        && Math.abs(spRotorVel) < 0.05;

      if (settled) {
        spOrbitPos = spOrbitTarget;
        spOrbitVel = 0;
        spRotorAngle = spRotorTarget;
        spRotorVel = 0;
        spLayoutAt(spOrbitPos);
        spAnimRunning = false;
        return;
      }
      requestAnimationFrame(spTick);
    }

    function spStep(direction) {
      if (spMobileMq.matches) {
        spScrollMobileTo(wrapCutIndex(spActiveIdx + direction));
        return;
      }
      clearTimeout(spWheelTimer);
      spWheelTimer = null;
      spOrbitTarget = wrapCutIndex(Math.round(spOrbitTarget) + direction);
      spRotorTarget = spOrbitTarget * DEG_PER_CUT;
      spStartLoop();
    }

    function spGoToIndex(targetIdx) {
      if (spMobileMq.matches) {
        spScrollMobileTo(wrapCutIndex(targetIdx));
        return;
      }
      clearTimeout(spWheelTimer);
      spWheelTimer = null;
      spOrbitTarget = clampCutPos(targetIdx);
      spRotorTarget = spOrbitTarget * DEG_PER_CUT;
      spStartLoop();
    }

    spPrevBtn.addEventListener('click', () => spStep(-1));
    spNextBtn.addEventListener('click', () => spStep(1));

    // Drag 3D sprocket with rubber-band bounds & momentum velocity handoff
    spReelWheel.addEventListener('pointerdown', (e) => {
      if (spMobileMq.matches) return;
      clearTimeout(spWheelTimer);
      spWheelTimer = null;
      spDragging = true;
      spDragStartY = e.clientY;
      spDragRawPos = spOrbitPos;
      spDragLastPos = spOrbitPos;
      spDragLastTs = performance.now();
      spDragVel = 0;
      spReelWheel.setPointerCapture(e.pointerId);
      spStartLoop();
    });
    spReelWheel.addEventListener('pointermove', (e) => {
      if (!spDragging) return;
      const dy = e.clientY - spDragStartY;
      spDragStartY = e.clientY;
      spDragRawPos += dy / 120;
      spOrbitPos = rubberbandPos(spDragRawPos, 0, spCount - 1);
      spOrbitTarget = spOrbitPos;
      spRotorAngle = spOrbitPos * DEG_PER_CUT;
      spRotorTarget = spRotorAngle;
      const now = performance.now();
      const dt = (now - spDragLastTs) / 1000;
      if (dt > 0.004) {
        spDragVel = spDragVel * 0.55 + ((spOrbitPos - spDragLastPos) / dt) * 0.45;
        spDragLastPos = spOrbitPos;
        spDragLastTs = now;
      }
    });
    const spEndDrag = () => {
      if (!spDragging) return;
      spDragging = false;
      spOrbitVel = Math.max(-7, Math.min(7, spDragVel));
      spRotorVel = spOrbitVel * DEG_PER_CUT;
      spOrbitTarget = clampCutPos(Math.round(projectEndpoint(spOrbitPos, spOrbitVel, 120, 0.994)));
      spRotorTarget = spOrbitTarget * DEG_PER_CUT;
      spStartLoop();
    };
    spReelWheel.addEventListener('pointerup', spEndDrag);
    spReelWheel.addEventListener('pointercancel', spEndDrag);

    // Keyboard control
    spReelWheel.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); spStep(1); }
      if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   { e.preventDefault(); spStep(-1); }
    });

    // Mobile horizontal swipe strip sync (< 768px)
    spArcContainer.addEventListener('scroll', () => {
      if (!spMobileMq.matches || spMobileScrollTick) return;
      spMobileScrollTick = true;
      requestAnimationFrame(() => {
        spMobileScrollTick = false;
        const center = spArcContainer.scrollLeft + spArcContainer.clientWidth / 2;
        let closestIdx = spActiveIdx;
        let minDist = Infinity;
        spCardEls.forEach((el, idx) => {
          const cardCenter = el.offsetLeft + el.clientWidth / 2;
          const d = Math.abs(cardCenter - center);
          if (d < minDist) {
            minDist = d;
            closestIdx = idx;
          }
        });
        if (closestIdx >= 0 && closestIdx !== spActiveIdx) {
          spUpdateMeta(closestIdx, false);
          spCardEls.forEach((el, idx) => el.classList.toggle('sp-is-active', idx === closestIdx));
        }
      });
    }, { passive: true });

    // Armed by a pointer move onto the wheel or tiles, or by scrolling over them once the page is still;
    // page scrolling (and leaving the stage) disarms it.
    let spArmed = false;
    let spLastPageScroll = 0;
    window.addEventListener('scroll', () => {
      spLastPageScroll = performance.now();
      if (performance.now() - spLastWheel > 300) spArmed = false;
    }, { passive: true });
    spStage.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || performance.now() - spLastPageScroll < 250) return;
      spArmed = Boolean(e.target.closest('#spReelWheel, .sp-arc-card'));
    });
    spStage.addEventListener('pointerleave', () => { spArmed = false; });

    // F2: Rotate ONLY when cursor is over 35mm wheel or video tiles, and release at Cut 01 / Cut 05 bounds.
    // Each scroll gesture moves exactly one whole cut; the spring then glides there (no half-way targets
    // that snap back). Mouse notches step at once; trackpad deltas add up until they reach one step.
    const SP_STEP_PX = 60;        // scroll distance that turns one cut
    const SP_STEP_GAP = 420;      // ms between cuts while scrolling on: each glide finishes before the next
    let spAcc = 0;
    let spLastWheel = 0;
    let spLastStep = 0;
    spStage.addEventListener('wheel', (e) => {
      if (spMobileMq.matches || spReducedMq.matches || isModalOpen()) return;
      const onWheelOrTiles = Boolean(e.target.closest('#spReelWheel, .sp-arc-card'));
      if (!onWheelOrTiles) return;
      // Scrolling over the wheel turns it once the page has settled (or the pointer was moved onto it),
      // so a page that is still gliding past never gets caught
      if (!spArmed && performance.now() - spLastPageScroll < 300) return;
      spArmed = true;

      const now = performance.now();
      const raw = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (!raw) return;
      const dir = Math.sign(raw);
      const goal = Math.round(spOrbitTarget);
      if ((dir < 0 && goal <= 0) || (dir > 0 && goal >= spCount - 1)) {
        // at Cut 01 / Cut 05 the page scrolls on, but not with the leftover momentum of the last turn
        if (now - spLastStep < 450) e.preventDefault();
        return;
      }
      e.preventDefault();
      const px = raw * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1);
      if (now - spLastWheel > 220 || Math.sign(spAcc) !== dir) spAcc = 0;   // a new gesture
      spLastWheel = now;
      spAcc += px;
      if (Math.abs(spAcc) >= SP_STEP_PX && now - spLastStep >= SP_STEP_GAP) {
        spAcc = 0;
        spLastStep = now;
        spOrbitTarget = clampCutPos(goal + dir);
        spRotorTarget = spOrbitTarget * DEG_PER_CUT;
        spStartLoop();
      }
    }, { passive: false });

    spMobileMq.addEventListener('change', () => {
      spOrbitPos = clampCutPos(spActiveIdx);
      spOrbitTarget = spOrbitPos;
      spRotorAngle = spOrbitPos * DEG_PER_CUT;
      spRotorTarget = spRotorAngle;
      spLayoutAt(spOrbitPos);
    });
    spUpdateMeta(0, false);
    spLayoutAt(0);
  };
})();
