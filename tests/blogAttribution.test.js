import test from 'node:test';
import assert from 'node:assert/strict';
import {BLOG_INDEX_MONITOR} from '../supabase/functions/_shared/blog-index-monitor.js';
import {BLOG_ATTRIBUTION_CONSENT_VERSION, BLOG_REFRESHED_ATTRIBUTION_CONSENT_VERSION, BLOG_ATTRIBUTION_SESSION_KEY, BLOG_ATTRIBUTION_MAX_AGE_MS, BLOG_ATTRIBUTION_PATHS, BLOG_LEGACY_ATTRIBUTION_PATHS, BLOG_REFRESHED_ATTRIBUTION_PATHS,
  normalizeBlogAttribution, rememberConsentedBlogAttribution, readConsentedBlogAttribution,
  withdrawBlogAttributionConsent, blogAttributionForSubmission} from '../src/lib/blogAttribution.js';
import {rememberConsentedAcquisition, ACQUISITION_SESSION_KEY} from '../src/lib/parentAcquisition.js';
const blog={path:BLOG_ATTRIBUTION_PATHS[0],consentVersion:BLOG_ATTRIBUTION_CONSENT_VERSION};
const storage=()=>{const map=new Map();return {map,getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value),removeItem:key=>map.delete(key)};};
const options=(store,now=100)=>({storage:store,now,origin:'https://letsaimit.com',choice:'yes',gpc:false});
const capture=(store,overrides={})=>rememberConsentedBlogAttribution({href:'https://letsaimit.com'+blog.path,consent:true,storage:store,now:100,gpc:false,...overrides});

