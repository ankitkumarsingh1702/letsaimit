import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import { pageMetadata, siteOrigin, legacyRouteScript } from './gallery/page-navigation.js';

export { App };
const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
export function render(page = 'home') {
  return renderToString(<App page={page} />);
}
export function renderDocument(template, page = 'home') {
  const markup = render(page);
  const meta = pageMetadata[page];
  const preloads = markup.match(/^(?:<link rel="preload"[^>]*\/>)+/)?.[0] || '';
  return template.trimEnd()
    .replace('<html lang="en" data-theme="light">', `<html lang="en" data-theme="light" data-page="${page}">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(meta.title)}</title>`)
    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${siteOrigin + meta.path}">`)
    .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${siteOrigin + meta.path}">`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(meta.description)}">`)
    .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(meta.title)}">`)
    .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(meta.description)}">`)
    .replace('<!--HERO_FONT_PRELOAD-->', page === 'home' ? '<link rel="preload" href="/assets/fonts/archivo-latin-variable.woff2" as="font" type="font/woff2" crossorigin>' : '')
    .replace('<!--LEGACY_ROUTES-->', `<script>${legacyRouteScript}</script>`)
    .replace('</head>', `${preloads}</head>`)
    .replace('<!--APP_HTML-->', markup.slice(preloads.length));
}
