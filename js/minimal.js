// Minimal Portfolio Script — zero dependencies, works on both http(s):// and file://
(() => {
  const CONTACT_EMAIL = 'arunkumar.edits@gmail.com';
  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Sync single email source across Hero & Contact
  document.querySelectorAll('[data-contact-email]').forEach((el) => {
    el.setAttribute('href', `mailto:${CONTACT_EMAIL}`);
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
      meta: '24 FPS · PROMO',
      desc: 'Fast-paced OTT promo cut with punchy SFX stems and beat-synced transitions.',
    },
    {
      id: 'kUqGrTA9hn0',
      url: 'https://youtu.be/kUqGrTA9hn0?si=Mrl-v8Re2AbI-rht',
      title: 'Creation Of The Gods (தமிழ்) — Promo',
      channel: 'IOF - Tamil',
      meta: '24 FPS · TRAILER',
      desc: 'High-impact theatrical teaser cut built around dramatic audio risers.',
    },
    {
      id: 'RNb4cQMOO5s',
      url: 'https://youtu.be/RNb4cQMOO5s?si=L0Xvsblj3ky-BJXg',
      title: 'Making of Viduthalai — A Cinematic Journey #1',
      channel: 'RS Infotainment',
      meta: '24 FPS · BTS',
      desc: 'Documentary-style making-of featurette balancing on-set grit and score.',
    },
    {
      id: 'lc3Tirei3U8',
      url: 'https://youtu.be/lc3Tirei3U8?si=eVNebYUElILUlZtS',
      title: 'Wandering Earth 2 — Promo',
      channel: 'IOF - Tamil',
      meta: '24 FPS · PROMO',
      desc: 'Sci-fi trailer cut engineered for YouTube and OTT discovery.',
    },
    {
      id: '5wh5kfMoi8E',
      url: 'https://youtu.be/5wh5kfMoi8E?si=ewi-4bA_IfIQKG2V',
      title: 'Thalapathy Vijay — Birthday Special Edit',
      channel: 'Seven Screen Studio',
      meta: '60 FPS · REEL',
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
    stageSub.textContent = `${item.channel} · ${item.meta} — ${item.desc}`;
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
      btn.addEventListener('click', () => selectCut(item, false));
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
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxSub = document.getElementById('lightboxSub');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxClose = document.getElementById('lightboxClose');

  let activeFilter = 'all';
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
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    if (lightboxMedia) lightboxMedia.replaceChildren();
    document.body.style.overflow = '';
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
    if (lightboxPrev) {
      lightboxPrev.addEventListener('click', () => showLightboxItem(currentIndex - 1));
    }
    if (lightboxNext) {
      lightboxNext.addEventListener('click', () => showLightboxItem(currentIndex + 1));
    }
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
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
    galleryGrid.replaceChildren(...visible.map((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'art-card';
      btn.innerHTML = `
        <div class="art-thumb${item.tall ? ' is-tall' : ''}">
          <img decoding="async" alt="">
        </div>
        <div class="art-caption">
          <strong></strong>
          <span></span>
        </div>
      `;
      const thumb = btn.querySelector('.art-thumb');
      const img = btn.querySelector('img');
      if (idx >= 12) img.loading = 'lazy';
      img.addEventListener('load', () => img.classList.add('is-loaded'));
      img.addEventListener('error', () => {
        img.classList.add('is-error');
        thumb.classList.add('is-broken');
      });
      img.src = item.src;
      img.alt = item.title;
      if (img.complete && img.naturalWidth > 0) img.classList.add('is-loaded');
      btn.querySelector('strong').textContent = item.title;
      btn.querySelector('span').textContent = item.label;
      btn.addEventListener('click', () => openLightbox(list, idx, btn));
      return btn;
    }));

    if (toggleMoreBtn) {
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

  // 3. Copy email to clipboard + inline feedback when clicking email links
  const copyTimers = new WeakMap();
  document.querySelectorAll('[data-contact-email]').forEach((link) => {
    link.addEventListener('click', async () => {
      const statusId = link.dataset.statusTarget;
      const statusEl = statusId ? document.getElementById(statusId) : null;
      if (copyTimers.has(link)) {
        clearTimeout(copyTimers.get(link));
      }
      try {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
        if (statusEl) statusEl.textContent = 'Copied to clipboard';
      } catch (_) {
        if (statusEl) statusEl.textContent = CONTACT_EMAIL;
      }
      const timer = setTimeout(() => {
        if (statusEl) statusEl.textContent = '';
        copyTimers.delete(link);
      }, 3000);
      copyTimers.set(link, timer);
    });
  });

  // 4. Active nav section indicator
  const navLinks = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
  const observedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length) {
    const setActiveNav = (id) => {
      navLinks.forEach((link) => {
        if (link.getAttribute('href') === `#${id}`) {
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
  }
})();
