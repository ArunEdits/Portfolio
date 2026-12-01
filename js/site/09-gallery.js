// 09-gallery — classic script: shares top-level names with the other js/site files, so keep the load order in index.html
// Portfolio asset gallery (organized deliverables from Assets/)
const galleryItems = [
  // YouTube Thumbnails (31 unique)
  { src: 'Assets/YouTube-Thumbnails/predators-movie-marathon-hindi-iof.webp', title: 'Predators — Movie Marathon (Hindi)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/dune-tamil-iof.webp', title: 'Dune (Tamil)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/viduthalai-deleted-scenes-soori-bhavani-rs.webp', title: 'Viduthalai — Deleted Scenes (Soori & Bhavani)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · RS Infotainment', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/tornado-full-movie-iof.webp', title: 'Tornado — Full Movie', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/katha-kamamishu-2-funny-dream-aha.webp', title: 'Katha Kamamishu 2 — Funny Dream', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · Aha', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/handsome-guys-korean-hindi-amazon-prime.webp', title: 'Handsome Guys (Korean / Hindi)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · Amazon Prime', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/dark-world-full-movie-tamil-iof.webp', title: 'Dark World — Full Movie (Tamil)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/paimon-demon-king-returns-v1.webp', title: 'Paimon: The Demon King Returns', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/sea-monster-bengali-iof.webp', title: 'Sea Monster (Bengali)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/love-marriage-exclusive-scene-v1.webp', title: 'Love Marriage — Exclusive Scene (Duo)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/eye-without-a-face-full-movie-hindi-iof.webp', title: 'Eye Without a Face (Hindi)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/love-marriage-exclusive-scene-v2.webp', title: 'Love Marriage — Exclusive Scene (Bus)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/viduthalai-deleted-scenes-prakash-raj-rs.webp', title: 'Viduthalai — Deleted Scenes (Prakash Raj)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · RS Infotainment', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/yogi-babu-ultimate-comedy-collection-divo.webp', title: "Yogi Babu's Ultimate Comedy Collection", category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · DIVO Movies', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/katha-kamamishu-2-deepika-singing-aha.webp', title: "Katha Kamamishu 2 — Deepika's Singing Talent", category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · Aha', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/katha-kamamishu-2-president-of-dancing-aha.webp', title: 'Katha Kamamishu 2 — President of Dancing', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · Aha', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/vettai-tamil-divo-v1.webp', title: 'Vettai (Tamil)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · DIVO Movies', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/love-marriage-exclusive-scene-v3.webp', title: 'Love Marriage — Exclusive Scene (Solo)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/22-minutes-iof.webp', title: '22 Minutes', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/killer-teddy-full-movie-hindi-iof.webp', title: 'Killer Teddy — Full Movie (Hindi)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/viduthalai-deleted-scenes-soori-rs.webp', title: 'Viduthalai — Deleted Scenes (Soori)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · RS Infotainment', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/the-last-fang-snake-movie-marathon-iof.webp', title: 'The Last Fang — Snake Movie Marathon', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/mural-murders-di-renjie-files-tamil-iof.webp', title: 'Mural Murders: The Di Renjie Files (Tamil)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/jurassic-python-tamil-iof.webp', title: 'Jurassic Python (Tamil)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/virtual-killers-unleashed-hindi-iof.webp', title: 'Virtual Killers Unleashed (Hindi)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/run-baby-run-full-movie-divo.webp', title: 'Run Baby Run — Full Movie', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · DIVO Movies', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/goldfish-full-movie-4k.webp', title: 'Goldfish — Full Movie (4K)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/deep-sea-monster-telugu-iof.webp', title: 'Deep Sea Monster (Telugu)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/communism-vs-capitalism-divo.webp', title: 'Communism vs Capitalism', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · DIVO Movies', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/sundaram-master-full-movie-divo.webp', title: 'Sundaram Master — Full Movie', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · DIVO Movies', aspect: 'aspect-video' },
  { src: 'Assets/YouTube-Thumbnails/viduthalai-deleted-scenes-sugar-factory-union-rs.webp', title: 'Viduthalai — Deleted Scenes (Sugar Factory Union)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · RS Infotainment', aspect: 'aspect-video' },

  // OTT Posters Square (5)
  { src: 'Assets/OTT-Posters-Square/lovely-out-now-amazon-prime.webp', title: 'Lovely — Out Now (Square)', category: 'OTT-Posters-Square', label: 'OTT Square Poster · Amazon Prime', aspect: 'aspect-square' },
  { src: 'Assets/OTT-Posters-Square/the-gangster-don-lee-watch-now-iof.webp', title: "Don Lee's The Gangster — Watch Now", category: 'OTT-Posters-Square', label: 'OTT Square Poster · IOF', aspect: 'aspect-square' },
  { src: 'Assets/OTT-Posters-Square/a-bittersweet-life-amazon-prime-iof.webp', title: 'A Bittersweet Life (Key Art)', category: 'OTT-Posters-Square', label: 'OTT Square Poster · Amazon Prime', aspect: 'aspect-square' },
  { src: 'Assets/OTT-Posters-Square/the-verdict-amazon-prime.webp', title: 'The Verdict', category: 'OTT-Posters-Square', label: 'OTT Square Poster · Amazon Prime', aspect: 'aspect-square' },
  { src: 'Assets/OTT-Posters-Square/a-bittersweet-life-watch-now-divo-iof.webp', title: 'A Bittersweet Life — Watch Now', category: 'OTT-Posters-Square', label: 'OTT Square Poster · DIVO / IOF', aspect: 'aspect-square' },

  // OTT Posters Vertical (3)
  { src: 'Assets/OTT-Posters-Vertical/916-kunjettan-out-now-amazon-prime.webp', title: '916 Kunjettan — Out Now', category: 'OTT-Posters-Vertical', label: 'OTT Vertical Poster · Amazon Prime', aspect: 'aspect-[9/16]' },
  { src: 'Assets/OTT-Posters-Vertical/padai-thalaivan-out-now-amazon-prime.webp', title: 'Padai Thalaivan — Out Now', category: 'OTT-Posters-Vertical', label: 'OTT Vertical Poster · Amazon Prime', aspect: 'aspect-[9/16]' },
  { src: 'Assets/OTT-Posters-Vertical/lovely-watch-now-amazon-prime.webp', title: 'Lovely — Watch Now (Vertical)', category: 'OTT-Posters-Vertical', label: 'OTT Vertical Poster · Amazon Prime', aspect: 'aspect-[9/16]' },

  // Channel Banners (3)
  { src: 'Assets/Channel-Banners/movie-collage-channel-banner.webp', title: 'Film & Series Channel Art Banner', category: 'Channel-Banners', label: 'Channel Banner · 2560×1440', aspect: 'aspect-video' },
  { src: 'Assets/Channel-Banners/tilak-tamil-channel-banner.webp', title: 'Tilak Tamil — Devotional Channel Banner', category: 'Channel-Banners', label: 'Channel Banner · 2560×1440', aspect: 'aspect-video' },
  { src: 'Assets/Channel-Banners/yrf-2m-subscribers-channel-banner.webp', title: 'YRF 2M+ Subscribers Milestone Banner', category: 'Channel-Banners', label: 'Channel Banner · 2560×1440', aspect: 'aspect-video' },
];

