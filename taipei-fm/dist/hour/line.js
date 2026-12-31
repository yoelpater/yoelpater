// The 25th Hour • A line between stations
// Directions are clockwise quarter-turns from north. Each tile carries exactly
// two rails. Keep unwrapped angles so undo really turns a tile backwards.
const N=0,E=1,S=2,W=3;
const stops=[16,11,6,7,12,13,14,9,8,3];
const solved=[W,N,E,S,N,E,W,S,N,E];
const straight=i=>i===1||i===5;
const orientation=(i,n)=>((n%4+4)%4)%(straight(i)?2:4);
const ports=(i,n)=>[orientation(i,n),(orientation(i,n)+(straight(i)?2:1))%4];
const delta=[-5,1,5,-1];
const labels=['north','east','south','west'];
export const initial=()=>[W,E,N,E,N,N,E,E,N,N];
export const hint=angles=>solved.findIndex((goal,i)=>orientation(i,angles[i])!==goal);
export function trace(angles){
  const linked=[];
  let cell=16, entry=W;
  while(cell!==4){
    const i=stops.indexOf(cell);
    if(i<0||linked.includes(i))return {linked,won:false};
    const sides=ports(i,angles[i]);
    if(!sides.includes(entry))return {linked,won:false};
    const exit=sides.find(dir=>dir!==entry);
    linked.push(i);
    if((exit===E&&cell%5===4)||(exit===W&&cell%5===0))return {linked,won:false};
    cell+=delta[exit];
    entry=(exit+2)%4;
  }
  return {linked,won:entry===W};
}

