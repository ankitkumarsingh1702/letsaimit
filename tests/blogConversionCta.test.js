import test from 'node:test';
import assert from 'node:assert/strict';
import { articles } from '../src/features/blog/articles.js';
import { BLOG_ATTRIBUTION_PATHS } from '../src/lib/blogAttribution.js';

test('the ten monitored guides and four explicitly selected refreshes expose a closing trusted trial and official call',async()=>{
  const [{createServer},React,{renderToStaticMarkup}]=await Promise.all([import('vite'),import('react'),import('react-dom/server')]);
  const vite=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom'});
  try {
    const [{BlogArticle},{SiteActionsProvider}]=await Promise.all([vite.ssrLoadModule('/src/pages/BlogArticle.jsx'),vite.ssrLoadModule('/src/context/SiteActions.jsx')]);
    const render=article=>renderToStaticMarkup(React.createElement(SiteActionsProvider,{value:{openForm:()=>{throw new Error('render cannot open a form')}}},React.createElement(BlogArticle,{article})));
    assert.equal(BLOG_ATTRIBUTION_PATHS.length,10);
    const refreshed = articles.filter(article => article.coachingCta?.closing === true);
    assert.deepEqual(refreshed.map(article => article.path).sort(), [
      '/blogs/choosing-basketball-coaching-bengaluru/',
      '/blogs/football-coaching-by-age-5-to-14-bangalore/',
      '/blogs/how-to-learn-basketball-for-beginners-and-kids-bangalore/',
      '/blogs/kids-fitness-programmes-bangalore/',
    ].sort(), 'closing opt-in is limited to the four researched refreshes');
    for(const path of [...BLOG_ATTRIBUTION_PATHS, ...refreshed.map(article => article.path)]) {
      const article=articles.find(a=>a.path===path);assert.ok(article?.coachingCta);
      const html=render(article);
      assert.equal((html.match(/id="article-first-session-title"/g)||[]).length,1);
      assert.equal((html.match(/id="article-coaching-title"/g)||[]).length,1,'existing early conversion card stays intact');
      const closing=html.slice(html.indexOf('<aside class="blog-further-reading blog-closing-cta"'),html.indexOf('</aside>',html.indexOf('<aside class="blog-further-reading blog-closing-cta"')));
      assert.match(closing,/data-action="trial"/);assert.match(closing,/href="tel:\+918868886074"/);
      assert.match(closing,/first session is free after confirmation/);assert.doesNotMatch(closing,/data-cta-context|limited|last.*place/i);
      assert.ok(html.indexOf('article-first-session-title')>html.indexOf('class="blog-article-section"'),'closing hook follows real guide content');
    }
    const unrelated=articles.find(a=>!BLOG_ATTRIBUTION_PATHS.includes(a.path) && a.coachingCta?.closing !== true);
    assert.doesNotMatch(render(unrelated),/article-first-session-title|blog-closing-cta/);
    assert.doesNotMatch(render({...unrelated, coachingCta: {...refreshed[0].coachingCta, closing: 'true'}}),/article-first-session-title|blog-closing-cta/,'a non-boolean flag cannot enable a closing hook');
  } finally {await vite.close();}
});