const galleryGrid = document.getElementById('galleryGrid');
const galleryFilterBtns = document.querySelectorAll('.gallery-filter-btn');
const filterActiveClasses = ['bg-cobalt-blue/65', 'text-frost-blue', 'border-ice-glow/45', 'shadow-[0_0_14px_rgba(55,129,252,0.35)]'];
const filterInactiveClasses = ['text-on-surface-variant', 'border-transparent', 'hover:text-frost-blue'];

let activeGalleryFilter = 'all';
let galleryViewMode = 'wall';   // 'wall': js/site/19-poster-wall.js shows every piece; 'strip' brings back the carousel / film strip

function getItemAspect(item) {
  if (item.naturalAspect) return item.naturalAspect;
  if (item.aspect === 'aspect-square') return 1;
  if (item.aspect === 'aspect-[9/16]') return 9 / 16;
  return 16 / 9;
}

function createGalleryCard(item, idx) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'gallery-card w-full group text-left rounded-xl overflow-hidden bg-deep-navy/40 backdrop-blur-xl border border-ice-glow/20 flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-glow';
  card.addEventListener('click', () => openProjectModal(item.title, item.label, item.src, card));

  const mediaWrap = document.createElement('div');
  mediaWrap.className = 'w-full relative overflow-hidden bg-abyss-black/95 flex items-center justify-center';
  mediaWrap.style.aspectRatio = String(getItemAspect(item));

  const img = document.createElement('img');
  img.src = item.src;
  img.alt = item.title;
  img.loading = idx < 6 ? 'eager' : 'lazy';
  img.decoding = 'async';
  img.className = 'w-full h-full object-contain pointer-events-none select-none';
  img.addEventListener('load', () => {
    if (img.naturalWidth && img.naturalHeight) {
      item.naturalAspect = img.naturalWidth / img.naturalHeight;
      mediaWrap.style.aspectRatio = String(item.naturalAspect);
    }
  }, { once: true });

  mediaWrap.appendChild(img);

  const body = document.createElement('div');
  body.className = 'p-4 w-full flex flex-col gap-1';

  const titleEl = document.createElement('h4');
  titleEl.className = 'font-title text-title-md text-on-surface line-clamp-1';
  titleEl.textContent = item.title;

  const labelEl = document.createElement('p');
  labelEl.className = 'font-label text-label-sm text-ice-glow/85';
  labelEl.textContent = item.label;

  body.append(titleEl, labelEl);
  card.append(mediaWrap, body);
  return card;
}

