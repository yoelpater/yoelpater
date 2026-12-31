import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hint,initial,trace} from '../dist/hour/line.js';

test('the lost platform can be restored in eight clockwise turns',()=>{
  const board=initial();
  assert.deepEqual(trace(board),{linked:[0],won:false});
  for(const i of [1,2,3,5,6,6,7,9]){
    assert.equal(trace(board).won,false);
    assert.equal(hint(board),i);
    board[i]++;
  }
  assert.deepEqual(trace(board),{linked:[0,1,2,3,4,5,6,7,8,9],won:true});
  assert.equal(hint(board),-1);
  for(let i=0;i<board.length;i++){
    board[i]++;
    assert.equal(trace(board).won,false);
    board[i]--;
  }
});
test('hints recover every tile orientation, including previous turns and reversed straights',()=>{
  for(let j=0;j<128;j++){
    const board=initial().map((v,i)=>v+j*(i+3)+((j>>i)%4));
    let count=0;
    while(!trace(board).won){
      const i=hint(board);
      assert.ok(++count<=26&&i>=0);
      board[i]++;
    }
    assert.equal(trace(board).linked.length,10);
  }
});

