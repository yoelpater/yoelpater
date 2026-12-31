// Beat Studio. A bar is eight editable eighth notes. Four successive bars
// reharmonize the same pattern. The WAV renderer and the player share voices.
const grooves = [
  {
    name:'Sunset', bpm:84, swing:.098,
    patterns:['10001001', '00100101', '10001010', '10101110', '00100010', '10010100'],
    harmony:[
      ['Fmaj7',41,53,57,60,64], ['Em7',40,52,55,59,62],
      ['Dm7',38,53,57,60,62], ['G9',43,53,57,59,62]
    ],
    melody:[72,69,67,69,72,76,74,72, 71,67,64,67,71,74,72,71,
            69,65,64,65,69,72,69,65, 67,69,71,72,74,69,71,67],
    sky:['#321e65','#c74c94','#ffb47c']
  },
  {
    name:'City pop', bpm:112, swing:.025,
    patterns:['01010011', '10100100', '11001011', '11111111', '00100010', '10101010'],
    harmony:[
      ['Am7',45,55,60,64,69], ['D9',38,54,60,64,69],
      ['Gmaj7',43,54,59,62,67], ['E7',40,56,59,62,64]
    ],
    melody:[76,79,81,76,72,71,72,76, 74,76,69,72,74,78,76,74,
            71,74,79,78,76,74,71,69, 68,71,74,76,74,71,68,71],
    sky:['#213075','#7047b1','#f278bb']
  },
  {
    name:'Night bus', bpm:72, swing:.052,
    patterns:['10010010', '01000011', '10000100', '01010101', '00100011', '10011000'],
    harmony:[
      ['Cmaj7',36,52,55,59,64], ['Bm7',35,50,54,57,62],
      ['Em9',40,50,54,55,59], ['D6',38,50,54,57,59]
    ],
    melody:[67,71,72,74,76,72,71,67, 66,69,71,74,76,74,71,69,
            64,66,67,71,74,76,74,71, 69,74,78,76,74,71,69,66],
    sky:['#19163d','#394c98','#49c8c2']
  }
];
const lanes = [
  ['Keys','#ff91b5'],['Bell','#d6a6ff'],['Bass','#8faeff'],
  ['Hi-hat','#6adbd4'],['Snare','#ffd58b'],['Kick','#ff9274']
];
const RATE = 32000;
const TAU = Math.PI*2;
const hz = midi => 440*2**((midi-69)/12);
const clamp = (v,min,max) => Math.min(max,Math.max(min,v));
const fresh = i => ({bpm:grooves[i].bpm, patterns:[...grooves[i].patterns]});
const empty = bank => bank.patterns.every(row=>!row.includes('1'));
const copy = bank => ({bpm:bank.bpm,patterns:[...bank.patterns]});
const STORE = 'taipei-fm.beats.v1';

function readBanks(){
  let saved;
  try { saved=JSON.parse(localStorage.getItem(STORE)); } catch {}
  const banks=grooves.map((_,i)=>{
    const item=saved?.banks?.[i];
    if(!Number.isInteger(item?.bpm)||item.bpm<60||item.bpm>150||
        !Array.isArray(item.patterns)||item.patterns.length!==lanes.length||
        !item.patterns.every(p=>typeof p==='string'&&/^[01]{8}$/.test(p))) return fresh(i);
    return copy(item);
  });
  return {banks, index:[0,1,2].includes(saved?.index)?saved.index:0};
}

function remix(bpm) {
  const choose=(...variants)=>variants[Math.floor(Math.random()*variants.length)];
  return {bpm,patterns:[
    choose('10010010','10100100','01010011','10001000','10010001'),
    choose('00100011','01001100','10010010','01001001','00010101'),
    choose('10001101','10001010','11001001','10010100','10100011'),
    choose('10101110','01110111','11111111','01010101','11101010'),
    choose('00100010','00100011','00100110','00110010'),
    choose('10011000','10001001','10101010','10010100','11001010')
  ]};
}

