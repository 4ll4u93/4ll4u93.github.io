// Headings marked data-decode start as noise and resolve left to right when they come into view.
// They are set in a monospaced face, so the line does not change width while it resolves.
const noise = '01<>/\\[]{}#$%&*+=?';

function decode(el: HTMLElement) {
  const text = el.textContent ?? '';
  const start = performance.now();
  const duration = 350 + text.length * 28;
  el.setAttribute('aria-label', text);
  const frame = (now: number) => {
    const shown = Math.floor(((now - start) / duration) * text.length);
    if (shown >= text.length) {
      el.textContent = text;
      el.removeAttribute('aria-label');
      return;
    }
    el.textContent = [...text].map((c, i) => (i < shown || c === ' ' ? c : noise[Math.floor(Math.random() * noise.length)])).join('');
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const seen = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      seen.unobserve(entry.target);
      decode(entry.target as HTMLElement);
    }
  });
  document.querySelectorAll<HTMLElement>('[data-decode]').forEach((el) => seen.observe(el));
}
