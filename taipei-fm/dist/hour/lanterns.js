// Five lanterns in a major pentatonic scale. The melody is also printed in
// the windows during playback so a muted player gets the same clues.
const tunes=[[1,3,4],[5,4,2,3],[4,3,5,2,1]];
const lamps=[
  ['Moon',261.626,'#ff6a6f','#a52a55','#ffb385',
    'M9 1H5V3H3V5H1V12H3V15H5V17H12V15H15V12H10V10H7V5H9ZM12 2H14V4H16V6H14V8H12V6H10V4H12Z'],
  ['Blossom',293.665,'#ffb344','#b95731','#ffe89a',
    'M7 1H11V3H12V6H15V5H17V10H14V11H12V13H14V16H11V15H9V13H8V15H6V16H3V13H5V11H3V10H1V6H3V5H5V6H6V3H7ZM8 7V10H11V7Z'],
  ['Cat',329.628,'#42d8cd','#116b85','#a7ffe4',
    'M2 3H4V4H6V6H12V4H14V3H16V9H17V13H15V15H3V13H1V9H2ZM5 8V11H7V8ZM11 8V11H13V8ZM8 12V13H10V12Z'],
  ['Fish',391.995,'#819fff','#4e54a7','#9ae2ff',
    'M1 5H3V6H5V8H6V6H8V5H10V3H13V5H14V6H16V8H18V11H16V13H14V14H12V16H8V14H7V12H5V11H4V13H1V10H2V8H1ZM12 8V10H14V8Z'],
  ['Star',440,'#f286dd','#9c409c','#ffb5ee',
    'M8 0H10V3H11V6H17V8H15V10H13V12H14V15H15V17H12V15H10V14H8V15H6V17H3V15H4V12H5V10H3V8H1V6H7V3H8Z']
];
let instance=0;
const replayIcon='<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/>';
const playIcon='<path d="M6 4v16l14-8Z" fill="currentColor"/>';
const guideIcon='<path d="M5 11a7 7 0 1 1 12 5l-1.5 2h-7L7 16a7 7 0 0 1-2-5Zm5 10h4M12 17v-5m-2-2 2 2 2-2"/>';
const checkIcon='<path d="M4 12l5 5L20 6"/>';
const icon=path=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" fill="none">'+path+'</svg>';

// Layered skyline, roof ridges, festival lights and shop awnings.
function market(id){
  const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
  let back='',stalls='',lights='',stars='';
  for(let i=0;i<72;i++){
    const x=(i*47+8)%480, y=(i*i*23+i*17+15)%206;
    stars+=rect(x,y,1,1,i%3?'#ad83cc':'#f8a8bd');
    if(i%8===0)stars+=rect(x-1,y,3,1,'#ffc791')+rect(x,y-1,1,3,'#ffc791');
  }
  for(let i=0;i<32;i++){
    const h=33+i*i*19%57;
    back+=rect(i*15,276-h,16,h,i%2?'#593566':'#492b63');
    for(let j=0;j<9;j++)if((i+3*j)%5<3)
      back+=rect(i*15+2+j%3*4,280-h+Math.floor(j/3)*6,2,3,j%3?'#a25383':'#db737c');
  }
  for(let i=0;i<19;i++){
    const x=i*26-4,y=222+(i%4*13)%21;
    stalls+=rect(x,y,27,72,'#241a42')+rect(x+3,y+6,21,15,'#a44960')+
      rect(x+3,y+6,21,6,'#ff9960')+rect(x+16,y+5,2,22,'#432453')+
      rect(x,y-1,27,8,i%2?'#703658':'#572f65');
    for(let j=0;j<5;j++)stalls+=rect(x+j*5,y,3,6,j%2?'#b45f74':'#dd7a78');
    const ly=Math.round(166+Math.sin(i*.73)*13);
    lights+=rect(x+1,ly,1,12,'#362141')+rect(x-2,ly+11,7,7,'#cf4067')+
      rect(x-1,ly+10,5,9,'#ff795d')+rect(x,ly+11,3,6,'#ffc278');
  }
  const g=id+'sky';
  return '<svg class="lt-market" aria-hidden="true" viewBox="0 0 480 280" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges">'+
    '<defs><linearGradient id="'+g+'" x2="0" y2="1"><stop stop-color="#181433"/><stop offset=".47" stop-color="#452666"/><stop offset=".8" stop-color="#db5e86"/><stop offset="1" stop-color="#ca746a"/></linearGradient></defs>'+
    rect(0,0,480,280,'url(#'+g+')')+stars+
    '<path fill="#6c3d77" d="M0 175h35v12h36v15h54v14h24v-7h51v-5h37v-21h20v-9h34v10h28v13h55v7h42v-22h34v-17h30v115H0Z"/>'+back+
    '<g transform="translate(332 126)"><path fill="#412951" d="M9 0h1v16h4v14h3v7h-2v4h2v7h-2v4h2v7h-2v4h2v11h-2v6h4v30H0V80h4v-6H2V63h2v-4H2V52h2v-4H2V41h2v-4H2v-7h4V16h3Z"/><path fill="#ea8888" d="M9 1h2v2H9zM2 30h15v2H2zm0 11h15v2H2zm0 11h15v2H2zm0 11h15v2H2z"/></g>'+
    '<path stroke="#352148" stroke-width="2" fill="none" d="M-4 166Q53 193 108 166T220 166T332 166T444 166T556 166"/>'+lights+stalls+
    '<path fill="#17112f" d="M0 69h14v5h8v5h13v4h17v-4h6v-8h4v14h-4v6h-6v5h-9v13H17v79h14v43H0ZM480 85h-16v6h-8v5h-14v3h-9v-4h-7v-7h-4v15h6v7h5v6h9v13h19v84h19Z"/>'+
    '<path fill="#ab516e" d="M0 82h18v4h15v3h22v3H30v-3H16v-3H0ZM480 97h-13v4h-16v4h-19v3h21v-4h16v-4h11Z"/>'+
    '<path fill="#1a1533" d="M0 216h11v8h12v6h39v10H46v40H0ZM480 197h-6v9h-29v6h-17v7h-20v10h32v51h40Z"/></svg>';
}

