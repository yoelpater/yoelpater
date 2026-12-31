import {icon} from '../icons.js';

const stops=[
  {
    key:'line', title:'The last train', place:'Taipei Main Station', focus:'74%',
    alt:'Poyi finds a gold ticket on a rain-soaked platform. The clock is a minute from midnight.',
    lines:[
      ['Taipei FM  ·  23:59','Between two songs, Poyi heard a familiar voice. “I wish there were more than twenty-four hours in a day.”'],
      ['Platform 25','A gold ticket slipped out of the radio. It was warm. On the back, in very small print, it said “Good for one extra hour.”'],
      ['Station announcement','“Last train for the 25th Hour. We apologize for the delay. Someone has been playing with the tracks.”']
    ],
    action:'Fix the tracks'
  },
  {
    key:'lanterns', title:'Lantern song', place:'Raohe Night Market', focus:'50%',
    alt:'Mikan, an orange tabby, shows Poyi five glowing paper lanterns at a night market stall.',
    lines:[
      ['Raohe Night Market','The train stopped at Mikan’s stall. Five paper lanterns flickered overhead. “I saved you a seat,” said the orange cat.'],
      ['Poyi','“How did you know I’d come?”'],
      ['Mikan','“You always come on Wednesdays. Quick, help me play the departure chime or we’ll be here all night.”']
    ],
    action:'Play the lanterns'
  },
  {
    key:'stars', title:'The sky clock', place:'A rooftop in Xinyi', focus:'69%',
    alt:'A telescope beside Poyi looks out over Taipei 101 and the Milky Way.',
    lines:[
      ['Above the city','The last stop was a rooftop. Far below, a ball hung above a tennis net. A drop of rain sat perfectly still in the air.'],
      ['Mikan','“See those stars? That’s the clock that ticks between one day and the next.”'],
      ['Poyi','“It looks like a ball of yarn.” Poyi tucked both paws under the scarf. “I might know what happened.”']
    ],
    action:'Untangle the stars'
  },
  {
    key:'ticket',title:'The 25th Hour',place:'Somewhere over Taipei',focus:'50%',
    alt:'Two cats watch fireworks through a train window high above Taipei.',
    lines:[
      ['Taipei FM  ·  24:00','The clock struck twenty-four. The fireworks took a deep breath and opened, one by one, all over Taipei.'],
      ['Poyi','“There’s only one ticket.”'],
      ['Mikan','“Turn it over.” Beneath the fine print, two little paw marks had appeared.']
    ],
    action:'Turn it over'
  }
];
const routes=[
  {
    key:'rally',title:'One more set',note:'Same time next Wednesday?',focus:'51%',
    alt:'Mikan and Poyi chase a tennis ball on a bright dawn court under pink blossoms.',
    lines:[
      ['Yanping Riverside','They spent fifty-nine minutes trying to keep a single rally going. Poyi kept forgetting to let the ball go.'],
      ['Mikan','With one minute left, Mikan caught it too. “Same time next Wednesday?”'],
      ['Next Wednesday','Poyi nodded. Somehow they’d turned one extra hour into a whole week of looking forward to something.']
    ]
  },
  {
    key:'coffee',title:'Until closing',note:'I’d take the long way home with you.',focus:'50%',
    alt:'Poyi and Mikan laugh over hot drinks and strawberry cake at a rainy café.',
    lines:[
      ['Yongkang Street','They ordered hot chocolate and strawberry cake. Mikan had a very short story to tell.'],
      ['Fifty-eight minutes later','The cake was gone. The chairs were upside down on the tables. Mikan was still introducing the characters.'],
      ['At the door','“Want to walk home?” Poyi asked. “I know a much longer way.”']
    ]
  },
  {
    key:'home',title:'Home together',note:'I was saving the warm spot for you.',focus:'53%',
    alt:'The two friends nap in a pool of sunlight with Poyi’s headphones tucked beside them.',
    lines:[
      ['Back home','Poyi turned the headphones upside down and pulled one paw over both eyes. Mikan curled up in the warm spot.'],
      ['Mikan','“We went all the way to the edge of tomorrow to take a nap?”'],
      ['Poyi','“No,” Poyi murmured. “I came all that way to get you.”']
    ]
  }
];
const postscript={
  key:'ticket',focus:'50%',alt:stops[3].alt,
  lines:[
    ['Taipei FM  ·  25:00','The voice between the songs came back. “How did a whole year go by so fast?” This time Poyi pressed the little red button and answered.'],
    ['Poyi, live on air','“I checked the tapes. There’s the squeak of your shoes. Somebody laughing with their mouth full. Keys in the door. My favourite part.”'],
    ['Poyi, live on air','“You used to talk about wanting a life like this. I think you were busy living it.”'],
    ['End of transmission','In the morning, the radio was playing quietly. One white paw was resting on the snooze button.']
  ]
};
const slots='taipei-fm.hour.v1';
export function journey(saved){
  const chapter=[0,1,2,3].includes(saved?.chapter)?saved.chapter:0;
  return {chapter, muted:saved?.muted===true,
    endings:chapter===3?routes.map(r=>r.key).filter(k=>Array.isArray(saved.endings)&&saved.endings.includes(k)):[]};
}
export function advance(data, index){
  if(index===data.chapter && index<3)data.chapter++;
}
export function collect(data,key){
  if(data.chapter===3&&routes.some(r=>r.key===key)&&!data.endings.includes(key))data.endings.push(key);
}
const ticket='<svg aria-hidden="true" class="hr-ticket" viewBox="0 0 26 19" fill="currentColor"><path fill-rule="evenodd" d="M2 1H24V3H26V7H24V12H26V16H24V18H2V16H0V12H2V7H0V3H2ZM10 4V6H9V8H5V10H7V12H6V15H8V14H10V13H12V14H14V15H16V12H15V10H17V8H13V6H12V4ZM19 3H21V6H19ZM19 8H21V11H19ZM19 13H21V16H19Z"/></svg>';
const arrow='<svg aria-hidden="true" width="12" height="14" viewBox="0 0 6 7" fill="currentColor"><path d="M0 0H2V1H3V2H4V3H5V4H4V5H3V6H2V7H0Z"/></svg>';
const sparkle='<svg aria-hidden="true" viewBox="0 0 9 11" fill="currentColor"><path d="M4 0H5V2H6V4H7V5H9V6H7V7H6V9H5V11H4V9H3V7H2V6H0V5H2V4H3V2H4Z"/></svg>';

