import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(scriptDirectory, '..');
export const BLOG_SPECS = Object.freeze([
  { id: 'football-positions-for-kids-small-sided-games-bangalore', prefix: 'FP' },
  { id: 'basketball-shooting-drills-for-kids-bangalore', prefix: 'BS' },
]);
export const CSV_FIELDS = Object.freeze([
  'id', 'blog_id', 'query', 'intent_id', 'target_path', 'answer_anchor',
  'context_age', 'context_place', 'provenance', 'search_volume', 'google_rank',
  'search_status', 'index_status',
]);

export function normalizeQuery(value) {
  return String(value).normalize('NFKC').toLocaleLowerCase('en-IN')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ');
}

/** Editorial variants only: these contexts do not assert individual age batches. */
export function createQueryContexts() {
  const places = ['Bengaluru', 'Nambiar Bellezea', 'Nambiar Ellegenza'];
  const contexts = [];
  for (let age = 5; age <= 14; age++) {
    for (const place of places) {
      contexts.push({
        id: `age-${age}-${place.toLowerCase().replaceAll(' ', '-')}`,
        age, place, child: `${age === 8 || age === 11 ? 'an' : 'a'} ${age}-year-old`, placeSuffix: ` in ${place}`,
      });
    }
  }
  for (const place of ['Bengaluru', 'Bangalore']) {
    contexts.push({
      id: `beginner-${place.toLowerCase()}`, age: null, place,
      child: 'a beginner child', placeSuffix: ` in ${place}`,
    });
  }
  return contexts;
}

function validateContexts(contexts) {
  if (!Array.isArray(contexts) || contexts.length !== 32) {
    throw new Error('Exactly 32 editorial age/location contexts are required.');
  }
  const approved = new Map(createQueryContexts().map(context => [context.id, context]));
  const used = new Set();
  for (const context of contexts) {
    const expected = approved.get(context?.id);
    if (!expected || used.has(context.id)
      || ['age', 'place', 'child', 'placeSuffix'].some(key => context[key] !== expected[key])) {
      throw new Error('Unsupported or duplicate query context; use ages 5–14 and the confirmed places only.');
    }
    used.add(context.id);
  }
}

function articleAnchors(article) {
  const anchors = [...article.sections.map(section => section.id), ...(article.faq ?? []).map(item => item.id)];
  if (anchors.some(anchor => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(anchor ?? ''))
    || new Set(anchors).size !== anchors.length) {
    throw new Error(`Article ${article.id} needs unique, stable section and FAQ anchors.`);
  }
  return new Set(anchors);
}

