const credibility = [
  { value: '19 yrs', label: 'Industry experience', tone: 'orchid' },
  { value: '$1.7B', label: 'Migration program', tone: 'rose' },
  { value: '50%', label: 'Faster quoting', tone: 'honey' },
];

export default function Credibility() {
  return (
    <section className="credibility reading" id="credibility" aria-label="Experience and selected results">
      <dl className="credibility-grid">
        {credibility.map(({ value, label, tone }) => (
          <div className="credibility-card" data-credibility-tone={tone} key={label}>
            <dt className="credibility-value">{value}</dt>
            <dd className="credibility-label">{label}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