// Store rows as bitmasks. Draw each horizontal run as one crisp strip.
function lettering(word,color){
  const alphabet={
    2:[126,255,195,3,15,60,240,192,255,255],
    5:[255,255,192,254,255,3,3,195,255,126],
    t:[0,24,24,63,63,24,24,24,31,15],
    h:[48,48,48,62,63,51,51,51,51,51],
    H:[195,195,195,255,255,195,195,195,195,195],
    o:[0,0,0,62,127,99,99,99,127,62],
    u:[0,0,0,99,99,99,99,99,127,63],
    r:[0,0,0,55,63,56,48,48,48,48]
  };
  let x=0, path='';
  for(const c of word){
    const w=c==='r'||c==='h'||c==='t'?6:c==='u'||c==='o'?7:8;
    alphabet[c].forEach((mask,y)=>{
      for(const match of mask.toString(2).padStart(w,'0').matchAll(/1+/g)){
        const n=match[0].length;
        path+='M'+(x+match.index)+' '+y+'h'+n+'v1h-'+n+'z';
      }
    });
    x+=w+1;
  }
  return '<svg aria-hidden="true" viewBox="0 0 '+(x-1)+' 10" preserveAspectRatio="none" fill="'+color+'"><path d="'+path+'"/></svg>';
}
const titleMark='<h2 class="hr-title" aria-label="Poyi and the 25th Hour"><span>'+sparkle+' Poyi and the '+sparkle+'</span><b>'+lettering('25th','#ffda78')+lettering('Hour','#fff5d8')+'</b></h2>';
const dayStamp=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei',year:'2-digit',month:'2-digit',day:'2-digit'}).format(new Date()).replace(/\D/g,'');
const art=key=>'./hour/'+key+'.webp';
const scenes={line:()=>import('./line.js'),lanterns:()=>import('./lanterns.js'),stars:()=>import('./stars.js')};
const btn=(id,label,style='hr-main')=>'<button class="'+style+'" id="'+id+'">'+label+'</button>';
const photo=scene=>{
  const mobile=['rally','coffee','lanterns'].includes(scene.key)
    ?'<source media="(max-aspect-ratio: 4/5)" srcset="'+art(scene.key+'-mobile')+'">':'';
  return '<picture>'+mobile+'<img class="hr-photo" style="--focus:'+scene.focus+'" alt="'+scene.alt+'" src="'+art(scene.key)+'"></picture>';
};
const glints='<div aria-hidden="true" class="hr-glints">'+Array.from({length:16},(_,n)=>
  '<i style="top:'+(6+(n*31)%74)+'%;left:'+(4+(n*37)%92)+'%;animation-delay:-'+(n*.23)+'s">'+sparkle+'</i>').join('')+'</div>';