/** One deterministic expansion, with no network, scoring or search-result claims. */
export function buildQueryPlan({ articles, intentGroups, contexts = createQueryContexts(),
  publicationState = 'pending_release', sourceSha = null }) {
  validateContexts(contexts);
  if (!['pending_release', 'published'].includes(publicationState)) {
    throw new Error('Publication state must be pending_release or published.');
  }
  if (sourceSha !== null && !/^[a-f0-9]{40}$/.test(sourceSha)) {
    throw new Error('Source SHA must be a full 40-character Git commit or null.');
  }
  if (publicationState === 'published' && sourceSha === null) {
    throw new Error('A published report needs the separately verified release source SHA.');
  }
  if (!Array.isArray(articles) || !Array.isArray(intentGroups) || intentGroups.length !== 2
    || new Set(intentGroups.map(group => group.blog_id)).size !== 2
    || intentGroups.some(group => !BLOG_SPECS.some(spec => spec.id === group.blog_id))) {
    throw new Error('Intent groups must identify exactly the two requested blog guides.');
  }

  const seenQueries = new Set();
  const rows = [];
  const summaries = [];
  for (const spec of BLOG_SPECS) {
    const article = articles.find(item => item.id === spec.id);
    if (!article || article.path !== `/blogs/${spec.id}/` || !Array.isArray(article.sections)) {
      throw new Error(`The public article inventory is missing ${spec.id}.`);
    }
    const anchors = articleAnchors(article);
    const intents = intentGroups.find(group => group.blog_id === spec.id)?.intents;
    if (!Array.isArray(intents) || intents.length !== 32) {
      throw new Error(`${spec.id} must have 32 underlying answer intents.`);
    }
    const intentIds = new Set();
    const answerAnchors = new Set();
    let sequence = 0;
    for (const intent of intents) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(intent.id ?? '') || intentIds.has(intent.id)) {
        throw new Error(`${spec.id} has an invalid or duplicate intent ID.`);
      }
      if (!anchors.has(intent.anchor) || answerAnchors.has(intent.anchor)) {
        throw new Error(`${spec.id}/${intent.id} does not map to its own existing answer anchor.`);
      }
      if (typeof intent.questionTemplate !== 'string'
        || (intent.questionTemplate.match(/\{child\}/g) ?? []).length !== 1
        || (intent.questionTemplate.match(/\{place\}/g) ?? []).length !== 1
        || intent.questionTemplate.replaceAll('{child}', '').replaceAll('{place}', '').match(/[{}]/)) {
        throw new Error(`${spec.id}/${intent.id} needs one child and one place placeholder.`);
      }
      intentIds.add(intent.id);
      answerAnchors.add(intent.anchor);
      for (const context of contexts) {
        const query = intent.questionTemplate.replace('{child}', context.child)
          .replace('{place}', context.placeSuffix).replace(/\s+/g, ' ').trim();
        if (!query.endsWith('?') || query.length < 30 || query.length > 250) {
          throw new Error(`${spec.id}/${intent.id} does not produce a complete parent question.`);
        }
        const normalized = normalizeQuery(query);
        if (seenQueries.has(normalized)) throw new Error(`Duplicate normalized query in ${spec.id}/${intent.id}.`);
        seenQueries.add(normalized);
        sequence++;
        rows.push({
          id: `${spec.prefix}${String(sequence).padStart(4, '0')}`,
          blog_id: spec.id, query, intent_id: intent.id, target_path: article.path,
          answer_anchor: intent.anchor, context_age: context.age, context_place: context.place,
          provenance: 'editorial_variant', search_volume: null, google_rank: null,
          search_status: 'not_measured', index_status: 'not_verified',
        });
      }
    }
    if (sequence !== 1024) throw new Error(`${spec.id} must produce exactly 1,024 editorial query variants.`);
    summaries.push({ blog_id: spec.id, title: article.title, target_path: article.path,
      underlying_intents: intents.length, context_variants_per_intent: contexts.length,
      editorial_query_variants: sequence, answer_anchors: [...answerAnchors] });
  }
  if (rows.length !== 2048 || seenQueries.size !== 2048) throw new Error('The two-guide plan must have 2,048 unique queries.');
  return {
    schemaVersion: 1,
    metadata: {
      prepared_on: '2026-12-03', publication_state: publicationState, release_source_sha: sourceSha,
      editorial_query_variants: rows.length, normalized_unique_queries: seenQueries.size,
      underlying_answer_intents: 64, contexts_per_intent: 32, queries_per_blog: 1024,
      verified_google_query_positions: 0, search_visibility_goal_status: 'not_established',
      provenance: 'Editorial intent-to-answer mapping; not a keyword-provider or Google search-results export.',
      meaning: 'Each guide covers 32 underlying answer intents, expressed through 32 age/location contexts. 1,024 variants per guide do not mean 1,024 independent intents, measured popular keywords, indexed URLs or rankings.',
      location_scope: 'Bengaluru/Bangalore and only the confirmed Nambiar Bellezea and Nambiar Ellegenza communities; age/location phrases do not promise a dedicated batch or visitor access.',
      measurement_scope: 'No search volume, numeric Google position, Google index status or AI Overview citation is inferred from query generation or content publication. Research and live observations are recorded separately.',
      publication_scope: 'Changing this report state records a separately verified website release; it does not publish pages or submit indexing requests.',
      articles: summaries,
    },
    queries: rows,
  };
}

