// Minimal Portfolio Script — zero dependencies, works on both http(s):// and file://
(() => {
  const CONTACT_EMAIL = 'arunkumar.edits@gmail.com';
  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Sync single email source across Hero & Contact
  document.querySelectorAll('[data-contact-email]').forEach((el) => {
    el.setAttribute('href', `mailto:${CONTACT_EMAIL}`);
    if (el.querySelector('svg')) return;
    const fullSpan = el.querySelector('.hide-xs');
    if (fullSpan) {
      fullSpan.textContent = CONTACT_EMAIL;
    } else if (!el.querySelector('.show-xs')) {
      el.textContent = CONTACT_EMAIL;
    }
  });

  const youtubeWorks = [
    {
      id: 'MxyMBRS0SOQ',
      url: 'https://youtu.be/MxyMBRS0SOQ?si=DwSpM-j5F_t9qhfK',
      title: 'The Chaser — Promo Cut (Prime Video)',
      channel: 'IOF - Tamil',
      meta: 'PROMO',
      desc: 'Fast-paced OTT promo cut with punchy SFX stems and beat-synced transitions.',
    },
    {
      id: 'kUqGrTA9hn0',
      url: 'https://youtu.be/kUqGrTA9hn0?si=Mrl-v8Re2AbI-rht',
      title: 'Creation Of The Gods (தமிழ்) — Promo',
      channel: 'IOF - Tamil',
      meta: 'TRAILER',
      desc: 'High-impact theatrical teaser cut built around dramatic audio risers.',
    },
    {
      id: 'RNb4cQMOO5s',
      url: 'https://youtu.be/RNb4cQMOO5s?si=L0Xvsblj3ky-BJXg',
      title: 'Making of Viduthalai — A Cinematic Journey #1',
      channel: 'RS Infotainment',
      meta: 'BTS',
      desc: 'Documentary-style making-of featurette balancing on-set grit and score.',
    },
    {
      id: 'lc3Tirei3U8',
      url: 'https://youtu.be/lc3Tirei3U8?si=eVNebYUElILUlZtS',
      title: 'Wandering Earth 2 — Promo',
      channel: 'IOF - Tamil',
      meta: 'PROMO',
      desc: 'Sci-fi trailer cut engineered for YouTube and OTT discovery.',
    },
    {
      id: '5wh5kfMoi8E',
      url: 'https://youtu.be/5wh5kfMoi8E?si=ewi-4bA_IfIQKG2V',
      title: 'Thalapathy Vijay — Birthday Special Edit',
      channel: 'Seven Screen Studio',
      meta: 'REEL',
      desc: 'Fast-cut celebratory tribute reel crafted for social engagement.',
    },
  ];

  const galleryItems = [
    { src: 'Assets/YouTube-Thumbnails/viduthalai-deleted-scenes-soori-bhavani-rs.webp', title: 'Viduthalai — Deleted Scenes (Soori & Bhavani)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · RS Infotainment' },
    { src: 'Assets/YouTube-Thumbnails/dune-tamil-iof.webp', title: 'Dune (Tamil)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF' },
    { src: 'Assets/OTT-Posters-Square/the-verdict-amazon-prime.webp', title: 'The Verdict', category: 'OTT-Posters', label: 'OTT Square Poster · Amazon Prime', tall: true },
    { src: 'Assets/YouTube-Thumbnails/predators-movie-marathon-hindi-iof.webp', title: 'Predators — Movie Marathon (Hindi)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF' },
    { src: 'Assets/OTT-Posters-Square/a-bittersweet-life-amazon-prime-iof.webp', title: 'A Bittersweet Life (Key Art)', category: 'OTT-Posters', label: 'OTT Square Poster · Amazon Prime', tall: true },
    { src: 'Assets/Channel-Banners/yrf-2m-subscribers-channel-banner.webp', title: 'YRF 2M+ Subscribers Milestone Banner', category: 'YouTube-Thumbnails', label: 'YouTube Channel Banner · 2560×1440' },
    { src: 'Assets/YouTube-Thumbnails/handsome-guys-korean-hindi-amazon-prime.webp', title: 'Handsome Guys (Korean / Hindi)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · Amazon Prime' },
    { src: 'Assets/OTT-Posters-Vertical/916-kunjettan-out-now-amazon-prime.webp', title: '916 Kunjettan — Out Now', category: 'OTT-Posters', label: 'OTT Vertical Poster · Amazon Prime', tall: true },
    { src: 'Assets/YouTube-Thumbnails/katha-kamamishu-2-funny-dream-aha.webp', title: 'Katha Kamamishu 2 — Funny Dream', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · Aha' },
    { src: 'Assets/OTT-Posters-Square/the-gangster-don-lee-watch-now-iof.webp', title: "Don Lee's The Gangster — Watch Now", category: 'OTT-Posters', label: 'OTT Square Poster · IOF', tall: true },
    { src: 'Assets/YouTube-Thumbnails/tornado-full-movie-iof.webp', title: 'Tornado — Full Movie', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF' },
    { src: 'Assets/Channel-Banners/movie-collage-channel-banner.webp', title: 'Film & Series Channel Art Banner', category: 'YouTube-Thumbnails', label: 'YouTube Channel Banner · 2560×1440' },

    { src: 'Assets/YouTube-Thumbnails/dark-world-full-movie-tamil-iof.webp', title: 'Dark World — Full Movie (Tamil)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF' },
    { src: 'Assets/YouTube-Thumbnails/paimon-demon-king-returns-v1.webp', title: 'Paimon: The Demon King Returns', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail' },
    { src: 'Assets/YouTube-Thumbnails/sea-monster-bengali-iof.webp', title: 'Sea Monster (Bengali)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF' },
    { src: 'Assets/YouTube-Thumbnails/love-marriage-exclusive-scene-v1.webp', title: 'Love Marriage — Exclusive Scene (Duo)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail' },
    { src: 'Assets/YouTube-Thumbnails/eye-without-a-face-full-movie-hindi-iof.webp', title: 'Eye Without a Face (Hindi)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF' },
    { src: 'Assets/YouTube-Thumbnails/love-marriage-exclusive-scene-v2.webp', title: 'Love Marriage — Exclusive Scene (Bus)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail' },
    { src: 'Assets/YouTube-Thumbnails/viduthalai-deleted-scenes-prakash-raj-rs.webp', title: 'Viduthalai — Deleted Scenes (Prakash Raj)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · RS Infotainment' },
    { src: 'Assets/YouTube-Thumbnails/yogi-babu-ultimate-comedy-collection-divo.webp', title: "Yogi Babu's Ultimate Comedy Collection", category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · DIVO Movies' },
    { src: 'Assets/YouTube-Thumbnails/katha-kamamishu-2-deepika-singing-aha.webp', title: "Katha Kamamishu 2 — Deepika's Singing Talent", category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · Aha' },
    { src: 'Assets/YouTube-Thumbnails/katha-kamamishu-2-president-of-dancing-aha.webp', title: 'Katha Kamamishu 2 — President of Dancing', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · Aha' },
    { src: 'Assets/YouTube-Thumbnails/vettai-tamil-divo-v1.webp', title: 'Vettai (Tamil)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · DIVO Movies' },
    { src: 'Assets/YouTube-Thumbnails/love-marriage-exclusive-scene-v3.webp', title: 'Love Marriage — Exclusive Scene (Solo)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail' },
    { src: 'Assets/YouTube-Thumbnails/22-minutes-iof.webp', title: '22 Minutes', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF' },
    { src: 'Assets/YouTube-Thumbnails/killer-teddy-full-movie-hindi-iof.webp', title: 'Killer Teddy — Full Movie (Hindi)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF' },
    { src: 'Assets/YouTube-Thumbnails/viduthalai-deleted-scenes-soori-rs.webp', title: 'Viduthalai — Deleted Scenes (Soori)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · RS Infotainment' },
    { src: 'Assets/YouTube-Thumbnails/the-last-fang-snake-movie-marathon-iof.webp', title: 'The Last Fang — Snake Movie Marathon', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF' },
    { src: 'Assets/YouTube-Thumbnails/mural-murders-di-renjie-files-tamil-iof.webp', title: 'Mural Murders: The Di Renjie Files (Tamil)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF' },
    { src: 'Assets/YouTube-Thumbnails/jurassic-python-tamil-iof.webp', title: 'Jurassic Python (Tamil)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF' },
    { src: 'Assets/YouTube-Thumbnails/virtual-killers-unleashed-hindi-iof.webp', title: 'Virtual Killers Unleashed (Hindi)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF' },
    { src: 'Assets/YouTube-Thumbnails/run-baby-run-full-movie-divo.webp', title: 'Run Baby Run — Full Movie', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · DIVO Movies' },
    { src: 'Assets/YouTube-Thumbnails/goldfish-full-movie-4k.webp', title: 'Goldfish — Full Movie (4K)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail' },
    { src: 'Assets/YouTube-Thumbnails/deep-sea-monster-telugu-iof.webp', title: 'Deep Sea Monster (Telugu)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · IOF' },
    { src: 'Assets/YouTube-Thumbnails/communism-vs-capitalism-divo.webp', title: 'Communism vs Capitalism', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · DIVO Movies' },
    { src: 'Assets/YouTube-Thumbnails/sundaram-master-full-movie-divo.webp', title: 'Sundaram Master — Full Movie', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · DIVO Movies' },
    { src: 'Assets/YouTube-Thumbnails/viduthalai-deleted-scenes-sugar-factory-union-rs.webp', title: 'Viduthalai — Deleted Scenes (Sugar Factory Union)', category: 'YouTube-Thumbnails', label: 'YouTube Thumbnail · RS Infotainment' },
    { src: 'Assets/OTT-Posters-Square/lovely-out-now-amazon-prime.webp', title: 'Lovely — Out Now (Square)', category: 'OTT-Posters', label: 'OTT Square Poster · Amazon Prime', tall: true },
    { src: 'Assets/OTT-Posters-Square/a-bittersweet-life-watch-now-divo-iof.webp', title: 'A Bittersweet Life — Watch Now', category: 'OTT-Posters', label: 'OTT Square Poster · DIVO / IOF', tall: true },
    { src: 'Assets/OTT-Posters-Vertical/padai-thalaivan-out-now-amazon-prime.webp', title: 'Padai Thalaivan — Out Now', category: 'OTT-Posters', label: 'OTT Vertical Poster · Amazon Prime', tall: true },
    { src: 'Assets/OTT-Posters-Vertical/lovely-watch-now-amazon-prime.webp', title: 'Lovely — Watch Now (Vertical)', category: 'OTT-Posters', label: 'OTT Vertical Poster · Amazon Prime', tall: true },
    { src: 'Assets/Channel-Banners/tilak-tamil-channel-banner.webp', title: 'Tilak Tamil — Devotional Channel Banner', category: 'YouTube-Thumbnails', label: 'YouTube Channel Banner · 2560×1440' },
  ];

  // 1. Video stage & cut selector
  const stageImg = document.getElementById('stageImg');
  const stageOverlay = document.getElementById('stageOverlay');
  const stageFrame = document.getElementById('stageFrame');
  const stageTitle = document.getElementById('stageTitle');
  const stageSub = document.getElementById('stageSub');
  const stageExt = document.getElementById('stageExt');
  const stageReset = document.getElementById('stageReset');
  const cutList = document.getElementById('cutList');
  let activeCut = youtubeWorks[0];
  let isPlaying = false;
  const cutButtons = [];

  function selectCut(item, autoplay) {
    activeCut = item;
    isPlaying = Boolean(autoplay && window.location.protocol !== 'file:');
    stageTitle.textContent = item.title;
    stageSub.textContent = `${item.channel} · ${item.meta} · ${item.desc}`;
    stageExt.href = item.url;

    stageImg.onerror = () => {
      stageImg.onerror = null;
      stageImg.src = `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`;
    };
    stageImg.src = `https://i.ytimg.com/vi/${item.id}/maxresdefault.jpg`;
    stageImg.alt = item.title;

    if (autoplay) {
      if (window.location.protocol === 'file:') {
        window.open(item.url, '_blank', 'noopener,noreferrer');
        stageSub.textContent = `${item.channel} · Opened on YouTube`;
      } else {
        stageOverlay.classList.add('hidden');
        stageFrame.classList.remove('hidden');
        stageFrame.src = `https://www.youtube-nocookie.com/embed/${item.id}?autoplay=1&rel=0`;
        if (stageReset) stageReset.classList.remove('hidden');
      }
    } else {
      stageFrame.src = '';
      stageFrame.classList.add('hidden');
      stageOverlay.classList.remove('hidden');
      if (stageReset) stageReset.classList.add('hidden');
    }

    cutButtons.forEach(({ btn, data, stateLabel }) => {
      const current = data.id === item.id;
      btn.classList.toggle('is-active', current);
      btn.setAttribute('aria-pressed', String(current));
      if (stateLabel) {
        if (current && isPlaying) {
          stateLabel.textContent = 'Playing';
        } else if (current) {
          stateLabel.textContent = 'Selected';
        } else {
          stateLabel.textContent = 'Select';
        }
      }
    });
  }

  if (stageImg) {
    stageImg.addEventListener('error', () => {
      if (activeCut && !stageImg.src.includes('hqdefault.jpg')) {
        stageImg.src = `https://i.ytimg.com/vi/${activeCut.id}/hqdefault.jpg`;
      }
    });
  }

  if (cutList) {
    youtubeWorks.forEach((item, idx) => {
      const li = document.createElement('li');
      li.className = 'cut-item';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cut-btn';
      btn.setAttribute('aria-pressed', idx === 0 ? 'true' : 'false');
      btn.innerHTML = `
        <span class="mono">0${idx + 1}</span>
        <span class="cut-copy">
          <span class="cut-name"></span>
          <span class="cut-meta"></span>
        </span>
        <span class="mono cut-state">Select</span>
      `;
      btn.querySelector('.cut-name').textContent = item.title;
      btn.querySelector('.cut-meta').textContent = `${item.channel} · ${item.meta}`;
      const stateLabel = btn.querySelector('.cut-state');
      btn.addEventListener('click', () => selectCut(item, isPlaying));
      btn.addEventListener('keydown', (e) => {
        const prev = e.key === 'ArrowUp' || e.key === 'ArrowLeft';
        const next = e.key === 'ArrowDown' || e.key === 'ArrowRight';
        if (!prev && !next) return;
        e.preventDefault();
        const nextIdx = (idx + (next ? 1 : -1) + cutButtons.length) % cutButtons.length;
        cutButtons[nextIdx].btn.focus();
      });
      li.appendChild(btn);
      cutList.appendChild(li);
      cutButtons.push({ btn, data: item, stateLabel });
    });
    selectCut(youtubeWorks[0], false);
  }

  if (stageOverlay) {
    stageOverlay.addEventListener('click', () => selectCut(activeCut, true));
  }
  if (stageReset) {
    stageReset.addEventListener('click', () => {
      selectCut(activeCut, false);
      if (stageOverlay) stageOverlay.focus();
    });
  }

  // 2. Artwork filter + grid + lightbox
  const artworkSection = document.getElementById('artwork');
  const galleryGrid = document.getElementById('galleryGrid');
  const toggleMoreBtn = document.getElementById('toggleMoreBtn');
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const lightbox = document.getElementById('lightbox');
  const lightboxMedia = document.getElementById('lightboxMedia');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxSub = document.getElementById('lightboxSub');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxX = document.getElementById('lightboxX');
  const backgroundLandmarks = Array.from(document.querySelectorAll('header, main, footer'));

  let activeFilter = 'all';
  let activeFilterLabel = 'All';
  let showAll = false;
  let lastTrigger = null;
  let currentList = galleryItems;
  let currentIndex = 0;

  function showLightboxItem(index) {
    if (!currentList.length) return;
    currentIndex = (index + currentList.length) % currentList.length;
    const item = currentList[currentIndex];
    if (lightboxMedia) {
      const img = document.createElement('img');
      img.id = 'lightboxImg';
      img.src = item.src;
      img.alt = item.title;
      lightboxMedia.replaceChildren(img);
    }
    if (lightboxCounter) {
      lightboxCounter.textContent = `${currentIndex + 1} / ${currentList.length} · ${activeFilterLabel}`;
    }
    lightboxTitle.textContent = item.title;
    lightboxSub.textContent = item.label;
    const multi = currentList.length > 1;
    if (lightboxPrev) lightboxPrev.disabled = !multi;
    if (lightboxNext) lightboxNext.disabled = !multi;
  }

  function openLightbox(list, index, trigger) {
    lastTrigger = trigger;
    currentList = list;
    showLightboxItem(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    backgroundLandmarks.forEach((el) => {
      el.inert = true;
    });
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    if (lightboxMedia) lightboxMedia.replaceChildren();
    document.body.style.overflow = '';
    backgroundLandmarks.forEach((el) => {
      el.inert = false;
    });
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  function trapLightboxFocus(e) {
    if (e.key !== 'Tab' || lightbox.hidden) return;
    const focusables = Array.from(
      lightbox.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')
    ).filter((el) => !el.hidden && el.offsetParent !== null);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  if (lightbox) {
    lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxX) {
      lightboxX.addEventListener('click', closeLightbox);
    }
    if (lightboxPrev) {
      lightboxPrev.addEventListener('click', () => showLightboxItem(currentIndex - 1));
    }
    if (lightboxNext) {
      lightboxNext.addEventListener('click', () => showLightboxItem(currentIndex + 1));
    }
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    let touchStartX = null;
    lightbox.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches.length === 1) touchStartX = e.touches[0].clientX;
    }, { passive: true });
    lightbox.addEventListener('touchend', (e) => {
      if (touchStartX === null || !e.changedTouches || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) > 40) {
        showLightboxItem(dx < 0 ? currentIndex + 1 : currentIndex - 1);
      }
    }, { passive: true });
    document.addEventListener('keydown', (e) => {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') {
        closeLightbox();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        showLightboxItem(currentIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        showLightboxItem(currentIndex + 1);
      } else if (e.key === 'Tab') {
        trapLightboxFocus(e);
      }
    });
  }

  function renderGallery() {
    if (!galleryGrid) return;
    const list = activeFilter === 'all'
      ? galleryItems
      : galleryItems.filter((item) => item.category === activeFilter);
    const limit = showAll ? list.length : 12;
    const visible = list.slice(0, limit);

    galleryGrid.classList.toggle('is-expanded', showAll);
    galleryGrid.classList.toggle('is-posters', activeFilter === 'OTT-Posters');
    galleryGrid.replaceChildren(...visible.map((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'art-card';
      btn.innerHTML = `
        <div class="art-thumb${item.tall ? ' is-tall' : ''}">
          <img decoding="async" alt="">
          <span class="art-expand-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>
            </svg>
          </span>
        </div>
        <div class="art-caption">
          <strong></strong>
          <span></span>
        </div>
      `;
      const thumb = btn.querySelector('.art-thumb');
      const img = btn.querySelector('img');
      if (idx >= 12) img.loading = 'lazy';
      const markLoaded = () => {
        img.classList.add('is-loaded');
        thumb.classList.add('is-loaded');
      };
      img.addEventListener('load', markLoaded);
      img.addEventListener('error', () => {
        img.classList.add('is-error');
        thumb.classList.add('is-broken');
        if (!thumb.querySelector('.art-broken-msg')) {
          const msg = document.createElement('span');
          msg.className = 'art-broken-msg';
          msg.textContent = 'Preview unavailable';
          thumb.appendChild(msg);
        }
      });
      img.src = item.src;
      img.alt = item.title;
      if (img.complete && img.naturalWidth > 0) markLoaded();
      btn.querySelector('.art-caption strong').textContent = item.title;
      btn.querySelector('.art-caption span').textContent = item.label;
      btn.addEventListener('click', () => openLightbox(list, idx, btn));
      return btn;
    }));

    if (toggleMoreBtn) {
      toggleMoreBtn.setAttribute('aria-expanded', String(showAll));
      if (list.length <= 12) {
        toggleMoreBtn.classList.add('hidden');
      } else {
        toggleMoreBtn.classList.remove('hidden');
        toggleMoreBtn.textContent = showAll ? 'Show fewer' : 'Show all';
      }
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter || 'all';
      activeFilterLabel = btn.dataset.label || btn.textContent.trim();
      showAll = false;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderGallery();
    });
  });

  if (toggleMoreBtn) {
    toggleMoreBtn.addEventListener('click', () => {
      showAll = !showAll;
      renderGallery();
      if (!showAll && artworkSection) {
        artworkSection.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    });
  }

  renderGallery();

  // 3. Active nav section indicator
  const navLinks = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
  const observedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length) {
    const setActiveNav = (id) => {
      navLinks.forEach((link) => {
        if (id && link.getAttribute('href') === `#${id}`) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length) {
          setActiveNav(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );
    observedSections.forEach((sec) => observer.observe(sec));

    const firstWork = observedSections[0];
    window.addEventListener('scroll', () => {
      const sy = window.scrollY || window.pageYOffset || 0;
      const docHeight = document.documentElement.scrollHeight;
      if (sy + window.innerHeight >= docHeight - 24) {
        setActiveNav('contact');
      } else if (firstWork && sy < firstWork.offsetTop - 220) {
        setActiveNav(null);
      }
    }, { passive: true });
  }

  // 5. Scroll Gradient Reveal WebGL Shader (zero-dependency port inspired by @cycloto/scroll-gradient-reveal)
  function initMeshShader() {
    const canvas = document.getElementById('bgShader');
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { antialias: false });
    if (!gl) return;

    const VERT = `attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

    const FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_resolution;
uniform float u_time;
uniform vec4 u_wave;      // rise, waveHeight, waveWidth, wavePos
uniform vec4 u_look;      // softness, grain, seed, driftX
uniform vec3 u_before;    // base dark color (#09090b)
uniform vec3 u_after;     // rising slate-charcoal fill
uniform vec3 u_crest;     // soft edge glow tint along wave crest

float grainHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;

  float rise = u_wave.x;
  float waveHeight = u_wave.y;
  float waveWidth = max(u_wave.z, 0.08);
  float wavePos = u_wave.w;
  float softness = max(u_look.x, 0.04);
  float grainAmt = u_look.y;
  float drift = u_look.w;

  // Primary Gaussian hill + gentle subtle harmonic undulation along horizontal axis
  float dx = (uv.x - (wavePos + drift * 0.08)) / waveWidth;
  float mainHill = waveHeight * exp(-dx * dx);
  float subSwell = 0.06 * sin(uv.x * 4.2 + u_time * 0.45 + drift * 2.0);
  float horizon = rise + mainHill + subSwell;

  // Smooth gradient reveal rising from bottom (uv.y = 0) upward (uv.y = 1)
  float fillMask = 1.0 - smoothstep(horizon - softness, horizon + softness, uv.y);

  // Mezzotint / coarse stipple dissolve along the gradient edge (Image 3 feel)
  vec2 stippleCoord = floor(gl_FragCoord.xy * 0.85) + vec2(u_look.z * 11.0, u_look.z * 19.0);
  float gStipple = grainHash(stippleCoord);
  float stippleMask = smoothstep(gStipple - 0.16, gStipple + 0.16, fillMask);
  float texturedFill = mix(fillMask, stippleMask, 0.48);

  // Sweeping stippled airbrush ribbon curve (Image 1 feel)
  float ribbonCurve = 0.50 + 0.24 * sin(uv.x * 4.4 - 0.85 + drift * 0.55);
  float ribbonDist = abs(uv.y - ribbonCurve);
  float ribbonRaw = exp(-ribbonDist * ribbonDist * 28.0) * smoothstep(0.0, 0.18, uv.x) * smoothstep(1.0, 0.82, uv.x);
  float gSpray = grainHash(gl_FragCoord.xy + vec2(u_look.z * 23.0, u_look.z * 7.0));
  float ribbonSpeckle = smoothstep(gSpray - 0.22, gSpray + 0.22, ribbonRaw * 0.85);

  // Rotated print halftone dot matrix across midtone transitions (Image 2 feel)
  mat2 htRot = mat2(0.961, -0.276, 0.276, 0.961);
  vec2 htCoord = (htRot * gl_FragCoord.xy) / 9.0;
  vec2 htCell = fract(htCoord) - 0.5;
  float htDist = length(htCell);
  float htBand = smoothstep(0.08, 0.45, fillMask) * smoothstep(0.92, 0.48, fillMask);
  float htRadius = mix(0.06, 0.26, htBand * (0.65 + 0.35 * ribbonRaw));
  float htDots = 1.0 - smoothstep(htRadius - 0.06, htRadius + 0.06, htDist);

  // Delicate luminous rim diffused right across the rising crest boundary
  float crestDist = (uv.y - horizon) / (softness * 1.15);
  float crestGlow = exp(-crestDist * crestDist * 1.8) * 0.55;

  vec3 col = mix(u_before, u_after, texturedFill);
  col = mix(col, u_crest, crestGlow * (0.30 + 0.70 * texturedFill));
  col = mix(col, u_crest * 1.08, ribbonSpeckle * 0.32);
  col += (htDots * htBand) * 0.045;

  // Fine spatial film grain (clean print-plate finish, zero flicker)
  if (grainAmt > 0.0001) {
    float g = grainHash(gl_FragCoord.xy + vec2(u_look.z * 17.0, u_look.z * 31.0));
    col += (g - 0.5) * grainAmt;
  }

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

    const compileShader = (type, src) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vert = compileShader(gl.VERTEX_SHADER, VERT);
    const frag = compileShader(gl.FRAGMENT_SHADER, FRAG);
    if (!vert || !frag) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    gl.deleteShader(vert);
    gl.deleteShader(frag);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );
    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uni = {
      resolution: gl.getUniformLocation(program, 'u_resolution'),
      time: gl.getUniformLocation(program, 'u_time'),
      wave: gl.getUniformLocation(program, 'u_wave'),
      look: gl.getUniformLocation(program, 'u_look'),
      before: gl.getUniformLocation(program, 'u_before'),
      after: gl.getUniformLocation(program, 'u_after'),
      crest: gl.getUniformLocation(program, 'u_crest'),
    };

    // Pure neutral monochrome palette (#09090b -> #1e1e20 with #2e2e31 crest)
    gl.uniform3f(uni.before, 9 / 255, 9 / 255, 11 / 255);
    gl.uniform3f(uni.after, 30 / 255, 30 / 255, 32 / 255);
    gl.uniform3f(uni.crest, 46 / 255, 46 / 255, 49 / 255);

    const SETTINGS = {
      waveHeight: 0.42,
      waveWidth: 0.36,
      softness: 0.38,
      grain: 0.032,
      seed: 1453.0,
    };

    // Section scroll states for rising wave reveal (smoothly interpolated on scroll)
    const sectionTargets = [
      { el: document.querySelector('.hero'), rise: -0.22, wavePos: 0.56, waveHeight: 0.38, waveWidth: 0.34 },
      { el: document.getElementById('work'), rise: 0.42, wavePos: 0.44, waveHeight: 0.48, waveWidth: 0.38 },
      { el: document.getElementById('artwork'), rise: 0.14, wavePos: 0.62, waveHeight: 0.34, waveWidth: 0.42 },
      { el: document.getElementById('about'), rise: 0.36, wavePos: 0.36, waveHeight: 0.46, waveWidth: 0.38 },
      { el: document.getElementById('contact'), rise: 0.58, wavePos: 0.28, waveHeight: 0.52, waveWidth: 0.4 },
    ].filter((s) => Boolean(s.el));

    let sectionMetrics = [];
    const measureSections = () => {
      const sy = window.scrollY || window.pageYOffset || 0;
      sectionMetrics = sectionTargets.map((item) => {
        const rect = item.el.getBoundingClientRect();
        return {
          ...item,
          top: rect.top + sy,
          height: Math.max(rect.height, 240),
        };
      });
    };

    const sampleScrollTargets = () => {
      const sy = window.scrollY || window.pageYOffset || 0;
      const vh = window.innerHeight || 900;
      const focalY = sy + vh * 0.48;

      if (!sectionMetrics.length) measureSections();

      let wSum = 0;
      let rise = 0;
      let wavePos = 0;
      let waveHeight = 0;
      let waveWidth = 0;

      sectionMetrics.forEach((sec) => {
        const center = sec.top + sec.height * 0.5;
        const span = Math.max(sec.height * 0.62, vh * 0.55);
        const dist = (focalY - center) / span;
        const weight = Math.exp(-dist * dist * 1.2);
        wSum += weight;
        rise += sec.rise * weight;
        wavePos += sec.wavePos * weight;
        waveHeight += sec.waveHeight * weight;
        waveWidth += sec.waveWidth * weight;
      });

      if (wSum > 0.0001) {
        rise /= wSum;
        wavePos /= wSum;
        waveHeight /= wSum;
        waveWidth /= wSum;
      } else {
        rise = 0.05;
        wavePos = 0.5;
        waveHeight = SETTINGS.waveHeight;
        waveWidth = SETTINGS.waveWidth;
      }

      return { rise, wavePos, waveHeight, waveWidth };
    };

    measureSections();
    let cur = sampleScrollTargets();
    let bounds = canvas.getBoundingClientRect();
    let raf = 0;
    let visible = document.visibilityState === 'visible';
    let lastNow = null;
    const start = performance.now();

    const resizeCanvas = () => {
      bounds = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rawWidth = Math.max(1, Math.round(bounds.width * dpr));
      const rawHeight = Math.max(1, Math.round(bounds.height * dpr));
      const pixelScale = Math.min(
        1,
        Math.sqrt(2000000 / Math.max(1, rawWidth * rawHeight))
      );
      const width = Math.max(1, Math.round(rawWidth * pixelScale));
      const height = Math.max(1, Math.round(rawHeight * pixelScale));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    const drawFrame = (now) => {
      resizeCanvas();
      const dt = lastNow === null ? 0 : Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;

      const reduced = prefersReducedMotion();
      const target = sampleScrollTargets();

      if (reduced || dt === 0) {
        cur = target;
      } else {
        // Mirrors scroll-gradient-reveal smoothness (~0.12 exponential settle)
        const smooth = 1 - Math.exp(-7.5 * dt);
        cur.rise += (target.rise - cur.rise) * smooth;
        cur.wavePos += (target.wavePos - cur.wavePos) * smooth;
        cur.waveHeight += (target.waveHeight - cur.waveHeight) * smooth;
        cur.waveWidth += (target.waveWidth - cur.waveWidth) * smooth;
      }

      const elapsed = reduced ? 0 : (now - start) / 1000;
      const gentleDrift = reduced ? 0 : Math.sin(elapsed * 0.25);

      gl.uniform2f(uni.resolution, canvas.width, canvas.height);
      gl.uniform1f(uni.time, elapsed);
      gl.uniform4f(uni.wave, cur.rise, cur.waveHeight, cur.waveWidth, cur.wavePos);
      gl.uniform4f(uni.look, SETTINGS.softness, SETTINGS.grain, SETTINGS.seed, gentleDrift);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      const delta =
        Math.abs(target.rise - cur.rise) +
        Math.abs(target.wavePos - cur.wavePos) +
        Math.abs(target.waveHeight - cur.waveHeight) +
        Math.abs(target.waveWidth - cur.waveWidth);
      return delta > 0.0005;
    };

    const requestRender = () => {
      if (visible && raf === 0) {
        raf = requestAnimationFrame(render);
      }
    };

    function render(now) {
      raf = 0;
      if (!visible) return;
      const moving = drawFrame(now);
      if (moving && !prefersReducedMotion()) {
        requestRender();
      } else {
        lastNow = null;
      }
    }

    window.addEventListener('scroll', () => {
      if (!prefersReducedMotion()) {
        requestRender();
      } else {
        drawFrame(performance.now());
      }
    }, { passive: true });

    if ('ResizeObserver' in window) {
      const resizeObserver = new ResizeObserver(() => {
        measureSections();
        if (prefersReducedMotion()) {
          drawFrame(performance.now());
        } else {
          requestRender();
        }
      });
      resizeObserver.observe(canvas);
      resizeObserver.observe(document.body);
    } else {
      window.addEventListener('resize', () => {
        measureSections();
        drawFrame(performance.now());
      });
    }

    document.addEventListener('visibilitychange', () => {
      visible = document.visibilityState === 'visible';
      if (visible) {
        lastNow = null;
        requestRender();
      } else if (raf !== 0) {
        cancelAnimationFrame(raf);
        raf = 0;
        lastNow = null;
      }
    });

    if (window.matchMedia) {
      const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      const onMotionChange = () => {
        lastNow = null;
        if (motionQuery.matches && raf !== 0) {
          cancelAnimationFrame(raf);
          raf = 0;
          drawFrame(performance.now());
        } else {
          requestRender();
        }
      };
      if (typeof motionQuery.addEventListener === 'function') {
        motionQuery.addEventListener('change', onMotionChange);
      }
    }

    requestRender();
  }

  initMeshShader();

  // 6. Reels 9:16 poster reveal + lazy desktop-hover / keyboard-focus video previews
  function initReelsPreview() {
    const cards = Array.from(document.querySelectorAll('.reel-link'));
    if (!cards.length) return;

    const canHover = () =>
      Boolean(window.matchMedia && window.matchMedia('(hover: hover)').matches);

    cards.forEach((card) => {
      const media = card.querySelector('.reel-media');
      const img = card.querySelector('.reel-media img');
      const video = card.querySelector('.reel-media video');
      const gifSrc = media ? media.dataset.previewGif : '';

      if (img) {
        img.addEventListener('load', () => img.classList.remove('is-error'));
        img.addEventListener('error', () => img.classList.add('is-error'));
        if (img.complete && img.naturalWidth === 0) {
          img.classList.add('is-error');
        }
      }

      if (!video && !gifSrc) return;

      let activeWanted = false;
      let failed = false;
      let gifEl = null;

      if (video) {
        video.addEventListener('playing', () => {
          if (activeWanted && !failed) {
            card.classList.add('is-playing');
          } else {
            try {
              video.pause();
            } catch (_) {}
          }
        });

        video.addEventListener('error', () => {
          failed = true;
          activeWanted = false;
          card.classList.remove('is-playing');
          video.removeAttribute('src');
        });
      }

      const startPreview = () => {
        if (failed || !canHover() || prefersReducedMotion()) return;
        activeWanted = true;

        if (gifSrc && media) {
          if (!gifEl) {
            gifEl = document.createElement('img');
            gifEl.className = 'reel-gif';
            gifEl.alt = '';
            gifEl.setAttribute('aria-hidden', 'true');
            gifEl.decoding = 'async';
            gifEl.addEventListener('load', () => {
              if (activeWanted && !failed) {
                card.classList.add('is-playing');
              }
            });
            gifEl.addEventListener('error', () => {
              failed = true;
              activeWanted = false;
              card.classList.remove('is-playing');
              if (gifEl) gifEl.removeAttribute('src');
            });
            const playBadge = media.querySelector('.reel-play');
            media.insertBefore(gifEl, playBadge || null);
          }
          if (!gifEl.getAttribute('src')) {
            gifEl.src = gifSrc;
          } else if (gifEl.complete && gifEl.naturalWidth > 0) {
            card.classList.add('is-playing');
          }
          return;
        }

        if (!video) return;
        const src = video.dataset.src;
        if (!src) return;

        if (!video.getAttribute('src')) {
          video.src = src;
          try {
            video.load();
          } catch (_) {}
        }

        try {
          const playPromise = video.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => {
              if (!activeWanted) return;
              card.classList.remove('is-playing');
            });
          }
        } catch (_) {
          card.classList.remove('is-playing');
        }
      };

      const stopPreview = () => {
        activeWanted = false;
        card.classList.remove('is-playing');
        if (gifEl) {
          gifEl.removeAttribute('src');
        }
        if (video) {
          try {
            if (!video.paused) video.pause();
            if (video.readyState > 0) video.currentTime = 0;
          } catch (_) {}
        }
      };

      card.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'touch') return;
        startPreview();
      });
      card.addEventListener('pointerleave', stopPreview);
      card.addEventListener('focusin', startPreview);
      card.addEventListener('focusout', stopPreview);
      card.addEventListener('blur', stopPreview);
    });
  }

  initReelsPreview();
})();
