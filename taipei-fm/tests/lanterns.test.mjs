import test from 'node:test';
import assert from 'node:assert/strict';
import { mount } from '../dist/hour/lanterns.js';

// A small scheduler advances the actual game loop without waiting on music.
function puzzle(t, audio=()=>null){
  let id=0, now=0, wins=0;
  const pending=new Map();
  t.mock.method(globalThis,'setTimeout',(f,delay)=>{
    pending.set(++id,{f,at:now+delay});
    return id;
  });
  t.mock.method(globalThis,'clearTimeout',id=>pending.delete(id));
  function tick(ms){
    const end=now+ms;
    while(pending.size){
      const [key,{f,at}]=[...pending].sort(([,a],[,b])=>a.at-b.at)[0];
      if(at>end)break;
      now=at;
      pending.delete(key);
      f();
    }
    now=end;
  }
  class Element extends EventTarget {
    classList={add(){},remove(){},toggle(){}};
    style={setProperty(){}};
    setAttribute(name,value){this[name]=value}
    set innerHTML(html){this.children=Array.from(html.matchAll(/<span>/g),()=>new Element())}
    remove(){}
    click(){this.dispatchEvent(new Event('click'))}
  }
  const previous=globalThis.document;
  globalThis.document=new Element();
  t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document});
  const nodes={},lamps=Array.from({length:5},()=>new Element());
  const host=new Element();
  host.querySelector=key=>nodes[key]??=new Element();
  host.querySelector('.lantern-puzzle').querySelectorAll=()=>lamps;
  const dispose=mount(host,{audio,win:()=>wins++});
  const hide=value=>{document.hidden=value;document.dispatchEvent(new Event('visibilitychange'))};
  const type=n=>document.dispatchEvent(Object.assign(new Event('keydown'),{key:String(n)}));
  return {
    tick,hide,type,dispose,wins:()=>wins,pending:()=>pending.size,
    play:()=>nodes['.lt-play'].click(),guide:()=>nodes['.lt-hint'].click(),
    choose:n=>lamps[n-1].click(),status:()=>nodes['.lt-status'].textContent,
    slots:()=>nodes['.lt-slots'].children.map(el=>el.textContent).join('')
  };
}

test('lanterns support muted clues, mistakes, replay and all three rounds',t=>{
  const p=puzzle(t);
  p.play(); p.choose(1); p.tick(200);
  assert.equal(p.slots(),'1');
  p.tick(2300);
  assert.equal(p.slots(),'');
  p.type(1); p.choose(2);
  assert.equal(p.slots(),'1');
  p.play(); p.tick(2500);
  assert.equal(p.slots(),'1');
  p.guide();
  assert.match(p.status(),/lantern 3/);
  p.choose(3); p.type(4); p.tick(4000);
  assert.match(p.status(),/lantern 5/);
  for(const n of [5,4,2,3])p.type(n);
  p.tick(4750);
  for(const n of [4,3,5,2,1])p.choose(n);
  assert.equal(p.wins(),0);
  p.tick(1000); p.play(); p.type(1); p.tick(2500);
  assert.equal(p.wins(),1);
  p.dispose();
});

test('a hidden page restarts the clue and cleanup cancels delayed sounds',t=>{
  const p=puzzle(t);
  p.guide();p.tick(900);
  assert.equal(p.slots(),'13');
  p.hide(true);p.tick(5000);
  assert.equal(p.pending(),0);
  p.hide(false);p.tick(205);
  assert.equal(p.slots(),'1');
  p.dispose();p.tick(5000);
  assert.equal(p.pending(),0);
  p.type(1);
  assert.equal(p.pending(),0);
  assert.equal(p.wins(),0);
});

test('market bells are pitched in ascending order and stop on exit',t=>{
  const pitched=[],voices=[];
  const noop=()=>{};
  const ctx={
    currentTime:0,
    destination:{},
    createOscillator(){
      const voice={
        context:ctx,
        frequency:{setValueAtTime:noop,exponentialRampToValueAtTime:hz=>pitched.push(hz)},
        connect:node=>node,start:noop,stop:when=>voice.end=when
      };
      voices.push(voice);
      return voice;
    },
    createGain(){
      return {connect:noop,gain:{
        setValueAtTime:noop,linearRampToValueAtTime:noop,exponentialRampToValueAtTime:noop,
        cancelScheduledValues:noop,setTargetAtTime:noop
      }};
    }
  };
  const p=puzzle(t,()=>ctx);
  for(let i=1;i<=5;i++)p.choose(i);
  const roots=pitched.filter((_,i)=>i%4===0);
  assert.deepEqual(roots,[261.626,293.665,329.628,391.995,440]);
  p.dispose();
  assert.ok(voices.every(v=>v.end<=.05));
});