export function setupStory(radio){
  const $=id=>document.getElementById(id);
  const dialog=$('hour'), stage=$('hrStage'), back=$('hrBack'), volume=$('hrVolume');
  let raw;
  try{raw=JSON.parse(localStorage.getItem(slots))}catch{}
  const data=journey(raw);
  const save=()=>{try{localStorage.setItem(slots,JSON.stringify(data))}catch{}};
  const bed=new Audio();
  bed.loop=true;
  bed.preload='none';
  bed.playsInline=true;
  let song='', engaged=false, resume=false, silent=false, muted=false;
  let cleanup,version=0,previous;
  const sounds=new Set();
  function audio(){
    return dialog.open&&!muted?radio.audio():null;
  }
  function sfx(kind){
    const ctx=audio();
    if(!ctx)return;
    const notes=({tap:[660],good:[523,784],win:[523,659,784,1046],bad:[294,247]})[kind]||[];
    notes.forEach((frequency,i)=>{
      const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+i*.095;
      osc.frequency.value=frequency;
      gain.gain.setValueAtTime(.0001,t);
      gain.gain.exponentialRampToValueAtTime(.065,t+.012);
      gain.gain.exponentialRampToValueAtTime(.0001,t+.29);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);osc.stop(t+.3);
      sounds.add(osc);
      osc.onended=()=>{osc.disconnect();gain.disconnect();sounds.delete(osc)};
    });
  }
  function hush(){
    bed.pause();
    for(const osc of sounds)osc.stop();
  }
  function sync(){
    volume.innerHTML=icon(muted?'mute':'volume');
    volume.setAttribute('aria-label',muted?'Turn on story sound':'Mute story sound');
    volume.title=volume.getAttribute('aria-label');
    bed.muted=muted;
    if(!dialog.open||muted&&song!=='air'){hush();return}
    if(silent||document.hidden||!engaged){bed.pause();return}
    audio();
    if(bed.paused)bed.play().catch(()=>{});
  }
  function score(name='overture'){
    silent=!name;
    if(name&&song!==name){
      song=name;
      bed.src='./hour/'+name+'.mp3';
      bed.loop=name!=='air';
      try{bed.volume=bed.loop ? .48 : .85}catch{}
    }
    sync();
  }
  volume.onclick=()=>{
    engaged=true;
    muted=!muted;
    data.muted=muted;save();sync();
  };
  document.addEventListener('visibilitychange',()=>{if(dialog.open)sync()});
  function clear(){
    ++version;
    cleanup?.();
    cleanup=null;
    stage.replaceChildren();
  }
  function open(){
    if(dialog.open||radio.blocked())return;
    resume=!radio.media.paused;
    radio.pause();radio.suspend(true);
    document.title='Poyi and the 25th Hour · Taipei FM';
    muted=data.muted||radio.muted();
    engaged=false;
    dialog.showModal();
    cover();
  }
  function close(){
    if(!dialog.open)return;
    clear();hush();
    dialog.close();radio.suspend(false);
    if(location.hash==='#25'){
      try{history.replaceState(null,'',location.pathname+location.search)}catch{}
    }
    radio.restore();
    if(resume)radio.start();
    resume=false;
  }
  function sleep(){
    if(!dialog.open)return;
    resume=false;muted=true;sync();
  }
  function page(kind,label,backTo,backLabel='Title screen',music='overture'){
    clear();
    previous=backTo;
    dialog.dataset.view=kind;
    back.setAttribute('aria-label',backLabel);
    back.innerHTML=icon('back')+'<span>'+backLabel+'</span>';
    $('hrLabel').textContent=label;
    stage.focus({preventScroll:true});
    stage.scrollTop=0;
    score(music);
  }
  function on(id,callback){
    $(id).onclick=()=>{
      engaged=true;
      sfx('tap');
      callback();
    };
  }
  function cover(){
    page('cover','',close,'Taipei FM');
    const label=data.chapter===0?'Board the train':data.endings.length?'Ride again':'Continue';
    stage.innerHTML='<picture class="hr-art"><source media="(max-aspect-ratio: 9/10)" srcset="'+art('portrait')+'">'+
      '<img src="'+art('cover')+'" alt="A white ragdoll in a red scarf reaches for a golden ticket on a train flying above Taipei."></picture>'+
      glints+'<div class="hr-sign">'+titleMark+
      '<div class="hr-start">'+btn('hrGo',ticket+label+arrow)+btn('hrBook','Chapters','hr-sub')+'</div></div>';
    on('hrGo',()=>scene(data.chapter));
    on('hrBook',book);
  }
  function book(){
    page('book','Chapters',cover);
    stage.innerHTML='<div class="hr-book"><div class="hr-stops">'+stops.map((s,i)=>{
      const locked=i>data.chapter;
      return '<button data-stop="'+i+'" '+(locked?'disabled':'')+'><img src="'+art(s.key)+'" alt=""><span><small>0'+(i+1)+' · '+s.place+'</small><b>'+s.title+'</b></span>'+(locked?'<small>Locked</small>':i<data.chapter||data.endings.length?'<em>✓</em>':arrow)+'</button>';
    }).join('')+'</div><div class="hr-index"><h3>Tickets</h3><span>'+data.endings.length+' / 3</span></div>'+
    '<div class="hr-keeps">'+routes.map((r,i)=>data.endings.includes(r.key)?
      '<button data-pass="'+i+'"><img src="'+art(r.key)+'" alt=""><span>'+r.title+'</span></button>':
      '<button aria-label="Unclaimed ticket" disabled>'+ticket+'</button>').join('')+'</div>'+
      (data.endings.length===3?btn('hrPost','Listen to Poyi’s last broadcast '+arrow,'hr-sub'):'<p>Collect all three for one last broadcast.</p>')+'</div>';
    stage.querySelectorAll('[data-stop]').forEach(el=>el.onclick=()=>scene(+el.dataset.stop));
    stage.querySelectorAll('[data-pass]').forEach(el=>el.onclick=()=>keepsake(routes[+el.dataset.pass],book));
    if($('hrPost'))on('hrPost',epilogue);
  }
  function narrative(s,label,action,next,backTo=cover,backLabel='Title screen',music='overture'){
    page('scene',label,backTo,backLabel,music);
    stage.innerHTML='<div class="hr-frame">'+photo(s)+glints+'</div><div class="hr-caption"><div class="hr-reader"></div></div>';
    let i=0;
    function read(){
      const [speaker,line]=s.lines[i];
      const last=i===s.lines.length-1;
      stage.querySelector('.hr-reader').innerHTML='<div class="hr-words" aria-live="polite"><h3>'+speaker+'</h3><p>'+line+'</p></div>'+
        '<div class="hr-turn">'+(i===0?'<span></span>':btn('hrPrior',icon('back')+'Back','hr-sub'))+
        '<div class="hr-pages" aria-hidden="true">'+s.lines.map((_,j)=>'<i class="'+(i===j?'on':'')+'"></i>').join('')+'</div>'+
        btn('hrNext',(last?action:'Next')+arrow)+'</div>';
      if(i>0)on('hrPrior',()=>{--i;read()});
      on('hrNext',()=>{
        if(last){next();return}
        ++i;read();
      });
      $('hrNext').focus({preventScroll:true});
    }
    stage.querySelector('.hr-frame').onclick=()=>$('hrNext')?.click();
    read();
  }
  function scene(i){
    if(i>data.chapter)return;
    const s=stops[i];
    narrative(s,'0'+(i+1)+'  /  '+s.title,s.action,()=>i===3?choose():play(i));
  }
  async function play(i){
    const s=stops[i];
    page('game','0'+(i+1)+'  /  '+s.title,book,'Chapters',i===1?'':'overture');
    const token=version;
    stage.innerHTML='<div class="hr-host"><span role="status">Arriving at '+s.place+'…</span></div>';
    const host=stage.firstChild;
    try{
      const {mount}=await scenes[s.key]();
      if(token!==version)return;
      host.replaceChildren();
      cleanup=mount(host,{sfx,audio,win(){
        if(version!==token)return;
        advance(data,i);save();
        scene(i+1);
      }});
    }catch{
      if(token!==version)return;
      host.innerHTML='<p>Couldn’t load this stop.</p>'+btn('hrAgain','Retry');
      on('hrAgain',()=>play(i));
    }
  }
  function choose(){
    page('choice','24:00  /  The 25th Hour',book,'Chapters','ending');
    stage.innerHTML='<div class="hr-frame">'+photo(stops[3])+glints+'</div><div class="hr-caption">'+
      '<div class="hr-reader"><h3>1 hour · 2 passengers</h3><h2>How will you spend it?</h2>'+
      '<div class="hr-paths">'+routes.map((r,i)=>btn('hrPath'+i,(data.endings.includes(r.key)?'<span aria-label="Visited">✓</span>':ticket)+r.title,'hr-sub')).join('')+'</div></div></div>';
    routes.forEach((r,i)=>on('hrPath'+i,()=>ending(r)));
  }
  function ending(r){
    collect(data,r.key);save();
    narrative(r,'Ending 0'+(routes.indexOf(r)+1)+'  /  '+r.title,'Get ticket',()=>keepsake(r,choose),choose,'Choose again','ending');
  }
  function epilogue(){
    narrative({...postscript,lines:postscript.lines.slice(0,1)},'After hours','Tune in',broadcast,book,'Chapters','ending');
  }
  function broadcast(){
    // One sound file keeps music and words in sync, including on phones
    // with a single media decoder. Captions use the real playback clock.
    page('scene','25:00  /  Taipei FM',book,'Chapters','air');
    const cues=[
      [0,'I checked the tapes.'],
      [3.18,'There’s the squeak of your shoes.'],
      [5.68,'Somebody laughing with their mouth full.'],
      [8.52,'Keys in the door.'],
      [10.40,'My favourite part.'],
      [13.48,'You used to talk about wanting a life like this.'],
      [17.85,'I think you were busy living it.']
    ];
    const frame='<div class="hr-frame"><picture><source media="(max-aspect-ratio: 4/5)" srcset="./art/poyi-portrait.webp">'+
      '<img class="hr-photo" src="./art/poyi.webp" style="--focus:73%" alt="Poyi at the radio desk at dusk."></picture>'+glints+'</div>';
    stage.innerHTML=frame+'<div class="hr-caption"><div class="hr-reader">'+
      '<div class="hr-words"><h3 class="hr-live">Poyi · On air <span aria-hidden="true"></span></h3><p id="hrCue" aria-live="polite"></p></div>'+
      '<progress aria-label="Broadcast" id="hrDial" max="23.8" value="0"></progress>'+
      '<div class="hr-turn">'+btn('hrPause','Pause','hr-sub')+btn('hrFinish','Next'+arrow)+'</div></div></div>';
    const pause=$('hrPause'), cue=$('hrCue'), dial=$('hrDial');
    function update(){
      const next=cues.filter(([t])=>t<=bed.currentTime).at(-1)[1];
      if(cue.textContent!==next)cue.textContent=next;
      dial.value=bed.currentTime;
      pause.textContent=bed.ended?'Replay':bed.paused?'Play':'Pause';
      dialog.classList.toggle('hr-airing',!bed.paused);
      if(bed.ended)silent=true;
    }
    const fallback=()=>narrative({...postscript,lines:postscript.lines.slice(1)},'After hours','Back to radio',close,book,'Chapters','ending');
    const events=['timeupdate','playing','pause','ended'];
    for(const name of events)bed.addEventListener(name,update);
    bed.addEventListener('error',fallback);
    cleanup=()=>{
      for(const name of events)bed.removeEventListener(name,update);
      bed.removeEventListener('error',fallback);
      dialog.classList.remove('hr-airing');
    };
    pause.onclick=()=>{
      silent=!bed.paused;
      if(bed.ended)bed.currentTime=0;
      sync();
    };
    on('hrFinish',()=>narrative({...postscript,lines:postscript.lines.slice(-1)},'After hours','Back to radio',close,book,'Chapters','ending'));
    if(bed.error)fallback();else update();
  }
  async function keepsake(r,backTo){
    page('pass',r.title,backTo,backTo===book?'Chapters':'Choose again','ending');
    const token=version;
    stage.innerHTML='<div class="hr-print">'+
      '<div class="hr-preview"><img id="hrCard" hidden alt="Rail ticket with a personal note"><span id="hrStatus" role="status">Printing your ticket…</span></div>'+
      '<div class="hr-field"><label for="hrNote">A note on your ticket</label><input id="hrNote" maxlength="52" autocomplete="off" spellcheck="false"></div>'+
      '<div class="hr-actions"><a id="hrSave" class="hr-main" download="Poyi-'+r.key+'.png">'+icon('download')+'Save PNG</a>'+
      btn('hrMore','All tickets · '+data.endings.length+'/3','hr-sub')+'</div>'+
      (data.endings.length===3?btn('hrPost',sparkle+' One last broadcast '+arrow,'hr-special'):btn('hrReturn','Return to Taipei FM','hr-quiet'))+'</div>';
    const input=$('hrNote'), link=$('hrSave'), status=$('hrStatus'), img=$('hrCard');
    input.value=r.note;
    on('hrMore',book);
    if($('hrPost'))on('hrPost',epilogue);
    if($('hrReturn'))on('hrReturn',close);
    let url,serial=dayStamp(),revision=0,timer;
    const revoke=()=>{if(url)URL.revokeObjectURL(url)};
    cleanup=()=>{clearTimeout(timer);revoke()};
    async function print(ver){
      try{
        const {makePass}=await import('./pass.js');
        if(token!==version||ver!==revision)return;
        const blob=await makePass({key:r.key,title:r.title,note:input.value.trim()||r.note,serial});
        if(token!==version||ver!==revision)return;
        revoke();url=URL.createObjectURL(blob);
        img.src=url;img.hidden=false;status.hidden=true;
        link.href=url;
        link.innerHTML=icon('download')+'Save PNG';
      }catch{
        if(token!==version||ver!==revision)return;
        status.textContent='Printing failed. Edit your note to retry.';
        status.hidden=false;img.hidden=true;
      }
    }
    input.oninput=()=>{
      clearTimeout(timer);++revision;
      link.removeAttribute('href');
      link.textContent='Printing…';
      timer=setTimeout(()=>print(revision),250);
    };
    print(0);
  }
  $('depart').innerHTML=ticket+'<span>25th Hour</span>';
  $('depart').onclick=()=>{open();engaged=true;sync()};
  back.onclick=()=>previous();
  dialog.addEventListener('cancel',event=>{event.preventDefault();previous()});
  dialog.addEventListener('keydown',event=>{
    if(event.repeat&&['Enter',' '].includes(event.key))event.preventDefault();
    if(dialog.dataset.view!=='scene'||event.altKey||event.metaKey||event.ctrlKey||event.repeat)return;
    if(event.key==='ArrowRight')$('hrNext')?.click();
    if(event.key==='ArrowLeft')$('hrPrior')?.click();
  });
  return {open,close,sleep};
}
