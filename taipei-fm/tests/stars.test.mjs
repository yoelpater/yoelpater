import test from 'node:test';
import assert from 'node:assert/strict';
import { crossings, levels, suggest, swap } from '../dist/hour/stars.js';

test('crossings exclude endpoints and include the closing edge',()=>{
  assert.deepEqual(crossings([0,1,2,3]),[]);
  assert.deepEqual(crossings([0,2,1,3]),[[0,2]]);
  assert.deepEqual(crossings([1,0,2,3]),[[1,3]]);
  assert.equal(crossings([0,2,4,1,3]).length,5);
  assert.equal(suggest([4,3,2,1,0]),null);
});

test('each sky can be solved from a fresh start in the intended moves',()=>{
  for(const [index,initial] of levels.entries()){
    const original=initial.slice();
    let board=initial;
    for(let cost=[1,3][index];cost>0;cost--){
      const hint=suggest(board);
      assert.equal(hint.cost,cost);
      board=swap(board,...hint.step);
      assert.equal(crossings(board).length,hint.count);
    }
    assert.deepEqual(initial,original);
    assert.equal(suggest(board),null);
    assert.equal(crossings(board).length,0);
  }
});

test('hints from arbitrary player moves always get closer to a solution',()=>{
  for(const initial of levels){
    let board=initial;
    for(let i=1;i<=96;i++){
      board=swap(board,i%board.length,Math.floor(i/7)%board.length);
      let next=board;
      let distance=suggest(next)?.cost??0;
      while(distance){
        const hint=suggest(next);
        assert.equal(hint.cost,distance--);
        next=swap(next,...hint.step);
      }
      assert.equal(crossings(next).length,0);
    }
  }
});