test('the growth source cohort appends exactly four guides while the original indexing cohort stays ten',()=>{
  assert.deepEqual(BLOG_LEGACY_ATTRIBUTION_PATHS,BLOG_INDEX_MONITOR.paths);assert.equal(BLOG_INDEX_MONITOR.paths.length,10);
  assert.deepEqual(BLOG_ATTRIBUTION_PATHS,[...BLOG_INDEX_MONITOR.paths,...BLOG_REFRESHED_ATTRIBUTION_PATHS]);
  assert.equal(BLOG_ATTRIBUTION_PATHS.length,14);assert.equal(new Set(BLOG_ATTRIBUTION_PATHS).size,14);
  assert.equal(BLOG_REFRESHED_ATTRIBUTION_PATHS.length,4);
  assert.notEqual(BLOG_ATTRIBUTION_SESSION_KEY,ACQUISITION_SESSION_KEY);
});
test('each newly supported guide requires its prospective consent version and keeps the same bounded optional flow',()=>{
  for(const path of BLOG_REFRESHED_ATTRIBUTION_PATHS) {
    const store=storage(),source={path,consentVersion:BLOG_REFRESHED_ATTRIBUTION_CONSENT_VERSION};
    assert.equal(capture(store,{href:'https://letsaimit.com'+path,consent:false}),null);
    assert.equal(store.map.size,0);
    assert.deepEqual(capture(store,{href:'https://letsaimit.com'+path}),source);
    assert.equal(normalizeBlogAttribution({...source,consentVersion:BLOG_ATTRIBUTION_CONSENT_VERSION}),null,'new guides cannot inherit the older consent date');
    assert.equal(blogAttributionForSubmission(source,false,options(store)),null);
    assert.deepEqual(blogAttributionForSubmission(source,true,options(store)),source);
    assert.deepEqual(capture(store,{href:'https://letsaimit.com'+BLOG_ATTRIBUTION_PATHS[0],now:200}),source,'first guide does not change when entering the legacy cohort');
    assert.equal(blogAttributionForSubmission(source,true,options(store,100+BLOG_ATTRIBUTION_MAX_AGE_MS)),null);
  }
  for(const path of BLOG_LEGACY_ATTRIBUTION_PATHS) {
    const source={path,consentVersion:BLOG_ATTRIBUTION_CONSENT_VERSION};
    assert.deepEqual(normalizeBlogAttribution(source),source,'old saved labels keep their date');
    assert.equal(normalizeBlogAttribution({...source,consentVersion:BLOG_REFRESHED_ATTRIBUTION_CONSENT_VERSION}),null);
  }
});
test('GPC, withdrawal and explicit QA suppress each newly supported guide without renewing or relabelling old sessions',()=>{
  for(const path of BLOG_REFRESHED_ATTRIBUTION_PATHS) {
    const store=storage(),href='https://letsaimit.com'+path;
    assert.equal(capture(store,{href,gpc:true}),null);assert.equal(store.map.size,0);
    const fresh=capture(store,{href});assert.ok(fresh);
    assert.equal(readConsentedBlogAttribution({...options(store),gpc:true}),null);assert.equal(store.map.size,0);
    capture(store,{href});withdrawBlogAttributionConsent(store);
    assert.equal(store.map.size,0);
    assert.equal(capture(store,{href:href+'?utm_source=letsaimit&utm_medium=referral&utm_campaign=seo-attribution-check'}),null);
    const old=capture(store),raw=store.getItem(BLOG_ATTRIBUTION_SESSION_KEY);
    assert.deepEqual(capture(store,{href,now:200}),old);assert.equal(store.getItem(BLOG_ATTRIBUTION_SESSION_KEY),raw);
  }
});
test('no href getter is read before affirmative permission or while GPC is active',()=>{
  const store=storage();
  const noConsent={consent:false,storage:store};Object.defineProperty(noConsent,'href',{get(){assert.fail('no consent URL read');}});
  assert.equal(rememberConsentedBlogAttribution(noConsent),null);
  const gpc={consent:true,gpc:true,storage:store};Object.defineProperty(gpc,'href',{get(){assert.fail('GPC URL read');}});
  assert.equal(rememberConsentedBlogAttribution(gpc),null);assert.equal(store.map.size,0);
});
test('only exact owned origins and cohort paths can create the finite label',()=>{
  const store=storage();for(const href of ['https://preview.vercel.app'+blog.path,'https://letsaimit.com.evil.test'+blog.path,'http://letsaimit.com'+blog.path,'https://user:password@letsaimit.com'+blog.path,'https://letsaimit.com/parent/','https://letsaimit.com/register/','https://letsaimit.com/blogs/first-football-session/','https://letsaimit.com'+blog.path.slice(0,-1)])assert.equal(capture(store,{href}),null);
  assert.equal(store.map.size,0);assert.deepEqual(capture(store,{href:'https://uat.letsaimit.com'+blog.path}),blog);
});
test('query strings, fragments and referrers never enter a saved guide label',()=>{
  const store=storage();assert.deepEqual(capture(store,{href:'https://letsaimit.com'+blog.path+'?email=private@example.test&child=private#private'}),blog);
  const value=JSON.parse(store.getItem(BLOG_ATTRIBUTION_SESSION_KEY));assert.deepEqual(Object.keys(value).sort(),['attribution','createdAt','expiresAt']);assert.deepEqual(value.attribution,blog);
  assert.doesNotMatch(JSON.stringify(value),/https|private|email|child|referrer|utm_|userId/);
});
test('first consented guide wins for the bounded tab lifetime without navigation or reads renewing it',()=>{
  const store=storage();capture(store);const original=store.getItem(BLOG_ATTRIBUTION_SESSION_KEY);
  assert.deepEqual(capture(store,{href:'https://letsaimit.com'+BLOG_ATTRIBUTION_PATHS[1],now:1000}),blog);
  assert.deepEqual(readConsentedBlogAttribution(options(store,100+BLOG_ATTRIBUTION_MAX_AGE_MS-1)),blog);
  assert.equal(store.getItem(BLOG_ATTRIBUTION_SESSION_KEY),original);
  assert.equal(readConsentedBlogAttribution(options(store,100+BLOG_ATTRIBUTION_MAX_AGE_MS)),null);
});
test('private-route reads may carry the old guide through OAuth without capturing a private path',()=>{
  const store=storage();capture(store);const original=store.getItem(BLOG_ATTRIBUTION_SESSION_KEY);
  assert.deepEqual(capture(store,{href:'https://letsaimit.com/parent/?resume=trial',now:200}),blog);
  assert.equal(store.getItem(BLOG_ATTRIBUTION_SESSION_KEY),original);
});
test('decline, withdrawal, GPC, foreign origins and invalid clocks clear optional context',()=>{
  for(const change of [{choice:'no'},{choice:null,currentVisitConsent:false},{gpc:true},{origin:'https://preview.vercel.app'},{now:99}]){
    const store=storage();capture(store);assert.equal(readConsentedBlogAttribution({...options(store),...change}),null);assert.equal(store.map.size,0);
  }
  const store=storage();capture(store);withdrawBlogAttributionConsent(store);assert.equal(readConsentedBlogAttribution(options(store)),null);
});
test('malformed labels and envelopes are omitted without a persistent storage fallback',()=>{
  for(const value of [null,[],{...blog,path:'/parent/'},{...blog,path:'https://letsaimit.com'+blog.path},{...blog,path:blog.path+'?private'},{...blog,consentVersion:'old'},{...blog,email:'private@example.test'},{path:blog.path}])assert.equal(normalizeBlogAttribution(value),null);
  const hostile={consentVersion:BLOG_ATTRIBUTION_CONSENT_VERSION};Object.defineProperty(hostile,'path',{enumerable:true,get(){throw Error('untrusted optional data');}});assert.equal(normalizeBlogAttribution(hostile),null);
  for(const raw of ['broken','null','[]','x'.repeat(1025),JSON.stringify({createdAt:100,expiresAt:999999,attribution:blog}),JSON.stringify({createdAt:100,expiresAt:100+BLOG_ATTRIBUTION_MAX_AGE_MS,attribution:blog,rawUrl:'private'})]){
    const store=storage();store.setItem(BLOG_ATTRIBUTION_SESSION_KEY,raw);assert.equal(readConsentedBlogAttribution(options(store)),null);assert.equal(store.map.size,0);
  }
  const blocked={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');},removeItem(){throw Error('blocked');}};
  assert.equal(capture(blocked),null);assert.equal(readConsentedBlogAttribution(options(blocked)),null);
});
test('only an approved explicit QA campaign suppresses guide capture and existing QA carry stays excluded',()=>{
  const qa='?utm_source=letsaimit&utm_medium=referral&utm_campaign=seo-attribution-check';
  const store=storage();assert.equal(capture(store,{href:'https://letsaimit.com'+blog.path+qa}),null);assert.equal(store.getItem(BLOG_ATTRIBUTION_SESSION_KEY),null);
  rememberConsentedAcquisition({href:'https://letsaimit.com/'+qa,consent:true,storage:store,now:100,gpc:false});
  assert.equal(capture(store,{now:200}),null);
  const clean=storage();assert.deepEqual(capture(clean,{href:'https://letsaimit.com'+blog.path+'?utm_campaign=seo-attribution-check'}),blog,'an unapproved partial tag is not inferred to be QA');
});
test('submission requires the separate affirmative consent, unchanged live source, permission and TTL',()=>{
  const store=storage();capture(store);
  assert.equal(blogAttributionForSubmission(blog,false,options(store)),null);
  assert.equal(blogAttributionForSubmission(blog,'true',options(store)),null);
  assert.deepEqual(blogAttributionForSubmission(blog,true,options(store)),blog);
  assert.equal(blogAttributionForSubmission({...blog,path:BLOG_ATTRIBUTION_PATHS[1]},true,options(store)),null);
  assert.equal(blogAttributionForSubmission(blog,true,{...options(store),choice:'no'}),null);
  capture(store);assert.equal(blogAttributionForSubmission(blog,true,options(store,100+BLOG_ATTRIBUTION_MAX_AGE_MS)),null);
});
