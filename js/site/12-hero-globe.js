// 12-hero-globe — classic script: shares top-level names with the other js/site files, so keep the load order in index.html
// Hero WebGL 3D Planetary Horizon Globe + Scroll Rotation & Scroll-Hide
(function initHeroGlobe() {
  const heroSec = document.getElementById('home');
  const heroStage = document.getElementById('heroStage');
  const heroContent = document.getElementById('heroContent');
  const heroScrollCue = document.getElementById('heroScrollCue');
  const heroBottomMelt = heroStage.querySelector('.bg-gradient-to-t');
  const canvas = document.getElementById('heroGlobeCanvas');
  if (!heroSec || !heroStage || !heroContent || !canvas) return;

  let scrollProgress = 0;
  let camZoom = 1;                       // statement scene: camera zoom on the Earth
  let camAim = { frac: 0.6, mix: 0 };    // where the horizon should sit (fraction of the screen height)
  let targetRotY = 0;
  let currentRotY = 0;
  let mouseNx = 0;
  let mouseNy = 0;
  let smoothMouseX = 0;
  let smoothMouseY = 0;

  const syncHeroScroll = () => {
    const h = Math.max(420, heroSec.offsetHeight);
    const ph = window.FilmScenes && window.FilmScenes.statementPhase ? window.FilmScenes.statementPhase() : null;
    const filmP = ph ? ph.p : null;
    let contentAlpha;
    let globeAlpha;
    let sinkY;
    let sinkScale;
    if (filmP != null) {
      // Statement scene: the hero fades out as it used to (title lifts and fades, Earth sinks and fades)
      // over the first half screen; then the statement fades in over the dark (initFilmScenes)
      const c01 = (x) => Math.max(0, Math.min(1, x));
      const out = c01(ph.off / (ph.vh * 0.5));
      contentAlpha = Math.pow(1 - c01(out * 1.25), 1.2);
      // the Earth stays behind the words and goes only as the zoom opens onto About
      // the Earth leaves the letters as the zoom starts, so About shows inside them
      globeAlpha = 1 - c01((filmP - ph.zoomAt) / 0.035);
      scrollProgress = filmP >= 1 ? 1 : 0;   // the sun holds; the globe pauses once the scene is past
      sinkY = 0;
      sinkScale = 1;
      // the camera eases in and tilts so the horizon runs just under the words and the sun sits
      // behind them: the letters fill with sunlight and rim light
      const narrow = window.innerWidth < 768;
      const zTarget = narrow ? 1.9 : 2.4;
      const yFrac = ph.textBottom > 0 ? (ph.textBottom - (ph.textBottom - ph.textTop) * 0.1) / window.innerHeight : 0.6;
      // the Earth fades away untouched; the camera only moves once the black has closed in
      // (seen through the letters alone, during the reading pause)
      const camT = c01((ph.off / ph.vh - 0.42) / 0.38);
      const camMix = camT * camT * (3 - 2 * camT);
      camZoom = 1 + (zTarget - 1) * camMix;
      camAim = { frac: yFrac, mix: camMix, halo: ph.frame };   // the glow lights the words from the start
    } else {
      scrollProgress = Math.max(0, Math.min(1, window.scrollY / (h * 0.72)));
      // E4: Continuous title-sequence fade & sink of Earth, Sun, and Hero typography into the Marquee
      contentAlpha = Math.pow(Math.max(0, 1 - scrollProgress * 1.45), 1.2);
      globeAlpha = Math.pow(Math.max(0, 1 - scrollProgress * 1.12), 1.35);
      sinkY = scrollProgress * 92;
      sinkScale = 1 - scrollProgress * 0.045;
    }
    heroContent.style.opacity = contentAlpha.toFixed(3);
    heroContent.style.transform = `translate3d(0, ${(-(1 - contentAlpha) * 36).toFixed(1)}px, 0)`;
    canvas.style.opacity = globeAlpha.toFixed(3);
    canvas.style.transform = `translate3d(0, ${sinkY.toFixed(1)}px, 0) scale(${sinkScale.toFixed(4)})`;
    if (heroBottomMelt) heroBottomMelt.style.opacity = globeAlpha.toFixed(3);
    if (heroScrollCue) {
      const cueAlpha = Math.max(0, contentAlpha * 1.4 - 0.4);
      heroScrollCue.style.opacity = cueAlpha.toFixed(3);
      heroScrollCue.style.pointerEvents = cueAlpha < 0.05 ? 'none' : '';
    }
    // Hide the fixed/elevated stage as soon as both Earth and hero copy finish fading out so its
    // layers never overlap #about while the zoom completes or #home scrolls away.
    const stageOff = globeAlpha <= 0.005 && contentAlpha <= 0.005;
    heroStage.style.visibility = stageOff ? 'hidden' : 'visible';
    heroStage.style.pointerEvents = stageOff ? 'none' : '';
  };

  window.addEventListener('scroll', syncHeroScroll, { passive: true });
  window.addEventListener('resize', syncHeroScroll, { passive: true });
  syncHeroScroll();

  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'high-performance' });
  if (!gl) {
    // Fallback if WebGL unavailable: subtle CSS horizon curve
    canvas.style.background = 'radial-gradient(120% 42% at 50% 105%, rgba(25,81,252,0.38) 0%, rgba(108,184,255,0.22) 34%, transparent 64%)';
    return;
  }

  const vertSrc = `
    attribute vec2 aPos;
    void main() {
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const fragSrc = `
    precision highp float;
    uniform vec2 uRes;
    uniform float uRotZ;
    uniform float uSunrise;
    uniform vec2 uMouse;
    uniform float uCamZoom;   // statement scene: zoom in on the Earth
    uniform float uCamShift;  // and tilt so the horizon sits under the words
    uniform float uHalo;      // statement scene: wide dawn light so the whole line of words is lit

    float hash(vec3 p) {
      p = fract(p * 0.3183099 + vec3(0.11, 0.17, 0.23));
      p *= 17.0;
      return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
    }

    float noise(vec3 x) {
      vec3 i = floor(x);
      vec3 f = fract(x);
      f = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
            mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
        mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
            mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z
      );
    }

    float fbm(vec3 p) {
      float sum = 0.0;
      float amp = 0.5;
      float freq = 1.0;
      for (int i = 0; i < 5; i++) {
        sum += noise(p * freq) * amp;
        freq *= 2.08;
        amp *= 0.5;
      }
      return sum;
    }

    mat3 rotZ(float a) {
      float s = sin(a), c = cos(a);
      return mat3(c, -s, 0.0, s, c, 0.0, 0.0, 0.0, 1.0);
    }

    mat3 rotX(float a) {
      float s = sin(a), c = cos(a);
      return mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c);
    }

    void main() {
      vec2 uv = (gl_FragCoord.xy / uRes) * 2.0 - 1.0;
      float aspect = uRes.x / max(uRes.y, 1.0);
      uv.x *= aspect;
      uv = uv / uCamZoom + vec2(0.0, uCamShift);

      // Pure centered 2001 symmetry: compact Sun (head) directly above smaller Earth horizon (body)
      float camDist = mix(3.75, 3.25, clamp(aspect - 0.7, 0.0, 1.0));
      vec3 ro = vec3(0.0, 0.0, camDist);
      vec3 rd = normalize(vec3(uv.x, uv.y, -2.20));

      float R = 1.38;
      vec3 sphereCenter = vec3(0.0, -1.96, -0.35);
      vec3 oc = ro - sphereCenter;

      float b = dot(oc, rd);
      float c = dot(oc, oc) - R * R;
      float disc = b * b - c;

      // Closest distance to sphere limb for Rayleigh atmospheric collar
      float tClosest = max(-b, 0.0);
      vec3 pClosest = ro + rd * tClosest;
      float distFromCenter = length(pClosest - sphereCenter);
      float edgeGap = max(0.0, distFromCenter - R);

      // Exact visible top horizon limb of Earth (orthogonal up vector in YZ plane) so Sun clears Earth cleanly
      vec3 toCenter = sphereCenter - ro;
      float distC = length(toCenter);
      vec3 centerDir = toCenter / distC;
      float sinTheta = clamp(R / distC, 0.0, 0.99);
      float cosTheta = sqrt(1.0 - sinTheta * sinTheta);
      vec3 upLimb = normalize(vec3(0.0, -centerDir.z, centerDir.y));
      vec3 limbDir = normalize(cosTheta * centerDir + sinTheta * upLimb);
      float sunRadius = 0.034;
      // At uSunrise=0: Sun peeks from behind Earth; uSunrise=1: Sun floats clearly above Earth with visible separation
      vec3 sunDir = normalize(limbDir + vec3(0.0, sunRadius * (-0.55 + uSunrise * 2.25) + uMouse.y * 0.003, 0.0));
      float sunDist = length(rd - sunDir);

      vec3 col = vec3(0.0078, 0.0118, 0.0392); // #02030a abyss black

      // Backlit Dawn key light stays centered along the vertical spine behind Earth
      vec3 L = normalize(vec3(uMouse.x * 0.06, 0.42 + uSunrise * 0.12, -0.90));

      if (disc > 0.0) {
        float tHit = -b - sqrt(disc);
        vec3 hitPos = ro + rd * tHit;
        vec3 N = normalize(hitPos - sphereCenter);
        vec3 V = -rd;

        // Z-axis orbital roll across Earth's curved shoulders (scroll-driven + gentle idle roll)
        float tiltX = 0.24 + uMouse.y * 0.025;
        mat3 earthRot = rotX(tiltX) * rotZ(uRotZ);
        vec3 localP = earthRot * N;

        // Deep night oceans vs subtle dark continents + swirling FBM cloud wisps
        float cont = fbm(localP * 1.7 + vec3(1.2, -0.6, 0.9));
        float landMask = smoothstep(0.50, 0.62, cont);
        vec3 oceanCol = vec3(0.012, 0.036, 0.115);
        vec3 landCol = vec3(0.026, 0.046, 0.085);
        vec3 earthBase = mix(oceanCol, landCol, landMask);

        vec3 warp = vec3(
          fbm(localP * 2.3 + vec3(0.0, uRotZ * 0.10, 0.0)),
          fbm(localP * 2.3 + vec3(5.2, 1.3, 2.8)),
          fbm(localP * 2.3 + vec3(2.1, 4.7, 1.1))
        );
        float cloudField = fbm(localP * 3.8 + warp * 1.15);
        float cloudBands = smoothstep(0.42, 0.74, cloudField);

        // Symmetrical backlit crescent ("shoulders") dropping smoothly into #02030a shadow
        float ndotl = max(dot(N, L), 0.0);
        float twilight = smoothstep(0.0, 0.44, ndotl);
        float ndotv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(max(1.0 - ndotv, 0.0001), 3.6);
        float upperArc = smoothstep(-0.06, 0.56, N.y);

        vec3 silverCloud = vec3(0.86, 0.93, 1.0);
        vec3 rayleighBlue = mix(vec3(0.098, 0.318, 0.988), vec3(0.424, 0.722, 1.0), fresnel);
        float sunProx = exp(-sunDist * 14.0);
        vec3 warmKiss = vec3(1.0, 0.54, 0.28);

        vec3 litSurface = mix(earthBase * 1.5, silverCloud, cloudBands * 0.88);
        col += litSurface * pow(max(twilight, 0.0001), 1.65) * 0.92;

        // Electric-blue Rayleigh atmosphere rim hugging the curved shoulders
        col += rayleighBlue * fresnel * (0.95 * upperArc + twilight * 0.65);

        // Warm solar bloom kissing Earth's shoulders right beneath the centered Sun Head
        col += mix(silverCloud, warmKiss, 0.62) * sunProx * (0.32 + cloudBands * 0.26 + fresnel * 0.45) * upperArc;
      } else {
        // 0. Subtle crisp starfield in deep space (fades near Sun glare & Earth atmosphere)
        vec3 starDir = normalize(rd + vec3(uMouse.x * 0.012, uMouse.y * 0.012, 0.0));
        vec3 starGrid = floor(starDir * 145.0);
        vec3 starCell = fract(starDir * 145.0) - 0.5;
        float starSeed = hash(starGrid);
        float starMask = step(0.988, starSeed);
        float starDist = length(starCell);
        float starPin = smoothstep(0.32, 0.02, starDist) * starMask;
        float twinkle = 0.68 + 0.32 * sin(uRotZ * 18.0 + starSeed * 90.0);
        float skyClear = smoothstep(0.02, 0.18, edgeGap) * smoothstep(0.06, 0.24, sunDist);
        vec3 starTint = mix(vec3(0.75, 0.88, 1.0), vec3(1.0, 0.92, 0.84), fract(starSeed * 27.3));
        col += starTint * starPin * twinkle * skyClear * 0.82;

        // 1. Razor-thin Rayleigh blue atmosphere halo hugging Earth's outer shoulders
        vec3 skyDir = normalize(pClosest - sphereCenter);
        float topMask = smoothstep(-0.06, 0.52, skyDir.y);
        float atmoSharp = exp(-edgeGap * 54.0) * 0.90;
        float atmoSoft = exp(-edgeGap * 16.0) * 0.32;
        vec3 blueHalo = mix(vec3(0.098, 0.318, 0.988), vec3(0.55, 0.80, 1.0), clamp(atmoSharp, 0.0, 1.0));
        col += blueHalo * (atmoSharp + atmoSoft) * topMask;

        // 2. Centered 2001 Sun Head + symmetrical amber-peach corona
        float sunDisc = smoothstep(sunRadius * 1.06, sunRadius * 0.86, sunDist);
        float sunCoreGlow = exp(-sunDist * 56.0) * 1.35;
        float sunMidCorona = exp(-sunDist * 20.0) * 0.65;
        float sunWideCorona = exp(-sunDist * 7.0) * 0.22;

        vec3 sunWhite = vec3(1.0, 0.99, 0.96);
        vec3 sunGold = vec3(1.0, 0.86, 0.62);
        vec3 sunAmber = vec3(1.0, 0.44, 0.18);
        vec3 sunDeep = vec3(0.86, 0.26, 0.12);

        col += sunWhite * sunDisc * 1.55;
        col += sunGold * sunCoreGlow;
        col += sunAmber * sunMidCorona;
        col += sunDeep * sunWideCorona;
      }

      // Subtle bloom glare spilling across the horizon neck where Sun Head meets Earth Body
      float seamGlare = exp(-sunDist * 22.0) * 0.22;
      col += vec3(1.0, 0.60, 0.34) * seamGlare;

      // Statement scene: a wide dawn corona (seen only through the letters) so every word catches light
      // two clean hues, no muddy blend: orange around the sun, blue everywhere else
      {
        float orR = aspect < 1.0 ? 0.11 : 0.16;                      // phones: the words sit closer to the sun
        float wOr = smoothstep(orR, orR * 0.2, sunDist);        // 1 at the sun, 0 away from it
        vec3 haloOrange = vec3(1.0, 0.42, 0.06);
        vec3 haloBlue = vec3(0.10, 0.42, 1.0);
        // cool the warm corona away from the sun so the blue stays blue
        col = mix(col, vec3(dot(col, vec3(0.3, 0.5, 0.2))) * vec3(0.35, 0.65, 1.15), uHalo * (1.0 - wOr) * 0.85);
        col += mix(haloBlue * 0.55, haloOrange * 0.9, wOr) * uHalo;
      }

      // Fade cleanly at bottom edge into #02030a abyss black
      float screenY = gl_FragCoord.y / max(uRes.y, 1.0);
      float bottomFade = smoothstep(0.0, 0.15, screenY);
      vec3 bg = vec3(0.0078, 0.0118, 0.0392);
      col = mix(bg, col, bottomFade);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      return null;
    }
    return s;
  }

  const vs = compile(gl.VERTEX_SHADER, vertSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, 'uRes');
  const uRotZ = gl.getUniformLocation(prog, 'uRotZ');
  const uSunrise = gl.getUniformLocation(prog, 'uSunrise');
  const uMouse = gl.getUniformLocation(prog, 'uMouse');
  const uCamZoom = gl.getUniformLocation(prog, 'uCamZoom');
  const uCamShift = gl.getUniformLocation(prog, 'uCamShift');
  const uHalo = gl.getUniformLocation(prog, 'uHalo');
  // Where the horizon's apex falls on screen (uv.y) at zoom 1 — same geometry as the shader
  function horizonUv(aspect) {
    const camDist = 3.75 + (3.25 - 3.75) * Math.max(0, Math.min(1, aspect - 0.7));
    const dz = camDist + 0.35;
    const limb = Math.atan(1.96 / dz) - Math.asin(1.38 / Math.hypot(1.96, dz));
    return -Math.tan(limb) * 2.2;
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas, { passive: true });

  heroSec.addEventListener('pointermove', (e) => {
    const rect = heroSec.getBoundingClientRect();
    mouseNx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    mouseNy = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  });
  heroSec.addEventListener('pointerleave', () => {
    mouseNx = 0;
    mouseNy = 0;
  });

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let startT = performance.now();
  let currentSunrise = reduceMotion ? 1.0 : 0.0;

  function renderGlobe(now) {
    requestAnimationFrame(renderGlobe);
    if (scrollProgress >= 0.99) return; // pause GPU work once hero is scrolled out of view

    resizeCanvas();
    const elapsed = (now - startT) * 0.001;

    // Z-axis orbital roll across Earth's curved body (gentle idle roll + smooth scroll rotation)
    const idleRoll = reduceMotion ? 0 : elapsed * 0.028;
    targetRotY = scrollProgress * 0.95 + idleRoll;
    currentRotY += (targetRotY - currentRotY) * 0.09;

    // Smooth sunrise: Sun rises from behind the horizon and gently sinks with Earth on scroll
    const loadSunrise = reduceMotion ? 1.0 : Math.min(1.0, elapsed / 3.4);
    const easedSunrise = 1.0 - Math.pow(1.0 - loadSunrise, 3.0);
    const subtleBreath = reduceMotion ? 0 : Math.sin(elapsed * 0.55) * 0.025;
    const targetSunrise = Math.max(easedSunrise, 0) * 1.0 + (loadSunrise >= 1.0 ? subtleBreath : 0) - scrollProgress * 0.42;
    currentSunrise += (targetSunrise - currentSunrise) * 0.07;

    smoothMouseX += (mouseNx - smoothMouseX) * 0.07;
    smoothMouseY += (mouseNy - smoothMouseY) * 0.07;

    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uRotZ, currentRotY);
    gl.uniform1f(uSunrise, currentSunrise);
    gl.uniform2f(uMouse, smoothMouseX, smoothMouseY);
    {
      const uvH = horizonUv(canvas.width / Math.max(1, canvas.height));
      const target = 1 - 2 * camAim.frac;                  // desired screen uv.y of the horizon
      const tt = uvH + (target - uvH) * camAim.mix;        // eased from where it is now
      gl.uniform1f(uCamZoom, camZoom);
      gl.uniform1f(uCamShift, uvH - tt / camZoom);
      gl.uniform1f(uHalo, camAim.halo || 0);
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  requestAnimationFrame(renderGlobe);
})();