// Each voice is a short deterministic one-shot. Noise, transients, stereo
// placement and note envelopes are identical live and on the bounced loop.
function synth(lane,midi=0) {
  const lengths=[1.65,1.07,.42,.122,.255,.41];
  const pcm=new Float32Array(Math.round(RATE*lengths[lane]));
  const w=TAU*hz(midi), sin=Math.sin, exp=Math.exp;
  let seed=731, previous=0, lp=0;
  for(let n=0;n<pcm.length;n++){
    const t=n/RATE, a=t*w;
    let value=0;
    if(lane===0){
      const tremolo=.915+.085*sin(TAU*4.7*t);
      value=.078*(sin(a)+.39*sin(a*1.003)+.31*sin(2*a)*exp(-4*t)+
        .18*sin(a*3.007)*exp(-18*t))*exp(-2.72*t)*Math.min(1,t*135)*tremolo;
    }else if(lane===1){
      value=.109*(sin(a)+.43*sin(2.004*a)*exp(-5*t)+.27*sin(3.99*a)*exp(-13*t))*
        exp(-4.36*t)*Math.min(1,t*490);
    }else if(lane===2){
      value=.208*(sin(a)+.29*sin(a*2)*exp(-3*t)+.19*sin(a*3)*exp(-10*t))*
        exp(-3*t)*Math.min(1,t*170)*Math.min(1,(lengths[lane]-t)*10);
    }else{
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const white=seed/2147483648-1, bright=white-previous;
      previous=white; lp+=.49*(white-lp);
      if(lane===3){
        value=.061*(bright*.86+.19*sin(47170*t)+.16*sin(32928*t))*exp(-38*t);
      }else if(lane===4){
        value=(.176*lp+.072*bright)*exp(-15*t)+.15*sin(TAU*(172*t+.91*(1-exp(-45*t))))*exp(-22*t);
      }else {
        const phase=TAU*(48*t+2.8*(1-exp(-48*t)));
        value=(.41*sin(phase)+.116*sin(phase*2)*exp(-24*t))*exp(-10.6*t)+white*.127*exp(-158*t);
      }
      value*=Math.min(1,t*2500);
    }
    pcm[n]=value*Math.min(1,(pcm.length-1-n)/200);
  }
  return pcm;
}
function soundBank(){
  const samples=new Map();
  return (lane,midi=0)=>{
    const key=lane*128+midi;
    if(!samples.has(key))samples.set(key,synth(lane,midi));
    return samples.get(key);
  };
}

function voices(groove, step, lane, sample, add){
  const beat=step%8, chord=groove.harmony[Math.floor(step/8)%4];
  if(lane===0){
    for(let note=2;note<6;note++){
      add(sample(0,chord[note]),(note-2)*.009,.87,(note-3.5)*.23);
    }
  }else if(lane===1){
    const bell=sample(1,groove.melody[step%32]);
    add(bell,0,.94,.22);
    add(bell,.253,.224,-.57);
    add(bell,.506,.093,.57);
  }else if(lane===2){
    const pitch=chord[1]+(beat===7?7:beat===3||beat===5?12:0);
    add(sample(2,pitch),0,.98,0);
  }else {
    add(sample(lane),0,lane===3?(beat%2?.68:1):beat%2?.8:1,lane===3?-.28:lane===4?.13:0);
  }
}
function stepDuration(groove,step,bpm) {
  return (30/bpm)*(1+(step%2?-1:1)*groove.swing);
}
function playNotes(groove,bank,step,sample,add){
  bank.patterns.forEach((row,lane)=>{
    if(row[step%8]==='1')voices(groove,step,lane,sample,add);
  });
}

