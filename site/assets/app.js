// Scroll openings: only what is still below the fold is armed, so without scripts nothing is ever hidden
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const io = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach(({ target }, i) => {
      target.style.setProperty('--i', Math.min(i, 6));
      target.dataset.in = 'go';
      io.unobserve(target);
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll(`main h2:not(.visually-hidden), .door h3, .rail-row h3, .foot-ask h2, .foot-tel, .foot-ask .btn,
    .about-text > *, .split > div > p, .split > div > .link, .head > p, .watch > div > p, .place > div > :not(h2), .rail-row > div > :not(h2, h3, .rail),
    .who li, .specs tr, .choices a, .type-text, main figcaption,
    .arc, .about-wide img, .video, .door-pic, .type-pic, .shape, .rail`).forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.dataset.in = 'wait';
    io.observe(el);
  });
}

// Measuring rail: drag the stop by hand (manual) or press a preset and it travels there (servo)
document.querySelectorAll('.rail').forEach((rail) => {
  const input = rail.querySelector('input');
  const presets = [...rail.querySelectorAll('[data-mm]')];
  const set = (mm) => {
    rail.style.animation = 'none'; // a hand on the stop ends the opening run
    rail.style.setProperty('--mm', mm);
    rail.querySelector('output').textContent = `${mm} mm`;
    presets.forEach((b) => b.setAttribute('aria-pressed', b.dataset.mm === String(mm)));
  };
  input?.addEventListener('input', () => set(input.value));
  presets.forEach((b) => b.addEventListener('click', () => set(b.dataset.mm)));
});

// Videos load from YouTube only after a click; without scripts the link opens YouTube
document.querySelectorAll('a.video').forEach((a) => a.addEventListener('click', (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  const frame = document.createElement('iframe');
  frame.src = `https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1&rel=0`;
  frame.title = a.getAttribute('aria-label');
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  const box = document.createElement('div');
  box.className = 'video';
  box.append(frame);
  a.replaceWith(box);
  frame.focus();
}));

// Quote request: the form writes the message, the visitor sends it from their own e-mail
const form = document.querySelector('.quote-form');
if (form) {
  const message = document.querySelector('#mesaj');
  const mail = document.querySelector('#gonder');
  const copy = document.querySelector('#kopyala');
  const wanted = new URLSearchParams(location.search);
  for (const name of ['makine', 'konveyor']) {
    const radio = [...form.elements[name]].find((r) => r.dataset.key === wanted.get(name));
    if (radio) radio.checked = true;
  }
  const link = () => {
    mail.href = `mailto:info@teknoartmakina.com?subject=${encodeURIComponent(mail.dataset.subject)}&body=${encodeURIComponent(message.value)}`;
  };
  const write = () => {
    message.value = [...new FormData(form)].filter(([, v]) => v.trim())
      .map(([k, v]) => `${form.querySelector(`[name="${k}"]`).dataset.label}: ${v.trim()}`).join('\n');
    link();
  };
  form.addEventListener('input', write);
  form.addEventListener('submit', (e) => e.preventDefault());
  message.addEventListener('input', link);
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(message.value); } catch { message.select(); document.execCommand('copy'); }
    copy.textContent = copy.dataset.done;
  });
  write();
}
