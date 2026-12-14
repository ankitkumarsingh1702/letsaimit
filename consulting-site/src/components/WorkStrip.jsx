const iconPaths = {
  "quote": "<path d=\"M6 3h9l4 4v14H6Z M15 3v5h4M9 12h7M9 16h5\"/>",
  "price": "<path d=\"M3 3h8l10 10-8 8L3 11Z\"/><circle cx=\"7.5\" cy=\"7.5\" r=\"1\"/>",
  "billing": "<path d=\"M5 3h14v18l-3-2-4 2-4-2-3 2Z M9 7h6M9 11h6M9 15h3\"/>",
  "search": "<circle cx=\"10\" cy=\"10\" r=\"6\"/><path d=\"m15 15 6 6M7 10h6M10 7v6\"/>",
  "crm": "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"3\"/><circle cx=\"8\" cy=\"9\" r=\"2\"/><path d=\"M5 16a3 3 0 0 1 6 0M14 8h4M14 12h4M14 16h3\"/>"
};
const brands = {
  DocuSign: '/assets/brands/docusign.svg',
  Salesforce: '/assets/brands/salesforce-original.svg',
  Slack: '/assets/brands/slack-original.svg',
  Pebl: '/assets/brands/pebl.png',
};
const workflows = {
  "partners": [
    [
      "quote",
      "Price book"
    ],
    [
      "price",
      "Discount rules"
    ],
    [
      "billing",
      "Order ready"
    ]
  ],
  "migration": [
    [
      "quote",
      "Slack contracts"
    ],
    [
      "search",
      "Data checks"
    ],
    [
      "billing",
      "Salesforce Billing"
    ]
  ],
  "quoting": [
    [
      "crm",
      "Choose products"
    ],
    [
      "price",
      "Apply pricing"
    ],
    [
      "quote",
      "Create quote"
    ]
  ]
};
const projects = [
  { kind: 'partners', href: '/services/#result-docusign', brands: ['DocuSign'], title: ['Partner orders', 'in less time'], metric: '3 days → <1 hr', context: 'Average partner order cycle' },
  { kind: 'migration', href: '/services/#result-salesforce', brands: ['Salesforce', 'Slack'], title: ['Billing on', 'one platform'], metric: '$1.7B migrated', context: 'Slack invoice contracts' },
  { kind: 'quoting', href: '/services/#result-pebl', brands: ['Pebl'], title: ['Sales quotes', 'in less time'], metric: '50% faster', context: 'Time to quote' },
];

function WorkflowScene({ kind }) {
  return (
    <div className="work-scene" aria-hidden="true">
      <img className="work-device-art" src="/assets/work-strip/workflow-laptop.webp" alt="" width="1254" height="1254" loading="lazy" decoding="async" />
      <div className="work-screen">
        {workflows[kind].map(([glyph, text], index) => (
          <div className={`workflow-step${index === 2 ? ' workflow-step--ready' : ''}`} key={text}>
            <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: iconPaths[glyph] }} />
            <span>{text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function WorkStrip() {
  return (
    <div className="work-strip" role="region" aria-label="Concept artwork illustrating selected advisory work" tabIndex="0">
      <div className="work-track">
        {projects.map(project => (
          <a className={`strip-frame work-panel work-panel--${project.kind}`} href={project.href} key={project.kind}>
            <div className="work-panel-copy">
              <div className="work-brands">
                {project.brands.map(name => {
                  const wordmark = name === 'DocuSign' || name === 'Salesforce';
                  return <span className={`brand-chip ${wordmark ? `brand-chip--wordmark brand-chip--${name.toLowerCase()} ` : ''}`} key={name}><img className={name === 'DocuSign' ? 'brand-variant-light' : undefined} src={brands[name]} alt="" width={name === 'DocuSign' ? 104 : name === 'Salesforce' ? 40 : 20} height={name === 'DocuSign' ? 22 : name === 'Salesforce' ? 28 : 20} loading="lazy" />{name === 'DocuSign' && <img className="brand-variant-dark" src="/assets/brands/docusign-white.svg" alt="" width="104" height="22" loading="lazy" />}<span>{name}</span></span>;
                })}
              </div>
              <h2 className="work-panel-title"><span>{project.title[0]}</span><span>{project.title[1]}</span></h2>
              <strong className="work-panel-metric">{project.metric}</strong>
              <p className="work-panel-context">{project.context}</p>
            </div>
            <WorkflowScene kind={project.kind} />
          </a>
        ))}
      </div>
    </div>
  );
}
