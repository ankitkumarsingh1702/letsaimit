// Read-only layout snapshot; call after fonts and images settle in the supplied document.
export function measureContactLayout(doc, requested = {}) {
  const win = doc.defaultView, root = doc.documentElement, tolerance = 1;
  const q = (selector, scope = doc) => scope?.querySelector(selector) || null;
  const all = (selector, scope = doc) => [...(scope?.querySelectorAll(selector) || [])];
  const css = element => element ? win.getComputedStyle(element) : null;
  const px = (element, property) => parseFloat(css(element)?.[property]) || 0;
  const near = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tolerance;
  const box = element => {
    if (!element) return null;
    const r = element.getBoundingClientRect();
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
  };
  const visible = element => {
    if (!element || !element.getClientRects().length) return false;
    for (let node = element; node; node = node.parentElement) {
      const s = css(node);
      if (node.hidden || node.inert || node.getAttribute('aria-hidden') === 'true' ||
          s.display === 'none' || s.visibility !== 'visible' || s.contentVisibility === 'hidden' || Number(s.opacity) === 0) return false;
      if (node.tagName === 'DETAILS' && !node.open) return false;
    }
    const r = box(element);
    return r.width > 0 && r.height > 0;
  };
  const contact = q('#contact'), surface = q('.contact-surface', contact), form = q('#contact-form', contact);
  const heading = q('#contact-title', contact), titleBand = q('.editorial-title-band', heading) || heading;
  const footer = q('.site-footer .footer-sheet'), submit = q('.form-submit', form), status = q('#form-status', form);
  const direct = q('.contact-direct', contact), copy = q('.copy-email', direct), links = all('a', direct);
  const specs = [['name', 'Name'], ['company', 'Company'], ['email', 'Work email'], ['message', 'How can I help?']];
  const fields = specs.map(([name]) => q('[name="' + name + '"]', form));
  const labels = fields.map(field => field?.labels?.[0] || field?.closest('label') || null);
  const labelText = (label, field) => [...(label?.childNodes || [])].filter(node => node !== field)
    .map(node => node.textContent).join('').replace(/\s+/g, ' ').trim();
  const inFlow = element => {
    if (!element || !surface?.contains(element)) return false;
    for (let node = element; node && node !== surface; node = node.parentElement) {
      const s = css(node);
      if (['absolute', 'fixed'].includes(s.position) || s.cssFloat !== 'none') return false;
    }
    return true;
  };
  const containsBox = (outer, inner) => !!outer && !!inner && inner.left >= outer.left - tolerance &&
    inner.right <= outer.right + tolerance && inner.top >= outer.top - tolerance && inner.bottom <= outer.bottom + tolerance;
  const font = element => ({ size: px(element, 'fontSize'), family: css(element)?.fontFamily || '',
    weight: css(element)?.fontWeight || '', lineHeight: px(element, 'lineHeight'), align: css(element)?.textAlign || '' });
  const firstFamily = value => value.split(',')[0].replace(/["']/g, '').trim().toLowerCase();
  const keyed = values => Object.fromEntries(specs.map(([name], index) => [name, values[index]]));
  const boxes = { contact: box(contact), surface: box(surface), heading: box(heading), title: box(titleBand), footer: box(footer),
    fields: keyed(fields.map(box)), labels: keyed(labels.map(box)), submit: box(submit), copy: box(copy), links: links.map(box) };
  const type = { body: font(doc.body), heading: font(heading), fields: keyed(fields.map(font)), labels: keyed(labels.map(font)),
    submit: font(submit), status: font(status), links: links.map(font), fontStatus: doc.fonts?.status || 'unavailable' };
  const rootFont = px(root, 'fontSize'), theme = root.dataset.theme || 'light';
  const contactAvailable = Math.max(0, (boxes.contact?.width || 0) - px(contact, 'paddingLeft') - px(contact, 'paddingRight') -
    px(contact, 'borderLeftWidth') - px(contact, 'borderRightWidth'));
  const a = boxes.labels.name, b = boxes.labels.company, expectedColumns = contactAvailable > 34 * rootFont ? 2 : 1;
  const columns = a && b && near(a.top, b.top) && b.left >= a.right - tolerance ? 2 :
    a && b && b.top >= a.bottom - tolerance && near(a.left, b.left) ? 1 : 0;
  const mail = links.find(link => link.getAttribute('href')?.startsWith('mailto:'));
  const linkedin = links.find(link => link.textContent.trim() === 'LinkedIn');
  const email = requested.email || 'dhirajkmishra184@gmail.com';
  const profile = requested.linkedin || 'https://www.linkedin.com/in/dhiraj-mishra-20274717';
  const logos = all('img', linkedin).map(img => ({ variant: img.classList.contains('brand-variant-dark') ? 'dark' : 'light',
    src: img.getAttribute('src'), visible: visible(img), complete: img.complete,
    naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight, box: box(img) }));
  // The inherited section rule deliberately reaches outside the rail; inspect content containers separately.
  const localNodes = [surface, form, q('fieldset', form), q('.form-two', form), direct, ...labels].filter(Boolean);
  const localOverflow = localNodes.filter(node => node.scrollWidth > node.clientWidth + tolerance)
    .map(node => ({ element: node.id || node.className || node.tagName, extra: node.scrollWidth - node.clientWidth }));
  const pageWidth = Math.max(root.scrollWidth, doc.body?.scrollWidth || 0), viewportWidth = root.clientWidth;
  const actual = { width: win.innerWidth, height: win.innerHeight, rootFont, theme, contactAvailable,
    breakpoint: 34 * rootFont, expectedColumns, columns, fieldCount: all('input, textarea, select', form).length,
    labels: keyed(labels.map((label, index) => labelText(label, fields[index]))),
    mailHref: mail?.getAttribute('href') || '', linkedinHref: linkedin?.getAttribute('href') || '',
    copyEmail: copy?.dataset.email || '', logos, localOverflow, pageWidth, viewportWidth,
    contactScrollOverflow: contact ? contact.scrollWidth - contact.clientWidth : null };
  const atLeast = (r, width, height) => !!r && r.width >= width - tolerance && r.height >= height - tolerance;
  const center = r => r ? (r.left + r.right) / 2 : NaN;
  const brand = firstFamily(type.body.family);
  const brandTypes = [type.heading, type.submit, type.status, ...Object.values(type.fields), ...Object.values(type.labels), ...type.links];
  const checks = {
    requestedWidth: requested.width == null || near(actual.width, Number(requested.width)),
    requestedRootFont: requested.rootFont == null || near(rootFont, Number(requested.rootFont)),
    requestedTheme: requested.theme == null || theme === requested.theme,
    fourFields: actual.fieldCount === 4 && fields.every(Boolean),
    fieldsVisible: fields.every(visible) && labels.every(visible),
    fieldsInFlow: fields.every(inFlow) && labels.every(inFlow),
    fieldsWithinSurface: [...Object.values(boxes.fields), ...Object.values(boxes.labels)].every(r => containsBox(boxes.surface, r)),
    exactLabels: specs.every(([name, text]) => actual.labels[name] === text),
    fieldFont16Scaled: fields.every(field => field && near(px(field, 'fontSize'), rootFont)),
    labelFont14Scaled: labels.every(label => label && near(px(label, 'fontSize'), rootFont * 14 / 16)),
    inputMinimum48: fields.slice(0, 3).every(field => atLeast(box(field), 1, 48)),
    textareaMinimum136: atLeast(boxes.fields.message, 1, 136),
    responsiveColumns: columns === expectedColumns && near(a?.width, b?.width),
    headingCentered: visible(heading) && type.heading.align === 'center' && near(center(boxes.title), center(boxes.surface)),
    outerAlignment: !!boxes.footer && near(boxes.contact?.left, boxes.footer.left) && near(boxes.contact?.right, boxes.footer.right) &&
      near(boxes.surface?.left, boxes.contact?.left) && near(boxes.surface?.right, boxes.contact?.right),
    sameBrandFamily: brand === 'plus jakarta sans' && brandTypes.every(value => firstFamily(value.family) === brand),
    submitSizeAndType: visible(submit) && atLeast(boxes.submit, 44, 48) && near(type.submit.size, rootFont),
    copyTarget44: visible(copy) && atLeast(boxes.copy, 44, 44),
    linkTargets44: links.length === 2 && links.every(link => visible(link) && atLeast(box(link), 44, 44)),
    noLocalHorizontalOverflow: !!contact && localNodes.length > 0 && localOverflow.length === 0 &&
      all('input, textarea, label, button, a', contact).filter(visible).every(node => {
        const r = box(node); return r.left >= boxes.contact.left - tolerance && r.right <= boxes.contact.right + tolerance;
      }),
    noPageHorizontalOverflow: pageWidth <= viewportWidth + tolerance,
    correctMailLink: actual.mailHref === 'mailto:' + email && actual.copyEmail === email && mail?.textContent.trim() === 'Email',
    correctLinkedInLink: actual.linkedinHref === profile && !!linkedin?.relList.contains('me'),
    themeLogoVisibility: logos.length === 2 && logos.every(logo => logo.visible === (logo.variant === theme)),
    logosLoaded: logos.length === 2 && logos.every(logo => logo.complete && logo.naturalWidth > 0 && logo.naturalHeight > 0),
    logoAssetsAndSize: logos.length === 2 && logos.every(logo => logo.src === (logo.variant === 'dark' ?
      '/assets/brands/linkedin-white.png' : '/assets/brands/linkedin.svg') && (!logo.visible || (near(logo.box.width, 18) && near(logo.box.height, 18))))
  };
  return { requested: { ...requested }, actual, checks, issues: Object.keys(checks).filter(name => !checks[name]), boxes, type };
}
