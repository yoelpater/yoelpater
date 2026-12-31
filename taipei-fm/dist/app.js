import { icon, drawLogo } from './icons.js';
import { tracks, bonus, home, prize, clock, clamp, getCountdown, Queue } from './radio.js';
import { Mixer, defaults } from './audio.js';
import { setupScene } from './scene.js';

import { setupStory } from './hour/story.js';
import { setupArcade } from './arcade.js';

const $=id=>document.getElementById(id);
const app=$('app'), media=$('song'), panel=$('panel'), body=$('panelBody');
const storageKey='taipei-fm.v1';
let saved={};
try {saved=JSON.parse(localStorage.getItem(storageKey))||{}} catch {}
const q=new Queue(saved.queue || {});
// Introduce Poyi once, keeping previous likes, repeat, shuffle and unlocks.
if(saved.edition!==2)q.select(home,false);
const mixer=new Mixer(media,saved.mix,msg=>{toast(msg);save();if(panel.open&&panelName==='mixer')renderMixer()});
const scene=setupScene($('art'),$('cat'),$('weather'),{
  playing:()=>!media.paused,
  seconds:()=>media.currentTime,
  rain:()=>mixer.levels.rain>0 && !media.paused && !mixer.muted
});
let duration=q.current.duration, panelName='', timer=null, timerLength=25, endPause=true;
let cinema=false, hideButton, toastTimeout, pendingSeek=null, wantsPlay=false;
let rememberedVolume=mixer.levels.music||70;
const eq=document.querySelector('.track-info .eq').outerHTML;
const formatTime=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Asia/Taipei'});
function save(){
  try {localStorage.setItem(storageKey,JSON.stringify({edition:2,queue:q.snapshot(),mix:mixer.levels,timerLength,endPause}))}catch{}
}
function toast(message,ms=2700) {
  clearTimeout(toastTimeout);
  $('toast').textContent=message;
  $('toast').hidden=false;
  toastTimeout=setTimeout(()=>$('toast').hidden=true,ms);
}
function pressed(id,value){ $(id).setAttribute('aria-pressed',String(value)) }
function button(id,label,key,svg){
  const el=$(id);
  el.setAttribute('aria-label',label);
  el.title=label+(key?' ('+key+')':'');
  el.innerHTML=icon(svg);
}
function paintRange(input){
  const {value,min,max}=input;
  input.style.setProperty('--pct',((value-min)*100/(max-min))+'%');
}
function refreshControls(){
  pressed('like',q.liked.has(q.index));
  $('like').title=q.liked.has(q.index)?'Remove from favorites':'Add to favorites';
  pressed('shuffle',q.shuffle);
  pressed('repeat',q.repeat);
  $('repeat').innerHTML=icon(q.repeat?'one':'repeat');
  $('queue').classList.toggle('fav-only',q.favorites);
  $('queue').setAttribute('aria-label',q.favorites?'Play queue, favorites only':'Play queue');
  syncVolume();
}
function syncVolume(){
  $('volume').value=mixer.muted?0:mixer.levels.music;
  paintRange($('volume'));
  const silent=mixer.muted||Object.values(mixer.levels).every(v=>!v);
  button('mute',silent?'Unmute':'Mute','M',silent?'mute':'volume');
}
function refreshPlayback(){
  const playing=!media.paused;
  app.classList.toggle('playing',playing);
  button('play',playing?'Pause':'Play','Space',playing?'pause':'play');
  if(panel.open&&panelName==='mixer'&&$('mixPlay'))$('mixPlay').textContent=playing?'Pause':'Play';
  mixer.active=playing;
  mixer.apply();
  try{navigator.mediaSession.playbackState=playing?'playing':'paused'}catch{}
}
function setProgress(t){
  $('elapsed').textContent=clock(t);
  $('total').textContent=clock(Math.round(duration));
  $('seek').max=duration;
  $('seek').value=t;
  $('seek').setAttribute('aria-valuetext',clock(t)+' of '+clock(Math.round(duration)));
  paintRange($('seek'));
}
function position(){
  try {
    if(isFinite(media.duration)&&media.duration>0)navigator.mediaSession?.setPositionState({
      duration:media.duration,playbackRate:media.playbackRate,position:clamp(media.currentTime,0,media.duration)
    });
  }catch{}
}
function seek(t){
  const desired=clamp(t,0,duration);
  setProgress(desired);
  if(media.readyState<1){pendingSeek=desired;return}
  media.currentTime=desired;
  pendingSeek=null;
  position();
}
function renderScenes(scroll=false){
  if($('scenes').childElementCount!==q.all.length) {
    $('scenes').style.setProperty('--count',q.all.length);
    $('scenes').innerHTML=q.all.map(i=>{
      const {id,scene,title}=tracks[i];
      return '<button class="scene" data-index="'+i+'" aria-label="'+scene+' · '+title+'"><img src="./art/'+id+'-small.webp" alt="">'+eq+'<b>'+scene+'</b></button>';
    }).join('');
  }
  const buttons=[...$('scenes').children];
  buttons.forEach(el=>{
    const i=Number(el.dataset.index);
    el.classList.toggle('selected',q.index===i);
    el.setAttribute('aria-pressed',String(q.index===i));
  });
  const selected=buttons[q.all.indexOf(q.index)];
  const strip=$('scenes');
  if(selected&&strip.scrollWidth>strip.clientWidth) {
    const {left,right}=selected.getBoundingClientRect();
    const bounds=strip.getBoundingClientRect();
    if(right>bounds.right-4 || left<bounds.left+4) {
      strip.scrollTo({left:strip.scrollLeft+left-bounds.left+(selected.clientWidth-strip.clientWidth)/2,
        behavior:scroll&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'instant'});
    }
  }
}
function metadata(track){
  document.title=track.title+' · Taipei FM';
  if('mediaSession' in navigator && 'MediaMetadata' in window) {
    navigator.mediaSession.metadata=new MediaMetadata({
      title:track.title, artist:'Taipei FM', album:track.scene,
      artwork:[{src:new URL('./art/'+track.id+'.webp',location.href).href,type:'image/webp'},
        {src:new URL('./icon.png',location.href).href,sizes:'512x512',type:'image/png'}]
    });
  }
}
function tune(play=true) {
  const track=q.current;
  duration=track.duration;
  pendingSeek=null;
  $('title').textContent=track.title;
  $('genre').textContent=track.genre;
  $('place').textContent=track.place;
  renderScenes(play);
  scene.set(track.id);
  metadata(track);
  $('wallpaper').href='./art/'+track.id+(matchMedia('(orientation:portrait)').matches?'-portrait':'')+'.webp';
  $('cat').setAttribute('aria-label',track.id==='poyi'||track.id==='nap'?'Pet Poyi and toggle purring':track.id==='duo'?'High five the cats':'Say hello to the tabby');
  setProgress(0);
  refreshControls();
  if(media.dataset.id!==track.id||media.error) {
    media.dataset.id=track.id;
    media.src='./music/'+track.id+'.mp3';
    media.load();
  } else media.currentTime=0;
  if(play)start();else pause();
  save();
  if(panel.open&&panelName==='queue')renderQueue();
}
async function start(){
  if(arcade.inStudio() || $('hour').open)return;
  mixer.prepare();
  if(media.error)media.load();
  wantsPlay=true;
  try{await media.play()}catch(err){
    if(err.name==='AbortError')return;
    wantsPlay=false;
    $('play').classList.remove('waiting');
    toast('Playback paused. Tap play to try again.');
    refreshPlayback();
  }
}
function pause(){
  wantsPlay=false;
  media.pause();
  refreshPlayback();
}
function toggle(){if(media.paused)start();else pause()}
function step(direction,auto=false){
  q.step(direction,auto);
  tune(true);
}
function select(i,asFavorites=false){
  if(i===q.index && asFavorites===q.favorites){
    if(media.paused)start();
    return;
  }
  q.select(i,asFavorites);
  tune();
}
function toggleLike(){
  q.toggleLike();
  toast(q.liked.has(q.index)?'Added to favorites':'Removed from favorites');
  refreshControls();save();
}
function toggleSetting(key){
  q[key]=!q[key];
  q.reset();
  toast(key==='shuffle'?(q.shuffle?'Shuffle on':'Shuffle off'):(q.repeat?'Repeating this track':'Playing through the queue'));
  refreshControls();save();
}
function toggleMute(){
  if(Object.values(mixer.levels).every(v=>!v))mixer.set('music',rememberedVolume);
  else mixer.muted=!mixer.muted;
  mixer.prepare();mixer.apply();syncVolume();save();
}
function setLevel(name,value){
  if(name==='music'&&value>0)rememberedVolume=value;
  mixer.set(name,value);syncVolume();save();
}
function volumeChange(value) {
  setLevel('music',clamp(value,0,100));
}
function setCinema(enabled){
  cinema=enabled;
  app.classList.toggle('cinema',enabled);
  $('cinemaTools').hidden=!enabled;
  $('timerStatus').hidden=!(enabled&&timer);
  scene.resize();
  showReveal();
  if(!enabled)renderScenes();
}
function showReveal(){
  if(!cinema)return;
  clearTimeout(hideButton);
  $('cinemaTools').classList.remove('sleep');
  hideButton=setTimeout(()=>$('cinemaTools').classList.add('sleep'),2800);
}
function petCat(){
  if(q.current.id==='nap'||q.current.id==='poyi'){
    const on=!mixer.levels.purr;
    setLevel('purr',on?70:0);
    if(on&&media.paused)start();
    toast(on?'Poyi is purring. Adjust the volume in Mixer.':'Poyi has gone quiet.');
  } else if(q.index===prize) {
    toast('Two paws. One more round?');
  } else if(!q.bonus) {
    q.bonus=true;
    q.select(bonus,false);
    tune();
    toast('You found the New Year broadcast!',3800);
  } else if(q.index===bonus){
    toast('Here’s to another year of little things to look forward to.',4000);
  } else {
    const lines=['Stay for the sunset.','One more set?','Coffee’s still warm.','There’s a seat by the window.','You remembered to save, right?'];
    toast(lines[q.index]);
  }
  scene.pet();
}
function attachAudio(){
  media.addEventListener('ended',()=>{
    if(timer&&getCountdown(timer,Date.now())===0){tick();if(endPause)return}
    step(1,true);
  });
  media.addEventListener('play',refreshPlayback);
  media.addEventListener('playing',()=>{$('play').classList.remove('waiting');refreshPlayback();position()});
  media.addEventListener('pause',()=>{$('play').classList.remove('waiting');refreshPlayback()});
  media.addEventListener('waiting',()=>{if(wantsPlay)$('play').classList.add('waiting')});
  media.addEventListener('error',()=>{wantsPlay=false;$('play').classList.remove('waiting');refreshPlayback();toast('Track unavailable. Tap play to retry or pick another scene.')});
  media.addEventListener('loadedmetadata',()=>{
    if(Number.isFinite(media.duration)&&media.duration>0)duration=media.duration;
    if(pendingSeek!==null)seek(pendingSeek);
    setProgress(media.currentTime);position();
  });
  media.addEventListener('timeupdate',()=>{if(pendingSeek===null)setProgress(media.currentTime);if(timer)tick()});
  if('mediaSession' in navigator) {
    const actions={
      play:start,pause,previoustrack:()=>step(-1),nexttrack:()=>step(1),
      seekto:d=>seek(d.seekTime),seekbackward:d=>seek(media.currentTime-(d.seekOffset||10)),
      seekforward:d=>seek(media.currentTime+(d.seekOffset||10))
    };
    for(const [name,fn] of Object.entries(actions)){
      try{navigator.mediaSession.setActionHandler(name,fn)}catch{}
    }
  }
}