// 5-image branch carousel — dead-flat (0deg rotation/skew, no light sweep, zero cropping)
// with continuous auto-scroll and smooth spring glide on manual controls.
const panoramicView = document.getElementById('panoramicView');
const gridViewContainer = document.getElementById('gridViewContainer');
const viewModeStripBtn = document.getElementById('viewModeStripBtn');
const viewModeGridBtn = document.getElementById('viewModeGridBtn');
const panoramicStage = document.getElementById('panoramicStage');
const panoramicTrack = document.getElementById('panoramicTrack');
const carouselPrevBtn = document.getElementById('carouselPrevBtn');
const carouselNextBtn = document.getElementById('carouselNextBtn');
const reducePanoramicMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const SLOT_OFFSETS = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
const AUTO_SCROLL_SPEED = 0.28; // smooth continuous items/sec drift
const SPRING_K = 110;
const SPRING_C = 14;

let filteredGallery = galleryItems;
let stripPos = 0;
let stripTarget = 0;
let manualGlide = false;
let velocity = 0;
let isDragging = false;
let dragStartX = 0;
let dragStartPos = 0;
let dragMoved = 0;
let dragVelocity = 0;
let lastDragPos = 0;
let lastDragTs = 0;
let isHovering = false;
let stageInView = true;
let wheelAccum = 0;
let geom = null;

function wrapIndex(index, len) {
  return ((index % len) + len) % len;
}

const panoramicSlots = SLOT_OFFSETS.map((slotRel) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'panoramic-card overflow-hidden bg-abyss-black border border-ice-glow/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-glow';

  const img = document.createElement('img');
  img.className = 'w-full h-full object-contain bg-abyss-black pointer-events-none select-none';
  img.decoding = 'async';
  img.draggable = false;

  const shade = document.createElement('span');
  shade.className = 'panoramic-shade';
  shade.setAttribute('aria-hidden', 'true');

  const caption = document.createElement('span');
  caption.className = 'panoramic-caption';
  const capTitle = document.createElement('span');
  capTitle.className = 'panoramic-caption-title';
  const capLabel = document.createElement('span');
  capLabel.className = 'panoramic-caption-label';
  caption.append(capTitle, capLabel);

  btn.append(img, shade, caption);

  const slot = { btn, img, shade, capTitle, capLabel, rel: slotRel, itemIdx: -1, src: '', offset: 0 };
  btn.addEventListener('click', () => {
    if (dragMoved > 8 || !filteredGallery.length || slot.itemIdx < 0) return;
    if (Math.abs(slot.offset) < 0.5) {
      const item = filteredGallery[slot.itemIdx];
      openProjectModal(item.title, item.label, item.src, btn);
    } else {
      stripTarget = Math.round(stripPos + slot.offset);
      manualGlide = true;
    }
  });
  return slot;
});
panoramicTrack.replaceChildren(...panoramicSlots.map((s) => s.btn));

