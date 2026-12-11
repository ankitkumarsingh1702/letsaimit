import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {initializePhotoCollage} from '../src/behavior/collage.js';

test('photo motion follows scroll, reverses, settles, respects a changed preference, and cleans up', () => {
  const dom=new JSDOM('<div data-scroll-collage><div class="collage-photo collage-conversation" style="left:270px;top:200px"></div><div class="collage-photo" style="left:120px;top:110px"></div></div>');
  const previous=new Map();
  const frames=new Map();let next=0;let top=880;let reduced=false;const changes=new Set();
  const mql={get matches(){return reduced},addEventListener(type,fn){changes.add(fn)},removeEventListener(type,fn){changes.delete(fn)}};
  dom.window.matchMedia=()=>mql;
  Object.defineProperty(dom.window,'innerHeight',{value:900,writable:true});
  const globals={window:dom.window,document:dom.window.document,requestAnimationFrame:fn=>{frames.set(++next,fn);return next},cancelAnimationFrame:id=>frames.delete(id)};
  for(const [key,value] of Object.entries(globals)){previous.set(key,Object.getOwnPropertyDescriptor(globalThis,key));Object.defineProperty(globalThis,key,{value,writable:true,configurable:true})}
  const field=document.querySelector('[data-scroll-collage]');
  Object.defineProperties(field,{clientWidth:{value:600,configurable:true},clientHeight:{value:480}});
  field.getBoundingClientRect=()=>({top,bottom:top+480,width:600,height:480});
  const photo=field.lastElementChild;
  const flush=()=>{const pending=[...frames.values()];frames.clear();pending.forEach(fn=>fn())};
  const scrollTo=position=>{top=position;window.dispatchEvent(new window.Event('scroll'));flush()};
  let stop;
  try {
    stop=initializePhotoCollage(field);flush();
    const entry=photo.style.getPropertyValue('--motion-x');
    scrollTo(450);const middle=photo.style.getPropertyValue('--motion-x');
    assert.notEqual(middle,entry,'the photo moves as the visitor scrolls');
    scrollTo(70);assert.equal(field.dataset.collageProgress,'1.000');
    assert.equal(photo.style.getPropertyValue('--motion-scale'),'1.0000');
    const settled=photo.getAttribute('style');scrollTo(0);assert.equal(photo.getAttribute('style'),settled,'settled photos do not continue drifting');
    scrollTo(880);assert.equal(photo.style.getPropertyValue('--motion-x'),entry,'scrolling back restores the entry position');
    reduced=true;changes.forEach(fn=>fn());
    assert.equal(field.dataset.collageMotion,'still');assert.equal(photo.style.getPropertyValue('--motion-x'),'');
    scrollTo(450);assert.equal(frames.size,0,'reduced motion does not schedule transform frames');
    assert.equal(field.dataset.collageProgress,undefined);
    reduced=false;changes.forEach(fn=>fn());flush();assert.equal(field.dataset.collageMotion,'scroll');assert.ok(photo.style.getPropertyValue('--motion-x'));
    Object.defineProperty(field,'clientWidth',{value:390,configurable:true});window.dispatchEvent(new window.Event('resize'));flush();
    assert.ok(!photo.getAttribute('style').includes('NaN'),'resizing keeps finite positions');
    window.dispatchEvent(new window.Event('scroll'));assert.equal(frames.size,1);stop();stop=undefined;
    assert.equal(frames.size,0,'cleanup cancels queued animation');assert.equal(changes.size,0);assert.equal(field.dataset.collageMotion,undefined);
    scrollTo(70);assert.equal(frames.size,0,'cleanup removes the scroll listener');
    stop=initializePhotoCollage(field);flush();assert.equal(changes.size,1,'remount adds one preference listener');
  } finally {
    stop?.();dom.window.close();for(const [key,descriptor] of previous){if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key]}
  }
});
