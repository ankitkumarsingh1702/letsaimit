import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PAGE_META, PUBLIC_PAGES, buildPageGraph, isIndexablePage, robotsForPage, serializeJsonLd, pageSocialMeta } from "../src/lib/seo.js";
import { programmeFaqs } from "../src/data/programmeFaqs.js";
import { blogPosts } from "../src/features/blog/blog-posts.js";
import { articles } from "../src/features/blog/articles.js";
import { localPages } from "../src/features/locations/local-pages.js";
import { syncPageMeta } from "../src/lib/routes.js";

const origin = "https://letsaimit.com";
const privatePages = ["admin", "parent", "parentclaim", "coaching", "signin", "register", "notfound"];
const hasType = (node, type) => [node["@type"]].flat().includes(type);

test("the public inventory is explicit and search permission belongs to production public pages", () => {
  assert.deepEqual(PUBLIC_PAGES.map(page => page.path), [
    "/", "/programme/", "/coach/", "/societies/", "/schools/",
    "/events/", "/blogs/",
    "/blogs/choosing-football-coaching-bengaluru/",
    "/blogs/kids-sports-classes-bangalore-coach-dhiraj-mishra/",
    "/blogs/basketball-coaching-fees-for-kids-bangalore/",
    "/blogs/basketball-size-by-age-for-kids/",
    "/blogs/basketball-dribbling-drills-for-beginners/",
    "/blogs/basketball-travelling-double-dribble-pivot-foot/",
    "/blogs/football-size-by-age-for-kids-india/",
    "/blogs/offside-rule-in-football-for-kids/",
    "/blogs/football-throw-in-goal-kick-or-corner/",
    "/blogs/kids-running-classes-bangalore/",
    "/blogs/agility-drills-for-kids/",
    "/blogs/strength-training-for-kids/",
    "/blogs/balance-coordination-games-kids/",
    "/blogs/running-stopping-games-for-kids/",
    "/blogs/outdoor-fitness-games-kids-little-equipment/",
    "/blogs/movement-games-siblings-different-ages/",
    "/blogs/football-games-five-year-olds-at-home/",
    "/blogs/catching-throwing-games-for-kids/",
    "/blogs/watching-kids-sports-trial-parent-checklist/",
    "/blogs/asking-coach-one-practice-goal/",
    "/blogs/football-turn-taking-games-five-year-olds/",
    "/blogs/checking-kids-football-coach-certificates/",
    "/blogs/personal-trainer-and-physical-training-for-kids-bangalore/",
    "/blogs/healthy-weight-stamina-and-athletic-training-for-kids-bangalore/",
    "/blogs/how-to-learn-basketball-for-beginners-and-kids-bangalore/",
    "/blogs/how-to-play-football-basic-rules-for-beginners-and-kids/",
    "/blogs/thank-you-bengaluru-sports-parents-gratitude/",
    "/blogs/winter-and-holiday-football-camps-bangalore/",
    "/blogs/kids-football-coaching-electronic-city-dommasandra-bangalore/",
    "/blogs/screen-free-kids-sports-confidence-bangalore/",
    "/blogs/football-positions-for-kids-small-sided-games-bangalore/",
    "/blogs/basketball-shooting-drills-for-kids-bangalore/",
    "/blogs/choosing-basketball-coaching-bengaluru/",
    "/blogs/football-or-basketball-for-beginners/",
    "/blogs/football-coaching-by-age-5-to-14-bangalore/",
    "/blogs/football-coaching-sarjapur-road-chandapura-bangalore/",
    "/blogs/basketball-coaching-sarjapur-road-chandapura-bangalore/",
    "/blogs/girls-football-coaching-bangalore/",
    "/blogs/kids-fitness-programmes-bangalore/",
    "/blogs/football-dribbling-drills-for-kids/",
    "/blogs/letsaimit-parent-reviews-and-feedback/",
    "/blogs/kids-football-kit-and-boots-guide-bangalore/",
    "/blogs/evening-and-weekend-sports-classes-bangalore/",
    "/blogs/football-coaching-fees-and-free-trial-bangalore/",
    "/blogs/warm-up-and-injury-prevention-kids-football-bangalore/",
    "/blogs/girls-basketball-coaching-bangalore/",
    "/blogs/kids-football-passing-and-first-touch-drills/",
    "/blogs/first-basketball-session/",
    "/blogs/beginner-basketball-skills/", "/blogs/beginner-football-rules-and-skills/",
    "/blogs/society-sports-coaching-checklist/", "/blogs/understanding-your-childs-practice-progress/",
    "/blogs/balancing-sport-and-school/",
    "/blogs/first-football-session/", "/blogs/encouragement-without-pressure/",
    "/blogs/questions-about-training-preparation/", "/blogs/first-community-match/",
    "/bengaluru/", "/bengaluru/football-coaching/", "/bengaluru/basketball-coaching/",
    "/bengaluru/nambiar-bellezea/", "/bengaluru/nambiar-ellegenza/",
    "/bengaluru/sarjapur-road-kids-sports-coaching/", "/bengaluru/electronic-city-kids-sports-coaching/", "/bengaluru/chandapura-kids-sports-coaching/",
    "/bengaluru/whitefield-kids-sports-coaching/", "/bengaluru/hsr-bellandur-kids-sports-coaching/", "/bengaluru/indiranagar-koramangala-kids-sports-coaching/",
    "/bengaluru/jp-nagar-bannerghatta-kids-sports-coaching/", "/bengaluru/jayanagar-banashankari-kids-sports-coaching/", "/bengaluru/hebbal-yelahanka-kids-sports-coaching/",
    "/tools/kids-activity-planner/", "/resources/kids-sports-safety-checklist/",
    "/privacy/", "/terms/", "/refunds/",
  ]);
  for (const page of PUBLIC_PAGES) {
    assert.equal(isIndexablePage(page.page, origin), true);
    assert.equal(robotsForPage(page.page, origin), "index, follow, max-image-preview:large");
    assert.equal(isIndexablePage(page.page, "https://uat.letsaimit.com"), false);
    assert.equal(robotsForPage(page.page, "https://letsaimit-preview.vercel.app"), "noindex, follow");
    assert.equal(isIndexablePage(page.page, "https://letsaimit.com.evil.example"), false);
  }
  for (const page of privatePages) {
    assert.equal(isIndexablePage(page, origin), false);
    assert.equal(robotsForPage(page, origin), "noindex, follow");
  }
  assert.equal(isIndexablePage("unknown", origin), false);
  assert.equal(new Set(PUBLIC_PAGES.map(page => page.title)).size, PUBLIC_PAGES.length);
});

