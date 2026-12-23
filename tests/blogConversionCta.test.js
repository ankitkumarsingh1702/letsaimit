import test from 'node:test';
import assert from 'node:assert/strict';
import { articles } from '../src/features/blog/articles.js';
import { BLOG_ATTRIBUTION_PATHS } from '../src/lib/blogAttribution.js';

test('only the exact ten monitored guides expose a closing trusted trial and official call',async()=>{
  const [{createServer},React,{renderToStaticMarkup}]=await Promise.all([import('vite'),import('react'),import('react-dom/server')]);
  const vite=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom'});
  try {
    const [{BlogArticle},{SiteActionsProvider}]=await Promise.all([vite.ssrLoadModule('/src/pages/BlogArticle.jsx'),vite.ssrLoadModule('/src/context/SiteActions.jsx')]);
    const render=article=>renderToStaticMarkup(React.createElement(SiteActionsProvider,{value:{openForm:()=>{throw new Error('render cannot open a form')}}},React.createElement(BlogArticle,{article})));
    assert.equal(BLOG_ATTRIBUTION_PATHS.length,10);
    for(const path of BLOG_ATTRIBUTION_PATHS) {
      const article=articles.find(a=>a.path===path);assert.ok(article?.coachingCta);
      const html=render(article);
      assert.equal((html.match(/id="article-first-session-title"/g)||[]).length,1);
      assert.equal((html.match(/id="article-coaching-title"/g)||[]).length,1,'existing early conversion card stays intact');
      const closing=html.slice(html.indexOf('<aside class="blog-further-reading blog-closing-cta"'),html.indexOf('</aside>',html.indexOf('<aside class="blog-further-reading blog-closing-cta"')));
      assert.match(closing,/data-action="trial"/);assert.match(closing,/href="tel:\+918868886074"/);
      assert.match(closing,/first session is free after confirmation/);assert.doesNotMatch(closing,/data-cta-context|limited|last.*place/i);
      assert.ok(html.indexOf('article-first-session-title')>html.indexOf('class="blog-article-section"'),'closing hook follows real guide content');
    }
    const unrelated=articles.find(a=>!BLOG_ATTRIBUTION_PATHS.includes(a.path));
    assert.doesNotMatch(render(unrelated),/article-first-session-title|blog-closing-cta/);
  } finally {await vite.close();}
});