function renderWave(groove,bank,sample) {
  // Wrap the tails around the start so a repeated WAV keeps its full decay.
  const frames=Math.round(RATE*16*60/bank.bpm);
  const left=new Float32Array(frames),right=new Float32Array(frames);
  let time=0;
  for(let step=0;step<32;step++){
    playNotes(groove,bank,step,sample,(pcm,delay,level,pan)=>{
      const start=Math.round((time+delay)*RATE);
      const l=level*Math.cos((pan+1)*Math.PI/4), r=level*Math.sin((pan+1)*Math.PI/4);
      for(let n=0;n<pcm.length;n++){
        const pos=(start+n)%frames;
        left[pos]+=pcm[n]*l;
        right[pos]+=pcm[n]*r;
      }
    });
    time+=stepDuration(groove,step,bank.bpm);
  }

  const data=new ArrayBuffer(44+frames*4), view=new DataView(data);
  const chars=(n,str)=>[...str].forEach((c,i)=>view.setUint8(n+i,c.charCodeAt(0)));
  const u16=(n,val)=>view.setUint16(n,val,true);
  const u32=(n,val)=>view.setUint32(n,val,true);
  chars(0,'RIFF');u32(4,data.byteLength-8);chars(8,'WAVEfmt ');u32(16,16);
  u16(20,1);u16(22,2);u32(24,RATE);u32(28,RATE*4);u16(32,4);u16(34,16);
  chars(36,'data');u32(40,frames*4);
  let peak=.12;
  for(let i=0;i<frames;i++)peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));
  const scaled=30900/peak;
  for(let i=0;i<frames;i++){
    view.setInt16(44+i*4,Math.round(scaled*left[i]),true);
    view.setInt16(46+i*4,Math.round(scaled*right[i]),true);
  }
  return new Blob([data],{type:'audio/wav'});
}

const icons={
  play:'<path fill="currentColor" d="M6 4q0-2 2-1l13 8q1.5 1 0 2L8 21q-2 1-2-1Z" stroke="none"/>',
  stop:'<rect x="4" y="4" width="16" height="16" rx="2.5" fill="currentColor" stroke="none"/>',
  file:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  minus:'<path d="M5 12h14"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',
  reset:'<path d="M4 10a8 8 0 1 1 .6 6M4 4v6h6"/>',
  clear:'<path d="M12 20H7l-4-4a2 2 0 0 1 0-3l10-10a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3Zm-6-10 8 8m-3 2h10"/>',
  undo:'<path d="M3 9h11a7 7 0 0 1 6 9M8 4 3 9l5 5"/>',
  dice:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 8h.1M16 8h.1M12 12h.1M8 16h.1M16 16h.1" stroke-width="3"/>'
};
function mark(key){
  return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+icons[key]+'</svg>';
}

function backdrop(){
  let structures='';
  for(let i=0;i<42;i++){
    const width=9+(i*7)%5,height=10+(i*i*13)%21,x=i*10,y=68-height;
    structures+='<rect fill="'+(i%3?'#312556':'#49346b')+'" x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'"/>';
    for(let a=0;a<2;a++)for(let b=0;b<height/5-1;b++){
      const tint=['#eb9cb3','#69abc8','#fdc68c','#714080','#714080'][(i+a+b*i)%5];
      structures+='<rect fill="'+tint+'" x="'+(x+2+a*4)+'" y="'+(y+3+b*5)+'" width="2" height="2"/>';
    }
  }
  let stars='';
  for(let i=1;i<41;i++){
    const x=(i*57)%388,y=2+(i*13)%27;
    stars+='<path fill="#fff6cc" opacity="'+(i%2?.55:.86)+'" d="M'+x+' '+y+'h1v1h-1Z"/>';
  }
  return `<svg class="bs-night" viewBox="0 0 400 68" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" aria-hidden="true">
    <defs><linearGradient id="bs-evening" x2="0%" y2="100%">
      <stop stop-color="var(--bs-top)"/><stop offset="54%" stop-color="var(--bs-middle)"/><stop offset="82%" stop-color="var(--bs-bottom)"/>
    </linearGradient></defs>
    <rect width="400" height="68" fill="url(#bs-evening)"/>${stars}
    <path fill="#ffb9b2" opacity=".35" d="M130 41h21v-2h19v-2h10v-2h12v2h8v2h18v2h-14v1h-74zm98-12h18v1h-18zm-175 7h29v-3h28v2h14v4H53zm218 7h29v-3h23v-3h16v2h14v2h16v3h-98z"/>
    <path fill="#ffdda4" d="M209 26h7v1h3v2h2v3h1v7h-1v3h-2v2h-3v1h-7v-1h-3v-2h-2v-3h-1v-7h1v-3h2v-2h3z"/>
    <path fill="#20183f" d="M240 56V39h-1v-5h-1v-3h1v-5h-1v-3h1v-5h-1v-3h2v-4h2V4h1v7h2v4h2v3h-1v5h1v3h-1v5h1v3h-1v5h-1v17z"/>
    <path fill="#ffbe92" d="M239 16h7v1h-7zM239 24h7v1h-7zM239 32h7v1h-7zM242 4h1v2h-1z"/>
    ${structures}
    <path fill="#18152e" d="M0 58H400V68H0ZM245 2v3h2V2m22 22h6v1h-6z"/>
  </svg>`;
}