test("every route has a connected public graph with an exact page identity", () => {
  for (const page of Object.keys(PAGE_META)) {
    const graph = buildPageGraph(page, { origin })["@graph"];
    const nodes = new Map(graph.map(node => [node["@id"], node]));
    for (const type of ["Organization", "WebSite", "WebPage", "BreadcrumbList", "ImageObject"]) {
      assert.ok(graph.some(node => hasType(node, type)), page + " lacks " + type);
    }
    const webpage = graph.find(node => hasType(node, "WebPage"));
    assert.equal(webpage.url, origin + PAGE_META[page].path);
    assert.equal(webpage.name, PAGE_META[page].title + " — LetsAimIt");
    assert.ok(nodes.has(webpage.isPartOf["@id"]));
    assert.ok(nodes.has(webpage.about["@id"]));
    assert.ok(nodes.has(webpage.breadcrumb["@id"]));
    if (webpage.mainEntity) assert.ok(nodes.has(webpage.mainEntity["@id"]));
    const serialized = JSON.stringify(graph);
    assert.doesNotMatch(serialized, /private-parent@example\.test|child-record-secret|rzp_live_secret/);
  }
  const privateGraph = buildPageGraph("parent", {
    origin,
    parentEmail: "private-parent@example.test",
    registration: { childName: "child-record-secret" },
    credentials: "rzp_live_secret",
  });
  assert.doesNotMatch(JSON.stringify(privateGraph), /private-parent@example\.test|child-record-secret|rzp_live_secret/);
});

