const marks = {
  Salesforce: '/assets/brands/salesforce-original.svg',
  Slack: '/assets/brands/slack-original.svg',
  DocuSign: '/assets/brands/docusign.png',
  Intuit: '/assets/brands/intuit.png',
  Pebl: '/assets/brands/pebl.png',
};
const cells = [[3,5,7],[2,4,6,8],[1,3,5,7,9],[2,4,6,8],[3,5,7]];
const identities = { '2-4': 'Salesforce', '2-6': 'Slack', '3-3': 'DocuSign', '3-5': 'portrait', '3-7': 'Intuit', '4-6': 'Pebl' };

export default function CompanyHistory() {
  return (
    <div className="reading built-at">
      <header className="section-heading"><h2 id="built-at-title">Built and shipped at</h2></header>
      <div className="built-grid-wrap" aria-hidden="true">
        <div className="built-grid">
          {cells.flatMap((columns, row) => columns.map(column => {
            const key = `${row + 1}-${column}`;
            const name = identities[key];
            const kind = name ? name === 'portrait' ? 'built-portrait' : 'built-logo-tile' : 'built-ghost';
            return <span key={key} className={`built-tile built-cell-${key} ${kind}${row === 0 || row === 4 ? ' built-ghost-outer' : ''}`} style={{ '--tile-row': row + 1, '--tile-column': column }}>
              {name === 'portrait' ? <img src="/assets/dhiraj-profile-476b6bb5.jpg" alt="" width="768" height="1024" loading="lazy" decoding="async" /> : name ? <img src={marks[name]} alt="" width="48" height="48" loading="lazy" decoding="async" /> : null}
            </span>;
          }))}
        </div>
      </div>
      <div className="built-core-names">{['Salesforce', 'Slack', 'DocuSign', 'Intuit', 'Pebl'].map(name => <span key={name}>{name}</span>)}</div>
      <div className="other-companies">{['Personio', 'Cisco Webex', 'Rackspace', 'Korea Telecom'].map(name => <span key={name}>{name}</span>)}</div>
    </div>
  );
}
