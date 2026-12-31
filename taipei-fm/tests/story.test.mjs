import assert from 'node:assert/strict';
import { test } from 'node:test';
import { statSync } from 'node:fs';
import { journey, advance, collect } from '../dist/hour/story.js';

test('a new player must visit the three stations in order',()=>{
  const data=journey();
  assert.deepEqual(data,{chapter:0,muted:false,endings:[]});
  advance(data,2);
  collect(data,'coffee');
  assert.deepEqual(data.endings,[]);
  assert.equal(data.chapter,0);
  for(let i=0;i<3;i++){
    advance(data,i);
    assert.equal(data.chapter,i+1);
    advance(data,i);
    assert.equal(data.chapter,i+1);
  }
  advance(data,3);
  assert.equal(data.chapter,3);
});

test('replay keeps the last stop and only counts distinct, valid tickets',()=>{
  const data=journey({chapter:3,muted:true});
  for (const key of ['coffee','coffee','home','rally','bogus'])collect(data,key);
  advance(data,1);
  assert.deepEqual(journey(JSON.parse(JSON.stringify(data))),
    {chapter:3,endings:['rally','coffee','home'],muted:true});
});

test('malformed or incomplete progress never unlocks tickets',()=>{
  for(const value of [null,{},'bad',{chapter:4},{chapter:-1},{chapter:'1'}])
    assert.deepEqual(journey(value),journey());
  assert.deepEqual(journey({chapter:1,endings:['rally']}),{chapter:1,muted:false,endings:[]});
  assert.deepEqual(journey({chapter:3,endings:'coffee'}).endings,[]);
  assert.deepEqual(journey({chapter:3,endings:['home',{},'home']}).endings,['home']);
});

test('the story, alternative phone layouts, games and broadcast ship together',()=>{
  function shipped(path){
    assert.ok(statSync(new URL('../dist/hour/'+path,import.meta.url)).size>4000,path);
  }
  for(const id of ['cover','portrait','line','lanterns','stars','ticket','rally','coffee','home','rally-mobile','coffee-mobile','lanterns-mobile'])shipped(id+'.webp');
  for(const id of ['overture','ending','air'])shipped(id+'.mp3');
  for(const id of ['line','stars','lanterns','pass'])shipped(id+'.js');
});
