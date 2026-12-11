# G18 — CTA destinations and disclosures

**Pass for the authored navigation.** All five “See work” fragments exist: Personio, Pebl, Salesforce, DocuSign and Intuit. The other six actions clearly say “Company site” and use the corresponding goTransverse, Rackspace, Cisco, KT, Bristlecone and Wipro domains; no invented booking destination is present.

Each entry has its own native `details`/`summary`, unique detail ID and company-specific accessible labels. Links and disclosures are separate controls. The fragment-click handler walks target ancestors and opens enclosing disclosures before navigation, including Intuit’s initially collapsed result. The existing React regression test explicitly covers independent disclosures and that Intuit path.

External server availability was not rechecked in this source-only audit. The redundant hardcoded expanded-state attribute has the no-JavaScript limitation already documented in G15; it does not alter destination correctness.