function projectOuterEdge(phi, cardW, radius, persp) {
  const x = radius * Math.sin(phi) + (cardW / 2) * Math.cos(phi);
  const z = -radius * (1 - Math.cos(phi)) - (cardW / 2) * Math.sin(phi);
  return x * persp / (persp - z);
}

// Branch 5-image sizing (perView = 5 desktop / 3 mobile)
function computeGeometry() {
  const stageW = panoramicStage.clientWidth || window.innerWidth || 1200;
  const isNarrow = stageW < 640;
  const perView = isNarrow ? 3 : 5;
  const step = (isNarrow ? 30 : 20) * Math.PI / 180;
  const perspRatio = 1.3;
  const gapFrac = 0.08;
  const edgePhi = step * (perView - 1) / 2;

  let lo = 20;
  let hi = 50000;
  for (let i = 0; i < 48; i++) {
    const r = (lo + hi) / 2;
    const cw = (step * r) / (1 + gapFrac);
    if (projectOuterEdge(edgePhi, cw, r, r * perspRatio) > stageW / 2 * (isNarrow ? 1.5 : 0.97)) hi = r; else lo = r;
  }
  const radius = lo;
  const cardW = (step * radius) / (1 + gapFrac);
  const cardH = cardW * 9 / 16;
  return {
    radius,
    persp: radius * perspRatio,
    cardW,
    cardH,
    step,
    edgePhi,
    fadeStart: edgePhi + step * 0.4,
    fadeEnd: edgePhi + step * 1.2,
  };
}

function applyGeometry() {
  geom = computeGeometry();
  panoramicStage.style.perspective = `${geom.persp.toFixed(1)}px`;
  panoramicStage.style.height = `${Math.round(geom.cardH * 1.5 + 48)}px`;
  panoramicTrack.style.transform = `translateY(${(-geom.cardH * 0.16).toFixed(1)}px)`;
  panoramicSlots.forEach((slot) => {
    slot.btn.style.width = `${geom.cardW.toFixed(1)}px`;
    slot.btn.style.height = `${geom.cardH.toFixed(1)}px`;
  });
}

function layoutPanoramic() {
  const len = filteredGallery.length;
  if (!len || !geom) return;
  const base = Math.floor(stripPos);
  const frac = stripPos - base;

  panoramicSlots.forEach((slot) => {
    const offset = slot.rel - frac;
    slot.offset = offset;
    const phi = offset * geom.step;
    const absPhi = Math.abs(phi);

    const itemIdx = wrapIndex(base + slot.rel, len);
    const item = filteredGallery[itemIdx];
    if (slot.itemIdx !== itemIdx || slot.src !== item.src) {
      slot.itemIdx = itemIdx;
      slot.src = item.src;
      slot.img.src = item.src;
      slot.img.alt = item.title;
      slot.capTitle.textContent = item.title;
      slot.capLabel.textContent = item.label;
      slot.btn.setAttribute('aria-label', `${item.title} — open preview`);
    }

    const opacity = absPhi <= geom.fadeStart ? 1
      : Math.max(0, 1 - (absPhi - geom.fadeStart) / (geom.fadeEnd - geom.fadeStart));
    if (opacity <= 0.001) {
      slot.btn.style.visibility = 'hidden';
      slot.btn.tabIndex = -1;
      return;
    }
    slot.btn.style.visibility = 'visible';
    slot.btn.tabIndex = opacity > 0.5 ? 0 : -1;

    const t = Math.min(1, absPhi / geom.edgePhi);
    const falloff = 1 - 0.2 * t * t;
    const spotlight = 1 + 0.07 * Math.max(0, 1 - Math.abs(offset));
    const x = geom.radius * Math.sin(phi);
    const z = -geom.radius * (1 - Math.cos(phi));
    // Strictly flat 0deg (no rotateY / no skewX), preserving exact branch 5-card spacing & depth curve
    slot.btn.style.transform =
      `translate(-50%, -50%) translate3d(${x.toFixed(2)}px, 0, ${z.toFixed(2)}px) scale(${(falloff * spotlight).toFixed(4)})`;
    slot.btn.style.opacity = opacity.toFixed(3);
    slot.btn.style.zIndex = String(100 - Math.round(absPhi * 40));
    slot.btn.classList.toggle('is-centre', Math.abs(offset) < 0.5);
    slot.shade.style.opacity = Math.min(0.62, 0.62 * Math.pow(t, 1.3)).toFixed(3);
  });
}