function lantern(index,id){
  const [name,,color,shade,shine,symbol]=lamps[index];
  const k=id+'lamp'+index;
  const top=[14,25,29,25,14][index];
  const y=top+[15,12,13,12,15][index];
  const path='M28 8H72V12H79V18H85V29H89V68H85V79H79V85H72V89H28V85H21V79H15V68H11V29H15V18H21V12H28Z';
  return `<button type="button" data-lamp="${index+1}" aria-label="Lantern ${index+1}, ${name}" aria-keyshortcuts="${index+1}" style="--lt-color:${color};--lt-shine:${shine}">
    <svg aria-hidden="true" viewBox="0 0 100 188" shape-rendering="crispEdges">
      <defs>
        <radialGradient id="${k}" cx=".42" cy=".44" r=".62"><stop stop-color="${shine}"/><stop offset=".57" stop-color="${color}"/><stop offset="1" stop-color="${shade}"/></radialGradient>
      </defs>
      <path d="M50 ${top}V${y+7}" stroke="#211427" stroke-width="4"/>
      <path d="M46 ${top-3}h8v6h-8z" fill="#ffb771"/>
      <g class="lt-swing" style="transform-origin:50px ${top}px;animation-delay:-${index*.68}s">
      <g transform="translate(0 ${y})">
        <path fill="#6e264e" d="M48 87h4v18h4v18H44v-18h4z"/>
        <path fill="#ff715c" d="M46 105h8v18h-3v-14h-2v15h-3z"/>
        <path fill="#ffe294" d="M46 99h8v5h-8z"/>
        <g class="lt-silk">
          <path fill="url(#${k})" d="${path}" stroke="#271333" stroke-width="4"/>
          <path fill="#fff9c4" d="${path}" class="lt-light"/>
          <path fill="${shade}" opacity=".48" d="M21 17h58v3H21zM15 27h70v2H15zM14 37h72v2H14zM14 48h72v2H14zM14 59h72v2H14zM15 69h70v2H15zM21 79h58v2H21z"/>
          <path fill="#fff1ba" opacity=".64" d="M26 21h5v5h-5zM20 31h5v5h-5zM18 41h5v6h-5zM18 52h4v5h-4zM26 73h10v3H26z"/>
          <path fill="#2d193f" d="M35 30h30v3h4v31h-4v4H35v-4h-4V33h4z"/>
          <path fill="#fff1c9" fill-rule="evenodd" transform="translate(32 31) scale(2)" d="${symbol}"/>
          <path fill="#32183b" d="M28 0h44v13H28zM28 84h44v12H28z"/>
          <path fill="#cd6356" d="M31 2h38v8H31zM31 86h38v7H31z"/>
          <path fill="#ffe391" d="M32 3h36v2H32zM32 87h36v2H32zM37 7h3v2h-3zM42 7h3v2h-3z"/>
        </g>
      </g></g>
      <path class="lt-sparks" fill="#fff8cc" d="M14 29h4v5h5v4h-5v5h-4v-5H9v-4h5zM88 122h4v5h5v4h-5v5h-4v-5h-5v-4h5zM76 13h3v4h4v3h-4v4h-3v-4h-4v-3h4z"/>
      <path class="lt-guide" fill="#fff7c1" d="M38 2h8v5h8V2h8v7h-5v5h-5v4h-4v-4h-5V9h-5z"/>
    </svg>
    <span>${index+1}</span>
  </button>`;
}
const style=`
.lantern-puzzle{position:relative;isolation:isolate;width:100%;height:100%;min-height:0;overflow:auto;container-type:size;flex:1 1 auto;scrollbar-width:thin;overscroll-behavior:contain;background:#17132d;color:#fff6e6;font-family:var(--sans,system-ui);text-align:center;-webkit-user-select:none;user-select:none}
.lantern-puzzle .lt-page{min-height:100%;width:100%;display:flex;position:relative;align-items:center;justify-content:center;flex-direction:column;gap:clamp(12px,2.8cqh,22px);padding:15px 0;overflow:hidden}
.lantern-puzzle .lt-market,.lantern-puzzle .lt-page:before{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-2}
.lantern-puzzle .lt-page:before{content:"";z-index:-1;background:linear-gradient(#100e27d1 3%,#130e2699 32%,#140d283d 50%,#151028bf 76%,#141028f5 97%)}
.lantern-puzzle .lt-caption{display:grid;justify-items:center;gap:9px;text-shadow:0 2px 6px #170e26}
.lantern-puzzle .lt-round{display:flex;align-items:center;gap:8px;font:clamp(.78rem,2.4cqw,.91rem) var(--mono,monospace);text-transform:uppercase;letter-spacing:.12em;color:#ffdba6}
.lantern-puzzle .lt-round:before,.lantern-puzzle .lt-round:after{content:"";background:#ffb480;width:7px;height:7px;transform:rotate(45deg);box-shadow:0 0 9px #ff8549}
.lantern-puzzle .lt-inst{font-size:clamp(1rem,3.2cqw,1.4rem);line-height:1.25;font-weight:bold;letter-spacing:-.022em;margin:0}
.lantern-puzzle .lt-keys{position:relative;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));width:min(96%,106cqh,800px);min-width:min(98%,265px)}
.lantern-puzzle .lt-wire{position:absolute;pointer-events:none;top:0;left:-15%;width:130%;height:auto;overflow:visible}
.lantern-puzzle [data-lamp]{position:relative;display:block;min-width:0;margin:0;padding:0 0 3px;cursor:pointer;line-height:0;background:none;border:0;touch-action:manipulation;outline-offset:-2px;border-radius:14px;color:var(--lt-shine)}
.lantern-puzzle [data-lamp] svg{width:100%;height:auto;display:block;overflow:visible;pointer-events:none}
.lantern-puzzle [data-lamp] span{display:inline-grid;place-items:center;line-height:1;font:clamp(.88rem,2.7cqw,1.08rem) var(--mono,monospace);width:clamp(27px,6cqw,35px);aspect-ratio:1;background:#1b112dec;border:1px solid var(--lt-color);box-shadow:0 2px 0 #150e27;border-radius:8px;transition:transform .15s,color .13s,background-color .13s}
.lantern-puzzle .lt-swing{animation:lt-sway 5.4s ease-in-out infinite alternate}
@keyframes lt-sway{0%{transform:rotate(-2.8deg)}100%{transform:rotate(3deg)}}
.lantern-puzzle .lt-silk{filter:drop-shadow(0 2px 7px var(--lt-color));transition:filter .15s}
.lantern-puzzle .lt-light,.lantern-puzzle .lt-guide,.lantern-puzzle .lt-sparks{opacity:0}
.lantern-puzzle .lt-light{transition:opacity .12s}
.lantern-puzzle [data-lamp].lt-lit .lt-silk{filter:drop-shadow(0 0 10px var(--lt-shine)) drop-shadow(0 0 20px var(--lt-color))}
.lantern-puzzle .lt-lit .lt-light{opacity:.89}
.lantern-puzzle .lt-lit .lt-sparks,.lantern-puzzle .lt-next .lt-guide{opacity:1}
.lantern-puzzle .lt-lit .lt-swing{animation:lt-ding .34s ease-out}
@keyframes lt-ding{0%{transform:rotate(-7deg) scale(.94)}40%{transform:rotate(6deg) scale(1.06)}100%{transform:none}}
.lantern-puzzle .lt-next .lt-guide{animation:lt-tip .8s ease-in-out infinite alternate;filter:drop-shadow(0 1px 3px #221828)}
@keyframes lt-tip{from{transform:translateY(-19px)}to{transform:translateY(-11px)}}
.lantern-puzzle [data-lamp].lt-next span,.lantern-puzzle [data-lamp].lt-lit span{background:var(--lt-shine);color:#201229;transform:scale(1.13);border-color:#fff8dc;box-shadow:0 0 0 2px #271333,0 0 18px var(--lt-color)}
.lantern-puzzle .lt-feedback{display:grid;justify-items:center;gap:8px;text-shadow:0 2px 6px #10061b}
.lantern-puzzle .lt-slots{display:flex;gap:9px}
.lantern-puzzle .lt-slots span{width:clamp(32px,7cqw,42px);aspect-ratio:1;display:grid;place-items:center;background:#1b112fbc;border:1px solid #f4c6ff45;border-radius:9px;color:#fff;font:1.1rem var(--mono,monospace);text-shadow:none}
.lantern-puzzle .lt-slots span:empty:before{content:"";width:6px;height:6px;background:#bc9ec6;border-radius:50%}
.lantern-puzzle .lt-slots span:not(:empty){background:var(--note);color:#201229;box-shadow:0 0 10px #20143088}
.lantern-puzzle .lt-status{font-size:clamp(.9rem,2.5cqw,1.05rem);font-weight:700;line-height:1.45;min-height:1.45em;color:#fff1ce;letter-spacing:.005em;margin:0}
.lantern-puzzle .lt-actions{display:flex;align-items:center;justify-content:center;gap:10px}
.lantern-puzzle .lt-actions button{display:inline-flex;align-items:center;justify-content:center;gap:7px;font-size:clamp(.91rem,2.3cqw,1rem);font-weight:700;min-height:46px;padding:0 clamp(12px,3.7cqw,23px);border-radius:14px;background:#372442;border:1px solid #f9c7ff4d;box-shadow:0 3px 0 #100a21;color:#fff2f4;white-space:nowrap;touch-action:manipulation}
.lantern-puzzle .lt-actions button svg{width:18px;height:18px}
.lantern-puzzle .lt-actions .lt-play{color:#381827;background:#ffadb0;border:1px solid #ffcfba;box-shadow:0 3px 0 #a64b74}
.lantern-puzzle .lt-actions [aria-pressed=true]{background:#ffe4a6;color:#341836}
.lantern-puzzle .lt-actions button[aria-disabled=true]{opacity:.62}
.lantern-puzzle .lt-actions button:active{transform:translateY(2px)}
.lantern-puzzle [aria-disabled=true]{cursor:default}
@media(hover:hover){
  .lantern-puzzle [data-lamp]:hover:not([aria-disabled=true]) .lt-light{opacity:.24}
  .lantern-puzzle [data-lamp].lt-lit:hover .lt-light{opacity:.89}
  .lantern-puzzle .lt-actions button:hover:not([aria-disabled=true]){filter:brightness(1.12)}
}
@container (max-height:380px) or ((max-height:456px) and (min-width:474px)){
  .lantern-puzzle .lt-page{gap:7px;padding:6px 0 9px}
  .lantern-puzzle .lt-keys{width:min(96%,112cqh)}
  .lantern-puzzle .lt-caption{grid-template-columns:auto auto;align-items:center;gap:15px}
  .lantern-puzzle .lt-round{font-size:.77rem}
  .lantern-puzzle .lt-inst{font-size:.95rem}
  .lantern-puzzle .lt-feedback{display:flex;align-items:center;gap:12px}
  .lantern-puzzle .lt-status{font-size:.85rem}
  .lantern-puzzle .lt-slots{gap:4px}
  .lantern-puzzle .lt-slots span{width:26px;border-radius:7px;font-size:.95rem}
  .lantern-puzzle [data-lamp] span{width:24px;font-size:.8rem}
  .lantern-puzzle .lt-actions button{min-height:40px;font-size:.91rem}
}
@container(max-height:380px) and (max-width:473px){
  .lantern-puzzle .lt-caption{grid-template-columns:auto;gap:5px}
  .lantern-puzzle .lt-feedback{display:grid;gap:4px}
}
@media(prefers-reduced-motion:reduce){
  .lantern-puzzle .lt-swing,.lantern-puzzle .lt-next .lt-guide{animation:none}
  .lantern-puzzle .lt-next .lt-guide{transform:translateY(-9px)}
}
`;

