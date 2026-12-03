import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { articles } from '../src/features/blog/articles.js';
import { BLOG_SPECS, buildQueryPlan, createQueryContexts, normalizeQuery, renderCsv, renderMarkdown, csvCell } from '../scripts/build-dec03-blog-query-plan.mjs';

function fixture() {
  const guides = BLOG_SPECS.map(spec => ({ id: spec.id, path: `/blogs/${spec.id}/`, title: spec.id,
    sections: Array.from({ length: 16 }, (_, index) => ({ id: `answer-${index + 1}`, paragraphs: ['A real answer.'] })),
    faq: Array.from({ length: 16 }, (_, index) => ({ id: `faq-${index + 1}`, question: 'A question', answer: 'An answer' })),
  }));
  const intentGroups = BLOG_SPECS.map((spec, articleIndex) => ({ blog_id: spec.id,
    intents: [...guides[articleIndex].sections, ...guides[articleIndex].faq].map((answer, index) => ({
      id: `intent-${index + 1}`, anchor: answer.id,
      questionTemplate: `How can {child} understand ${articleIndex === 0 ? 'football' : 'basketball'} learning point${index + 1}{place}?`,
    })),
  }));
  return { articles: guides, intentGroups };
}

test('two real public-inventory guides each map 1,024 unique editorial questions to existing answers', async () => {
  const source = JSON.parse(await readFile(new URL('../scripts/data/dec03-blog-query-intents.json', import.meta.url), 'utf8'));
  const plan = buildQueryPlan({ articles, intentGroups: source.articles });
  assert.equal(plan.queries.length, 2048);
  assert.equal(new Set(plan.queries.map(row => normalizeQuery(row.query))).size, 2048);
  assert.equal(plan.metadata.underlying_answer_intents, 64);
  for (const spec of BLOG_SPECS) {
    const guide = articles.find(article => article.id === spec.id);
    const anchors = new Set([...guide.sections, ...guide.faq].map(answer => answer.id));
    const rows = plan.queries.filter(row => row.blog_id === spec.id);
    assert.equal(rows.length, 1024);
    assert.equal(new Set(rows.map(row => row.intent_id)).size, 32);
    assert.equal(new Set(rows.map(row => row.answer_anchor)).size, 32);
    assert.ok(rows.every(row => anchors.has(row.answer_anchor) && row.target_path === guide.path));
  }
  assert.ok(plan.queries.every(row => row.search_volume === null && row.google_rank === null
    && row.search_status === 'not_measured' && row.index_status === 'not_verified'
    && row.provenance === 'editorial_variant'));
  assert.equal(plan.metadata.verified_google_query_positions, 0);
  assert.equal(plan.metadata.publication_state, 'pending_release');
});

test('query context selection retains only confirmed locations and ages 5–14', () => {
  const contexts = createQueryContexts();
  assert.equal(contexts.length, 32);
  assert.equal(contexts.filter(context => context.age === null).length, 2);
  assert.deepEqual([...new Set(contexts.filter(context => context.age !== null).map(context => context.age))], [5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
  assert.ok(contexts.filter(context => context.age !== null).every(context => ['Bengaluru', 'Nambiar Bellezea', 'Nambiar Ellegenza'].includes(context.place)));
  const invalid = structuredClone(contexts); invalid[0].place = 'Unconfirmed venue';
  assert.throws(() => buildQueryPlan({ ...fixture(), contexts: invalid }), /Unsupported or duplicate query context/);
  const outsideAge = structuredClone(contexts); outsideAge[0].age = 4;
  assert.throws(() => buildQueryPlan({ ...fixture(), contexts: outsideAge }), /Unsupported or duplicate query context/);
  const duplicate = structuredClone(contexts); duplicate[31] = { ...duplicate[30] };
  assert.throws(() => buildQueryPlan({ ...fixture(), contexts: duplicate }), /Unsupported or duplicate query context/);
});

test('mapping rejects a missing answer, duplicate intent and reused answer anchor', () => {
  const missing = fixture(); missing.intentGroups[0].intents[0].anchor = 'nonexistent-answer';
  assert.throws(() => buildQueryPlan(missing), /existing answer anchor/);
  const duplicate = fixture(); duplicate.intentGroups[0].intents[1].id = duplicate.intentGroups[0].intents[0].id;
  assert.throws(() => buildQueryPlan(duplicate), /duplicate intent ID/);
  const reused = fixture(); reused.intentGroups[0].intents[1].anchor = reused.intentGroups[0].intents[0].anchor;
  assert.throws(() => buildQueryPlan(reused), /existing answer anchor/);
});

test('normalization catches cosmetically different questions instead of inflating coverage', () => {
  const data = fixture();
  data.intentGroups[0].intents[1].questionTemplate = data.intentGroups[0].intents[0].questionTemplate.toUpperCase()
    .replace('{CHILD}', '{child}').replace('{PLACE}', '{place}');
  assert.throws(() => buildQueryPlan(data), /Duplicate normalized query/);
  assert.equal(normalizeQuery('  CHILD’S    football—question? '), normalizeQuery("child's football question"));
});

test('templates must carry the child and place once and generated questions stay bounded', () => {
  const missing = fixture(); missing.intentGroups[0].intents[0].questionTemplate = 'How can {child} learn football?';
  assert.throws(() => buildQueryPlan(missing), /one child and one place placeholder/);
  const unknown = fixture(); unknown.intentGroups[0].intents[0].questionTemplate = 'How can {child} learn {unconfirmed}{place}?';
  assert.throws(() => buildQueryPlan(unknown), /one child and one place placeholder/);
  const long = fixture(); long.intentGroups[0].intents[0].questionTemplate = 'How can {child} ' + 'x'.repeat(250) + '{place}?';
  assert.throws(() => buildQueryPlan(long), /complete parent question/);
});

test('publication can be recorded without converting target queries into measured rankings or index receipts', () => {
  assert.throws(() => buildQueryPlan({ ...fixture(), publicationState: 'published' }), /verified release source SHA/);
  const plan = buildQueryPlan({ ...fixture(), publicationState: 'published', sourceSha: 'a'.repeat(40) });
  assert.equal(plan.metadata.publication_state, 'published');
  assert.ok(plan.queries.every(row => row.google_rank === null && row.index_status === 'not_verified'));
  assert.throws(() => buildQueryPlan({ ...fixture(), sourceSha: 'short' }), /full 40-character/);
});

test('CSV handles quoted multiline values and neutralizes spreadsheet formulas', () => {
  assert.equal(csvCell('A "quote", then\na line'), '"A ""quote"", then\na line"');
  assert.equal(csvCell('=HYPERLINK("https://example.test")'), '"\'=HYPERLINK(""https://example.test"")"');
  assert.equal(csvCell('  +formula'), '"\'  +formula"');
  assert.equal(csvCell(null), '""');
  const plan = buildQueryPlan(fixture());
  const csv = renderCsv(plan);
  assert.equal(csv.trimEnd().split('\n').length, 2049);
  assert.ok(csv.includes('"not_measured","not_verified"'));
});

test('Markdown maps every question to an answer without embedding a Google search run or claiming visibility', () => {
  const plan = buildQueryPlan(fixture());
  const markdown = renderMarkdown(plan);
  assert.equal((markdown.match(/\[Read answer\]\(/g) ?? []).length, 2048);
  assert.match(markdown, /Search visibility is not established/);
  assert.match(markdown, /32 underlying answer intents per blog/);
  assert.match(markdown, /not measured keyword demand/);
  assert.doesNotMatch(markdown, /google\.com\/search|1024 proven|1,024 proven/);
});
