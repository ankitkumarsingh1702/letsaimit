import { writeFile, mkdir } from 'node:fs/promises';
import content from './content.js';
import careerRecords from './experience-gallery-data.js';
import { galleryDefinitions, galleryEntry } from './experience-gallery-render.js';
import { revenueSection } from './revenue-notes.js';
import { sectionTitle } from './section-headings.js';
import { servicesSection } from './services.js';
import { resultsSection } from './results.js';
import { recommendationsSection } from './recommendations.js';
import { contactSection } from './contact.js';
const esc=(s='')=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const copy=s=>esc(String(s).replace(/\s*·\s*/g,', '));
const label=s=>copy(String(s).replace(/\.$/,''));
const sectionCopy={
 leaks:{title:'Where revenue gets stuck'},
 results:{title:'Results'},
 testimonials:{title:'What colleagues say',intro:'Recommendations from colleagues in finance, product and program leadership.'}
};
const paths={
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
 work:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12c6 3 12 3 18 0M10 13h4"/>',
 sun:'<circle cx="12" cy="12" r="3.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5l1.5 1.5M5 19l1.5-1.5M17.5 6.5l1.5-1.5"/>',
 moon:'<path d="M20.4 14.1A8.5 8.5 0 0 1 9.9 3.6a8.5 8.5 0 1 0 10.5 10.5Z"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',
 target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6"/>',
 price:'<path d="M3 3h8l10 10-8 8L3 11Z"/><circle cx="7.5" cy="7.5" r="1"/>',
 people:'<circle cx="9" cy="8" r="3"/><path d="M3 21v-2a6 6 0 0 1 12 0v2M17 5a3 3 0 0 1 0 6M18 15a5 5 0 0 1 3 4v2"/>',
 crm:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="9" r="2"/><path d="M5 16a3 3 0 0 1 6 0M14 8h4M14 12h4M14 16h3"/>',
 quote:'<path d="M6 3h9l4 4v14H6Z M15 3v5h4M9 12h7M9 16h5"/>',
 billing:'<path d="M5 3h14v18l-3-2-4 2-4-2-3 2Z M9 7h6M9 11h6M9 15h3"/>',
 migration:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/><path d="M15 5h4v5M5 15v4h5"/>',
 merge:'<path d="M5 4v5c0 4 7 3 7 7v5M19 4v5c0 4-7 3-7 7"/><circle cx="5" cy="3" r="1"/><circle cx="19" cy="3" r="1"/>',
 connect:'<rect x="2" y="7" width="6" height="10" rx="2"/><rect x="16" y="7" width="6" height="10" rx="2"/><path d="M8 10h8M8 14h8"/>',
 search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M7 10h6M10 7v6"/>',
 tools:'<path d="m5 3 4 4-3 3-4-4a6 6 0 0 0 7 8l7 7 4-4-7-7a6 6 0 0 0-8-7Z"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2 6-6 2 2-6Z"/>',
 chain:'<path d="m10 7 2-2a5 5 0 0 1 7 7l-2 2M7 10l-2 2a5 5 0 0 0 7 7l2-2M9 15l6-6"/>'
};
const icon=n=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[n]||paths.work}</svg>`;
const mark=`<span class="detail-mark" aria-hidden="true">${icon('plus')}</span>`;
const brands={Salesforce:'/assets/brands/salesforce-original.svg',Slack:'/assets/brands/slack-original.svg',DocuSign:'/assets/brands/docusign.png',Intuit:'/assets/brands/intuit.png',Pebl:'/assets/brands/pebl.png',LetsAimIt:'/assets/letsaimit-favicon.svg'};
const brand=(n,cls='')=>`<span class="brand-chip ${cls}">${brands[n]?`<img src="${brands[n]}" alt="" width="20" height="20" loading="lazy">`:''}<span>${esc(n)}</span></span>`;
const workFlows={"partners":[["quote","Price book"],["price","Discount rules"],["billing","Order ready"]],"migration":[["quote","Slack contracts"],["search","Data checks"],["billing","Salesforce Billing"]],"quoting":[["crm","Choose products"],["price","Apply pricing"],["quote","Create quote"]]};
const workScene=kind=>`<div class="work-scene" aria-hidden="true"><img class="work-device-art" src="/assets/work-strip/workflow-laptop.webp" alt="" width="1254" height="1254" loading="lazy" decoding="async"><div class="work-screen">${workFlows[kind].map(([glyph,text],i)=>`<div class="workflow-step${i===2?' workflow-step--ready':''}">${icon(glyph)}<span>${esc(text)}</span></div>`).join('')}</div></div>`;
const head=(id,key)=>`<header class="section-heading">${sectionTitle(id)}${sectionCopy[key].intro?`<p>${esc(sectionCopy[key].intro)}</p>`:''}</header>`;
const titles=['Slack, on one billing platform.','Partner orders, without the wait.','Quoting, in the hands of sales.','A simpler path to signature.','Complex deals, connected.','Reconciliation, with time back.'];
const workMedia=(type,small=false)=>{
 const data=type==='migration'?{img:'migration-art',logo:'Salesforce',secondary:'Slack',title:'One billing platform.',value:'$1.7B migrated',context:'Salesforce · Slack migration'}:type==='partners'?{img:'quote-art',logo:'DocuSign',title:'From days to minutes.',value:'3 days → <1 hr',context:'DocuSign · Partner orders'}:{img:'quote-art',logo:'Pebl',title:'Less waiting. More quoting.',value:'50% faster',context:'Pebl · Time-to-quote'};
 return `<div class="work-media ${type}${small?' compact-media':''}"><img class="work-art" src="/assets/v3/${data.img}.webp" alt="" width="1536" height="1024" loading="lazy"><div class="work-art-copy"><div class="work-brands">${brand(data.logo)}${data.secondary?brand(data.secondary):''}</div><p>${label(type==='quoting'?'Faster quoting':data.title)}</p><strong>${esc(data.value)}</strong></div></div>`;
};
const quoteBrands=['Pebl','Salesforce','Slack','DocuSign','DocuSign','Intuit'];
const quote=(t,i)=>`<figure class="quote"><blockquote><p>“${esc(t.quote)}”</p></blockquote><figcaption><span><strong>${esc(t.name)}</strong><span>${copy(t.role)}</span></span></figcaption></figure>`;
const html=`<!doctype html>
<html lang="en" data-theme="light"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#FAF6F0"><meta name="color-scheme" content="light dark">
<title>Dhiraj Mishra — Lead-to-Cash Advisory | LetsAimIt</title>
<link rel="canonical" href="https://dhiraj-mishra-advisory.one92843.chatgpt.site/"><meta property="og:url" content="https://dhiraj-mishra-advisory.one92843.chatgpt.site/"><meta name="twitter:card" content="summary_large_image">
<meta name="description" content="Independent Lead-to-Cash advisor. 19 years building GTM, pricing, CPQ, billing and integration systems at Salesforce, Slack, DocuSign, Intuit and Pebl.">
<meta property="og:title" content="Dhiraj Mishra — Lead-to-Cash Advisory"><meta property="og:description" content="Lead-to-Cash, fixed by someone who has run it. Independent advisory through LetsAimIt."><meta property="og:type" content="website"><meta property="og:image" content="https://dhiraj-mishra-advisory.one92843.chatgpt.site/assets/v3/migration-art.webp">
<link rel="icon" href="/assets/letsaimit-favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/plus-jakarta-sans-variable.woff2" as="font" type="font/woff2" crossorigin>
<script>(()=>{let saved;try{saved=localStorage.getItem('letsaimit-appearance')}catch{}const theme=saved==='dark'||saved==='light'?saved:(window.matchMedia?.('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=theme;document.querySelector('meta[name="theme-color"]').content=theme==='dark'?'#241F23':'#FAF6F0'})()</script>
<link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/editorial.css"><link rel="stylesheet" href="/experience-editorial.css"><link rel="stylesheet" href="/experience-gallery.css"><link rel="stylesheet" href="/revenue-notes.css"><link rel="stylesheet" href="/section-headings.css"><link rel="stylesheet" href="/services-editorial.css"><link rel="stylesheet" href="/results-editorial.css"><link rel="stylesheet" href="/recommendations-editorial.css"><link rel="stylesheet" href="/contact-editorial.css"><script type="module" src="/app.js"></script>
</head><body><a class="skip-link" href="#main">Skip to content</a>
<div class="paper" id="top">
<header class="site-header">
<div class="header-bar">
<a class="header-wordmark" href="#top" aria-label="Dhiraj Mishra — home"><span>Dhiraj</span> <span>Mishra</span></a>
<div class="header-controls">
<a class="header-ribbon" href="#contact" aria-label="Talk to Dhiraj"><span>Talk</span><span class="ribbon-joining-word">to</span><span>Dhiraj</span></a>
<details class="header-menu">
<summary class="menu-toggle" aria-label="Navigation menu" aria-controls="header-menu-panel"><span class="menu-lines" aria-hidden="true"><span></span><span></span><span></span></span></summary>
<nav class="header-menu-panel" id="header-menu-panel" aria-label="Main navigation">
<div class="header-menu-links"><a href="#services">Services</a><a href="#proof">Results</a><a href="#experience">Experience</a><a href="#contact">Contact</a></div>
<div class="header-menu-tools"><a class="header-linkedin" href="${esc(content.contact.linkedin)}"><img src="/assets/brands/linkedin.svg" alt="" width="18" height="18">LinkedIn</a><button class="theme-toggle header-theme" aria-label="Switch to dark appearance" title="Change appearance" type="button"><span class="sun-icon">${icon('sun')}</span><span class="moon-icon">${icon('moon')}</span><span>Appearance</span></button></div>
</nav>
</details>
</div>
</div>
</header>
<main id="main" tabindex="-1">
<section class="hero reading" aria-labelledby="hero-title">
<img class="hero-portrait" src="/assets/dhiraj-profile-476b6bb5.jpg" alt="Dhiraj Mishra" width="80" height="80" fetchpriority="high">
<h1 id="hero-title"><span class="hero-title-label">Independent advisor</span>
<span class="hero-title-line">From first lead</span>
<span class="hero-title-line">to <span class="hero-title-highlight">paid invoice.</span></span></h1>
<p class="hero-description">I’m Dhiraj. I help software companies connect pricing, sales quotes <span class="hero-copy-ending">and billing.</span></p>
<div class="hero-actions">
<div class="hero-action-links">
<a class="button hero-cta hero-action hero-action--primary" href="#contact"><span class="hero-action-label">Let’s talk</span><span class="hero-action-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" focusable="false"><path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a>
<a class="hero-services-link hero-action hero-action--secondary" href="#services"><span class="hero-action-label">Services</span><span class="hero-action-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" focusable="false"><path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a>
</div>
</div>
</section>
<div class="work-strip" role="region" aria-label="Concept artwork illustrating selected advisory work" tabindex="0"><div class="work-track">
<a class="strip-frame work-panel work-panel--partners" href="#result-docusign"><div class="work-panel-copy"><div class="work-brands">${brand('DocuSign')}</div><h2 class="work-panel-title"><span>Partner orders</span><span>in less time</span></h2><strong class="work-panel-metric">3 days → &lt;1 hr</strong><p class="work-panel-context">Average partner order cycle</p></div>${workScene('partners')}</a>
<a class="strip-frame work-panel work-panel--migration" href="#result-salesforce"><div class="work-panel-copy"><div class="work-brands">${brand('Salesforce')}${brand('Slack')}</div><h2 class="work-panel-title"><span>Billing on</span><span>one platform</span></h2><strong class="work-panel-metric">$1.7B migrated</strong><p class="work-panel-context">Slack invoice contracts</p></div>${workScene('migration')}</a>
<a class="strip-frame work-panel work-panel--quoting" href="#result-pebl"><div class="work-panel-copy"><div class="work-brands">${brand('Pebl')}</div><h2 class="work-panel-title"><span>Sales quotes</span><span>in less time</span></h2><strong class="work-panel-metric">50% faster</strong><p class="work-panel-context">Time to quote</p></div>${workScene('quoting')}</a>
</div></div>
<section class="section reading career" id="experience" aria-labelledby="experience-title">
<header class="section-heading"><h2 id="experience-title">Work <span class="editorial-title-highlight">experience</span></h2></header>
${galleryDefinitions}
<ol class="career-gallery-grid" role="list">${careerRecords.map(galleryEntry).join('')}</ol>
</section>
${revenueSection()}
${servicesSection(content.serviceGroups)}
${resultsSection(content.results, content.personio)}
${recommendationsSection(content.testimonials, content.contact.recommendations, content.sections.testimonials.cta)}
${contactSection(content.contact)}
</main>
<footer class="site-footer reading"><a class="footer-brand" href="https://letsaimit.com/"><img src="/assets/letsaimit-favicon.svg" width="22" height="22" alt="">LetsAimIt</a><nav class="footer-nav" aria-label="Footer navigation"><a href="#services" aria-label="Services — See what I cover">Services</a><a href="#proof">Results</a></nav><div class="social-row"><a class="nav-icon" href="${esc(content.contact.linkedin)}" aria-label="Dhiraj Mishra on LinkedIn"><img src="/assets/brands/linkedin.svg" alt="" width="18" height="18"></a><a class="nav-icon" href="mailto:${esc(content.contact.email)}" aria-label="Email Dhiraj Mishra">${icon('mail')}</a><a class="nav-icon" href="#top" aria-label="Back to top">${icon('home')}</a></div><div class="legal-row"><p>© 2026 Dhiraj Mishra<br>LetsAimIt Private Limited<br>Bengaluru, India</p><button type="button" class="privacy-button">Privacy</button></div></footer>
</div>
<dialog id="privacy-dialog" aria-labelledby="privacy-title"><button class="dialog-close nav-icon" type="button" aria-label="Close privacy information">${icon('close')}</button><h2 id="privacy-title">Privacy</h2><p>This portfolio adds no advertising trackers or analytics. Your appearance choice is saved in your browser.</p><p>The contact form prepares an email draft in your email app. Your message is not submitted to this site. You choose when to send it.</p><p>LinkedIn and your email provider have their own privacy policies.</p></dialog>
<div class="toast" id="toast" role="status"></div>
</body></html>`;
await mkdir('dist/assets',{recursive:true});
await writeFile('dist/index.html',html);
console.log('Built the portfolio with separate sections, simple headings and one shared type schema.');