// Original pixel sprite. The head, paw and notes move with the beat.
function dj(){
  return `<svg class="bs-poyi" viewBox="0 0 86 62" preserveAspectRatio="xMidYMax meet" shape-rendering="crispEdges" aria-hidden="true">
    <g transform="translate(3 0)">
      <path fill="#1c1330" d="M47 47h20v-5h-1v-5h2v-2h5v2h2v8h-1v3h-2v2h-3v1H47Z"/>
      <path fill="#9996b1" d="M54 49h13v-2h2v-5h-1v-4h2v-1h2v2h1v5h-1v2h-1v2h-2v2H54Z"/>
      <path fill="#211333" d="M20 50V39h3v-4h32v4h4v11z"/>
      <path fill="#d6cfed" d="M23 48v-8h3v-3h27v3h3v8z"/>
      <g class="bs-head">
        <path fill="#201430" d="M17 29V18h2v-7h1V8h3V6h5V4h6V3h11v1h6v2h4v2h3v3h2v7h2v11z"/>
        <path fill="#fa7da0" d="M19 26v-8h2v-6h2V9h4V7h6V6h12v1h6v2h4v3h2v6h2v8h-2v-7h-2v-6h-3v-2h-6V9H33v2h-6v2h-3v6h-2v7z"/>
        <path fill="#241732" d="M20 31V9h2V6h5v2h3v2h3v2h12v-2h3V8h3V6h5v2h2v23h2v4h-3v3h-3v2h-6v2H30v-2h-6v-2h-3v-3h-3v-4z"/>
        <path fill="#9b98b2" d="M22 20V10h2V8h2v2h3v2h3v4h14v-4h3v-2h3V8h2v2h2v10z"/>
        <path fill="#efadbf" d="M24 18v-6h2v2h2v2h2v2zm24 0v-2h2v-2h2v-2h2v6z"/>
        <path fill="#eeeafb" d="M22 32v-8h2v-5h3v-2h4v-2h4v-1h8v1h4v2h4v2h3v5h2v8h1v2h-2v2h-3v2h-6v2H32v-2h-6v-2h-3v-2h-2v-2z"/>
        <path fill="#fff9eb" d="M24 33v-6h2v-5h3v-2h2v-2h5v-2h7v2h4v2h3v2h2v5h2v6h-3v2h-5v2H32v-2h-5v-2z"/>
        <g class="bs-eyes">
          <path fill="#212246" d="M29 24h5v6h-5zm15 0h5v6h-5z"/>
          <path fill="#3995df" d="M29 26h4v4h-4zm15 0h4v4h-4z"/>
          <path fill="#87ecff" d="M30 28h3v2h-3zm15 0h3v2h-3z"/>
          <path fill="#fff" d="M29 24h2v2h-2zm15 0h2v2h-2z"/>
        </g>
        <path fill="#ffa6ae" d="M26 30h4v2h-4zm22 0h4v2h-4z"/>
        <path fill="#533047" d="M38 31h2v2h-2zm-3 2h3v1h-3zm5 0h3v1h-3z"/>
        <path fill="#e57d97" d="M37 29h4v2h-4z"/>
        <path fill="#281838" d="M16 20h2v-2h5v1h2v14h-2v2h-5v-2h-2zm37-1h2v-1h5v2h2v13h-2v2h-5v-2h-2z"/>
        <path fill="#ff7daa" d="M18 21h4v11h-4zm38 0h4v11h-4z"/>
        <path fill="#ffd299" d="M18 22h2v6h-2zm40 0h2v6h-2z"/>
      </g>
      <path fill="#120f25" d="M4 62V51h2v-4h3v-2h60v2h3v4h2v11z"/>
      <path fill="#635687" d="M7 54v-4h3v-3h58v3h3v4z"/>
      <path fill="#372c58" d="M6 56h66v6H6Z"/>
      <path fill="#211531" d="M11 51h3v-2h12v2h3v2H11zm38 0h3v-2h12v2h3v2H49z"/>
      <path fill="#ff8aab" d="M18 50h5v2h-5zm38 0h5v2h-5z"/>
      <path fill="#8eeee7" d="M10 58h8v2h-8zm11 0h3v2h-3zm32 0h8v2h-8zm10 0h4v2h-4z"/>
      <path fill="#251936" d="M26 43h2v-2h5v2h2v6h-9zm18 0h2v-2h5v2h2v6h-9z"/>
      <path class="bs-paw" fill="#fff6e6" d="M27 44h2v-2h3v2h2v4h-7z"/>
      <path fill="#fff6e6" d="M45 44h2v-2h3v2h2v4h-7z"/>
      <path fill="#ffbe8e" d="M36 48h2v5h-2zm4 2h2v3h-2z"/>
      <path class="bs-note" fill="#ffe7a1" d="M8 20h6v2h-4v6H5v-4h3zm59-7h6v2h-4v6h-5v-4h3z"/>
    </g>
  </svg>`;
}

