import test from 'node:test';
import assert from 'node:assert/strict';
import { readAdminNavigation } from '../src/features/admin/register-navigation.js';
import { BLOG_ATTRIBUTION_PATHS } from '../src/lib/blogAttribution.js';
import { validateAuthReturnTarget, storeAuthReturnTarget, consumeAuthReturnTarget } from '../src/lib/authReturn.js';
import { readReviewIntent } from '../src/features/admin/review-contract.js';

const path=BLOG_ATTRIBUTION_PATHS[0];
test('weekly report deep links preserve exact source, table and open queue across a safe auth return',()=>{
  for(const path of BLOG_ATTRIBUTION_PATHS) for(const table of ['trial','enrol']) {
    const params=new URLSearchParams({view:'register',table,blog:path,followUp:'open'});
    assert.deepEqual(readAdminNavigation('?'+params),{view:'register',table,blog:path,followUp:'open'});
    const target='/admin/?'+params;
    assert.equal(validateAuthReturnTarget(target),target);
    const values=new Map(),storage={setItem:(k,v)=>values.set(k,v),getItem:k=>values.get(k),removeItem:k=>values.delete(k)};
    assert.equal(storeAuthReturnTarget(target,storage,1000),true);
    assert.equal(consumeAuthReturnTarget(storage,1001),target);
    assert.equal(consumeAuthReturnTarget(storage,1001),null);
  }
});
test('register navigation ignores unknown values, duplicate parameters and invalid source labels',()=>{
  const result=readAdminNavigation('?view=register&table=trial&blog='+encodeURIComponent(path)+'&followUp=open&extra=ignored');
  assert.deepEqual(result,{view:'register',table:'trial',blog:path,followUp:'open'});
  for(const blog of ['/private/','https://evil.example'+path,path+'?token=secret','%2Fblogs%2Fbalance-coordination-games-kids%2F'])
    assert.equal(readAdminNavigation('?view=register&blog='+encodeURIComponent(blog)).blog,null);
  assert.deepEqual(readAdminNavigation('?view=register&table=admin&followUp=closed'),{view:'register',table:'enrol',blog:null,followUp:null});
  assert.equal(readAdminNavigation('?view=register&view=billing').view,'overview');
  assert.equal(readAdminNavigation('?view=register&blog='+encodeURIComponent(path)+'&blog='+encodeURIComponent(path)).blog,null);
  for(const search of ['?view=register&table=trial&extra=ignored','?view=register&table=trial&blog='+encodeURIComponent('/private/'),'?view=register&table=trial&followUp=closed','?view=register&table=trial&table=enrol','?view=register&table=trial&access_token=secret'])
    assert.equal(validateAuthReturnTarget('/admin/'+search),null,'auth storage remains stricter than ordinary navigation');
});
test('existing workspaces and explicit review intents retain their independent routes',()=>{
  for(const [view,expected] of [['billing','billing'],['students','students'],['attendance','students'],['enquiries','enquiries']]) {
    assert.deepEqual(readAdminNavigation('?view='+view+'&blog='+encodeURIComponent(path)+'&followUp=open'),{view:expected,table:'enrol',blog:null,followUp:null});
    assert.equal(validateAuthReturnTarget('/admin/?view='+view),'/admin/?view='+view);
  }
  const target='/admin/?requestId=20000000-0000-4000-8000-000000000001&requestedDecision=accept';
  assert.equal(readAdminNavigation(target.split('/admin/')[1]).view,'overview');
  assert.deepEqual(readReviewIntent(target.split('/admin/')[1]),{id:'20000000-0000-4000-8000-000000000001',decision:'accepted'});
  assert.equal(validateAuthReturnTarget(target),target);
});