let queueFilter=false;
function renderQueue(){
  const which=queueFilter?q.all.filter(i=>q.liked.has(i)):q.all;
  body.innerHTML='<div class="tabs"><button id="allTabs" aria-pressed="'+!queueFilter+'">All tracks</button><button id="favTabs" aria-pressed="'+queueFilter+'">Favorites · '+q.liked.size+'</button></div>'+
    (which.length?'<div class="queue-list">'+which.map(i=>{
      const track=tracks[i];
      return '<button class="queue-item" data-index="'+i+'" aria-current="'+(q.index===i)+'"><img src="./art/'+track.id+'-small.webp" alt=""><span><b>'+track.title+'</b><small>'+track.scene+'</small></span>'+
        (q.liked.has(i)?'<span class="fav">'+icon('heart')+'</span>':'')+'<span class="len">'+clock(Math.round(track.duration))+'</span></button>';
    }).join('')+'</div><button id="playList" class="primary">'+(queueFilter?'Play favorites':'Play all tracks')+'</button>':
    '<p class="subtle">Tap the heart beside a track to add it here.</p>');
  $('allTabs').onclick=()=>{queueFilter=false;renderQueue()};
  $('favTabs').onclick=()=>{queueFilter=true;renderQueue()};
  body.querySelectorAll('[data-index]').forEach(el=>el.onclick=()=>{
    panel.close();select(Number(el.dataset.index),queueFilter);
  });
  if($('playList'))$('playList').onclick=()=>{
    q.repeat=false;
    q.select(which[0],queueFilter);
    panel.close();
    tune();
  };
}
function renderMixer(){
  const labels={music:'Music',rain:'Rain on glass',night:'Night insects',vinyl:'Vinyl crackle',purr:'Purring'};
  body.innerHTML=Object.entries(labels).map(([key,label])=>{
    const value=mixer.levels[key];
    return '<div class="mixrow"><label for="mix-'+key+'">'+icon(key)+label+'</label><output for="mix-'+key+'">'+value+'%</output><input id="mix-'+key+'" type="range" min="0" max="100" value="'+value+'"></div>';
  }).join('')+'<div class="mix-actions"><button id="reset" class="secondary">Reset mix</button><button id="mixPlay" class="primary">'+(media.paused?'Play':'Pause')+'</button></div>';
  for(const key of Object.keys(labels)){
    const el=$('mix-'+key);
    paintRange(el);
    el.oninput=()=>{
      paintRange(el);
      el.previousElementSibling.textContent=el.value+'%';
      setLevel(key,Number(el.value));
    };
  }
  $('mixPlay').onclick=toggle;
  $('reset').onclick=()=>{
    for(const [key,value] of Object.entries(defaults))setLevel(key,value);
    renderMixer();
  };
}
function renderTimer(){
  if(timer){
    body.innerHTML='<div class="timer-count" id="left">'+clock(getCountdown(timer,Date.now()))+'</div>'+
      '<p class="subtle" style="text-align:center">'+(timer.pauseMusic?'Music will pause when the timer ends.':'A soft chime will play when time is up.')+'</p>'+
      '<div class="timer-actions"><button class="secondary" id="cancel">End timer</button><button class="primary" id="hold">'+(timer.end?'Pause timer':'Resume')+'</button></div>';
    $('cancel').onclick=()=>{timer=null;tick();renderTimer()};
    $('hold').onclick=()=>{
      if(timer.end) {
        timer.remaining=Math.max(0,timer.end-Date.now());
        timer.end=0;
      }else timer.end=Date.now()+timer.remaining;
      tick();
      if(timer)renderTimer();
    };
    return;
  }
  body.innerHTML='<label class="duration"><input id="minutes" aria-label="Timer minutes" type="number" min="1" max="180" step="1" inputmode="numeric" value="'+timerLength+'">min</label>'+
    '<div class="tabs">'+[15,25,50,90].map(v=>'<button data-min="'+v+'" aria-pressed="'+(timerLength===v)+'">'+v+' min</button>').join('')+'</div>'+
    '<label class="toggle"><input id="pauseEnd" type="checkbox" '+(endPause?'checked':'')+'>Pause music when time is up</label>'+
    '<p class="note" id="timerNote">Keep this tab open. A soft chime will play if you leave the music running.</p>'+
    '<button class="primary" id="startTimer">Start timer</button>';
  const el=$('minutes');
  const update=()=>{
    body.querySelectorAll('[data-min]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.min)===Number(el.value))));
    const valid=el.value!==''&&el.checkValidity();
    $('startTimer').disabled=!valid;
    $('timerNote').textContent=valid?'Keep this tab open. A soft chime will play if you leave the music running.':'Choose a whole number from 1 to 180 minutes.';
  };
  el.oninput=update;
  body.querySelectorAll('[data-min]').forEach(b=>b.onclick=()=>{el.value=b.dataset.min;update()});
  $('startTimer').onclick=()=>{
    timerLength=clamp(Math.round(Number(el.value)),1,180);
    endPause=$('pauseEnd').checked;
    timer={end:Date.now()+timerLength*60000,pauseMusic:endPause};
    panel.close();
    mixer.prepare();
    if(media.paused)start();
    tick();save();
  };
}
function tick() {
  const now=Date.now();
  const time=formatTime.format(now);
  if($('time').textContent!==time)$('time').textContent=time;
  if(timer && getCountdown(timer,now)===0) {
    const finish=timer.pauseMusic;
    timer=null;
    if(finish){arcade.stopResume();story.sleep();pause()}else mixer.chime();
    if(panel.open&&panelName==='timer')panel.close();
    toast(finish?'Time’s up. Music paused.':'Time’s up. Take a breather.',5500);
  }
  const label=timer?clock(getCountdown(timer,now)):'Timer';
  const name=$('timer').querySelector('.name');
  if(name.textContent!==label){
    name.textContent=label;
    $('timer').setAttribute('aria-label',timer?'Timer '+label:'Timer');
    $('timerStatus').lastElementChild.textContent=label;
  }
  $('timer').classList.toggle('active',!!timer);
  app.classList.toggle('running',!!timer);
  $('timerStatus').hidden=!(cinema&&timer);
  if(timer&&$('left'))$('left').textContent=label;
}
function openPanel(name){
  panelName=name;
  queueFilter=q.favorites;
  $('panelTitle').textContent=({queue:'Play queue',mixer:'Sound mixer',timer:'Timer'})[name];
  ({queue:renderQueue,mixer:renderMixer,timer:renderTimer})[name]();
  panel.showModal();
  panel.scrollTop=0;
}
$('brand').innerHTML=drawLogo();
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const arcade=setupArcade({
  media,toggle,pause,start,
  audio:()=>{mixer.prepare();return mixer.context},
  suspend:scene.suspend,
  prize:()=>q.prize,
  unlock:()=>{q.prize=true;q.reset();renderScenes();save()},
  listen:()=>select(prize)
});
const story=setupStory({
  media,pause,start,suspend:scene.suspend,
  blocked:()=>panel.open || $('arcade').open,
  muted:()=>mixer.muted,
  audio:()=>{mixer.prepare();return mixer.context},
  restore:()=>{metadata(q.current);showReveal()}
});
$('games').onclick=()=>arcade.open();
$('pads').onclick=()=>arcade.open('studio');
$('play').onclick=toggle;
$('prev').onclick=()=>step(-1);
$('next').onclick=()=>step(1);
$('like').onclick=toggleLike;
$('mute').onclick=toggleMute;
$('shuffle').onclick=()=>toggleSetting('shuffle');
$('repeat').onclick=()=>toggleSetting('repeat');
$('volume').oninput=e=>volumeChange(+e.target.value);
$('seek').oninput=e=>seek(+e.target.value);
$('cat').onclick=petCat;
$('scenes').onclick=e=>{
  const choice=e.target.closest('[data-index]');
  if(choice)select(+choice.dataset.index);
};
matchMedia('(orientation:portrait)').addEventListener?.('change',e=>{
  $('wallpaper').href='./art/'+q.current.id+(e.matches?'-portrait':'')+'.webp';
});
$('expand').onclick=()=>setCinema(true);
$('reveal').onclick=()=>setCinema(false);
app.addEventListener('pointermove',showReveal);
$('art').addEventListener('click',e=>{if(cinema&&e.target!==$('cat')&&e.target!==$('pads'))setCinema(false)});
for(const name of ['timer','mixer','queue'])$(name).onclick=()=>openPanel(name);
$('close').onclick=()=>panel.close();
panel.addEventListener('click',e=>{
  if(e.target!==panel)return;
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();
});
document.addEventListener('keydown',e=>{
  if(panel.open || $('arcade').open || $('hour').open || e.altKey || e.metaKey || e.ctrlKey || e.isComposing)return;
  if(e.key==='Escape'&&cinema){setCinema(false);return}
  if(e.key===' ' && e.target instanceof HTMLButtonElement && e.target.matches(':focus-visible') && !cinema)return;
  if(e.target instanceof HTMLInputElement && e.key.startsWith('Arrow'))return;
  const actions={' ':toggle,arrowleft:()=>seek(media.currentTime-10),arrowright:()=>seek(media.currentTime+10),
    arrowup:()=>volumeChange(mixer.levels.music+5),arrowdown:()=>volumeChange(mixer.levels.music-5),
    p:()=>step(-1),n:()=>step(1),m:toggleMute,s:()=>toggleSetting('shuffle'),r:()=>toggleSetting('repeat'),
    f:()=>setCinema(!cinema),l:toggleLike,a:()=>arcade.open()};
  const act=actions[e.key.toLowerCase()];
  if(act){e.preventDefault();if(!e.repeat||e.key.startsWith('Arrow'))act()}
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
if(Number.isInteger(saved.timerLength))timerLength=clamp(saved.timerLength,1,180);
if(typeof saved.endPause==='boolean')endPause=saved.endPause;
attachAudio();tune(false);
tick();setInterval(tick,500);
function followLink(){
  if(location.hash==='#25')story.open();
  else if($('hour').open)story.close();
}
window.addEventListener('hashchange',followLink);
followLink();