// Pixel city. The upper-left window looks up at Taipei 101, the lower one
// looks down at a train bridge over the river. Coordinates are board pixels.
function skyline(){
  let details='',seed=414;
  const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
  const rect=(x,y,w,h,c)=>{details+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'};
  const star=(x,y,c)=>{rect(x,y-2,1,5,c);rect(x-2,y,5,1,c)};
  for(let i=0;i<175;i++)rect(rand(240),rand(57),1,1,['#efcaef','#8678c7','#b79ee0'][i%3]);
  for(const [x,y] of [[8,24],[51,17],[83,12],[116,32],[34,47]])star(x,y,'#fff4bb');
  details+='<path fill="#fff3ba" d="M111 8h8v2h3v3h2v8h-2v3h-3v2h-8v-2h-3v-3h-2v-8h2v-3h3Z"/>';
  for(let i=0;i<17;i++){
    const x=rand(135)-14,y=32+rand(35),w=11+rand(30);
    rect(x,y,w,2,'#ff93b0');
    rect(x+3,y-2,w/2|0,2,'#ffb89b');
    rect(x-2,y+2,w+7,2,'#d875a4');
  }
  const buildings=(base,range,color)=>{
    for(let x=-3;x<240;){
      const h=9+rand(range),w=6+rand(10),y=base-h;
      rect(x,y,w,h,color);
      rect(x+2,y-2,w-5,2,color);
      if(rand(3)===0){rect(x+3,y-6,1,5,color);rect(x+3,y-6,1,1,'#ff8685')}
      const tint=['#ffd389','#9a83cf','#fa9b98','#8daeff'][rand(4)];
      for(let b=y+2;b<base-1;b+=4)for(let a=x+2;a<x+w-2;a+=4){
        if(rand(4))rect(a,b,2,2,rand(2)?tint:'#493e81');
      }
      x+=w+rand(3);
    }
  };
  buildings(87,24,'#57488e');
  rect(25,8,1,9,'#d8d5ff');rect(25,7,1,2,'#ff8a86');
  rect(24,14,3,5,'#514387');rect(22,18,7,7,'#243063');rect(23,18,5,1,'#83f5ed');
  for(let i=0;i<8;i++){
    const y=24+i*6;
    rect(19,y,13,2,'#191d53');rect(20,y+2,11,4,'#262f64');
    rect(22,y+2,3,4,'#427db1');rect(26,y+2,2,4,'#354c8d');
    rect(20,y,11,1,i===6?'#ffcd99':'#68e3df');
    rect(29,y+3,1,2,'#f2a5b1');
  }
  rect(18,72,15,17,'#162048');rect(21,73,8,15,'#4278a2');
  buildings(97,13,'#201d52');
  buildings(169,44,'#242052');
  rect(0,169,240,23,'#242559');
  for(let k=0;k<95;k++)rect(95+rand(140),169+rand(23),1+rand(8),1,['#53448c','#794d92','#fc98a4','#4a629e','#ffd4a9'][rand(5)]);
  for(let x=100;x<240;x+=39){
    rect(x,161,5,16,'#161533');rect(x-2,163,9,3,'#161533');
    rect(x+1,179,3,7,'#37336d');
  }
  rect(93,161,150,4,'#181539');rect(94,160,148,1,'#ff8da3');rect(94,159,148,1,'#ffcf8f');
  for(let i=0;i<4;i++){
    const x=107+i*21;
    rect(x,152,20,7,'#f2d6ca');rect(x+1,151,17,1,'#f2d6ca');
    rect(x,157,20,2,'#df6a9b');
    for(let j=0;j<4;j++)rect(x+1+5*j,153,3,3,'#57467b');
  }
  for(let x=199;x<240;x+=14){rect(x,151,1,8,'#191634');rect(x-1,150,3,2,'#ffdb9a')}
  star(215,178,'#f8d28e');
  return '<svg class="lp-map" viewBox="0 0 240 192" aria-hidden="true" shape-rendering="crispEdges">'+
    '<defs><linearGradient id="lp-night" x2="0" y2="1"><stop stop-color="#23245d"/><stop offset=".3" stop-color="#885fb1"/><stop offset=".46" stop-color="#ff998a"/><stop offset=".57" stop-color="#37316a"/><stop offset=".8" stop-color="#9f5b97"/><stop offset="1" stop-color="#282553"/></linearGradient></defs>'+
    '<rect width="240" height="192" fill="url(#lp-night)"/>'+details+'</svg>';
}
function cat(){
  const pixels=[
    '  kk           kk  ',
    ' kggk         kggk ',
    ' kgpgkkkkkkkkkgpgk ',
    ' kgppgwwwwwwwgppgk ',
    ' kgpggggwwwggggpgk ',
    ' kgggggwwwwwgggggk ',
    'kwwggggwwwwwggggwwk',
    'kwggkwwwwwwwwwkggwk',
    'kwwgkbwwwpwwwbkgwwk',
    'kwwggbwwpkpwwbggwwk',
    ' kwwpwwwwwwwwwpwwk ',
    'kwwwwwwwwwwwwwwwwwk',
    ' kkwwwggwwwggwwwkk ',
    '  kggkkkkkkkkkggk  '
  ];
  const c={k:'#211733',g:'#a59bbd',w:'#fff6f0',b:'#4899da',p:'#fda0a0'};
  return '<svg class="lp-cat" viewBox="0 0 19 14" aria-hidden="true" shape-rendering="crispEdges">'+pixels.map((row,y)=>[...row].map((v,x)=>v===' '?'':'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+c[v]+'"/>').join('')).join('')+'</svg>';
}
function rail(i){
  const d=straight(i)?'M24 0V48':'M24 0A24 24 0 0 0 48 24';
  return '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none">'+
    '<path d="'+d+'" stroke="#110f26" stroke-width="17"/>'+
    '<path d="'+d+'" stroke="var(--sleepers)" stroke-dasharray="2.5 3.5" stroke-width="15"/>'+
    '<path d="'+d+'" stroke="currentColor" stroke-width="11"/>'+
    '<path d="'+d+'" stroke="var(--bed)" stroke-width="6.6"/>'+
    '<path class="lp-current" d="'+d+'" stroke="#eaffff" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 8"/></svg>';
}
function position(cell){
  return 'grid-area:'+(Math.floor(cell/5)+1)+' / '+(cell%5+1);
}
function station(end){
  return '<div aria-label="Station '+(end?'B':'A')+'" class="lp-station '+(end?'lp-b':'lp-a')+'" style="'+position(end?4:15)+'"><span>'+(end?'B':'A')+'</span></div>';
}
function train(){
  return '<svg class="lp-trip" viewBox="0 0 240 192" aria-hidden="true">'+
    '<path fill="none" class="lp-route" d="M24 168H48 A24 24 0 0 0 72 144 V96 A24 24 0 0 1 96 72 A24 24 0 0 1 120 96 A24 24 0 0 0 144 120 H192 A24 24 0 0 0 216 96 A24 24 0 0 0 192 72 A24 24 0 0 1 168 48 A24 24 0 0 1 192 24 H216"/>'+
    '<g class="lp-car" transform="translate(24 168)" shape-rendering="crispEdges">'+
    '<path fill="#18142c" d="M-8-13H8v2h3V8H8v3H4V9h-8v2h-4V8h-3v-19h3Z"/>'+
    '<path fill="#ff94a9" d="M-7-11H7v2h2V6H-9V-9h2Z"/>'+
    '<path fill="#362858" d="M-7-8H7v8H-7Z"/>'+
    '<path fill="#a8e1ff" d="M-6-7h5v5h-5zm7 0h5v5H1Z"/>'+
    '<path fill="#fff7cf" d="M-8 1h4v3h-4zM4 1h4v3H4zM-5-11H5v2H-5Z"/>'+
    '<path fill="#bc4a7e" d="M-2 2h4v2h-4Z"/></g></svg>';
}

const style=`
.line-puzzle{
  width:100%;height:100%;min-height:0;container-type:size;
  color:#fff6f4;font-family:var(--sans);isolation:isolate;
  background:radial-gradient(ellipse at 50% 42%,#6255ac35,transparent 74%);
}
.line-puzzle .lp-scroll{height:100%;width:100%;overflow:auto;overscroll-behavior:contain}
.line-puzzle .lp-shell{
  display:flex;flex-direction:column;justify-content:center;align-items:center;
  gap:clamp(12px,3cqh,22px);min-height:100%;margin:auto;padding:12px;
}
.line-puzzle .lp-prompt{font-size:clamp(.91rem,2.3cqw,1.08rem);text-align:center;line-height:1.35}
.line-puzzle .lp-prompt b{color:#8effe4}
.line-puzzle .lp-prompt b+b{color:#ffce83}
.line-puzzle .lp-board{
  background:#252151;isolation:isolate;position:relative;
  width:min(100%,max(238px,calc(114cqh - 134px)),730px);aspect-ratio:5/4;
  flex:none;display:grid;grid-template-columns:repeat(5,1fr);grid-template-rows:repeat(4,1fr);
  border-radius:clamp(13px,2.4cqw,22px);overflow:hidden;
  box-shadow:0 0 0 2px #6c5c9d,0 0 0 6px #201838,0 7px 0 2px #08071d,0 14px 40px #05041d66;
}
.line-puzzle .lp-map,.line-puzzle .lp-trip{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.line-puzzle .lp-map{z-index:-1}
.line-puzzle .lp-trip{z-index:6;visibility:hidden;filter:drop-shadow(0 1px 3px #fff4b6)}
.line-puzzle .lp-running .lp-trip{visibility:visible}
.line-puzzle .lp-tile{
  --bed:#342f53;--sleepers:#716384;
  display:block;position:relative;min-width:0;min-height:0;
  width:100%;height:100%;background:#181434;
  color:#b6aed4;touch-action:manipulation;
}
.line-puzzle .lp-tile::before{
  content:'';position:absolute;inset:2.4%;border-radius:13%;
  background:linear-gradient(142deg,#3d3767,#2c2850);border:1px solid #746893;
  box-shadow:inset 0 2px #a59ce931,inset 0 -3px #17132daa;
}
.line-puzzle .lp-tile svg{
  display:block;width:100%;height:100%;position:relative;
  transition:transform .23s cubic-bezier(.22,.77,.36,1.16);
}
.line-puzzle .lp-tile .lp-current{opacity:0}
.line-puzzle .lp-tile.lp-lit{--bed:#175770;--sleepers:#449d9b;color:#76ffdf}
.line-puzzle .lp-tile.lp-lit::before{
  background:linear-gradient(145deg,#204961,#203852);border-color:#68dec158;
}
.line-puzzle .lp-lit .lp-current{opacity:.92;animation:lp-flow 1.2s linear infinite}
.line-puzzle .lp-tile.lp-help::before{animation:lp-flash .68s ease-out}
.line-puzzle .lp-tile:active{transform:scale(.93)}
.line-puzzle .lp-tile:focus-visible{outline-offset:-5px;z-index:4;border-radius:12%}
.line-puzzle .lp-done .lp-tile{cursor:default;pointer-events:none}
.line-puzzle .lp-cat{width:82%;height:auto;position:relative;z-index:3;grid-area:3 / 1;justify-self:center;align-self:end;transform:translateY(10%)}
.line-puzzle .lp-station{
  --tone:#8effe4;background:#1f2541;display:grid;place-items:center;
  position:relative;container-type:inline-size;
}
.line-puzzle .lp-station::before{
  content:'';position:absolute;top:39%;height:22%;right:0;width:50%;
  background:linear-gradient(var(--tone) 20%,#175770 20%,#175770 80%,var(--tone) 80%);
}
.line-puzzle .lp-station span{
  width:64%;aspect-ratio:1;position:relative;border-radius:50%;
  background:var(--tone);color:#191837;
  display:grid;place-items:center;font-size:34cqw;font-weight:700;
  border:3cqw solid #fff9dc;
  box-shadow:0 0 0 4cqw #17162c,0 0 17cqw var(--tone);
}
.line-puzzle .lp-b{--tone:#ffce83;background:#37243e}
.line-puzzle .lp-b::before{left:0}
.line-puzzle .lp-done .lp-b{--tone:#8effe4}
.line-puzzle .lp-commands{display:flex;gap:clamp(5px,1.3cqw,11px);justify-content:center}
.line-puzzle .lp-commands button{
  display:inline-flex;gap:6px;min-height:42px;padding:0 clamp(11px,2cqw,19px);
  font-weight:700;font-size:clamp(.84rem,2cqw,.95rem);border-radius:14px;
  border:1px solid #b6abdd38;color:#e6ddf9;background:#332b4c;
}
.line-puzzle .lp-commands button[data-act=hint]{background:#ffcf92;color:#36213c;border-color:#ffdeae}
.line-puzzle .lp-commands svg{width:18px;height:18px}
.line-puzzle .lp-sr{clip-path:inset(50%);overflow:hidden;width:1px;height:1px;position:absolute}
@media(hover:hover){
  .line-puzzle .lp-tile:hover:before{border-color:#ffedbb;filter:brightness(1.22)}
  .line-puzzle .lp-commands button:hover{filter:brightness(1.14)}
}
@keyframes lp-flow{to{stroke-dashoffset:-18}}
@keyframes lp-flash{0%,40%{box-shadow:inset 0 0 0 3px #ffca99}}
@container (max-height:390px) and (min-width:495px){
  .line-puzzle .lp-shell{display:grid;grid-template-columns:min(57cqw,116cqh) minmax(130px,184px);grid-template-rows:auto auto;align-content:center;column-gap:22px}
  .line-puzzle .lp-board{grid-area:1 / 1 / span 2;width:100%}
  .line-puzzle .lp-prompt{align-self:end}
  .line-puzzle .lp-commands{flex-wrap:wrap;align-self:start}
  .line-puzzle .lp-commands button{min-width:112px;min-height:37px}
}
@media(prefers-reduced-motion:reduce){
  .line-puzzle .lp-tile svg{transition:none}
  .line-puzzle .lp-tile.lp-help::before,.line-puzzle .lp-lit .lp-current{animation:none}
}
`;

const controls={
  undo:'<path d="M9 5 3 11l6 6M4 11h10a6 6 0 0 1 6 6v2"/>',
  reset:'<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
  hint:'<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9Zm1 4h4"/>'
};
function markup(){
  return `<style>${style}</style><div class="lp-scroll"><div class="lp-shell">
    <p class="lp-prompt">Tap tracks to connect <b>A</b> to <b>B</b>.</p>
    <div class="lp-board" role="group" aria-label="Railway puzzle">
      ${skyline()}${cat()}${station(false)}${station(true)}
      ${stops.map((cell,i)=>'<button class="lp-tile" type="button" data-i="'+i+'" style="'+position(cell)+'">'+rail(i)+'</button>').join('')}
      ${train()}
    </div>
    <div class="lp-commands">
      ${Object.entries(controls).map(([key,svg])=>'<button type="button" data-act="'+key+'"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+svg+'</svg>'+key[0].toUpperCase()+key.slice(1)+'</button>').join('')}
    </div><span role="status" class="lp-sr"></span></div></div>`;
}

export function mount(host,api){
  const root=document.createElement('div');
  root.className='line-puzzle';
  root.innerHTML=markup();
  host.replaceChildren(root);
  const $=s=>root.querySelector(s);
  const tiles=Array.from(root.querySelectorAll('.lp-tile'));
  const board=$('.lp-board'),status=$('.lp-sr');
  const history=[];
  let angles=initial(),done=false,closed=false,frame,delay;
  function celebrate(){
    done=true;
    board.classList.add('lp-done');
    $('.lp-prompt').textContent='All aboard, Poyi!';
    status.textContent='Track connected. The train is leaving station A.';
    root.querySelectorAll('button').forEach(b=>b.setAttribute('aria-disabled','true'));
    api.sfx('win');
    const route=$('.lp-route'),car=$('.lp-car');
    const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const finish=()=>{if(!closed)api.win()};
    if(reduced||!route.getTotalLength){delay=setTimeout(finish,800);return}
    const length=route.getTotalLength();
    let start;
    function depart(now){
      if(closed)return;
      if(!start){start=now;board.classList.add('lp-running')}
      const u=Math.min(1,(now-start)/2250);
      const p=route.getPointAtLength(length*(.5-.5*Math.cos(u*Math.PI)));
      car.setAttribute('transform','translate('+p.x+' '+p.y+')');
      if(u<1)frame=requestAnimationFrame(depart);
      else delay=setTimeout(finish,330);
    }
    delay=setTimeout(()=>{frame=requestAnimationFrame(depart)},240);
  }
  function paint(help=-1){
    const state=trace(angles);
    tiles.forEach((button,i)=>{
      const cell=stops[i], lit=state.linked.includes(i);
      const kind=straight(i)?'Straight':'Curve';
      const ends=ports(i,angles[i]).map(d=>labels[d]).join(' to ');
      button.setAttribute('aria-label','Row '+(1+Math.floor(cell/5))+', column '+(1+cell%5)+'. '+kind+' '+ends+'. '+(lit?'Lit. ':'')+'Rotate clockwise');
      button.classList.toggle('lp-lit',lit);
      button.classList.toggle('lp-help',i===help);
      button.firstElementChild.style.transform='rotate('+angles[i]*90+'deg)';
    });
    $('[data-act=undo]').disabled=history.length===0;
    $('[data-act=reset]').disabled=angles.every((a,i)=>orientation(i,a)===initial()[i]);
    if(state.won)celebrate();
    return state.linked.length;
  }
  function click(e){
    const button=e.target.closest('button');
    if(done||closed||!button||button.disabled)return;
    const act=button.dataset.act;
    const before=trace(angles).linked.length;
    let help=-1;
    if(act==='undo'){
      angles=history.pop();
    }else{
      history.push(angles.slice());
      if(history.length>100)history.shift();
      if(act==='reset')angles=initial();
      else if(act==='hint'){help=hint(angles);angles[help]++}
      else angles[Number(button.dataset.i)]++;
    }
    const after=paint(help);
    if(!done){
      const info=help===-1?'':('Turned row '+(1+Math.floor(stops[help]/5))+', column '+(1+stops[help]%5)+'. ');
      status.textContent=info+after+' of '+tiles.length+' tracks lit.';
      api.sfx(after>before?'good':'tap');
    }
  }
  function navigate(e){
    if(done||e.altKey||e.ctrlKey||e.metaKey)return;
    const i=e.target.dataset.i;
    if(i===undefined)return;
    const cell=stops[i];
    const next=cell+({ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5})[e.key];
    if(!Number.isInteger(next))return;
    e.preventDefault();
    if(Math.abs(cell%5-next%5)<2)tiles[stops.indexOf(next)]?.focus();
  }
  paint();
  root.addEventListener('click',click);
  root.addEventListener('keydown',navigate);
  return ()=>{
    closed=true;
    clearTimeout(delay);
    cancelAnimationFrame(frame);
    root.removeEventListener('click',click);
    root.removeEventListener('keydown',navigate);
    root.remove();
  };
}
