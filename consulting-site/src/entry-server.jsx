import { renderToString } from 'react-dom/server';
import App from './App.jsx';

export { App };
export function render() {
  return renderToString(<App />);
}

export function renderDocument(template) {
  const markup = render();
  // React emits resource hints ahead of a fragment. Keep these nonvisual hints
  // in <head> so the original body has exactly the same element hierarchy.
  const preloads = markup.match(/^(?:<link rel="preload"[^>]*\/>)+/)?.[0] || '';
  return template.trimEnd()
    .replace('</head>', `${preloads}</head>`)
    .replace('<!--APP_HTML-->', markup.slice(preloads.length));
}
