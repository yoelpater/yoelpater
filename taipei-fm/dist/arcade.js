import {icon} from './icons.js';

const games={
  court:{title:'Neon Rally', prompt:'Play tennis', stamp:'Score 200 pts',
    goal:'Beat the tabby to five points.',
    controls:'Drag anywhere or use ← → to meet the ball at the marker. Poyi swings for you. Catch it off-center to aim wide.',
    load:()=>import('./games/court.js')},
  ride:{title:'Rooftop Rush', prompt:'Run the skyline', stamp:'Reach 100 m',
    goal:'Run 500 m and collect golden notes.',
    controls:'Tap or press Space to jump over cones. Jump again in the air to go higher. Follow the notes for timing.',
    load:()=>import('./games/ride.js')},
  studio:{title:'Beat Studio', prompt:'Make a loop', stamp:'Play one bar',
    load:()=>import('./studio.js')}
};
const keys=Object.keys(games);
const storageKey='taipei-fm.arcade.v1';

export function readProgress(data){
  return {
    stamps:keys.filter(k=>Array.isArray(data?.stamps)&&data.stamps.includes(k)),
    best:Object.fromEntries(['court','ride'].map(k=>[k,Number.isSafeInteger(data?.best?.[k])?Math.max(0,data.best[k]):0])),
    sound:data?.sound!==false
  };
}
export function record(data,key,result){
  if(!keys.includes(key))return false;
  const score=Number.isSafeInteger(result.score)?Math.max(0,result.score):0;
  if(key!=='studio')data.best[key]=Math.max(score,data.best[key]);
  const earned=key==='studio'||(key==='court'&&score>=200)||(key==='ride'&&result.distance>=100);
  if(!earned||data.stamps.includes(key))return false;
  data.stamps.push(key);
  return true;
}
const paw='<svg class="paw" viewBox="0 0 17 15" aria-hidden="true" fill="currentColor"><path d="M4 1h3v1h1v3H7v1H5V5H4zM10 1h3v4h-1v1h-2V5H9V2h1zM0 5h2v1h1v3H1V8H0zM15 5h2v3h-1v1h-2V6h1zM6 7h5v1h1v2h2v4h-4v-1H7v1H3v-4h2V8h1z"/></svg>';
const $=id=>document.getElementById(id);
const focus=el=>el?.focus({preventScroll:true});
function tool(id,label,glyph) {
  return '<button id="'+id+'" aria-label="'+label+'" title="'+label+'">'+icon(glyph)+'</button>';
}
function label(button,name,glyph) {
  button.setAttribute('aria-label',name);
  button.title=name;
  button.innerHTML=icon(glyph);
}
function cover(key){return './art/cover-'+key+'.webp'}
export function setupArcade(radio){
  const dialog=$('arcade'), bar=$('cabinetTools'), body=$('cabinet'), back=$('arcadeBack'), toast=$('stampToast');
  let state;
  try{state=JSON.parse(localStorage.getItem(storageKey))}catch{}
  const data=readProgress(state);
  const save=()=>{try{localStorage.setItem(storageKey,JSON.stringify(data))}catch{}};
  if(data.stamps.length===keys.length&&!radio.prize())radio.unlock();
  let current='', dispose=null, resume=false, version=0, phase='', notifyTimer;
  let audio=null;
  function sfx(name){
    if(!data.sound||!audio||audio.state!=='running')return;
    const tune={tap:[392],hit:[262,523],good:[660,880],bad:[247,165],win:[523,659,784,1047]}[name];
    if(!tune)return;
    tune.forEach((hz,i)=>{
      const voice=audio.createOscillator(),g=audio.createGain();
      const t=audio.currentTime+i*(name==='win' ? .09 : .04);
      voice.type='triangle';
      voice.frequency.value=hz;
      g.gain.setValueAtTime(.0001,t);
      g.gain.exponentialRampToValueAtTime(.095,t+.005);
      g.gain.exponentialRampToValueAtTime(.0001,t+(name==='win' ? .35 : .14));
      voice.connect(g).connect(audio.destination);
      voice.start(t);voice.stop(t+.38);
    });
  }
  function notify(message){
    clearTimeout(notifyTimer);
    toast.innerHTML=paw+'<span>'+message+'</span>';
    toast.hidden=false;
    notifyTimer=setTimeout(()=>toast.hidden=true,3200);
  }
  function award(key,result={}){
    if(key==='studio'&&data.stamps.includes(key))return;
    const stamp=record(data,key,result);
    save();
    if(stamp){
      const complete=data.stamps.length===keys.length;
      if(complete)radio.unlock();
      notify(complete?'All 3 stamps! Extra Life unlocked.':'Paw stamp collected · '+data.stamps.length+' / 3');
    }
  }
  function reset(){
    version++;
    dispose?.();dispose=null;
    if(resume){resume=false;current='';radio.start()}
    current='';phase='';
    bar.replaceChildren();body.replaceChildren();
    toast.hidden=true;
    body.scrollTop=0;
  }
  function close(){
    reset();
    dialog.close();
    radio.suspend(false);
  }
  function syncRadio(){
    if(!$('gameMusic'))return;
    const off=radio.media.paused;
    const btn=$('gameMusic');
    label(btn,off?'Play radio':'Pause radio','music');
    btn.setAttribute('aria-pressed',String(!off));
  }
  function syncSound(){
    const btn=$('gameSound');
    label(btn,data.sound?'Mute game sounds':'Enable game sounds',data.sound?'volume':'mute');
    btn.setAttribute('aria-pressed',String(data.sound));
  }
  function toolbar(){
    const game=games[current];
    dialog.dataset.page=current||'lobby';
    label(back,game?'Back to arcade':'Back to radio','back');
    $('cabinetTitle').textContent=game?game.title:'Poyi’s Arcade';
    if(current==='studio'){
      bar.innerHTML=tool('closeStudio','Back to radio','close');
      $('closeStudio').onclick=close;
      return;
    }
    bar.innerHTML=tool('gameMusic','Play radio','music')+(game?tool('gameSound','Mute game sounds','volume')+tool('gamePause','Pause game','pause'):'');
    syncRadio();
    $('gameMusic').onclick=()=>{radio.toggle();syncRadio();if(phase==='playing')focus($('gameScreen'))};
    if(!game)return;
    syncSound();
    $('gameSound').onclick=()=>{
      data.sound=!data.sound;
      if(data.sound){audio=radio.audio();sfx('tap')}
      syncSound();save();
      if(phase==='playing')focus($('gameScreen'));
    };
    $('gamePause').hidden=true;
    $('gamePause').onclick=pause;
  }
  radio.media.addEventListener('play',syncRadio);
  radio.media.addEventListener('pause',syncRadio);
  function lobby(){
    const prev=current;
    reset();
    toolbar();
    const complete=radio.prize();
    body.innerHTML='<div class="shelf"><div class="cartridges">'+keys.map(k=>{
      const game=games[k], earned=data.stamps.includes(k);
      return '<button class="cartridge" data-cart="'+k+'"><img alt="" src="'+cover(k)+'">'+
        '<span class="cart-info"><span class="cart-title">'+game.title+'</span>'+
        '<span class="cart-mode">'+game.prompt+'</span>'+
        '<span class="stamp-label'+(earned?' earned':'')+'">'+paw+(earned?'Collected':game.stamp)+'</span></span>'+
        icon('right')+'</button>';
    }).join('')+'</div>'+
      (complete?'<button class="reward ready" id="takePrize"><img alt="" src="./art/duo-small.webp"><span><b>Extra Life</b><small>Bonus track unlocked</small></span>'+icon('play')+'</button>':
      '<div class="reward">'+icon('lock')+'<span><b>Secret track</b><small>Collect all three paw stamps</small></span><strong>'+data.stamps.length+' / 3</strong></div>')+'</div>';
    body.querySelectorAll('[data-cart]').forEach(el=>el.onclick=()=>load(el.dataset.cart));
    if(complete)$('takePrize').onclick=()=>{close();radio.listen()};
    if(prev)focus(body.querySelector('[data-cart="'+prev+'"]'));
    else focus(back);
  }
  function message(title,description,action,fn,detail='',extra=''){
    const modal=$('gameOverlay');
    modal.innerHTML='<div class="game-message"><h3>'+title+'</h3><p>'+description+'</p>'+
      (detail?'<p class="record">'+detail+'</p>':'')+
      '<div class="game-buttons"><button class="primary" id="startGame">'+icon('play')+action+'</button>'+extra+'</div></div>';
    modal.hidden=false;
    modal.scrollTop=0;
    $('startGame').onclick=fn;
    focus($('startGame'));
  }
  function pause(){
    if(phase!=='playing')return;
    phase='paused';
    $('gamePause').hidden=true;
    message('Paused','Take your time.','Resume',()=>{
      phase='playing';
      $('gameOverlay').hidden=true;
      $('gamePause').hidden=false;
      if(data.sound)audio=radio.audio();
      focus($('gameScreen'));
    },'','<button class="secondary" id="leaveGame">Exit game</button>');
    $('leaveGame').onclick=lobby;
  }
  function play(mount){
    dispose?.();dispose=null;
    const token=++version;
    phase='playing';
    $('gamePause').hidden=false;
    $('gameOverlay').hidden=true;
    if(data.sound)audio=radio.audio();
    sfx('tap');
    const screen=$('gameScreen');
    screen.hidden=false;
    focus(screen);
    dispose=mount(screen,{
      sfx,paused:()=>document.hidden||phase!=='playing',
      finish(result){
        if(token!==version||phase==='done')return;
        phase='done';
        $('gamePause').hidden=true;
        const best=result.score>data.best[current];
        award(current,result);
        sfx(result.won?'win':'bad');
        message(result.won?(current==='court'?'Match won!':'Made it!'):(current==='court'?'Tabby wins':'Run complete'),
          result.detail,'Play again',()=>play(mount),
          result.score+' pts · '+(best?'New best!':'Best '+data.best[current]),
          '<button class="secondary" id="leaveGame">Arcade</button>');
        $('leaveGame').onclick=lobby;
      }
    });
  }
  async function load(key){
    reset();current=key;
    const game=games[key], token=version;
    toolbar();
    body.innerHTML='<div class="loading">Loading…</div>';
    if(key==='studio'){
      resume=!radio.media.paused;
      radio.pause();
    }
    try {
      const {mount}=await game.load();
      if(version!==token)return;
      if(key==='studio'){
        body.innerHTML='<div id="studioHost"></div>';
        dispose=mount($('studioHost'),{onJam(){if(version===token)award(key)}});
        focus(back);
        return;
      }
      body.innerHTML='<div class="playfield"><canvas id="gameScreen" tabindex="0" aria-label="'+game.title+'" hidden></canvas><div id="gameOverlay"></div></div>';
      const best=data.best[key];
      message(game.goal,game.controls,'Start game',()=>play(mount),(best?'Best '+best+' pts · ':'')+(data.stamps.includes(key)?'Stamp collected':game.stamp+' for a stamp'));
      $('gameOverlay').style.backgroundImage='linear-gradient(#150a1960,#150a1985),url('+cover(key)+')';
    }catch(error){
      if(version!==token)return;
      console.error(error);
      body.innerHTML='<div class="loading"><p>Couldn’t open '+game.title+'.</p><button class="primary" id="retryGame">Try again</button></div>';
      $('retryGame').onclick=()=>load(key);
    }
  }
  back.onclick=()=>current?lobby():close();
  dialog.oncancel=e=>{e.preventDefault();if(phase==='playing')pause();else back.click()};
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){
      if(phase==='playing')pause();else close();
    }
  });
  dialog.addEventListener('keydown',e=>{
    if(!e.altKey&&!e.metaKey&&!e.ctrlKey&&e.key.toLowerCase()==='p'&&phase==='playing')pause();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  return {
    open(view){
      radio.suspend(true);
      dialog.showModal();
      if(view==='studio')load(view);else lobby();
    },
    inStudio:()=>current==='studio',
    stopResume:()=>{resume=false}
  };
}
