// Shared static routes. Navigation remains ordinary links, including without JS.
export const siteOrigin = 'https://consulting.letsaimit.com';
export const pageForPath = (path = '/') => /^\/services(?:\/|\/index\.html)?$/.test(path) ? 'services' : 'home';
export const isServiceAnchor = hash => ['#services', '#proof', '#personio', '#engage'].includes(hash) || hash.startsWith('#result-') || hash.startsWith('#service-') || hash.startsWith('#personio-');
export const serviceHref = href => isServiceAnchor(href) ? '/' + href : href;
export function legacyDestination(path, hash, search = '') {
  if (/^\/services(?:\/|\/index\.html)?$/.test(path) && isServiceAnchor(hash)) return '/' + search + hash;
  if ((path === '/' || path === '/index.html') && (hash === '#experience' || hash.startsWith('#career-gallery-'))) return '/services/' + search + hash;
  return null;
}
export const legacyRouteScript = `(()=>{const go=()=>{const p=location.pathname,h=location.hash,q=location.search;if(/^\\/services(?:\\/|\\/index\\.html)?$/.test(p)&&(['#services','#proof','#personio','#engage'].includes(h)||h.startsWith('#result-')||h.startsWith('#service-')||h.startsWith('#personio-')))location.replace('/'+q+h);else if((p==='/'||p==='/index.html')&&(h==='#experience'||h.startsWith('#career-gallery-')))location.replace('/services/'+q+h)};go();addEventListener('hashchange',go)})()`;
export const pageMetadata = {
  home: { title: 'Dhiraj Mishra — Lead-to-Cash Advisory | LetsAimIt', description: 'Independent Lead-to-Cash advisor. 19 years building GTM, pricing, CPQ, billing and integration systems at Salesforce, Slack, DocuSign, Intuit and Pebl.', path: '/' },
  services: { title: 'Work Experience — Dhiraj Mishra | LetsAimIt', description: 'Explore Dhiraj Mishra’s 19 years of enterprise technology and product experience, including roles at Personio, Pebl, Salesforce, DocuSign and Intuit.', path: '/services/' },
};