function screen(){
  const grid=lanes.map(([name,color],lane)=>
    `<div class="bs-line" style="--tone:${color}">
      <button class="bs-label" data-audition="${lane}" aria-label="Preview ${name}">${name}</button>
      ${Array.from({length:8},(_,i)=>`<button class="bs-pad" data-pad="${lane*8+i}" aria-label="${name}, step ${i+1}" aria-pressed="false"></button>`).join('')}
    </div>`
  ).join('');
  return `<div class="bs-shell">
    <div class="bs-lcd">
      ${backdrop()}
      <div class="bs-led">
        <span class="bs-dj">DJ POYI</span>
        <strong class="bs-title"></strong>
        <div class="bs-chords">${'<span></span>'.repeat(4)}</div>
      </div>
      ${dj()}
    </div>
    <div class="bs-presets" role="group" aria-label="Choose a groove">
      ${grooves.map(({name},i)=>`<button data-bank="${i}">${name}</button>`).join('')}
    </div>
    <div class="bs-tools">
      <button data-action="play" class="bs-run"></button>
      <div class="bs-tempo">
        <button aria-label="Slower" data-action="minus">${mark('minus')}</button>
        <div class="bs-speed"><output></output> <span>BPM</span></div>
        <button aria-label="Faster" data-action="plus">${mark('plus')}</button>
      </div>
      <button class="bs-export" data-action="export" aria-label="Save four bars as WAV">${mark('file')} WAV</button>
    </div>
    <div class="bs-board" role="group" aria-label="Eight-step sequencer">
      <div class="bs-line bs-count" aria-hidden="true"><span></span>${[1,2,3,4,5,6,7,8].map(i=>'<span>'+i+'</span>').join('')}</div>
      ${grid}
    </div>
    <div class="bs-edit">
      ${['Remix','Undo','Clear','Reset'].map((name,i)=>`<button data-action="${name.toLowerCase()}">${mark(['dice','undo','clear','reset'][i])}${name}</button>`).join('')}
    </div>
    <p class="bs-hint" role="status"></p>
  </div>`;
}

