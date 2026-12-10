/* Hallmark slot replacement helper for Overprint image plates. */
(() => {
  window.hallmarkSlots = (map) => {
    for (const [key, value] of Object.entries(map)) {
      const slot = document.querySelector(`[data-slot="${key}"]`);
      if (!slot) continue;
      const img = new Image();
      img.src = typeof value === 'string' ? value : value.src;
      img.alt = (typeof value === 'object' && value.alt) || slot.dataset.alt || '';
      slot.querySelectorAll(':scope > img').forEach((old) => old.remove());
      slot.prepend(img);
    }
  };

  document.querySelectorAll('[data-slot] img').forEach((img) => {
    if (img.complete && !img.naturalWidth) img.remove();
    else img.addEventListener('error', () => img.remove(), { once: true });
  });
})();
