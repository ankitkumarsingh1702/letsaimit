# Career data contract

Use eleven employers, this order, exact expanded titles:

| Employer | Period | Role |
|---|---|---|
| Personio | Jul 2026–Present | Salesforce Consultant |
| Pebl | Nov 2024–Apr 2026 | Principal Product Manager — PLG, Commerce & AI |
| Salesforce | Feb 2021–Nov 2024 | Product Manager — Quote to Cash |
| DocuSign | Dec 2019–Feb 2021 | Lead Product Owner — Partner Automation Lead to Cash |
| Intuit | May 2017–Nov 2019 | Two positions below |
| goTransverse | Oct 2016–May 2017 | Product Manager |
| Rackspace | Dec 2014–Oct 2016 | Senior Business System Analyst |
| Cisco | Jun 2013–Dec 2014 | Architect/SME |
| KT | May 2012–May 2013 | Senior Consultant |
| Bristlecone India | Jun 2011–Feb 2012 | Technology Consultant |
| Wipro Technologies | Dec 2007–Jun 2011 | Technical Consultant |

Intuit positions: **Senior Technical Program/Product Manager at Intuit**, Jul 2018–Nov 2019; **Technical Product Manager Through Synthesis Systems**, May 2017–Jun 2018. Attach achievements and skills to their respective position.

## Visible summary

Use company, role, exact period, and one concise sentence. Personio: “Salesforce CPQ, Chargebee and Workato for renewal pricing and self-serve subscriptions.” Pebl: “Instant quoting cut time-to-quote by 50%; self-serve contracting increased signed MSAs by 40%.” For empty achievements, show role metadata. Intuit: “Technical product and program management”; preserve both exact roles in More about.

## Expanded schema

Retain `id`, `company`, `fullCompany`, `period`, `role`, `employment`, `location`, `workMode`, `details`, `groups`, `positions`, `skills`, and `priorApprovedContext`. Render every supplied field; omit absent values. Preserve group headings and complete achievements. Distinguish Personio’s context from achievements. Never derive tenure or skills counts. Preserve historical Pebl wording.

## Acceptance checks

- Eleven employer list items; only Personio says Present.
- Exact order and periods match the table; no old grouped periods remain.
- Intuit has two separately dated positions within one employer.
- Expanded content includes Pebl’s 6 bullets, Salesforce’s 7, DocuSign’s 6, Intuit’s 2, goTransverse’s 6, Cisco’s 2, and Personio’s 2 context statements.
- Supplied metadata and skills remain reachable; no fabricated fields.