test("FAQ and external reading references reflect visible content without claiming hosted social posts", () => {
  const programme = buildPageGraph("programme", { origin })["@graph"];
  const faq = programme.find(node => hasType(node, "FAQPage"));
  assert.deepEqual(faq.mainEntity.map(row => [row.name, row.acceptedAnswer.text]), programmeFaqs.map(row => row.slice(0, 2)));
  assert.ok(programme.some(node => hasType(node, "Service")));
  assert.ok(!programme.some(node => hasType(node, "Product") || hasType(node, "Offer")));
  const blog = buildPageGraph("blogs", { origin })["@graph"];
  const works = blog.filter(node => node.url?.startsWith("https://www.linkedin.com/"));
  assert.equal(works.length, 5);
  assert.deepEqual(works.map(work => work.url), blogPosts.map(post => post.url));
  assert.ok(works.every(work => hasType(work, "WebPage")));
  assert.ok(!blog.some(node => hasType(node, "Article") || hasType(node, "SocialMediaPosting") || hasType(node, "DiscussionForumPosting")));
  assert.deepEqual(works.filter(work => work.datePublished).map(work => work.datePublished), ["2026-05-21", "2026-05-06"]);
  assert.ok(works.filter(work => blogPosts.find(post => post.url === work.url)?.publishedAt == null).every(work => !Object.hasOwn(work, "datePublished")));
  assert.deepEqual(blog.find(node => node["@id"] === origin + "/blogs/#coaching-guides").itemListElement.map(item => item.item["@id"]),
    articles.map(article => origin + article.path + "#webpage"));
  const policy = buildPageGraph("terms", { origin })["@graph"];
  assert.ok(!policy.some(node => ["FAQPage", "Article", "Product"].some(type => hasType(node, type))));
  const video = programme.find(node => hasType(node, "VideoObject"));
  assert.equal(video.duration, "PT12S");
  assert.match(video.creditText, /Marsel Sharipov/);
  assert.equal(video.uploadDate, "2026-10-25T19:32:43+05:30");
});