function view(){
  const id='lt'+(++instance);
  return `<div class="lantern-puzzle"><style>${style}</style>
    <div class="lt-page">${market(id)}
      <div class="lt-caption">
        <div class="lt-round"></div>
        <p class="lt-inst">Tap the lanterns in the order they glow.</p>
      </div>
      <div class="lt-keys" role="group" aria-label="Lanterns">
        <svg aria-hidden="true" viewBox="-75 0 650 30" class="lt-wire">
          <path stroke="#251229" stroke-width="7" d="M-130 -25 Q250 83 630 -25" fill="none"/>
          <path stroke="#bc6b6c" stroke-width="2" d="M-130 -25 Q250 83 630 -25" fill="none"/>
        </svg>
        ${lamps.map((_,i)=>lantern(i,id)).join('')}
      </div>
      <div class="lt-feedback">
        <div class="lt-slots" aria-hidden="true"></div>
        <p class="lt-status" role="status" aria-atomic="true"></p>
      </div>
      <div class="lt-actions">
        <button type="button" class="lt-play">${icon(playIcon)}Play melody</button>
        <button type="button" class="lt-hint" aria-pressed="false">${icon(guideIcon)}Guide me</button>
      </div>
    </div></div>`;
}
// A short woody attack under three glassy modes of a struck bell. The
// stereo image follows the lantern positions. Share the game's audio context.
function bells(api){
  const voices=new Set();
  function hush(){
    for(const {osc,gain} of voices){
      const now=osc.context.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(0,now,.009);
      osc.stop(now+.05);
    }
    voices.clear();
  }
  function ring(note,volume=1){
    const ctx=api.audio?.();
    if(!ctx||ctx.state==='closed')return;
    const t=ctx.currentTime+.009, pitch=lamps[note-1][1];
    const pan=ctx.createStereoPanner?.();
    if(pan){
      pan.pan.value=(note-3)*.21;
      pan.connect(ctx.destination);
    }
    for(const [ratio,amp,tail] of [[1,.12,1.24],[2.006,.057,.69],[3.982,.029,.32],[.5,.032,.16]]){
      const osc=ctx.createOscillator(),gain=ctx.createGain();
      osc.type=ratio<1?'triangle':'sine';
      osc.frequency.setValueAtTime(pitch*ratio*1.005,t);
      osc.frequency.exponentialRampToValueAtTime(pitch*ratio,t+.04);
      gain.gain.setValueAtTime(.00001,t);
      gain.gain.linearRampToValueAtTime(volume*amp,t+.007);
      gain.gain.exponentialRampToValueAtTime(.00009,t+tail);
      osc.connect(gain).connect(pan||ctx.destination);
      const v={osc,gain};
      voices.add(v);
      osc.onended=()=>{voices.delete(v);osc.disconnect();gain.disconnect()};
      osc.start(t);osc.stop(t+tail+.01);
    }
  }
  return {hush,ring};
}

