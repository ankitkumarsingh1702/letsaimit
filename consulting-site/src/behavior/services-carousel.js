const activeCarousels = new WeakMap();
const noop = () => {};
const edgeTolerance = 2;
const rotationDelay = 6000;

export function initializeServicesCarousel() {
  if (typeof document === 'undefined') return noop;
  const root = document.querySelector('#services [data-service-carousel]');
  if (!root) return noop;
  activeCarousels.get(root)?.();

  const track = root.querySelector('.services-track');
  const cards = track ? Array.from(track.querySelectorAll('[data-service-group]')) : [];
  const view = root.ownerDocument.defaultView;
  if (!track || !cards.length || !view) return noop;

  const jumps = Array.from(root.querySelectorAll('[data-service-jump]'));
  const previous = root.querySelector('[data-service-prev]');
  const next = root.querySelector('[data-service-next]');
  const arrows = root.querySelector('.services-arrows');
  const rotation = root.querySelector('[data-service-rotation]');
  const arrowsWereHidden = arrows?.hidden;
  const reducedMotion = view.matchMedia?.('(prefers-reduced-motion: reduce)');
  const removeListeners = [];
  let observer;
  let visibilityObserver;
  let frame = null;
  let rotationTimer = null;
  let rotationEnabled = true;
  let pointerInside = root.matches(':hover');
  let focusInside = root.contains(root.ownerDocument.activeElement);
  let touching = false;
  let inView = true;
  let disposed = false;
  let geometryDirty = true;
  let maximum = 0;
  let positions = [];
  let requestedPosition = null;

  const clamp = value => Math.max(0, Math.min(maximum, value));
  const listen = (node, type, listener, options) => {
    if (!node) return;
    node.addEventListener(type, listener, options);
    removeListeners.push(() => node.removeEventListener(type, listener, options));
  };

  function canRotate() {
    return !disposed && rotationEnabled && !reducedMotion?.matches &&
      !pointerInside && !focusInside && !touching && inView &&
      !root.ownerDocument.hidden && maximum > edgeTolerance;
  }

  function syncRotation() {
    if (disposed) return;
    const running = canRotate();
    root.dataset.autoplayState = running ? 'playing' : 'paused';
    if (rotation) {
      rotation.textContent = rotationEnabled ? 'Pause autoplay' : 'Resume autoplay';
      rotation.disabled = Boolean(reducedMotion?.matches);
      if (reducedMotion?.matches) rotation.title = 'Autoplay paused by reduced motion preference';
      else rotation.removeAttribute('title');
    }
    if (!running) {
      if (rotationTimer !== null) view.clearTimeout(rotationTimer);
      rotationTimer = null;
      return;
    }
    if (rotationTimer !== null) return;
    rotationTimer = view.setTimeout(() => {
      rotationTimer = null;
      if (canRotate()) {
        if (geometryDirty) measure();
        const left = requestedPosition ?? clamp(track.scrollLeft);
        if (maximum - left <= edgeTolerance) moveTo(0);
        else step(1);
      }
      syncRotation();
    }, rotationDelay);
  }

  function measure() {
    maximum = Math.max(0, track.scrollWidth - track.clientWidth);
    const trackLeft = track.getBoundingClientRect().left + track.clientLeft;
    const scrollLeft = track.scrollLeft;
    const padding = parseFloat(view.getComputedStyle(track).scrollPaddingLeft) || 0;
    positions = cards.map(card => {
      const margin = parseFloat(view.getComputedStyle(card).scrollMarginLeft) || 0;
      return clamp(card.getBoundingClientRect().left - trackLeft + scrollLeft - padding - margin);
    });
    geometryDirty = false;
  }

  function update() {
    const left = clamp(track.scrollLeft);
    const atEnd = maximum - left <= edgeTolerance;
    if (previous) previous.disabled = left <= edgeTolerance;
    if (next) next.disabled = atEnd;

    let nearest = 0;
    positions.forEach((position, index) => {
      if (Math.abs(position - left) < Math.abs(positions[nearest] - left)) nearest = index;
    });
    // The last group's first card can sit slightly right of the clamped end.
    if (atEnd && maximum > edgeTolerance) nearest = cards.length - 1;
    const group = cards[nearest].dataset.serviceGroup;
    root.dataset.activeGroup = group;
    jumps.forEach(link => link.setAttribute('aria-current', String(link.dataset.serviceJump === group)));
    if (requestedPosition !== null && Math.abs(left - requestedPosition) <= edgeTolerance) {
      requestedPosition = null;
    }
    syncRotation();
  }

  function schedule() {
    if (disposed || frame !== null) return;
    frame = view.requestAnimationFrame(() => {
      frame = null;
      if (disposed) return;
      if (geometryDirty) measure();
      update();
    });
  }

  function refreshGeometry() {
    geometryDirty = true;
    requestedPosition = null;
    schedule();
  }

  function moveTo(position) {
    if (geometryDirty) measure();
    requestedPosition = clamp(position);
    if (typeof track.scrollTo === 'function') {
      try {
        track.scrollTo({ left: requestedPosition, behavior: reducedMotion?.matches ? 'auto' : 'smooth' });
      } catch {
        track.scrollLeft = requestedPosition;
      }
    } else {
      track.scrollLeft = requestedPosition;
    }
    schedule();
  }

  function step(direction) {
    if (geometryDirty) measure();
    const left = requestedPosition ?? clamp(track.scrollLeft);
    const ordered = direction > 0 ? positions : [...positions].reverse();
    const adjacent = ordered.find(position => direction * (position - left) > edgeTolerance);
    moveTo(adjacent ?? (direction > 0 ? maximum : 0));
  }

  jumps.forEach(link => {
    const index = cards.findIndex(card => card.dataset.serviceGroup === link.dataset.serviceJump);
    if (index < 0) return;
    listen(link, 'click', event => {
      event.preventDefault();
      if (geometryDirty) measure();
      moveTo(positions[index]);
    });
  });
  listen(previous, 'click', () => step(-1));
  listen(next, 'click', () => step(1));
  listen(rotation, 'click', () => {
    rotationEnabled = !rotationEnabled;
    syncRotation();
  });
  listen(root, 'pointerenter', event => {
    if (event.pointerType === 'touch') return;
    pointerInside = true;
    syncRotation();
  });
  listen(root, 'pointerleave', event => {
    if (event.pointerType === 'touch') return;
    pointerInside = false;
    syncRotation();
  });
  listen(root, 'pointerdown', event => {
    if (event.pointerType !== 'touch') return;
    touching = true;
    syncRotation();
  });
  const releaseTouch = () => { touching = false; syncRotation(); };
  listen(view, 'pointerup', releaseTouch);
  listen(view, 'pointercancel', releaseTouch);
  listen(root, 'focusin', () => { focusInside = true; syncRotation(); });
  listen(root, 'focusout', event => {
    focusInside = root.contains(event.relatedTarget);
    syncRotation();
  });
  listen(root.ownerDocument, 'visibilitychange', syncRotation);
  listen(reducedMotion, 'change', syncRotation);
  listen(track, 'keydown', event => {
    if (event.target !== track || event.altKey || event.ctrlKey || event.metaKey) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'ArrowLeft') step(-1);
    else if (event.key === 'ArrowRight') step(1);
    else {
      if (geometryDirty) measure();
      moveTo(event.key === 'Home' ? 0 : maximum);
    }
  });
  listen(track, 'scroll', schedule, { passive: true });
  const clearRequest = () => { requestedPosition = null; };
  // Manual input or link focus takes over from an unfinished smooth scroll.
  ['wheel', 'pointerdown', 'touchstart', 'focusin', 'scrollend'].forEach(type => {
    listen(track, type, clearRequest, { passive: true });
  });
  listen(track, 'load', refreshGeometry, true);
  listen(view, 'resize', refreshGeometry, { passive: true });
  if (typeof view.ResizeObserver === 'function') {
    observer = new view.ResizeObserver(refreshGeometry);
    observer.observe(track);
    cards.forEach(card => observer.observe(card));
  }
  if (typeof view.IntersectionObserver === 'function') {
    visibilityObserver = new view.IntersectionObserver(entries => {
      inView = entries[0]?.isIntersecting ?? false;
      syncRotation();
    });
    visibilityObserver.observe(root);
  }

  function cleanup() {
    if (disposed) return;
    disposed = true;
    removeListeners.forEach(remove => remove());
    observer?.disconnect();
    visibilityObserver?.disconnect();
    if (rotationTimer !== null) view.clearTimeout(rotationTimer);
    rotationTimer = null;
    if (frame !== null) view.cancelAnimationFrame(frame);
    frame = null;
    if (arrows) arrows.hidden = arrowsWereHidden;
    root.removeAttribute('data-carousel-ready');
    root.removeAttribute('data-autoplay-state');
    if (rotation) {
      rotation.textContent = 'Pause autoplay';
      rotation.disabled = false;
      rotation.removeAttribute('title');
    }
    if (activeCarousels.get(root) === cleanup) activeCarousels.delete(root);
  }

  measure();
  update();
  root.setAttribute('data-carousel-ready', '');
  if (arrows) arrows.hidden = false;
  activeCarousels.set(root, cleanup);
  return cleanup;
}