test("local articles carry their complete public bodies and real publisher attribution", () => {
  assert.equal(articles.length, 57);
  for (const article of articles) {
    const meta = PAGE_META[article.page];
    assert.equal(meta.path, article.path);
    assert.equal(meta.title, article.title);
    assert.equal(meta.description, article.description);
    assert.ok(meta.sources.includes("src/features/blog/articles.js"));
    const graph = buildPageGraph(article.page, { origin, dateModified: "2026-11-21T09:30:00+00:00" })["@graph"];
    const story = graph.find(node => hasType(node, "Article"));
    const page = graph.find(node => node["@id"] === origin + article.path + "#webpage");
    assert.equal(story.url, origin + article.path);
    assert.equal(story.headline, article.title);
    assert.equal(story.datePublished, article.publishedAt);
    assert.match(article.publishedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(new Date(article.publishedAt).toISOString().slice(0, 10), article.publishedAt);
    assert.equal(story.dateModified, "2026-11-21T09:30:00+00:00");
    assert.equal(story.author["@id"], origin + "/#organization");
    assert.deepEqual(story.author, story.publisher);
    assert.equal(graph.find(node => node["@id"] === story.author["@id"])["@type"], "Organization");
    assert.equal(article.author, "LetsAimIt team");
    assert.notEqual(story.author["@id"], origin + "/#coach-dhiraj");
    assert.equal(story.mainEntityOfPage["@id"], page["@id"]);
    assert.equal(page.mainEntity["@id"], story["@id"]);
    assert.equal(story.image["@id"], page.primaryImageOfPage["@id"]);
    assert.ok(story.articleBody.includes(article.intro));
    for (const section of article.sections) {
      assert.ok(story.articleBody.includes(section.heading));
      for (const paragraph of [...section.paragraphs, ...(section.bullets ?? [])]) assert.ok(story.articleBody.includes(paragraph));
      if (section.table) {
        assert.ok(story.articleBody.includes(section.table.caption));
        for (const row of section.table.rows) assert.ok(story.articleBody.includes(row.join(" | ")));
      }
      if (section.image) assert.ok(story.articleBody.includes(section.image.caption));
    }
    if (article.faq?.length) {
      const faq = graph.find(node => hasType(node, "FAQPage"));
      assert.ok(faq, article.page + " with visible FAQ must include FAQPage");
      assert.deepEqual(faq.mainEntity.map(item => [item.name, item.acceptedAnswer.text]), article.faq.map(item => [item.question, item.answer]));
      article.faq.forEach((item, index) => {
        if (item.id) assert.equal(faq.mainEntity[index]['@id'], origin + article.path + '#' + item.id);
      });
    }
    const org = graph.find(node => hasType(node, "Organization"));
    assert.equal(org.areaServed.alternateName, "Bangalore");
    const coach = graph.find(node => hasType(node, "Person"));
    assert.equal(coach.hasCredential.length, 4);
    assert.ok(page.speakable?.cssSelector?.includes("h1"));
    assert.deepEqual(story.citation, article.reading.map(reference => new URL(reference.url, origin).href));
    const breadcrumbs = graph.find(node => hasType(node, "BreadcrumbList"));
    assert.deepEqual(breadcrumbs.itemListElement.map(item => item.item), [origin + "/", origin + "/blogs/", story.url]);
    assert.equal(isIndexablePage(article.page, "https://uat.letsaimit.com"), false);
    const social = pageSocialMeta(article.page, { origin });
    assert.equal(social.type, "article");
    assert.equal(social.article.publishedTime, article.publishedAt);
    assert.equal(social.article.author, origin + "/");
    assert.equal(social.image.alt, article.image.alt);
    assert.ok(!Object.hasOwn(social.article, "modifiedTime"));
  }
  assert.equal(pageSocialMeta("programme", { origin }).type, "website");
  assert.ok(!Object.hasOwn(pageSocialMeta("programme", { origin }), "article"));
});

test("all 10 search-query universe categories have truthful schema, FAQs and zero fabricated ratings", () => {
  const queryGuides = [
    "blog-football-coaching-by-age-5-to-14-bangalore",
    "blog-football-coaching-sarjapur-road-chandapura-bangalore",
    "blog-basketball-coaching-sarjapur-road-chandapura-bangalore",
    "blog-girls-football-coaching-bangalore",
    "blog-kids-fitness-programmes-bangalore",
    "blog-football-dribbling-drills-for-kids",
    "blog-letsaimit-parent-reviews-and-feedback",
    "blog-kids-football-kit-and-boots-guide-bangalore",
    "blog-evening-and-weekend-sports-classes-bangalore",
    "blog-football-coaching-fees-and-free-trial-bangalore",
    "blog-warm-up-and-injury-prevention-kids-football-bangalore",
    "blog-girls-basketball-coaching-bangalore",
    "blog-kids-football-passing-and-first-touch-drills",
    "blog-thank-you-bengaluru-sports-parents-gratitude",
    "blog-winter-and-holiday-football-camps-bangalore",
    "blog-kids-football-coaching-electronic-city-dommasandra-bangalore",
    "blog-screen-free-kids-sports-confidence-bangalore",
    "blog-personal-trainer-and-physical-training-for-kids-bangalore",
    "blog-healthy-weight-stamina-and-athletic-training-for-kids-bangalore",
    "blog-how-to-learn-basketball-for-beginners-and-kids-bangalore",
    "blog-how-to-play-football-basic-rules-for-beginners-and-kids",
    "blog-kids-sports-classes-bangalore-coach-dhiraj-mishra",
  ];
  for (const page of queryGuides) {
    const graph = buildPageGraph(page, { origin })["@graph"];
    const story = graph.find(node => hasType(node, "Article"));
    const faq = graph.find(node => hasType(node, "FAQPage"));
    assert.ok(story && story.wordCount >= 500, page + " needs substantive >= 500-word Article body");
    assert.ok(faq && faq.mainEntity.length >= 4, page + " needs visible FAQPage schema");
    assert.ok(!graph.some(node => ["AggregateRating", "Review", "LocalBusiness"].some(type => hasType(node, type))));
    assert.doesNotMatch(JSON.stringify(graph), /ratingValue|#1|guaranteed results/i);
  }
  const reviewsGuide = buildPageGraph("blog-letsaimit-parent-reviews-and-feedback", { origin })["@graph"].find(node => hasType(node, "Article"));
  assert.match(reviewsGuide.articleBody, /Frisco, Texas, USA/);
  assert.match(reviewsGuide.articleBody, /Anand \(Sachiv’s father\)/);
  assert.match(reviewsGuide.articleBody, /Muhammad \(Arfaraaz’s father\)/);
  assert.match(PAGE_META["local-ellegenza"].title, /Sarjapur Road/);
  assert.match(PAGE_META["local-bellezea"].title, /Chandapura/);
  assert.match(PAGE_META["local-sarjapur-road"].title, /Sarjapur Road/);
  assert.match(PAGE_META["local-electronic-city"].title, /Electronic City/);
  assert.match(PAGE_META["local-chandapura"].title, /Chandapura/);
  assert.match(PAGE_META["local-whitefield"].title, /Whitefield/);
  assert.match(PAGE_META["local-hsr-bellandur"].title, /HSR Layout & Bellandur/);
  assert.match(PAGE_META["local-indiranagar-koramangala"].title, /Indiranagar & Koramangala/);
  assert.match(PAGE_META["local-jp-nagar-bannerghatta"].title, /JP Nagar & Bannerghatta Rd/);
  assert.match(PAGE_META["local-jayanagar-banashankari"].title, /Jayanagar & Banashankari/);
  assert.match(PAGE_META["local-hebbal-yelahanka"].title, /Hebbal & Yelahanka/);
  assert.match(PAGE_META.societies.title, /Gated Communities/);
  assert.match(PAGE_META.schools.title, /School Football/);
  for (const videoPage of ["local-football", "blog-football-coaching-sarjapur-road-chandapura-bangalore", "local-sarjapur-road"]) {
    const graph = buildPageGraph(videoPage, { origin })["@graph"];
    const video = graph.find(node => hasType(node, "VideoObject"));
    const webpage = graph.find(node => hasType(node, "WebPage"));
    assert.ok(video, videoPage + " must include VideoObject for the live YouTube Short");
    assert.equal(video.contentUrl, "https://www.youtube.com/shorts/8_t31rp6bQ0");
    assert.equal(video.embedUrl, "https://www.youtube.com/embed/8_t31rp6bQ0");
    assert.equal(video.duration, "PT34S");
    assert.equal(video.uploadDate, "2026-11-21T05:22:19-08:00");
    assert.equal(video.thumbnailUrl.length, 2);
    assert.equal(webpage.video["@id"], video["@id"]);
  }
  for (const [videoPage, id] of [
    ["blog-football-dribbling-drills-for-kids", "iOrWo1d4b30"],
    ["local-chandapura", "iOrWo1d4b30"],
    ["blog-warm-up-and-injury-prevention-kids-football-bangalore", "1WCfnjcqM8k"],
    ["local-basketball", "1WCfnjcqM8k"],
    ["local-electronic-city", "1WCfnjcqM8k"],
  ]) {
    const graph = buildPageGraph(videoPage, { origin })["@graph"];
    const video = graph.find(node => hasType(node, "VideoObject"));
    const webpage = graph.find(node => hasType(node, "WebPage"));
    assert.ok(video, videoPage + " must include VideoObject for the newly published YouTube Short");
    assert.equal(video.contentUrl, `https://www.youtube.com/shorts/${id}`);
    assert.equal(video.embedUrl, `https://www.youtube.com/embed/${id}`);
    assert.equal(video.duration, "PT27S");
    assert.equal(video.uploadDate, "2026-12-17T04:51:00+05:30");
    assert.equal(video.thumbnailUrl.length, 2);
    assert.equal(webpage.video["@id"], video["@id"]);
  }
});

test("all 31 requested content gaps map to substantive public guide sections", () => {
  const plan = JSON.parse(readFileSync(new URL("../docs/local-seo-queries-200.json", import.meta.url), "utf8"));
  const expected = ["L002", "L003", "L004", "L016", "L022", "L023", "L035", "L036", "L037", "L038", "L039", "L041", "L042", "L043", "L044", "L046", "L059", "L060", "L069", "L077", "L104", "L121", "L129", "L146", "L156", "L166", "L177", "L180", "L181", "L184", "L185"];
  const resolved = plan.queries.filter(query => query.previous_coverage === "gap");
  assert.equal(plan.queries.length, 200);
  assert.deepEqual(resolved.map(query => query.id), expected);
  assert.equal(plan.queries.filter(query => query.coverage === "gap").length, 0);
  assert.equal(plan.queries.filter(query => query.coverage === "access/availability-check").length, 57);
  assert.equal(articles[0].id, "choosing-football-coaching-bengaluru");
  for (const query of resolved) {
    const article = articles.find(item => item.path === query.target_path);
    assert.ok(article, query.id + " needs a real public article");
    assert.ok(PUBLIC_PAGES.some(page => page.path === article.path));
    const section = article.sections.find(item => item.id === query.answer_section);
    assert.ok(section?.paragraphs.length, query.id + " needs a visible answer section");
    assert.ok(["source_implemented", "published"].includes(query.content_status));
    assert.equal(query.coverage, "supported");
    assert.ok(query.service_path.startsWith("/bengaluru/"));
    if (query.id !== "L016") assert.ok(article.queryIds.includes(query.id));
    if (["L002", "L003", "L004"].includes(query.id)) assert.equal(query.priority, "P0");
    const story = buildPageGraph(article.page, { origin })["@graph"].find(node => hasType(node, "Article"));
    assert.ok(story.articleBody.includes(section.paragraphs[0]));
    assert.ok(story.wordCount >= 500);
    assert.match(pageSocialMeta(article.page, { origin }).image.url, /\/assets\/optimised\/.+\.webp$/);
    assert.equal(article.author, "LetsAimIt team");
  }
});

test("schema dates are supplied provenance and JSON-LD is safe inside an HTML script", () => {
  const graph = buildPageGraph("home", { origin, datePublished: "2026-11-01T08:00:00+00:00", dateModified: "2026-11-19T12:34:56Z" });
  const webpage = graph["@graph"].find(node => hasType(node, "WebPage"));
  assert.equal(webpage.datePublished, "2026-11-01T08:00:00+00:00");
  assert.equal(webpage.dateModified, "2026-11-19T12:34:56Z");
  const undated = buildPageGraph("home", { origin })["@graph"].find(node => hasType(node, "WebPage"));
  assert.ok(!Object.hasOwn(undated, "dateModified"));
  assert.ok(!Object.hasOwn(undated, "datePublished"));
  for (const value of ["today", "2026-02-30", "2026-11-19T99:00:00Z", "</script>"]) {
    assert.throws(() => buildPageGraph("home", { origin, dateModified: value }), /valid ISO date/);
  }
  for (const value of ["http://letsaimit.com", "https://letsaimit.com/path", "https://user:password@letsaimit.com", "https://letsaimit.com?x=1"]) {
    assert.throws(() => buildPageGraph("home", { origin: value }), /complete HTTPS origin/);
  }
  const hostile = { text: "</script><script>alert(1)</script>&\u2028\u2029" };
  const serialized = serializeJsonLd(hostile);
  assert.doesNotMatch(serialized, /<|>|&|\u2028|\u2029/);
  assert.deepEqual(JSON.parse(serialized), hostile);
});

test("local coaching represents the two real societies as service areas without inventing branches or reputation", () => {
  assert.equal(localPages.length, 14);
  const societies = ['Nambiar Bellezea', 'Nambiar Ellegenza'];
  for (const local of localPages) {
    const graph = buildPageGraph(local.page, { origin })['@graph'];
    const service = graph.find(node => hasType(node, 'Service'));
    const page = graph.find(node => node['@id'] === origin + local.path + '#webpage');
    assert.equal(service.url, origin + local.path);
    assert.equal(service.provider['@id'], origin + '/#organization');
    assert.equal(page.mainEntity['@id'], service['@id']);
    const places = service.areaServed.map(reference => graph.find(node => node['@id'] === reference['@id']));
    assert.deepEqual(places.map(place => place.name).sort(), (local.society ? [local.society] : societies).slice().sort());
    for (const place of places) {
      assert.equal(place['@type'], 'Place');
      const source = localPages.find(content => content.society === place.name);
      assert.equal(place.address, source.location.address);
      assert.equal(place.subjectOf.url, source.location.sourceUrl);
      assert.equal(place.containedInPlace['@id'], origin + '/bengaluru/#city');
    }
    const faq = graph.find(node => hasType(node, 'FAQPage'));
    assert.deepEqual(faq.mainEntity.map(item => [item.name, item.acceptedAnswer.text]), local.faq.map(item => [item.question, item.answer]));
    assert.deepEqual(graph.find(node => hasType(node, 'BreadcrumbList')).itemListElement.map(item => item.item), local.page === 'local-bengaluru' ? [origin + '/', service.url] : [origin + '/', origin + '/bengaluru/', service.url]);
    assert.ok(!graph.some(node => ['LocalBusiness', 'Review', 'AggregateRating', 'GeoCoordinates', 'Offer', 'Product', 'Article'].some(type => hasType(node, type))));
    assert.doesNotMatch(JSON.stringify(graph), /openingHours|ratingValue|priceRange|latitude|longitude/);
    assert.ok(!Object.hasOwn(page, 'datePublished'));
    assert.equal(isIndexablePage(local.page, 'https://uat.letsaimit.com'), false);
  }
});

test("basketball search snippets answer parent intent while retaining real venues, fee confirmation and credential scope", () => {
  const basketball = localPages.find(local => local.page === "local-basketball");
  const meta = PAGE_META[basketball.page];
  assert.match(meta.title, /^Basketball Coaching for Kids in Bangalore/);
  assert.match(meta.title, /Free Trial/);
  assert.ok(meta.title.length <= 55, "front-load the relevant intent before the appended public brand");
  assert.ok(meta.description.length <= 160, "keep the parent decision summary concise");
  for (const value of [/5–14/, /Sarjapur Road/, /Chandapura/, /Beginners/, /free trial/]) assert.match(meta.description, value);
  assert.match(basketball.intro, /Nambiar Ellegenza \(off Sarjapur Road\)/);
  assert.match(basketball.intro, /Nambiar Bellezea \(near Chandapura\)/);
  assert.match(basketball.intro, /confirm the batch timing, community access and meeting point/);

  const graph = buildPageGraph(basketball.page, { origin })["@graph"];
  const service = graph.find(node => hasType(node, "Service"));
  const faq = graph.find(node => hasType(node, "FAQPage"));
  assert.equal(service.name, basketball.heading);
  assert.equal(service.description, meta.description);
  assert.deepEqual(service.audience, { "@type": "PeopleAudience", suggestedMinAge: 5, suggestedMaxAge: 14 });
  assert.deepEqual(service.areaServed.map(ref => graph.find(node => node["@id"] === ref["@id"]).name).sort(), ["Nambiar Bellezea", "Nambiar Ellegenza"]);
  assert.deepEqual(faq.mainEntity.map(item => [item.name, item.acceptedAnswer.text]), basketball.faq.map(item => [item.question, item.answer]));
  assert.match(faq.mainEntity.find(item => /fees/i.test(item.name)).acceptedAnswer.text, /confirmed before paid enrolment/);
  assert.match(faq.mainEntity.find(item => /outside the society/i.test(item.name)).acceptedAnswer.text, /access must be confirmed/);
  assert.match(basketball.sections.flatMap(section => section.paragraphs).join(" "), /U\.S\. Soccer licences cover football coaching specifically/);
  assert.ok(!Object.hasOwn(service, "offers"));
  assert.doesNotMatch(JSON.stringify(basketball), /guaranteed|#1|best basketball|certified basketball|₹\s*\d/i);
});

test("client navigation replaces page schema and metadata without carrying another page's dates", () => {
  const previousDocument = globalThis.document;
  const nodes = new Map();
  const createNode = () => ({
    textContent: "",
    attributes: {},
    setAttribute(name, value) { this.attributes[name] = value; },
    remove() {
      for (const [key, value] of nodes) if (value === this) nodes.delete(key);
    },
  });
  const selectors = [
    'meta[name="description"]', 'meta[property="og:title"]',
    'meta[property="og:description"]', 'meta[property="og:url"]',
    'meta[property="og:type"]', 'meta[property="og:image"]',
    'meta[property="og:image:type"]', 'meta[property="og:image:width"]',
    'meta[property="og:image:height"]', 'meta[property="og:image:alt"]',
    'meta[name="twitter:title"]', 'meta[name="twitter:description"]',
    'meta[name="twitter:image"]', 'meta[name="twitter:image:alt"]',
    'meta[name="robots"]', 'link[rel="canonical"]',
  ];
  for (const selector of selectors) nodes.set(selector, createNode());
  globalThis.document = {
    title: "",
    querySelector: selector => nodes.get(selector),
    getElementById: id => nodes.get(id),
    createElement: createNode,
    head: { append: node => nodes.set(node.id ?? (node.attributes.property ? `meta[property="${node.attributes.property}"]` : node.attributes.name ? `meta[name="${node.attributes.name}"]` : `link[rel="${node.attributes.rel}"][type="${node.attributes.type}"]`), node) },
  };
  try {
    syncPageMeta("home");
    const markdownSelector = 'link[rel="alternate"][type="text/markdown"]';
    const llmsSelector = 'link[rel="describedby"][type="text/plain"]';
    assert.equal(nodes.get(markdownSelector).attributes.href, origin + "/index.md");
    assert.equal(nodes.get(llmsSelector).attributes.href, origin + "/llms.txt");
    const schema = nodes.get("site-schema");
    assert.equal(schema.type, "application/ld+json");
    const datedHome = buildPageGraph("home", { dateModified: "2026-11-19T12:34:56Z" });
    schema.textContent = serializeJsonLd(datedHome);
    syncPageMeta("home");
    assert.deepEqual(JSON.parse(schema.textContent), datedHome);

    const article = articles[0];
    syncPageMeta(article.page);
    assert.equal(document.title, article.title + " — LetsAimIt");
    assert.equal(nodes.get('meta[property="og:type"]').attributes.content, "article");
    assert.equal(nodes.get('meta[property="article:published_time"]').attributes.content, article.publishedAt);
    assert.equal(nodes.get('meta[property="article:author"]').attributes.content, origin + "/");
    assert.equal(nodes.get('link[rel="canonical"]').attributes.href, origin + article.path);
    assert.equal(nodes.get(markdownSelector).attributes.href, origin + article.path.slice(0, -1) + ".md");
    assert.equal(JSON.parse(schema.textContent)["@graph"].find(node => hasType(node, "Article")).headline, article.title);
    schema.textContent = serializeJsonLd(buildPageGraph(article.page, { origin, dateModified: "2026-11-20T09:30:00Z" }));
    syncPageMeta(article.page);
    assert.equal(nodes.get('meta[property="article:modified_time"]').attributes.content, "2026-11-20T09:30:00Z");

    syncPageMeta("programme");
    assert.equal(document.title, PAGE_META.programme.title + " — LetsAimIt");
    assert.equal(nodes.get('link[rel="canonical"]').attributes.href, origin + "/programme/");
    assert.equal(nodes.get('meta[property="og:url"]').attributes.content, origin + "/programme/");
    assert.equal(nodes.get(markdownSelector).attributes.href, origin + "/programme.md");
    assert.deepEqual(JSON.parse(schema.textContent), buildPageGraph("programme"));
    assert.ok(JSON.parse(schema.textContent)["@graph"].some(node => hasType(node, "FAQPage")));
    assert.equal(nodes.get('meta[property="og:type"]').attributes.content, "website");
    for (const property of ["published_time", "modified_time", "author"]) assert.equal(nodes.has(`meta[property="article:${property}"]`), false);
    assert.equal(nodes.get('meta[property="og:image"]').attributes.content, origin + "/assets/share-letsaimit-1200x630.png");

    syncPageMeta("parent");
    assert.equal(nodes.get('meta[name="robots"]').attributes.content, "noindex, follow");
    assert.deepEqual(JSON.parse(schema.textContent), buildPageGraph("parent"));
    assert.ok(!JSON.parse(schema.textContent)["@graph"].some(node => hasType(node, "FAQPage")));
    assert.equal(nodes.has(markdownSelector), false);
    assert.equal(nodes.has(llmsSelector), false);
    assert.equal(nodes.size, selectors.length + 1);

    syncPageMeta("blogs");
    assert.equal(nodes.get(markdownSelector).attributes.href, origin + "/blogs.md");
    assert.equal(nodes.get(llmsSelector).attributes.href, origin + "/llms.txt");
    assert.equal(nodes.size, selectors.length + 3);
  } finally {
    if (previousDocument === undefined) delete globalThis.document;
    else globalThis.document = previousDocument;
  }
});
