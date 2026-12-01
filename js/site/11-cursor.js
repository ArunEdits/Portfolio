// 11-cursor — classic script: shares top-level names with the other js/site files, so keep the load order in index.html
// Cursor momentum hover physics (LXL Creative-inspired)
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('[data-momentum-hover]').forEach((card) => {
    const restRot = card.style.getPropertyValue('--rest-rot') || '0deg';
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      card.style.transition = 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1), border-color 0.3s ease, box-shadow 0.3s ease';
      card.style.transform = `translate3d(${(nx * 8).toFixed(2)}px, ${(ny * 6 - 3).toFixed(2)}px, 0) rotate(calc(${restRot} + ${(nx * 2.6).toFixed(2)}deg))`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transition = 'transform 550ms cubic-bezier(0.16, 1, 0.3, 1), border-color 0.3s ease, box-shadow 0.3s ease';
      card.style.transform = `rotate(${restRot})`;
    });
  });
}
