// Shared static routes. Navigation remains ordinary links, including without JS.
export const siteOrigin = 'https://dhiraj-mishra-advisory.one92843.chatgpt.site';
export const pageForPath = (path = '/') => /^\/services(?:\/|\/index\.html)?$/.test(path) ? 'services' : 'home';
export const isServiceAnchor = hash => ['#services', '#proof', '#personio', '#engage'].includes(hash) || hash.startsWith('#result-');
export const serviceHref = href => href === '#services' ? '/services/' : isServiceAnchor(href) ? '/services/' + href : href;
export function legacyDestination(path, hash, search = '') {
  return (path === '/' || path === '/index.html') && isServiceAnchor(hash) ? '/services/' + search + hash : null;
}
export const legacyRouteScript = `(()=>{const go=()=>{const p=location.pathname,h=location.hash;if((p==='/'||p==='/index.html')&&(['#services','#proof','#personio','#engage'].includes(h)||h.startsWith('#result-')))location.replace('/services/'+location.search+h)};go();addEventListener('hashchange',go)})()`;
export const pageMetadata = {
  home: { title: 'Dhiraj Mishra — Lead-to-Cash Advisory | LetsAimIt', description: 'Independent Lead-to-Cash advisor. 19 years building GTM, pricing, CPQ, billing and integration systems at Salesforce, Slack, DocuSign, Intuit and Pebl.', path: '/' },
  services: { title: 'Services & Results — Dhiraj Mishra | LetsAimIt', description: 'Explore Dhiraj Mishra’s pricing, quoting, billing and integration services, measured results, Personio engagement and four ways to work together.', path: '/services/' },
};