export function mount(host, api={}){
  host.classList.add('studio');
  host.innerHTML=screen();
  const el=s=>host.querySelector(s), all=s=>[...host.querySelectorAll(s)];
  const lcd=el('.bs-lcd'), pads=all('.bs-pad'), presets=all('[data-bank]');
  const action=s=>el('[data-action="'+s+'"]');
  const numbers=all('.bs-count span').slice(1), chords=all('.bs-chords span');
  const sample=soundBank(), {banks,index}=readBanks();
  const history=banks.map(()=>[]), buffers=new Map();
  const abort=new AbortController();
  let current=index, playing=false, destroyed=false, context, output;
  let queued=[], next=0, step=0, bar=0, audible=false, stamped=false;
  let clock, raf, messageTimer, saved=true;
  const bank=()=>banks[current], groove=()=>grooves[current];
  function hint(str=''){
    clearTimeout(messageTimer);
    el('.bs-hint').textContent=str||'Tap pads to edit. Tap an instrument to hear it.'+(saved?'':' Storage unavailable.');
    if(str)messageTimer=setTimeout(()=>hint(),3900);
  }
  function persist(){
    try { localStorage.setItem(STORE,JSON.stringify({index:current,banks})); }
    catch { saved=false;hint(); }
  }
  function remember(){
    const undo=history[current];
    undo.push(copy(bank()));
    if(undo.length>64)undo.shift();
  }
  function setBar(i){
    bar=i;
    chords.forEach((chord,j)=>{
      chord.textContent=groove().harmony[j][0];
      chord.classList.toggle('bs-on',j===bar);
    });
  }
  function refresh(){
    const {name,sky}=groove();
    ['top','middle','bottom'].forEach((key,i)=>lcd.style.setProperty('--bs-'+key,sky[i]));
    el('.bs-title').textContent=name;
    presets.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===current)));
    pads.forEach((pad,i)=>pad.setAttribute('aria-pressed',
      String(bank().patterns[Math.floor(i/8)][i%8]==='1')));
    el('output').textContent=bank().bpm;
    action('minus').disabled=bank().bpm<=60;
    action('plus').disabled=bank().bpm>=150;
    action('undo').disabled=!history[current].length;
    action('export').disabled=empty(bank());
    action('clear').disabled=empty(bank());
    const play=action('play');
    play.innerHTML=playing?mark('stop')+' Stop':mark('play')+' Play';
    el('.bs-shell').classList.toggle('bs-playing',playing);
    setBar(bar);
  }
  function connect(){
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC){hint('Live audio isn’t available in this browser. Try WAV.');return false}
    try {
      if(!context){
        context=new AC();
        const compressor=context.createDynamicsCompressor();
        compressor.threshold.value=-10;
        compressor.knee.value=9;
        compressor.ratio.value=5;
        compressor.connect(context.destination);
        output=context.createGain();
        output.connect(compressor);
      }
      if(context.state!=='running')context.resume().catch(()=>{
        if(!destroyed){stop();hint('Tap Play to enable sound.')}
      });
      return true;
    } catch {hint('Couldn’t start audio in this browser. Try WAV.');return false}
  }

  const active=new Map();
  function schedule(t){
    return (pcm,delay,level,pan)=>{
      if(!buffers.has(pcm)){
        const audio=context.createBuffer(1,pcm.length,RATE);
        audio.getChannelData(0).set(pcm);
        buffers.set(pcm,audio);
      }
      const src=context.createBufferSource(), gain=context.createGain();
      src.buffer=buffers.get(pcm);
      gain.gain.value=level;
      src.connect(gain);
      if(context.createStereoPanner){
        const stereo=context.createStereoPanner();
        stereo.pan.value=pan;
        gain.connect(stereo).connect(output);
      }else gain.connect(output);
      src.start(t+delay);
      active.set(src,gain);
      src.onended=()=>active.delete(src);
    };
  }
  function preview(lane,i=0){
    if(connect())voices(groove(),bar*8+i,lane,sample,schedule(context.currentTime+.013));
  }
  function tick(){
    if(!playing||context.state!=='running')return;
    const now=context.currentTime;
    if(next<now-.1){
      step=0;next=now+.02;queued=[];audible=false;
    }
    while(next<now+.112){
      const sound=bank().patterns.some(row=>row[step%8]==='1');
      queued.push({time:next,step,sound});
      playNotes(groove(),bank(),step,sample,schedule(next));
      next+=stepDuration(groove(),step,bank().bpm);
      step=(step+1)%32;
    }
  }
  function light(i){
    numbers.forEach((num,n)=>num.classList.toggle('bs-now',i===n));
    pads.forEach((pad,n)=>pad.classList.toggle('bs-now',i===n%8));
    lcd.classList.toggle('bs-bob',i>=0&&i%2===0);
  }
  function animate(){
    if(!playing)return;
    while(queued.length&&queued[0].time<=context.currentTime){
      const event=queued.shift();
      if(event.step%8===0){
        if(!stamped&&audible){stamped=true;api.onJam?.()}
        audible=false;
        setBar(Math.floor(event.step/8));
      }
      audible||=event.sound;
      light(event.step%8);
    }
    raf=requestAnimationFrame(animate);
  }
  function start(){
    if(playing||!connect())return;
    next=context.currentTime+.045;
    step=0; playing=true;
    tick();
    clock=setInterval(tick,32);
    animate();
    refresh();
    if(empty(bank()))hint('The grid is empty. Light a pad or try Remix.');
  }
  function stop(){
    playing=false;
    queued=[]; audible=false;
    clearInterval(clock);cancelAnimationFrame(raf);
    if(context){
      const now=context.currentTime;
      for(const [src,gain] of active){
        gain.gain.setTargetAtTime(0,now,.006);
        src.stop(now+.035);
      }
      active.clear();
    }
    light(-1);
    setBar(0);
    refresh();
  }
  function download(){
    try{
      const url=URL.createObjectURL(renderWave(groove(),bank(),sample));
      const link=document.createElement('a');
      link.href=url;
      link.download='Taipei-FM-'+groove().name.replaceAll(' ','-')+'-'+bank().bpm+'bpm.wav';
      host.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      hint('Four-bar WAV ready. Turn on loop in your player to repeat it.');
    }catch {hint('WAV export failed. Try again in a browser tab.')}
  }
  function handle(target){
    const {pad,bank:idx,action:op,audition}=target.dataset;
    if(audition!==undefined){preview(+audition);return}
    if(idx!==undefined){
      if(+idx===current)return;
      const restart=playing;
      stop();
      current=+idx;
      if(restart)start();
      hint();
    }else if(pad!==undefined){
      const lane=Math.floor(+pad/8),i=+pad%8;
      const row=bank().patterns[lane], lit=row[i]==='0';
      remember();
      bank().patterns[lane]=row.slice(0,i)+(lit?'1':'0')+row.slice(i+1);
      if(lit&&!playing)preview(lane,i);
      hint();
    }else if(op==='play'){
      if(playing)stop();else start();
      return;
    }else if(op==='export'){download();return}
    else if(op==='undo'){
      if(history[current].length)banks[current]=history[current].pop();
      hint();
    }else if(op){
      remember();
      if(op==='minus'||op==='plus')bank().bpm=clamp(bank().bpm+(op==='plus'?1:-1),60,150);
      if(op==='reset')banks[current]=fresh(current);
      if(op==='remix')banks[current]=remix(bank().bpm);
      if(op==='clear')bank().patterns=lanes.map(()=>'00000000');
      if(op==='reset'||op==='clear'||op==='remix')hint('Use Undo to bring back your previous loop.');
    }
    refresh();
    persist();
  }
  host.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(button&&!button.disabled)handle(button);
  },{signal:abort.signal});
  host.addEventListener('keydown',event=>{
    const pad=event.target.dataset.pad;
    if(pad===undefined)return;
    const moves={ArrowLeft:-1,ArrowRight:1,ArrowDown:8,ArrowUp:-8};
    if(event.key in moves){
      event.preventDefault();
      pads[clamp(+pad+moves[event.key],0,47)].focus();
    }
  },{signal:abort.signal});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&playing)stop();
  },{signal:abort.signal});
  refresh();hint();
  return ()=>{
    if(destroyed)return;
    destroyed=true;
    abort.abort();clearTimeout(messageTimer);
    if(playing)stop();
    if(context&&context.state!=='closed')context.close().catch(()=>{});
    host.classList.remove('studio');
    host.replaceChildren();
  };
}

export {renderWave, grooves, soundBank, fresh};