export function csvCell(value) {
  let text = value === null || value === undefined ? '' : String(value);
  if (/^\s*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}

export function renderCsv(plan) {
  return CSV_FIELDS.map(csvCell).join(',') + '\n'
    + plan.queries.map(row => CSV_FIELDS.map(field => csvCell(row[field])).join(',')).join('\n') + '\n';
}

const markdownText = value => String(value).replaceAll('\\', '\\\\').replace(/[|\[\]]/g, character => '\\' + character).replace(/\r?\n/g, ' ');

export function renderMarkdown(plan) {
  const lines = ['# Two blogs: 2,048 mapped editorial query variants', '',
    'Prepared 3 December 2026. **1,024 query targets per blog; 32 underlying answer intents per blog.**', '',
    '**Search visibility is not established.** These are planned ways parents may phrase questions, not measured keyword demand, 1,024 independent topics per blog, Google rankings or promises of search inclusion.', '',
    `Publication record: **${plan.metadata.publication_state}**. URL indexing, organic positions and AI Overview citations require independent observations.`, '',
    'The 32 contexts are ages 5–14 in Bengaluru, Nambiar Bellezea or Nambiar Ellegenza, plus generic beginner questions using Bengaluru and Bangalore. They do not establish a separate age batch, confirmed timetable or unrestricted community entry.', '',
    '[JSON data](blog-query-targets-2026-12-03.json) · [CSV download](blog-query-targets-2026-12-03.csv)', ''];
  for (const article of plan.metadata.articles) {
    lines.push(`## ${markdownText(article.title)}`, '',
      `**${article.editorial_query_variants} query variants · ${article.underlying_intents} underlying answer intents · 32 contexts per intent.**`, '',
      `[Read the guide](https://letsaimit.com${article.target_path})`, '',
      '| ID | Editorial search question | Answer section | Intent | Measurement |',
      '| --- | --- | --- | --- | --- |');
    for (const row of plan.queries.filter(item => item.blog_id === article.blog_id)) {
      lines.push(`| ${row.id} | ${markdownText(row.query)} | [Read answer](https://letsaimit.com${row.target_path}#${row.answer_anchor}) | ${markdownText(row.intent_id)} | Volume unknown; Google rank/index unverified |`);
    }
    lines.push('');
  }
  lines.push('## Verification limits', '',
    'The generator checks the actual article section/FAQ anchors and uniqueness of all 2,048 normalized phrases. It makes no external requests. A mapped answer is content coverage, not evidence that Google receives, indexes, ranks or cites it.', '',
    'Research estimates and post-publication provider receipts belong in separate dated evidence. Submission acceptance does not establish indexing or ranking.', '');
  return lines.join('\n');
}

async function main() {
  const args = process.argv.slice(2);
  let publicationState = 'pending_release';
  let sourceSha = null;
  for (let index = 0; index < args.length; index++) {
    if (args[index] === '--publication-state') publicationState = args[++index];
    else if (args[index] === '--source-sha') sourceSha = args[++index];
    else throw new Error('Usage: node scripts/build-dec03-blog-query-plan.mjs [--publication-state pending_release|published] [--source-sha FULL_SHA]');
  }
  const source = JSON.parse(await readFile(resolve(scriptDirectory, 'data/dec03-blog-query-intents.json'), 'utf8'));
  const { articles } = await import(pathToFileURL(resolve(repositoryRoot, 'src/features/blog/articles.js')));
  const plan = buildQueryPlan({ articles, intentGroups: source.articles, publicationState, sourceSha });
  const base = resolve(repositoryRoot, 'docs/blog-query-targets-2026-12-03');
  await writeFile(base + '.json', JSON.stringify(plan, null, 2) + '\n');
  await writeFile(base + '.csv', renderCsv(plan));
  await writeFile(base + '.md', renderMarkdown(plan));
  console.log(JSON.stringify({ articles: plan.metadata.articles.map(article => ({ id: article.blog_id,
    intents: article.underlying_intents, variants: article.editorial_query_variants })),
    normalizedUniqueQueries: plan.metadata.normalized_unique_queries,
    publicationState: plan.metadata.publication_state, measuredGooglePositions: 0 }));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
