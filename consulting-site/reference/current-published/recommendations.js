// Progressive enhancement shared with the React export. All recommendations
// remain available in document order when scripting is absent or unmounted.
export function initializeRecommendations(scope = document) {
  const reader = scope.querySelector('[data-recommendation-reader]');
  if (!reader || reader.hasAttribute('data-rec-enhanced')) return () => {};
  const stage = reader.querySelector('[data-rec-stage]');
  const quotes = [...stage.querySelectorAll('.rec-quote')];
  const selectors = reader.querySelector('[data-rec-selectors]');
  const choices = [...selectors.querySelectorAll('[data-rec-index]')];
  const previous = reader.querySelector('[data-rec-previous]');
  const next = reader.querySelector('[data-rec-next]');
  const position = reader.querySelector('[data-rec-position]');
  if (!quotes.length || quotes.length !== choices.length) return () => {};
  let index = 0;
  const removers = [];
  const listen = (target, type, handler) => {
    target.addEventListener(type, handler);
    removers.push(() => target.removeEventListener(type, handler));
  };

  function select(nextIndex, moveFocus = false) {
    index = (nextIndex + quotes.length) % quotes.length;
    const group = Math.floor(index / 3);
    // Move focus before concealing a selector at a group boundary.
    choices[index].hidden = false;
    choices[index].setAttribute('aria-hidden', 'false');
    choices[index].removeAttribute('inert');
    if (moveFocus) choices[index].focus({ preventScroll: true });
    choices.forEach((choice, i) => {
      const outsideGroup = Math.floor(i / 3) !== group;
      choice.setAttribute('aria-hidden', String(outsideGroup));
      choice.toggleAttribute('inert', outsideGroup);
      choice.setAttribute('aria-pressed', String(i === index));
    });
    quotes.forEach((quote, i) => {
      quote.setAttribute('aria-hidden', String(i !== index));
      quote.toggleAttribute('inert', i !== index);
    });
    position.textContent = `${index + 1} of ${quotes.length}`;
    position.setAttribute('aria-label', `Recommendation ${index + 1} of ${quotes.length}`);
  }

  choices.forEach((choice, i) => {
    listen(choice, 'click', () => select(i));
    listen(choice, 'keydown', event => {
      const target = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: quotes.length - 1 }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      select(target, true);
    });
  });
  listen(previous, 'click', () => select(index - 1));
  listen(next, 'click', () => select(index + 1));
  select(0);
  selectors.hidden = false;
  previous.hidden = false;
  next.hidden = false;
  position.hidden = false;
  stage.setAttribute('aria-live', 'polite');
  stage.setAttribute('aria-atomic', 'true');
  // Enable the overlap layout only after data, controls and listeners are ready.
  reader.setAttribute('data-rec-enhanced', '');

  return () => {
    const focused = reader.ownerDocument.activeElement;
    if (selectors.contains(focused) || focused === previous || focused === next) {
      reader.querySelector('.rec-link').focus({ preventScroll: true });
    }
    removers.forEach(remove => remove());
    reader.removeAttribute('data-rec-enhanced');
    stage.removeAttribute('aria-live');
    stage.removeAttribute('aria-atomic');
    quotes.forEach(quote => {
      quote.removeAttribute('aria-hidden');
      quote.removeAttribute('inert');
    });
    choices.forEach(choice => {
      choice.hidden = false;
      choice.removeAttribute('aria-hidden');
      choice.removeAttribute('inert');
      choice.setAttribute('aria-pressed', 'false');
    });
    selectors.hidden = true;
    previous.hidden = true;
    next.hidden = true;
    position.hidden = true;
    position.textContent = `1 of ${quotes.length}`;
    position.setAttribute('aria-label', `Recommendation 1 of ${quotes.length}`);
  };
}
