// Native page scrolling opens the photo cluster into a settled, readable field.
// CSS owns the final layout, including the separate phone arrangement.
export function initializePhotoCollage(field = document.querySelector('[data-scroll-collage]')) {
  if (!field) return () => {};
  const photos = Array.from(field.querySelectorAll('.collage-photo'));
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let disposed = false;
  let geometry = [];
  let lastProgress = -1;
  let narrow = false;

  function reset() {
    photos.forEach(photo => {
      photo.style.removeProperty('--motion-x');
      photo.style.removeProperty('--motion-y');
      photo.style.removeProperty('--motion-scale');
    });
    lastProgress = -1;
    delete field.dataset.collageProgress;
  }

  function measure() {
    const width = field.clientWidth;
    const height = field.clientHeight;
    narrow = width < 560;
    geometry = width && height ? photos.map(photo => {
      const style = window.getComputedStyle(photo);
      return {
        photo,
        x: parseFloat(style.left) - width / 2,
        y: parseFloat(style.top) - height / 2,
        primary: photo.classList.contains('collage-conversation')
      };
    }) : [];
    lastProgress = -1;
  }

  function render() {
    frame = 0;
    if (disposed || reducedMotion?.matches || !geometry.length) return;
    const rect = field.getBoundingClientRect();
    const viewport = window.innerHeight;
    if (rect.bottom < -80 || rect.top > viewport + 80) return;
    const progress = Math.max(0, Math.min(1, (viewport - rect.top) / (viewport * .65 + rect.height * .2)));
    if (Math.abs(progress - lastProgress) < .001) return;
    lastProgress = progress;
    const settled = 1 - Math.pow(1 - progress, 3);
    const spread = (narrow ? .70 : .58) + (narrow ? .30 : .42) * settled;
    const angle = (1 - settled) * (narrow ? -.12 : -.2);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    geometry.forEach(({photo, x, y, primary}) => {
      const movedX = (x * cos - y * sin) * spread - x;
      const movedY = (x * sin + y * cos) * spread - y;
      const scale = primary ? .92 + .08 * settled : .76 + .24 * settled;
      photo.style.setProperty('--motion-x', `${movedX.toFixed(2)}px`);
      photo.style.setProperty('--motion-y', `${movedY.toFixed(2)}px`);
      photo.style.setProperty('--motion-scale', scale.toFixed(4));
    });
    field.dataset.collageProgress = progress.toFixed(3);
  }

  function schedule() {
    if (!disposed && !reducedMotion?.matches && !frame) frame = requestAnimationFrame(render);
  }

  function resize() {
    if (disposed || reducedMotion?.matches) return;
    measure();
    schedule();
  }

  function syncMotion() {
    cancelAnimationFrame(frame);
    frame = 0;
    reset();
    field.dataset.collageMotion = reducedMotion?.matches ? 'still' : 'scroll';
    if (!reducedMotion?.matches) resize();
  }

  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', resize, {passive: true});
  reducedMotion?.addEventListener?.('change', syncMotion);
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  observer?.observe(field);
  syncMotion();

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', resize);
    reducedMotion?.removeEventListener?.('change', syncMotion);
    observer?.disconnect();
    reset();
    delete field.dataset.collageMotion;
  };
}
