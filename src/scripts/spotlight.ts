// Panels marked data-spot carry a soft light that follows the pointer (see global.css).
document.querySelectorAll<HTMLElement>('[data-spot]').forEach((panel) => {
  panel.addEventListener('pointermove', (event) => {
    const box = panel.getBoundingClientRect();
    panel.style.setProperty('--x', `${event.clientX - box.left}px`);
    panel.style.setProperty('--y', `${event.clientY - box.top}px`);
  });
});