function stripShouldPause() {
  return isHovering
    || isDragging
    || !stageInView
    || document.hidden
    || galleryViewMode !== 'strip'
    || !modal.classList.contains('hidden');
}

let lastAnimTs = 0;
let lastRenderedPos = NaN;
function tickPanoramic(ts) {
  if (lastAnimTs) {
    const dt = Math.min((ts - lastAnimTs) / 1000, 0.04);
    if (!isDragging) {
      if (manualGlide) {
        const accel = SPRING_K * (stripTarget - stripPos) - SPRING_C * velocity;
        velocity += accel * dt;
        stripPos += velocity * dt;
        if (Math.abs(stripTarget - stripPos) < 0.002 && Math.abs(velocity) < 0.01) {
          stripPos = stripTarget;
          velocity = 0;
          manualGlide = false;
        }
      } else if (!stripShouldPause() && !reducePanoramicMotion) {
        stripPos += AUTO_SCROLL_SPEED * dt;
        stripTarget = stripPos;
      }
    }
    if (stageInView && galleryViewMode === 'strip' && stripPos !== lastRenderedPos) {
      lastRenderedPos = stripPos;
      layoutPanoramic();
    }
  }
  lastAnimTs = ts;
  requestAnimationFrame(tickPanoramic);
}

function stepStrip(direction) {
  stripTarget = Math.round(stripPos) + direction;
  manualGlide = true;
}

panoramicStage.addEventListener('pointerenter', (e) => {
  if (e.pointerType === 'mouse') isHovering = true;
});
panoramicStage.addEventListener('pointerleave', (e) => {
  if (e.pointerType === 'mouse') isHovering = false;
});

panoramicStage.addEventListener('pointerdown', (e) => {
  if (e.button !== undefined && e.button !== 0) return;
  isDragging = true;
  manualGlide = false;
  dragStartX = e.clientX;
  dragStartPos = stripPos;
  dragMoved = 0;
  dragVelocity = 0;
  lastDragPos = stripPos;
  lastDragTs = performance.now();
  panoramicStage.classList.add('is-dragging');
});

window.addEventListener('pointermove', (e) => {
  if (!isDragging || !geom) return;
  const dx = e.clientX - dragStartX;
  dragMoved = Math.max(dragMoved, Math.abs(dx));
  stripPos = dragStartPos - dx / (geom.cardW * 1.08);
  const now = performance.now();
  const dt = (now - lastDragTs) / 1000;
  if (dt > 0.004) {
    const inst = (stripPos - lastDragPos) / dt;
    dragVelocity = dragVelocity * 0.6 + inst * 0.4;
    velocity = dragVelocity;
    lastDragPos = stripPos;
    lastDragTs = now;
  }
});

function endDrag() {
  if (!isDragging) return;
  isDragging = false;
  panoramicStage.classList.remove('is-dragging');
  if (dragMoved > 8) {
    velocity = Math.max(-8, Math.min(8, dragVelocity));
    // AD3: Apple exponential deceleration projection for carousel throw landing
    const unitPx = geom ? geom.cardW * 1.08 : 260;
    const projPx = (velocity * unitPx / 1000) * 0.995 / (1 - 0.995);
    stripTarget = Math.round(stripPos + projPx / unitPx);
    manualGlide = true;
  } else {
    velocity = 0;
    stripTarget = stripPos;
    manualGlide = false;
  }
}
window.addEventListener('pointerup', endDrag);
window.addEventListener('pointercancel', endDrag);