export function mount(host,api){
  host.innerHTML=view();
  const $=s=>host.querySelector(s);
  const root=$('.lantern-puzzle'),round=$('.lt-round'),slots=$('.lt-slots');
  const play=$('.lt-play'),hint=$('.lt-hint'),status=$('.lt-status');
  const buttons=[...root.querySelectorAll('[data-lamp]')];
  const abort=new AbortController(), opt={signal:abort.signal};
  const sound=bells(api), timers=new Set();
  let level=0,index=0,mode='ready',guided=false,restart=false,closed=false;
  let windows=[],lights=[];
  const tune=()=>tunes[level];
  function later(ms,fn){
    const id=setTimeout(()=>{timers.delete(id);if(!closed)fn()},ms);
    timers.add(id);
    return id;
  }
  function darken(){
    for(const id of timers)clearTimeout(id);
    timers.clear();
    lights=[];
    for(const button of buttons)button.classList.remove('lt-lit','lt-next');
    sound.hush();
  }
  function flash(note,duration=365,volume=1){
    const b=buttons[note-1];
    if(lights[note]){
      clearTimeout(lights[note]);timers.delete(lights[note]);
    }
    b.classList.add('lt-lit');
    lights[note]=later(duration,()=>b.classList.remove('lt-lit'));
    sound.ring(note,volume);
  }
  function showNotes(count){
    windows.forEach((el,i)=>{
      const n=tune()[i];
      el.style.setProperty('--note',lamps[n-1][4]);
      el.textContent=i<count?n:'';
    });
  }
  function guide(){
    const next=guided&&mode==='answer'?tune()[index]:0;
    buttons.forEach((b,i)=>b.classList.toggle('lt-next',i+1===next));
    return next?'Tap lantern '+next+'.':'';
  }
  function phase(name){
    mode=name;
    const blocked=name==='show'||name==='solved';
    play.setAttribute('aria-disabled',String(blocked));
    for(const b of buttons)b.setAttribute('aria-disabled',String(blocked));
    hint.setAttribute('aria-disabled',String(name==='solved'));
    guide();
  }
  function newRound(){
    round.textContent='Round '+(level+1)+' / '+tunes.length;
    slots.innerHTML='<span></span>'.repeat(tune().length);
    windows=[...slots.children];
    index=0;
  }
  function answer(){
    phase('answer');
    showNotes(index);
    status.textContent=guide()||(index?'Continue from note '+(index+1)+'.':'Your turn!');
  }
  function listen(){
    if(mode==='solved'||mode==='show')return;
    darken();
    // Prime the shared context inside the original tap on mobile browsers.
    api.audio?.();
    phase('show');
    showNotes(0);
    play.innerHTML=icon(replayIcon)+'Replay';
    const step=675;
    status.textContent='Watch the lights…';
    tune().forEach((n,i)=>later(190+i*step,()=>{
      flash(n,475);
      showNotes(i+1);
      status.textContent='Watch · '+n;
    }));
    later(190+step*tune().length,answer);
  }
  function solve(){
    phase('solved');
    const end=level===tunes.length-1;
    status.textContent=end?'The market sings again!':'Melody matched!';
    play.innerHTML=icon(checkIcon)+(end?'All three!':'Matched');
    buttons.forEach((b,i)=>later(130+i*65,()=>b.classList.add('lt-lit')));
    later(915,()=>{
      if(end){
        api.win();
        return;
      }
      level++;
      newRound();
      phase('ready');
      listen();
    });
  }
  function choose(n){
    if(mode==='ready'){flash(n);return}
    if(mode!=='answer')return;
    flash(n);
    if(n!==tune()[index]){
      status.textContent=guide()||'Try that note again, or replay.';
      return;
    }
    index++;
    showNotes(index);
    if(index===tune().length){solve();return}
    status.textContent=guide()||'That’s it! Keep going.';
  }
  newRound();
  phase('ready');
  status.textContent='Try the bells or play the melody.';
  play.addEventListener('click',listen,opt);
  hint.addEventListener('click',()=>{
    if(mode==='solved')return;
    guided=!guided;
    hint.setAttribute('aria-pressed',String(guided));
    hint.innerHTML=icon(guided?checkIcon:guideIcon)+(guided?'Guide on':'Guide me');
    if(mode==='ready'&&guided)listen();
    else if(mode==='answer')answer();
  },opt);
  buttons.forEach((btn,i)=>btn.addEventListener('click',()=>choose(i+1),opt));
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.isComposing||e.defaultPrevented||
       !/^[1-5]$/.test(e.key)||e.target?.matches?.('input,textarea,select,[contenteditable=true]'))return;
    e.preventDefault();
    choose(Number(e.key));
  },opt);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      if(mode==='show'){
        restart=true;
        darken();
        phase('ready');
      }else sound.hush();
    }else if(restart){
      restart=false;
      listen();
    }
  },opt);
  return ()=>{
    closed=true;
    abort.abort();
    darken();
    root.remove();
  };
}
