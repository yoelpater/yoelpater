import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mount as tennis } from '../dist/games/court.js';
import { mount as run } from '../dist/games/ride.js';
import { record, readProgress } from '../dist/arcade.js';

// Run real game loops with a synthetic clock, pointer events and no rasterization.
function simulate(mount,width,height,play){
  let frame, target, result, time=0, elapsed=0, pause=false, listeners=0;
  const makeTarget=()=>{
    const events=new Map();
    return {
      addEventListener(k,f){events.set(k,f);listeners++},
      removeEventListener(k,f){assert.equal(events.get(k),f);events.delete(k);listeners--},
      dispatch(k,x){events.get(k)?.({pointerId:1,button:0,clientX:x,preventDefault(){}})}
    };
  };
  const noop=()=>{};
  const gradient=()=>({addColorStop:noop});
  const surface=()=>{
    const canvas={...makeTarget(),style:{},getBoundingClientRect:()=>({width,height,left:0,top:0})};
    const context=new Proxy({
      canvas,createRadialGradient:gradient,createLinearGradient:gradient,
      ellipse(x,y,rx,ry){
        // Follow the wide, flat landing marker Poyi sees on the baseline.
        if(Math.abs(y-height*.825)<.01&&rx>10&&ry/rx<.35)target=x;
      }
    },{get:(obj,k)=>obj[k]??noop});
    canvas.getContext=()=>context;
    return canvas;
  };
  globalThis.window={...makeTarget(),matchMedia:()=>({matches:true})};
  globalThis.document={...makeTarget(),createElement:surface};
  globalThis.ResizeObserver=class {observe(){} disconnect(){}};
  globalThis.requestAnimationFrame=callback=>{frame=callback;return 1};
  globalThis.cancelAnimationFrame=()=>{frame=null};
  const canvas=surface();
  const dispose=mount(canvas,{
    paused:()=>pause,sfx:noop,
    finish(value){assert.equal(result,undefined);result=value}
  });
  const tap=x=>{canvas.dispatch('pointerdown',x);canvas.dispatch('pointerup',x)};
  function advance(){
    const next=frame;
    frame=null;
    next(time+=50);
  }
  try {
    advance();
    pause=true;
    for(let i=0;i<400;i++)advance();
    assert.equal(result,undefined);
    pause=false;
    while(!result&&elapsed<180000){
      if(play)play(elapsed,target,tap);
      target=null;
      advance();elapsed+=50;
    }
    assert.ok(result,'game timed out');
    return result;
  } finally {
    dispose();assert.equal(listeners,0);
    for(const k of ['window','document','ResizeObserver','requestAnimationFrame','cancelAnimationFrame'])delete globalThis[k];
  }
}
test('runner finishes on a phone when jumping to the note arcs and loses without input',()=>{
  const gates=new Set([4700,8200,11200,13800,16800,19100,21250,24100,26250,28100,31000,33500,
    35550,37400,40100,42300,44100,46550,48950,50700,52400,54700,56650,58750]);
  const result=simulate(run,375,715,(ms,_,tap)=>{if(gates.has(ms+350))tap(100)});
  assert.ok(result.won);
  assert.equal(result.distance,500);
  assert.ok(result.score>500);
  const loss=simulate(run,920,520);
  assert.equal(loss.won,false);
  assert.equal(record(readProgress(),'ride',loss),false);
});
test('following the court marker wins and awards a stamp, standing still loses',()=>{
  const result=simulate(tennis,900,520,(_,x,tap)=>{if(x)tap(x)});
  assert.ok(result.won);
  assert.ok(result.score>=550);
  assert.equal(record(readProgress(),'court',result),true);
  const loss=simulate(tennis,320,452);
  assert.equal(loss.won,false);
  assert.ok(loss.detail.includes('–5'));
});
