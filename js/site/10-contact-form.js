// 10-contact-form — classic script: shares top-level names with the other js/site files, so keep the load order in index.html
// Contact form: posts directly to a form service when data-endpoint is set (e.g. Formspree),
// otherwise falls back to opening the visitor's mail app.
document.getElementById('contactForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const statusEl = document.getElementById('formStatus');
  const submitBtn = form.querySelector('button[type="submit"]');
  const name = form.elements.name.value.trim();
  const email = form.elements.email.value.trim();
  const message = form.elements.message.value.trim();
  const endpoint = (form.dataset.endpoint || '').trim();

  const showStatus = (text, isError) => {
    statusEl.textContent = text;
    statusEl.classList.remove('hidden');
    statusEl.classList.toggle('text-ice-glow', !isError);
    statusEl.classList.toggle('text-ember-arrow', Boolean(isError));
  };

  if (!endpoint) {
    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:arunkumar.edits@gmail.com?subject=${subject}&body=${body}`;
    showStatus('Message ready — opening your mail app!');
    form.reset();
    return;
  }

  submitBtn.disabled = true;
  submitBtn.classList.add('opacity-60', 'cursor-wait');
  showStatus('Sending…');
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new FormData(form),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    showStatus('Sent — thank you! I\'ll reply soon.');
    form.reset();
  } catch (_) {
    showStatus('Couldn\'t send right now — please email arunkumar.edits@gmail.com', true);
  } finally {
    submitBtn.disabled = false;
    submitBtn.classList.remove('opacity-60', 'cursor-wait');
  }
});
