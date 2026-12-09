import { writeFile, mkdir } from 'node:fs/promises';
import content from './content.js';
const esc=(s='')=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const copy=s=>esc(String(s).replace(/\s*·\s*/g,', '));
const label=s=>copy(String(s).replace(/\.$/,''));
const sectionCopy={
 about:{title:'About'},
 leaks:{title:'Where revenue gets stuck'},
 services:{title:'Services',intro:'Help with pricing, quoting, billing and the systems that connect them.'},
 results:{title:'Results'},
 engagements:{title:'How we can work together',intro:'We agree the scope, timing and fee for each project.'},
 testimonials:{title:'What colleagues say',intro:'Recommendations from colleagues in finance, product and program leadership.'}
};
const leakCopy=[
 {title:'Quotes take too long',description:'Sales teams wait for approvals, and buyers wait for quotes.'},
 {title:'Pricing is hard to change',description:'Every price or package change needs help from engineering.'},
 {title:'Partners order by email',description:'Partners use separate emails and spreadsheets to place orders.'},
 {title:'Invoices do not match contracts',description:'Contract changes do not reach billing. Finance fixes the differences by hand.'},
 {title:'Data gets lost during a move',description:'Contract history, customer value and tax data can go missing when systems change.'},
 {title:'A merger leaves systems separate',description:'Teams still use different systems, prices and customer records after a merger.'}
];
const engagementCopy=[
 {title:'Review and roadmap',description:'I review your process from lead to payment. You get a clear list of problems and a 90-day plan.'},
 {title:'Implementation support',description:'I work with your team to build quoting, billing or integrations, from requirements to launch.'},
 {title:'Migration and merger support',description:'I plan system moves, check the data and help your team switch over with accurate financial records.'},
 {title:'Ongoing leadership',description:'I help set priorities, manage vendors and guide revenue operations alongside your sales and finance leaders.'}
];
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
const head=(id,key)=>`<header class="section-heading"><h2 id="${id}-title">${esc(sectionCopy[key].title)}</h2>${sectionCopy[key].intro?`<p>${esc(sectionCopy[key].intro)}</p>`:''}</header>`;
const resultsIds=['result-salesforce','result-docusign','result-pebl','result-pebl-self-serve','result-salesforce-automation','result-intuit'];
const titles=['Slack, on one billing platform.','Partner orders, without the wait.','Quoting, in the hands of sales.','A simpler path to signature.','Complex deals, connected.','Reconciliation, with time back.'];
const workMedia=(type,small=false)=>{
 const data=type==='migration'?{img:'migration-art',logo:'Salesforce',secondary:'Slack',title:'One billing platform.',value:'$1.7B migrated',context:'Salesforce · Slack migration'}:type==='partners'?{img:'quote-art',logo:'DocuSign',title:'From days to minutes.',value:'3 days → <1 hr',context:'DocuSign · Partner orders'}:{img:'quote-art',logo:'Pebl',title:'Less waiting. More quoting.',value:'50% faster',context:'Pebl · Time-to-quote'};
 return `<div class="work-media ${type}${small?' compact-media':''}"><img class="work-art" src="/assets/v3/${data.img}.webp" alt="" width="1536" height="1024" loading="lazy"><div class="work-art-copy"><div class="work-brands">${brand(data.logo)}${data.secondary?brand(data.secondary):''}</div><p>${label(type==='quoting'?'Faster quoting':data.title)}</p><strong>${esc(data.value)}</strong></div></div>`;
};
const serviceSummaries=['Pricing, go-to-market and partners','CRM, quoting and billing','Migration, mergers and integrations'];
const services=content.serviceGroups.map((g,i)=>`<details class="service-category" name="service-category"><summary><span><span class="category-title">${esc(g.name)}</span><span class="category-description">${serviceSummaries[i]}</span></span>${mark}</summary><div class="category-content">${g.services.map(s=>`<div class="service-scope"><h3>${esc(s.title)}</h3><ul role="list">${s.bullets.map(b=>`<li>${esc(b)}</li>`).join('')}</ul></div>`).join('')}</div></details>`).join('');
const quoteBrands=['Pebl','Salesforce','Slack','DocuSign','DocuSign','Intuit'];
const quote=(t,i)=>`<figure class="quote"><blockquote><p>“${esc(t.quote)}”</p></blockquote><figcaption><span><strong>${esc(t.name)}</strong><span>${copy(t.role)}</span></span></figcaption></figure>`;
const careerRow=t=>`<li><span class="career-period">${esc(t.period)}</span><div><p class="career-role">${copy(t.role)}</p><p class="career-detail">${esc(t.detail)}</p></div></li>`;
const resultRow=(r,i)=>`<article class="outcome" id="${resultsIds[i]}"><header><span class="meta">${esc(r.attribution.split(' · ')[0])}</span><h3>${esc(r.metric)}</h3></header><p>${esc(r.description)}</p></article>`;
const html=`<!doctype html>
<html lang="en" data-theme="light"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#e9e9e8"><meta name="color-scheme" content="light dark">
<title>Dhiraj Mishra — Lead-to-Cash Advisory | LetsAimIt</title>
<link rel="canonical" href="https://dhiraj-mishra-advisory.one92843.chatgpt.site/"><meta property="og:url" content="https://dhiraj-mishra-advisory.one92843.chatgpt.site/"><meta name="twitter:card" content="summary_large_image">
<meta name="description" content="Independent Lead-to-Cash advisor. 19 years building GTM, pricing, CPQ, billing and integration systems at Salesforce, Slack, DocuSign, Intuit and Pebl.">
<meta property="og:title" content="Dhiraj Mishra — Lead-to-Cash Advisory"><meta property="og:description" content="Lead-to-Cash, fixed by someone who has run it. Independent advisory through LetsAimIt."><meta property="og:type" content="website"><meta property="og:image" content="https://dhiraj-mishra-advisory.one92843.chatgpt.site/assets/v3/migration-art.webp">
<link rel="icon" href="/assets/letsaimit-favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/plus-jakarta-sans-variable.woff2" as="font" type="font/woff2" crossorigin>
<script>try{document.documentElement.dataset.theme=localStorage.getItem('letsaimit-appearance')==='dark'?'dark':'light'}catch{}</script>
<link rel="stylesheet" href="/style.css"><script type="module" src="/app.js"></script>
</head><body><a class="skip-link" href="#main">Skip to content</a>
<div class="paper" id="top">
<header class="site-header"><nav class="top-nav" aria-label="Main navigation">
<a class="nav-icon" href="#top" aria-label="Home" title="Home">${icon('home')}</a>
<a class="nav-icon" href="#proof" aria-label="Selected work" title="Selected work">${icon('work')}</a>
<a class="nav-icon" href="${esc(content.contact.linkedin)}" aria-label="Dhiraj Mishra on LinkedIn" title="LinkedIn"><img src="/assets/brands/linkedin.svg" alt="" width="19" height="19"></a>
<button class="theme-toggle nav-icon" aria-label="Switch to dark appearance" title="Change appearance" type="button"><span class="sun-icon">${icon('sun')}</span><span class="moon-icon">${icon('moon')}</span></button>
<a class="button nav-cta" href="#contact">Let’s talk</a>
</nav></header>
<main id="main" tabindex="-1">
<section class="hero reading" aria-labelledby="hero-title">
<img class="hero-portrait" src="/assets/v3/dhiraj-portrait.webp" alt="Dhiraj Mishra" width="80" height="80" fetchpriority="high">
<h1 id="hero-title">Hi, I’m Dhiraj<br>Lead-to-Cash advisor</h1>
<p class="hero-description">I help SaaS teams make pricing, quoting and billing work together.</p>
<div class="hero-actions"><a class="button" href="#contact">Let’s talk</a><span class="location-note">Based in Bengaluru</span></div>
</section>
<div class="work-strip" role="region" aria-label="Concept artwork illustrating selected advisory work" tabindex="0"><div class="work-track">
<a class="strip-frame" href="#result-docusign" aria-label="DocuSign partner orders, from 3 days to under 1 hour">${workMedia('partners',true)}<span>DocuSign partner orders</span></a>
<a class="strip-frame" href="#result-salesforce" aria-label="Salesforce and Slack migration, $1.7 billion of invoice contracts migrated">${workMedia('migration',true)}<span>Salesforce and Slack migration</span></a>
<a class="strip-frame" href="#result-pebl" aria-label="Pebl instant quoting, 50% faster time-to-quote">${workMedia('quoting',true)}<span>Pebl instant quoting</span></a>
</div></div>
<div class="reading built-at"><p class="eyebrow">${esc(content.hero.companiesLabel)}</p><div>${['Salesforce','Slack','DocuSign','Intuit','Pebl'].map(n=>brand(n)).join('')}</div><div class="other-companies">${['Personio','Cisco Webex','Rackspace','Korea Telecom'].map(n=>`<span>${n}</span>`).join('')}</div></div>
<section class="section reading about-section" id="about" aria-labelledby="about-title">
${head('about','about')}
<div class="about-intro"><p>I help SaaS teams connect sales, pricing, quoting and billing. I bring 19 years of experience, including 12 years in the US.</p><p>I now advise through LetsAimIt from Bengaluru. I work with US, European and Indian teams.</p></div>
<div class="photo-pair" aria-label="Dhiraj coaching through LetsAimIt">
<figure class="photo-print print-one"><img src="/assets/v3/dhiraj-coaching.webp" alt="Dhiraj talking with a young goalkeeper before a game in Frisco, Texas" width="1440" height="1080" loading="lazy"><figcaption>Before the game</figcaption></figure>
<figure class="photo-print print-two"><img src="/assets/v3/dhiraj-strategy.webp" alt="Dhiraj explaining a game to his young players in Frisco, Texas" width="1024" height="768" loading="lazy"><figcaption>Planning with the team</figcaption></figure>
</div>
<p class="photo-source"><a href="https://letsaimit.com/coach/">Coaching with LetsAimIt</a></p>
</section>
<section class="section reading career" id="experience" aria-labelledby="experience-title">
<header class="section-heading"><h2 id="experience-title">Work experience</h2></header>
<ol class="career-list" role="list">${content.about.timeline.slice(0,3).map(careerRow).join('')}</ol><details class="full-detail"><summary><span class="when-closed">Earlier roles, 2007–2021</span><span class="when-open">Hide earlier roles</span>${mark}</summary><ol class="career-list" role="list">${content.about.timeline.slice(3).map((t,i)=>careerRow(t,i+3)).join('')}</ol></details>
</section>
<section class="section reading" id="leaks" aria-labelledby="leaks-title">
${head('leaks','leaks')}
<div class="leak-list">${leakCopy.map(l=>`<details><summary><span>${esc(l.title)}</span>${mark}</summary><p>${esc(l.description)}</p></details>`).join('')}</div>
</section>
<section class="section reading" id="services" aria-labelledby="services-title">
${head('services','services')}
<div class="service-categories">${services}</div>
</section>
<section class="section reading" id="proof" aria-labelledby="proof-title">
${head('proof','results')}
<div class="outcomes">${content.results.slice(0,3).map(resultRow).join('')}</div>
<details class="full-detail more-results"><summary><span class="when-closed">More results</span><span class="when-open">Show fewer results</span>${mark}</summary><div class="outcomes">${content.results.slice(3).map((r,i)=>resultRow(r,i+3)).join('')}</div></details>
</section>
<section class="section reading" id="personio" aria-labelledby="personio-title">
<header class="section-heading"><h2 id="personio-title">Recent work with Personio</h2><p>In 2026, I helped connect self-serve and sales-led subscriptions across Salesforce CPQ, Chargebee and Workato.</p></header>
<dl class="case-metrics">${content.personio.metrics.map(m=>`<div><dt>${esc(m.value)}</dt><dd>${esc(m.label)}</dd></div>`).join('')}</dl>
<details class="full-detail"><summary>Work details${mark}</summary><ul class="case-notes" role="list">${content.personio.bullets.map(b=>`<li>${esc(b)}</li>`).join('')}</ul></details>
</section>
<section class="section reading" id="engage" aria-labelledby="engage-title">
${head('engage','engagements')}
<div class="engagement-list">${engagementCopy.map(e=>`<article><h3>${esc(e.title)}</h3><p>${esc(e.description)}</p></article>`).join('')}</div>
</section>
<section class="section reading" id="recommendations" aria-labelledby="recommendations-title">
${head('recommendations','testimonials')}
<div class="featured-quote">${quote(content.testimonials[0],0)}</div>
<details class="full-detail more-quotes"><summary><span class="when-closed">Read five more recommendations</span><span class="when-open">Show fewer recommendations</span>${mark}</summary><div class="additional-quotes">${content.testimonials.slice(1).map((t,i)=>quote(t,i+1)).join('')}</div></details>
<a class="text-link recommendations-link" href="${esc(content.contact.recommendations)}">${esc(content.sections.testimonials.cta)}</a>
</section>
<section class="section reading contact-section" id="contact" aria-labelledby="contact-title">
<header class="section-heading"><h2 id="contact-title">Get in touch</h2><p>Tell me about your systems and what you need help with. I reply personally.</p></header>
<div class="contact-links"><a class="email-address" href="mailto:${esc(content.contact.email)}">${esc(content.contact.email)}</a><button class="copy-email text-link" data-email="${esc(content.contact.email)}" type="button">Copy email</button></div>
<noscript><p>Please use the email address above to write to Dhiraj.</p></noscript>
<details class="full-detail contact-compose"><summary>Write a note${mark}</summary><form id="contact-form"><fieldset disabled><div class="form-two"><label>Name<input name="name" autocomplete="name" required maxlength="100" placeholder="Your name"></label><label>Company<input name="company" autocomplete="organization" maxlength="140" placeholder="Company name"></label></div><label>Work email<input name="email" autocomplete="email" type="email" required maxlength="200" placeholder="you@company.com"></label><label>How can I help?<textarea name="message" rows="4" required maxlength="5000" placeholder="Tell me about the problem"></textarea></label><button class="button form-submit" type="submit">Prepare email</button><p class="form-explainer">Opens a draft in your email app. You review it and press send.</p><p class="form-status" id="form-status" role="status"></p><button class="text-link copy-message" type="button" hidden>Copy the full message</button></fieldset></form></details>
</section>
</main>
<footer class="site-footer reading"><a class="footer-brand" href="https://letsaimit.com/"><img src="/assets/letsaimit-favicon.svg" width="22" height="22" alt="">LetsAimIt</a><nav class="footer-nav" aria-label="Footer navigation"><a href="#services" aria-label="Services — See what I cover">Services</a><a href="#proof">Results</a><a href="#engage">How I work</a><a href="#about">About</a></nav><div class="social-row"><a class="nav-icon" href="${esc(content.contact.linkedin)}" aria-label="Dhiraj Mishra on LinkedIn"><img src="/assets/brands/linkedin.svg" alt="" width="18" height="18"></a><a class="nav-icon" href="mailto:${esc(content.contact.email)}" aria-label="Email Dhiraj Mishra">${icon('mail')}</a><a class="nav-icon" href="#top" aria-label="Back to top">${icon('home')}</a></div><div class="legal-row"><p>© 2026 Dhiraj Mishra<br>LetsAimIt Private Limited<br>Bengaluru, India</p><button type="button" class="privacy-button">Privacy</button></div></footer>
</div>
<dialog id="privacy-dialog" aria-labelledby="privacy-title"><button class="dialog-close nav-icon" type="button" aria-label="Close privacy information">${icon('close')}</button><h2 id="privacy-title">Privacy</h2><p>This portfolio adds no advertising trackers or analytics. Your appearance choice is saved in your browser.</p><p>The contact form prepares an email draft in your email app. Your message is not submitted to this site. You choose when to send it.</p><p>LinkedIn and your email provider have their own privacy policies.</p></dialog>
<div class="toast" id="toast" role="status"></div>
</body></html>`;
await mkdir('dist/assets',{recursive:true});
await writeFile('dist/index.html',html);
console.log('Built the portfolio with separate sections, simple headings and one shared type schema.');
