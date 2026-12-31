import assert from 'node:assert/strict';
import { test } from 'node:test';
import { statSync } from 'node:fs';
import { Queue, tracks, bonus, home, prize, clock, getCountdown } from '../dist/radio.js';

test('starts with Poyi, cycles in both directions and keeps the bonus hidden',()=>{
  const q=new Queue();
  assert.equal(q.current.id,'poyi');
  q.step(-1);
  assert.equal(q.current.id,'code');
  q.step(1,true);
  assert.equal(q.current.id,'poyi');
  q.select(bonus);
  assert.equal(q.current.id,'poyi');
});
test('the cat unlock persists, including repeat and favorites',()=>{
  const q=new Queue();
  q.bonus=true;
  q.select(bonus);
  q.toggleLike();
  q.repeat=true;
  const next=new Queue(JSON.parse(JSON.stringify(q.snapshot())));
  next.step(1,true);
  assert.equal(next.current.id,'sky');
  assert.ok(next.liked.has(bonus));
  next.step(1);
  assert.equal(next.current.id,'poyi');
});
test('shuffle plays a complete cycle, remembers previous and resumes in order',()=>{
  const q=new Queue({shuffle:true},()=>0.3);
  const order=[q.index];
  for(let i=1;i<q.all.length;i++){q.step(1,true);order.push(q.index)}
  assert.equal(new Set(order).size,q.all.length);
  q.step(-1);
  assert.equal(q.index,order.at(-2));
  q.step(1);
  assert.equal(q.index,order.at(-1));
  q.step(1);
  assert.notEqual(q.index,order.at(-1));
});
test('favorites wrap, cope with removing a track and can always leave favorites mode',()=>{
  const q=new Queue({liked:[0,3],favorites:true});
  q.step(-1);
  assert.equal(q.index,3);
  q.toggleLike();
  q.step(1,true);
  assert.equal(q.index,0);
  q.step(1);
  assert.equal(q.index,0);
  q.toggleLike();
  assert.equal(q.favorites,false);
  q.step(1);
  assert.equal(q.index,1);
});
test('invalid saved selections are not used',()=>{
  const q=new Queue({favorites:true,index:77,liked:['bad',57,bonus]});
  assert.equal(q.index,home);
  assert.equal(q.favorites,false);
  assert.equal(q.liked.size,0);
});
test('timer handles paused, delayed, running and expired states',()=>{
  assert.equal(getCountdown({end:61000},1050),60);
  assert.equal(getCountdown({end:0,remaining:2005},900000),3);
  assert.equal(getCountdown({end:2000},8000),0);
  assert.equal(clock(3660),'61:00');
  assert.equal(clock(9),'0:09');
});
test('all artwork, tracks and background sounds ship with the app',()=>{
  function shipped(path) {
    assert.ok(statSync(new URL('../dist/'+path,import.meta.url)).size>10000,path);
  }
  for(const {id} of tracks) {
    for(const suffix of ['','-small','-portrait'])shipped('art/'+id+suffix+'.webp');
    shipped('music/'+id+'.mp3');
  }
  for(const name of ['night','rain','vinyl','purr'])shipped('music/'+name+'.mp3');
});

test('existing favorites and tabby bonus map to the original tracks',()=>{
  const q=new Queue({bonus:true,liked:[0,1,2,3,4,5]});
  assert.deepEqual([...q.liked].map(i=>tracks[i].id),['golden','rally','cafe','train','code','sky']);
  assert.equal(q.current.id,'poyi');
  assert.ok(!q.all.includes(prize));
});
test('arcade unlock is independent of the New Year broadcast',()=>{
  const q=new Queue();
  assert.equal(q.all.length,7);
  q.select(prize);
  assert.equal(q.index,home);
  q.prize=true;
  q.select(prize);
  q.toggleLike();
  const restored=new Queue(q.snapshot());
  assert.equal(restored.current.id,'duo');
  assert.equal(restored.liked.has(prize),true);
  assert.equal(restored.bonus,false);
  restored.bonus=true;
  assert.equal(new Set(restored.all).size,tracks.length);
  restored.step(1);
  assert.equal(restored.current.id,'poyi');
});