panoramicStage.addEventListener('wheel', (e) => {
  if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
  e.preventDefault();
  wheelAccum += e.deltaX;
  if (Math.abs(wheelAccum) > 60) {
    stepStrip(Math.sign(wheelAccum));
    wheelAccum = 0;
  }
}, { passive: false });

carouselPrevBtn.addEventListener('click', () => stepStrip(-1));
carouselNextBtn.addEventListener('click', () => stepStrip(1));

document.addEventListener('keydown', (e) => {
  if (!modal.classList.contains('hidden') || galleryViewMode !== 'strip' || !stageInView) return;
  if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
  if (e.key === 'ArrowLeft') {
    stepStrip(-1);
  } else if (e.key === 'ArrowRight') {
    stepStrip(1);
  }
});

if ('IntersectionObserver' in window) {
  new IntersectionObserver((entries) => {
    stageInView = entries[0].isIntersecting;
  }, { rootMargin: '120px 0px' }).observe(panoramicStage);
}

window.addEventListener('resize', () => {
  applyGeometry();
  lastRenderedPos = NaN;
  layoutPanoramic();
});

function setGalleryViewMode(mode) {
  galleryViewMode = mode;
  const isStrip = mode === 'strip';
  panoramicView.classList.toggle('hidden', !isStrip);
  gridViewContainer.classList.toggle('hidden', isStrip);

  viewModeStripBtn.setAttribute('aria-pressed', String(isStrip));
  viewModeGridBtn.setAttribute('aria-pressed', String(!isStrip));
  viewModeStripBtn.className = isStrip
    ? 'p-1.5 rounded-md text-frost-blue bg-cobalt-blue/40 border border-ice-glow/40 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-glow'
    : 'p-1.5 rounded-md text-on-surface-variant border border-transparent hover:text-frost-blue transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-glow';
  viewModeGridBtn.className = !isStrip
    ? 'p-1.5 rounded-md text-frost-blue bg-cobalt-blue/40 border border-ice-glow/40 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-glow'
    : 'p-1.5 rounded-md text-on-surface-variant border border-transparent hover:text-frost-blue transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-glow';

  if (isStrip) {
    applyGeometry();
    lastRenderedPos = NaN;
    layoutPanoramic();
  }
}

viewModeStripBtn.addEventListener('click', () => setGalleryViewMode('strip'));
viewModeGridBtn.addEventListener('click', () => setGalleryViewMode('grid'));

function renderGallery() {
  filteredGallery = activeGalleryFilter === 'all'
    ? galleryItems
    : activeGalleryFilter === 'OTT-Posters'
      ? galleryItems.filter((item) => item.category === 'OTT-Posters-Square' || item.category === 'OTT-Posters-Vertical')
      : galleryItems.filter((item) => item.category === activeGalleryFilter);

  stripPos = 0;
  stripTarget = 0;
  manualGlide = false;
  velocity = 0;
  lastRenderedPos = NaN;
  panoramicSlots.forEach((s) => { s.itemIdx = -1; });
  layoutPanoramic();

  galleryGrid.replaceChildren(...filteredGallery.map((item, idx) => createGalleryCard(item, idx)));
}

galleryFilterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    activeGalleryFilter = btn.dataset.galleryFilter;
    galleryFilterBtns.forEach((b) => {
      const isSelected = b === btn;
      b.setAttribute('aria-pressed', String(isSelected));
      filterActiveClasses.forEach((c) => b.classList.toggle(c, isSelected));
      filterInactiveClasses.forEach((c) => b.classList.toggle(c, !isSelected));
    });
    renderGallery();
  });
});

applyGeometry();
renderGallery();
requestAnimationFrame(tickPanoramic);
