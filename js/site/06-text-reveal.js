// 06-text-reveal — classic script: shares top-level names with the other js/site files, so keep the load order in index.html
// Targeted kinetic text reveals: headings, Log kickers, and display quotes only.
// Triggers early (~100px before viewport), unobserves once revealed, and bypasses movement under reduced motion.
(() => {
  const revealEls = Array.from(document.querySelectorAll('.reveal-text'));
  if (!revealEls.length) return;
  const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

  const revealNow = (el) => {
    el.classList.remove('is-pending');
    el.classList.add('is-revealed');
  };

  const revealAllImmediately = () => {
    revealEls.forEach(revealNow);
  };

  if (reducedMotionMq.matches || !('IntersectionObserver' in window)) {
    revealAllImmediately();
    return;
  }

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight + 100) {
        revealNow(entry.target);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px 100px 0px', threshold: 0 });

  revealEls.forEach((el) => {
    if (el.getBoundingClientRect().top <= window.innerHeight + 100) {
      revealNow(el);
    } else {
      el.classList.add('is-pending');
      revealObserver.observe(el);
    }
  });

  const sweepPending = () => {
    if (reducedMotionMq.matches) {
      revealObserver.disconnect();
      revealAllImmediately();
      return;
    }
    revealEls.forEach((el) => {
      if (!el.classList.contains('is-pending')) return;
      if (el.getBoundingClientRect().top <= window.innerHeight + 100) {
        revealNow(el);
        revealObserver.unobserve(el);
      }
    });
  };

  window.addEventListener('scroll', sweepPending, { passive: true });
  window.addEventListener('hashchange', sweepPending);
  reducedMotionMq.addEventListener('change', () => {
    if (reducedMotionMq.matches) {
      revealObserver.disconnect();
      revealAllImmediately();
    }
  });
})();
