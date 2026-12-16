// 02-header-nav — classic script: shares top-level names with the other js/site files, so keep the load order in index.html
// Header: collapse nav links on scroll, hide on scroll-down / reveal on scroll-up,
// and morph Home + Contact into glass pills whenever they sit over page content.
const siteHeader = document.getElementById('siteHeader');
const siteNav = document.getElementById('siteNav');
const mobileQuickNav = document.getElementById('mobileQuickNav');
const homeLink = document.getElementById('homeLink');
const navCtaBtn = document.getElementById('navCtaBtn');
const navLinks = document.querySelectorAll('.nav-link');

// Elements that count as "content" when they sit under a header button.
const HEADER_CONTENT_SELECTOR = 'img, video, iframe, svg, h1, h2, h3, h4, h5, p, li, a, button, label, input, textarea, form, article, .panoramic-card, .marquee-track, .odyssey-body';
let lastScrollY = window.scrollY;
let headerTicking = false;

function isOverContent(el) {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  if (r.width === 0) return false;
  const y = r.top + r.height / 2;
  const xs = [r.left + 4, r.left + r.width / 2, r.right - 4];
  return xs.some((x) => {
    const stack = document.elementsFromPoint(x, y);
    const hit = stack.find((node) => !siteHeader.contains(node));
    if (!hit || hit.id === 'heroGlobeCanvas') return false;
    return Boolean(hit.closest(HEADER_CONTENT_SELECTOR));
  });
}

function syncHeader() {
  headerTicking = false;
  const y = window.scrollY;
  const delta = y - lastScrollY;
  lastScrollY = y;

  const collapsed = y > 40;
  siteNav.classList.toggle('is-collapsed', collapsed);
  if (mobileQuickNav) mobileQuickNav.classList.toggle('is-collapsed', collapsed);

  // Slide away once you scroll down and stay away (scrolling back up does not bring it back);
  // it returns only near the top of the page, or when a keyboard user tabs into it.
  if (y < 120 || siteHeader.contains(document.activeElement)) {
    siteHeader.classList.remove('is-scroll-hidden');
  } else if (delta > 6) {
    siteHeader.classList.add('is-scroll-hidden');
  }

  const overContent = isOverContent(homeLink) || isOverContent(navCtaBtn);
  siteHeader.classList.toggle('is-over-content', overContent);
}
function requestHeaderSync() {
  if (!headerTicking) {
    headerTicking = true;
    requestAnimationFrame(syncHeader);
  }
}
syncHeader();
window.addEventListener('scroll', requestHeaderSync, { passive: true });
window.addEventListener('resize', requestHeaderSync, { passive: true });
siteHeader.addEventListener('focusin', () => siteHeader.classList.remove('is-scroll-hidden'));

// Contact CTA bows out while the Contact section itself is on screen.
const contactSection = document.getElementById('contact');
if (contactSection && navCtaBtn && 'IntersectionObserver' in window) {
  new IntersectionObserver((entries) => {
    const inContact = entries[0].isIntersecting;
    navCtaBtn.classList.toggle('is-redundant', inContact);
    navCtaBtn.tabIndex = inContact ? -1 : 0;
  }, { threshold: 0.4 }).observe(contactSection);
}

let activeWorkTab = 'videos';

function setActiveNav(id) {
  navLinks.forEach((link) => {
    const isMatch = link.dataset.navLink === id;
    link.classList.toggle('text-frost-blue', isMatch);
    link.classList.toggle('text-on-surface-variant', !isMatch);
  });
}

navLinks.forEach((link) => {
  link.addEventListener('click', () => setActiveNav(link.dataset.navLink));
});

const workTabPanels = {
  videos: document.getElementById('workTabVideos'),
  gallery: document.getElementById('workTabGallery'),
  services: document.getElementById('workTabServices'),
};
const workTabBtns = document.querySelectorAll('[data-work-tab]');
const workHubTabs = document.getElementById('workHubTabs');
const workTabIndicator = document.getElementById('workTabIndicator');

function syncWorkTabIndicator(activeBtn) {
  if (!workTabIndicator || !activeBtn) return;
  workTabIndicator.style.width = `${activeBtn.offsetWidth}px`;
  workTabIndicator.style.transform = `translate3d(${activeBtn.offsetLeft}px, 0, 0)`;
}

function setActiveWorkTab(tabName, shouldScroll = true) {
  if (!workTabPanels[tabName]) return;
  activeWorkTab = tabName;
  let activeBtnEl = null;
  workTabBtns.forEach((btn) => {
    const isSelected = btn.dataset.workTab === tabName;
    btn.classList.toggle('is-active', isSelected);
    btn.setAttribute('aria-pressed', String(isSelected));
    if (isSelected) activeBtnEl = btn;
  });
  syncWorkTabIndicator(activeBtnEl);
  if (shouldScroll) {
    workTabPanels[tabName].scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  if (tabName === 'gallery') {
    if (typeof applyGeometry === 'function' && galleryViewMode === 'strip') {
      applyGeometry();
      lastRenderedPos = NaN;
      layoutPanoramic();
    }
    setActiveNav('gallery');
  } else {
    setActiveNav('work');
  }
}

syncWorkTabIndicator(document.querySelector('[data-work-tab].is-active'));
window.addEventListener('resize', () => syncWorkTabIndicator(document.querySelector('[data-work-tab].is-active')), { passive: true });
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => syncWorkTabIndicator(document.querySelector('[data-work-tab].is-active')));
}
if (workHubTabs) {
  workHubTabs.addEventListener('scroll', () => syncWorkTabIndicator(document.querySelector('[data-work-tab].is-active')), { passive: true });
}

workTabBtns.forEach((btn) => {
  btn.addEventListener('click', () => setActiveWorkTab(btn.dataset.workTab, true));
});

document.querySelectorAll('[data-open-work-tab]').forEach((trigger) => {
  trigger.addEventListener('click', (e) => {
    e.preventDefault();
    setActiveWorkTab(trigger.dataset.openWorkTab, true);
  });
});

if ('IntersectionObserver' in window) {
  const workSectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const matchKey = Object.keys(workTabPanels).find((k) => workTabPanels[k] === entry.target);
      if (matchKey && matchKey !== activeWorkTab) {
        setActiveWorkTab(matchKey, false);
      }
    });
  }, { rootMargin: '-30% 0px -50% 0px' });

  Object.values(workTabPanels).forEach((panel) => {
    if (panel) workSectionObserver.observe(panel);
  });
}

if ('IntersectionObserver' in window) {
  const sectionNavMap = {
    home: 'home',
    about: 'about',
    experience: 'about',
    work: 'work',
    contact: 'contact',
  };

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && sectionNavMap[entry.target.id]) {
        const targetNav = entry.target.id === 'work' && activeWorkTab === 'gallery'
          ? 'gallery'
          : sectionNavMap[entry.target.id];
        setActiveNav(targetNav);
      }
    });
  }, { rootMargin: '-35% 0px -50% 0px' });

  Object.keys(sectionNavMap).forEach((id) => {
    const el = document.getElementById(id);
    if (el) navObserver.observe(el);
  });
}
