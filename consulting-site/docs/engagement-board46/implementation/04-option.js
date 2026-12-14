function renderEngagementOption(item, index) {
  const tone = ['plum', 'coral', 'violet', 'honey'][index];
  const titleId = `engagement-option-${index + 1}-title`;
  return `<article class="engagement-option" data-engagement-tone="${tone}" aria-labelledby="${titleId}"><h3 id="${titleId}">${esc(item.title)}</h3><div class="engagement-ribbon"><p>${esc(item.description)}</p></div></article>`;
}
