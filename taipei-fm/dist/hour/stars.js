// Stars occupy the vertices of a convex clock face. The sequence lists
// vertices in thread order, so swapping two numbers reroutes the thread.
export const levels = [[0,3,2,1,4],[0,2,1,3,6,5,7,4]];

export function swap(order,a,b) {
  return order.map(n=>n===a?b:n===b?a:n);
}

export function crossings(order) {
  const n=order.length;
  const result=[];
  for(let i=0;i<n;i++){
    const a=order[i], b=order[(i+1)%n];
    const inside=p=>Math.min(a,b)<p && p<Math.max(a,b);
    for(let j=i+2;j<n;j++){
      if(i===0&&j===n-1)continue;
      if(inside(order[j])!==inside(order[(j+1)%n]))result.push([i,j]);
    }
  }
  return result;
}

// A simple cycle on convex points is planar iff it runs around the rim.
// Try all rotations in both directions. For each, greedily placing each
// value breaks a permutation cycle, which uses the fewest possible swaps.
// Among shortest paths prefer a first swap with fewer visible crossings.
export function suggest(order){
  let best=null;
  const n=order.length;
  for(let start=0;start<n;start++)for(const dir of [1,-1]){
    const goal=order.map((_,i)=>(start+i*dir+n)%n);
    for(let first=0;first<n;first++){
      let next=order, step=null, cost=0, count=0;
      for(let k=0;k<n;k++){
        const i=(first+k)%n;
        const a=next[i],b=goal[i];
        if(a===b)continue;
        next=swap(next,a,b);
        if(!step){
          step=[a,b];
          count=crossings(next).length;
        }
        cost++;
      }
      if(!cost)return null;
      if(!best||cost<best.cost||(cost===best.cost&&count<best.count))best={step,cost,count};
    }
  }
  return best;
}

const turn=2*Math.PI;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const rnd=Math.round;
function block(c,x,y,w,h,color) {
  c.fillStyle=color;
  c.fillRect(rnd(x),rnd(y),rnd(w),rnd(h));
}
function halo(c,x,y,r,tint){
  const grad=c.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,tint);
  grad.addColorStop(1,tint.slice(0,7)+'00');
  c.fillStyle=grad;
  c.fillRect(x-r,y-r,r*2,r*2);
}
function glint(c,x,y,k,color){
  block(c,x-k,y,k*2+1,1,color);
  block(c,x,y-k,1,k*2+1,color);
}
function bitmap(c,rows,palette,x,y,s=1){
  x=rnd(x);y=rnd(y);
  for(let i=0;i<rows.length;i++){
    for(let j=0;j<rows[i].length;j++){
      const ink=palette[rows[i][j]];
      if(ink)block(c,x+j*s,y+i*s,rnd((j+1)*s)-rnd(j*s),rnd((i+1)*s)-rnd(i*s),ink);
    }
  }
}
const cat=[
'       nn        nn',
'      nppn      nppn',
'      npbgnnnnnngbpn',
'      npgwwwwwwwggpn',
'     nggggwwwwwgggggn',
'     ngggggwwwggggggn',
'    nppgggggwggggggppn',
'   npnpppppppppppppnpn',
'   nnnnnnnnnnnnnnnnnnn',
'  nphpnwwgwwwwwgwwnphpn',
'  nhhpnwwwwwwwwwwwnphhn',
'  npnnnwwwwwwwwwwwnnnpn',
'   nnnwwwwwwwwwwwwwnnn',
'    nwwwggwwwwwwggwwwn',
'    nvwggwwwwwwwwggwvn',
'     nvvwwwwwwwwwwvvn',
'      nvwwwwwwwwwwvn',
'     nvwwwwwwwwwwwwvn',
'    nggvwwwwwwwwwwvvn',
'    nvvwwwwwwwwwwwwvvn',
'    nvvvwwwwwwwwwwvvvn',
'    nggvvvwwwwwwvvvggn',
'     npgvggggggggvgpn',
'      nnppppppppppnn'];
const fur={n:'#151435',p:'#44305c',w:'#fff8e7',g:'#a49abd',v:'#d6d0e3',h:'#ff6e92',b:'#ffccbb'};
const tail=['      nnnnnnn','     nggpppgvn','   nnnvggpppgn','nnnvgggggppgn','npppppppppnn',' nnnnnnnnn'];
const gold=[
'        a        ',
'       afa       ',
'       afa       ',
'      afffa      ',
'      afyya      ',
' aaaaafyyyaaaaa  ',
'affffffyyyyyyyyya',
'ayyyyyyyyyyyyyyya',
' ayyynyyyyynyyya ',
'  ayybyyyyybyya  ',
'   ayyyynyyyya   ',
'    ayyyyyyya    ',
'   ayyyyyyyyya   ',
'   ayyyaaayyya   ',
'  ayyaa   aayya  ',
'  aaa       aaa  '];
const yellow={a:'#fc9e56',y:'#ffe689',f:'#fffbd1',b:'#ff9a88',n:'#542d57'};

function skyline(c,w,h){
  let seed=173849;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const sky=c.createLinearGradient(0,0,0,h);
  [[0,'#111330'],[.38,'#272263'],[.62,'#513383'],[.76,'#ae538e'],[.82,'#f29899'],[1,'#221a48']].forEach(([t,col])=>sky.addColorStop(t,col));
  block(c,0,0,w,h,sky);
  halo(c,w*.10,h*.66,h*.75,'#0dade636');
  halo(c,w*.85,h*.54,h*.66,'#ee59f326');
  const twinkles=[];
  for(let i=0;i<w*h/115;i++){
    const x=random()*w,y=random()*h*.77;
    const color=['#e5cbff','#f197f8','#8daeff','#ffeca8','#8cf7fc'][i%5];
    c.globalAlpha=.18+random()*.74;
    if(i%16===0){
      glint(c,x,y,1,color);
      twinkles.push({x,y,color,phase:random()*turn});
    }else block(c,x,y,1,1,color);
  }
  c.globalAlpha=1;
  for(let i=0;i<15;i++){
    const x=15+random()*w, y= h*(.52+.22*random()), width=11+random()*32;
    const cloud=['#8d69d15b','#ef92e05e','#c87acf5d','#ffd3ab4a'][i%4];
    block(c,x-width*.55,y,width,1,cloud);
    block(c,x-width*.3,y-1,width*.5,1,cloud);
    block(c,x-width*.25,y-2,width*.22,1,cloud);
    block(c,x+width*.67,y+1,width*.2,1,cloud);
  }
  const mx=.12*w,my=.22*h;
  const mr=clamp(rnd(Math.min(w,h)*.042),6,14);
  halo(c,mx,my,mr*3.8,'#ffb3855d');
  for(let j=-mr;j<=mr;j++){
    const l=Math.sqrt(mr*mr-j*j);
    const r=Math.sqrt(mr*mr-(j+mr*.29)**2);
    block(c,mx-l,my+j,Math.min(2*l,r?l+mr*.52-r:2*l),1,'#ffedba');
  }
  glint(c,mx+mr*.8,my-mr*.2,1,'#fffae7');
  // Mountains and the first row of windows just above the river.
  for(let level=0;level<2;level++){
    let noise=0;
    for(let x=0;x<w;x+=2){
      noise=clamp(noise+random()*2-1,-2.5,2.5);
      const y=h*(.766+.04*level+.014*Math.cos(x*.14+level)+.023*Math.cos(x*.04))+noise;
      block(c,x,y,2,h,level?'#423571':'#705087');
    }
  }
  const lights=['#ffc698','#f99599','#fee995','#ba7dbf','#8eadff','#ed9bf2','#a4f0fc'];
  for(let layer=0;layer<3;layer++){
    let x=0;
    while(x<w){
      const span=3+rnd(random()*8)+layer*2;
      const y=rnd(h*(.81+.055*layer-.13*random()));
      const tint=['#594281','#37346c','#23254f'][layer];
      block(c,x,y,span,h,tint);
      if(random()<.5)block(c,x+2,y-2,span-4,2,tint);
      if(random()<.25){
        block(c,x+2,y-6,1,6,tint);
        block(c,x+2,y-6,1,1,'#ffa4ae');
      }
      block(c,x,y,span,1,'#fd94db66');
      block(c,x+span-2,y+1,2,h,'#14153744');
      for(let j=y+2;j<h*.90;j+=3){
        for(let k=x+1;k<x+span-2;k+=3){
          if(random()<.65)block(c,k,j,1+(random()<.3),1,lights[Math.floor(random()*lights.length)]);
        }
      }
      x+=span;
    }
  }
  const tx=rnd(w*.858),ty=rnd(h*.834), scale=clamp(rnd(h*.035),5,12);
  halo(c,tx,ty-scale*2.3,scale*4,'#38edff77');
  block(c,tx-scale*.33,ty-scale*5.7,scale*.66,scale*5.7,'#171b48');
  for(let i=0;i<8;i++){
    const base=ty-rnd(i*scale*.65);
    block(c,tx-scale*.5,base-scale*.65,scale,scale*.43,'#1a1e50');
    block(c,tx-scale*.36,base-scale*.26,scale*.72,scale*.25,'#1a1e50');
    block(c,tx-scale*.50,base-scale*.65,scale,1,i%2?'#7be6ff':'#7affdb');
    block(c,tx-scale*.36,base-scale*.4,1,scale*.35,'#47b6df');
  }
  block(c,tx,ty-scale*6.6,1,scale,'#1a1645');
  block(c,tx,ty-scale*6.6,1,1,'#ff98a2');
  for(let y=h*.88;y<h*.94;y+=1){
    const color=['#344678','#272d57','#26234c'][rnd(y)%3];
    block(c,0,y,w,1,color);
    for(let i=0;i<w/5;i++)block(c,random()*w,y,1+random()*3,1,lights[i%7]+'77');
  }
  // A curved bridge with a repeating ribbon of amber bulbs.
  for(let x=0;x<w;x++){
    const y=rnd(h*(.85+.022*Math.sin(x/w*turn)));
    block(c,x,y,1,2,'#171333');
    if(x%3===0)block(c,x,y-1,1,1,'#ffdfa4');
    if(x%22===0)block(c,x,y,2,6,'#181639');
  }
  const floor=rnd(h*.93);
  block(c,0,floor,w,h-floor,'#16152b');
  block(c,0,floor,w,1,'#f998b7');
  block(c,0,floor+1,w,1,'#653465');
  for(let x=0;x<w;x+=22)block(c,x,floor,1,h,'#241838');
  return twinkles;
}

const styles=`
.star-puzzle{
  container:sky / size;
  display:flex; flex-direction:column; height:100%; width:100%; min-height:0;
  overflow:auto; overscroll-behavior:contain; user-select:none; -webkit-user-select:none;
  color:#fff4e5; font-family:var(--sans); background:#151328;
}
.star-puzzle .sp-box{
  position:relative;flex:1;display:flex;flex-direction:column;min-height:334px;
}
.star-puzzle .sp-board{
  position:relative;flex:1;isolation:isolate;overflow:hidden;touch-action:none;
  background:#111330;
}
.star-puzzle .sp-board canvas{
  position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;
  pointer-events:none;
}
.star-puzzle .sp-board button{
  position:absolute;transform:translate(-50%,-50%);padding:0;display:block;
  border:0;background:transparent;border-radius:50%;touch-action:none;
  cursor:grab; -webkit-tap-highlight-color:transparent;transition:none;
}
.star-puzzle .sp-board button:active{transform:translate(-50%,-50%);cursor:grabbing}
.star-puzzle .sp-board button:focus-visible{outline:2px dashed #fff;outline-offset:1px}
.star-puzzle .sp-note{
  text-align:center;min-height:42px;display:grid;place-items:center;line-height:1.3;
  padding:10px 6px 2px;font-size:clamp(.86rem,3.9cqw,1.05rem);background:#111330;
  color:#f7e9ff;font-weight:500;margin:0;
}
.star-puzzle .sp-foot{
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  padding:10px clamp(12px,4cqw,28px) 14px;color:#f4e9ff;background:#16152b;
}
.star-puzzle .sp-actions{display:flex;gap:8px;align-items:center}
.star-puzzle .sp-actions button{
  height:42px;line-height:1;font-weight:700;display:inline-flex;align-items:center;
  border-radius:14px;gap:6px;padding:0 14px;font-size:.9rem;gap:6px;
  background:#ffffff0e;border:1px solid #ffffff1a;color:#f2eaff;
}
.star-puzzle button.sp-hint{background:#453450;border-color:#71506a;color:#ffdfad}
.star-puzzle button.sp-hint.sp-help{background:#ffe199;border-color:#ffcf77;color:#25162a}
.star-puzzle .sp-actions svg{width:17px;height:17px}
.star-puzzle button.sp-reset{padding:0 12px}
.star-puzzle .sp-score{display:grid;gap:2px;font-size:1rem;font-weight:700;letter-spacing:-.02em}
.star-puzzle .sp-number{font:400 .73rem var(--mono);letter-spacing:.08em;text-transform:uppercase;color:#b7abd4}
.star-puzzle .sp-count{color:#ffafbd;font-variant-numeric:tabular-nums}
.star-puzzle .sp-count.sp-clear{color:#74f3dc}
@media(hover:hover){
  .star-puzzle .sp-actions button:hover{filter:brightness(1.2)}
}
@container sky (max-width:365px) {
  .star-puzzle .sp-actions button{font-size:.84rem;padding:0 11px}
  .star-puzzle .sp-score{font-size:.96rem}
  .star-puzzle .sp-reset span{display:none}
}
@container sky (max-height:350px) and (min-width:480px) {
  .star-puzzle .sp-box{min-height:227px;display:grid;grid-template-columns:minmax(0,1fr) 172px;grid-template-rows:1fr auto}
  .star-puzzle .sp-board{grid-row:1/3;grid-column:1}
  .star-puzzle .sp-note{grid-row:1;grid-column:2;align-items:end;padding:10px 11px;font-size:.91rem}
  .star-puzzle .sp-foot{grid-row:2;grid-column:2;display:grid;justify-items:center;justify-content:center;background:#111330;padding:8px 8px 18px;gap:14px}
  .star-puzzle .sp-score{text-align:center}
  .star-puzzle .sp-actions{flex-direction:column;width:135px}
  .star-puzzle .sp-actions button{height:38px;width:100%}
}
`;
const resetIcon='<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/></svg>';
const hintIcon='<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 17c0-3-4-4-4-8a7 7 0 1 1 14 0c0 4-4 5-4 8zM10 21h4"/></svg>';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function intersection(a,b,c,d){
  const u=b.x-a.x,v=b.y-a.y,w=d.x-c.x,z=d.y-c.y;
  const factor=((c.x-a.x)*z-(c.y-a.y)*w)/(u*z-v*w);
  return {x:a.x+factor*u,y:a.y+factor*v};
}

export function mount(host,api){
  const root=document.createElement('div');
  root.className='star-puzzle';
  root.innerHTML=`<style>${styles}</style>
    <div class="sp-box">
      <p class="sp-note" aria-live="polite"></p>
      <div class="sp-board" role="group" aria-label="Golden stars"></div>
      <div class="sp-foot">
        <div class="sp-score"><span class="sp-number"></span><span class="sp-count" role="status"></span></div>
        <div class="sp-actions">
          <button type="button" class="sp-reset" aria-label="Reset constellation">${resetIcon}<span>Reset</span></button>
          <button type="button" class="sp-hint">${hintIcon}<span>Hint</span></button>
        </div>
      </div>
    </div>`;
  host.append(root);
  const get=selector=>root.querySelector(selector);
  const board=get('.sp-board'),hint=get('.sp-hint'),reset=get('.sp-reset');
  const count=get('.sp-count'),note=get('.sp-note');
  const bg=document.createElement('canvas'),ink=document.createElement('canvas');
  bg.setAttribute('aria-hidden','true');
  ink.setAttribute('aria-hidden','true');
  board.append(bg,ink);
  const c=ink.getContext('2d');
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const motion=()=>!reduce?.matches;
  const instruction='Swap two stars to untangle the lines.';
  const abort=new AbortController();
  const listen=(node,type,handler)=>node.addEventListener(type,handler,{signal:abort.signal});
  const now=()=>performance.now();
  let stage=0,order,bad,conflicts,buttons,points,selected=null,help=null;
  let frame=0,delay=0,complete=false,closed=false,wonAt=0,last=0,fly=null;
  let pending=null,drag=null,ignoreClick=false,hot=-1;
  let w,h,r,cx,cy,scale,stars,diameter;
  const updateStatus=()=>{
    bad=crossings(order);
    conflicts=new Set(bad.flat());
    get('.sp-number').textContent='Sky '+(stage+1)+' / '+levels.length;
    count.textContent=bad.length?bad.length+(bad.length===1?' crossing':' crossings'):'All clear!';
    count.classList.toggle('sp-clear',!bad.length);
    note.textContent=instruction;
    hint.classList.toggle('sp-help',!!help);
    hint.querySelector('span').textContent=help?'Swap pair':'Hint';
    buttons.forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(selected===i));
      b.setAttribute('aria-label','Star '+(i+1)+(help?.includes(i)?', suggested':''));
    });
    if(help)note.textContent='Swap the two stars with mint rings.';
    else if(selected!==null)note.textContent='Pick a second star to swap places.';
    else if(complete)note.textContent=stage===0?'One more sky to mend.':'The clock is ticking again.';
    request();
  };
  function resize(){
    drag=null;pending=null;fly=null;
    const bounds=board.getBoundingClientRect();
    if(!bounds.width||!bounds.height)return;
    const unit=clamp(Math.min(bounds.width/180,bounds.height/207),1.3,2.45);
    w=ink.width=bg.width=Math.round(bounds.width/unit);
    h=ink.height=bg.height=Math.round(bounds.height/unit);
    cx=w*.5;cy=h*.405;
    r=Math.min(w*.365,h*.295);
    scale=clamp(r/59,.88,1.5);
    stars=skyline(bg.getContext('2d'),w,h);
    const n=order.length;
    diameter=clamp(2*r*Math.sin(Math.PI/n)*unit*.94,32,68);
    points=buttons.map((b,i)=>{
      const a=i*turn/n;
      const x=cx+r*Math.sin(a),y=cy-r*Math.cos(a);
      Object.assign(b.style,{left:x/w*100+'%',top:y/h*100+'%',width:diameter+'px',height:diameter+'px'});
      return {x,y};
    });
    request();
  }
  function begin(){
    complete=false;order=levels[stage].slice();
    pending=drag=fly=help=selected=null;hot=-1;
    hint.disabled=reset.disabled=false;
    const keyboard=board.contains(document.activeElement);
    board.querySelectorAll('button').forEach(b=>b.remove());
    buttons=order.map((_,i)=>{
      const b=document.createElement('button');
      b.type='button';b.dataset.star=i;
      board.append(b);
      return b;
    });
    resize();updateStatus();
    if(keyboard)buttons[0].focus({preventScroll:true});
  }
  function move(a,b){
    const before=bad.length;
    order=swap(order,a,b);
    selected=help=null;
    fly=motion()?{a,b,t:now()}:null;
    complete=!crossings(order).length;
    if(complete){
      wonAt=now();
      hint.disabled=reset.disabled=true;
      api.sfx(stage===0?'good':'win');
      delay=setTimeout(()=>{
        if(closed)return;
        if(stage===0){stage++;begin()}
        else api.win();
      },stage===0?1350:2000);
    }else api.sfx(before>crossings(order).length?'good':'tap');
    updateStatus();
  }
  function pick(i){
    if(complete)return;
    if(selected!==null&&i!==selected)move(selected,i);
    else{
      selected=i===selected?null:i;
      if(!help?.includes(i))help=null;
      api.sfx('tap');updateStatus();
      if(help&&selected!==null)note.textContent='Now tap the other mint ring.';
    }
  }
  listen(hint,'click',()=>{
    if(complete)return;
    drag=pending=null;
    if(help){move(...help);return}
    api.sfx('tap');
    selected=null;
    help=suggest(order).step;
    updateStatus();
  });
  listen(reset,'click',()=>{
    if(complete)return;
    api.sfx('tap');begin();
  });
  function pointer(e){
    const bounds=board.getBoundingClientRect();
    return {x:(e.clientX-bounds.left)*w/bounds.width,y:(e.clientY-bounds.top)*h/bounds.height};
  }
  function target(i,pt){
    let best=-1,score=Math.min(.73*r,diameter*.79*w/board.clientWidth);
    points.forEach((p,j)=>{
      const d=dist(p,pt);
      if(j!==i&&d<score){score=d;best=j}
    });
    return best;
  }
  listen(board,'pointerdown',e=>{
    if(complete||e.button!==0||!e.isPrimary)return;
    ignoreClick=false;
    if(e.target.dataset.star===undefined){
      selected=null;updateStatus();return;
    }
    pending={i:+e.target.dataset.star,id:e.pointerId,from:pointer(e)};
    e.target.setPointerCapture?.(e.pointerId);
  });
  listen(board,'pointermove',e=>{
    if(complete)return;
    if(pending?.id!==e.pointerId){
      hot=e.target.dataset.star===undefined?-1:+e.target.dataset.star;
      request();return;
    }
    const pos=pointer(e);
    if(!drag&&dist(pos,pending.from)<4)return;
    drag={...pending,pos,to:target(pending.i,pos)};
    request();
  });
  const cancel=()=>{pending=drag=null;hot=-1;request()};
  listen(board,'pointerleave',()=>{hot=-1;request()});
  listen(board,'pointerup',e=>{
    if(pending?.id!==e.pointerId)return;
    if(drag){
      ignoreClick=true;
      const dest=target(drag.i,pointer(e));
      if(dest!==-1&&!complete)move(drag.i,dest);
    }
    cancel();
  });
  listen(board,'pointercancel',cancel);
  listen(board,'lostpointercapture',cancel);
  listen(board,'click',e=>{
    if((e.detail>0&&ignoreClick)||complete)return;
    if(e.target.dataset.star!==undefined)pick(+e.target.dataset.star);
  });
  listen(board,'keydown',e=>{
    if(complete||e.target.dataset.star===undefined)return;
    const delta=({ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1})[e.key];
    if(!delta)return;
    e.preventDefault();
    buttons[(+e.target.dataset.star+delta+order.length)%order.length].focus({preventScroll:true});
  });


  function ring(x,y,radius,color,lw=1){
    c.beginPath();c.arc(x,y,radius,0,turn);
    c.strokeStyle=color;c.lineWidth=lw;c.stroke();
  }
  function stroke(a,b,tint,width){
    c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);
    c.strokeStyle=tint;c.lineWidth=width;c.stroke();
  }
  function clockFace(t){
    const dial=r*1.03;
    const elapsed=complete?(motion()?clamp((t-wonAt)/1150,0,1):1):0;
    c.save();c.translate(cx,cy);
    ring(0,0,dial,'#94cee638',.55);
    ring(0,0,dial+3*scale,elapsed?'#ffdc9299':'#c69bec3d',.65);
    for(let i=0;i<60;i++){
      const long=i%5===0;
      stroke({x:0,y:-dial+4*scale},{x:0,y:-dial+(long?9:6)*scale},long?'#f7d3fc87':'#c7b4ff67',long?1:.5);
      c.rotate(turn/60);
    }
    if(elapsed){
      const rotation=stage===0 ? .45 : 1;
      c.rotate(elapsed*rotation*turn/12);
      stroke({x:0,y:0},{x:0,y:-dial*.45},'#ffdb91',2.2);
      c.rotate(elapsed*rotation*turn*11/12);
      stroke({x:0,y:0},{x:0,y:-dial*.68},'#fff9dc',1.6);
      ring(0,0,scale*2,'#ffc188',2);
    }
    c.restore();
  }
  function draw(t){
    if(!w||!h)return;
    const time=motion()?t/1000:0;
    c.clearRect(0,0,w,h);
    for(const star of stars){
      const alpha=Math.pow((1+Math.sin(time*1.67+star.phase))/2,4);
      if(alpha>.1){
        c.globalAlpha=alpha;
        glint(c,star.x,star.y,2,star.color);
      }
    }
    c.globalAlpha=1;
    const meteor=time%10;
    if(meteor>3&&meteor<4){
      const phase=meteor-3;
      for(let i=0;i<12;i++){
        c.globalAlpha=(1-i/12)*Math.sin(phase*Math.PI);
        block(c,w*(.98-.36*phase)+i,2+h*.13*phase-i*.43,1,1,'#ffedcb');
      }
      c.globalAlpha=1;
    }
    const unit=scale;
    const floor=rnd(h*.93),catY=floor-rnd(24*unit);
    const catX=cx-12*unit;
    halo(c,cx,floor-9*unit,24*unit,'#ff93b65b');
    bitmap(c,tail,fur,catX+18*unit,catY+(18+Math.sin(time*2))*unit,unit);
    bitmap(c,cat,fur,catX,catY+Math.min(1,Math.sin(time*2)*.42)*unit,unit);
    if(time%7>1&&time%7<3){
      const phase=(time%7-1)/2;
      c.globalAlpha=Math.sin(phase*Math.PI);
      bitmap(c,['0110110','1111111','1111111','0111110','0011100','0001000'],{'1':'#ffcedb'},catX+26*unit,catY-10*unit*phase,unit);
      c.globalAlpha=1;
    }
    halo(c,cx,cy,r*1.23,complete?'#ffabbe87':'#150e3b98');
    clockFace(t);
    const spots=points.slice();
    if(fly){
      const {a,b}=fly;
      const k=clamp((t-fly.t)/280,0,1);
      const s=(1-k)**2;
      const from=points[a],to=points[b];
      const dx=from.x-to.x,dy=from.y-to.y;
      const lift=.19*Math.sin(k*Math.PI);
      spots[a]={x:from.x-dx*s+dy*lift,y:from.y-dy*s-dx*lift};
      spots[b]={x:to.x+dx*s-dy*lift,y:to.y+dy*s+dx*lift};
      if(k>=1)fly=null;
    }
    if(drag){
      const {i,pos}=drag;
      const from=points[i];
      ring(from.x,from.y,10*unit,'#ffebad92',1);
      spots[i]=pos;
    }
    const edges=order.map((v,i)=>[spots[v],spots[order[(i+1)%order.length]]]);
    edges.forEach(([a,b],i)=>{
      const tint=complete?'#ffe698':conflicts.has(i)?'#ff899d':'#8ef4ef';
      stroke(a,b,'#251638bb',3.5);
      stroke(a,b,tint+'62',2.85);
      stroke(a,b,tint,1.15);
    });
    if(!fly&&!drag)for(const [i,j] of bad){
      const {x,y}=intersection(...edges[i],...edges[j]);
      halo(c,x,y,9*unit,'#ff456fa8');
      block(c,x-2,y-2,5,5,'#bb375a');
      block(c,x-1,y-1,3,3,'#ffe6c7');
    }
    spots.forEach(({x,y},i)=>{
      const light=help?.includes(i)||drag?.to===i;
      const active=selected===i||drag?.i===i;
      const k=unit*(active?1.13:hot===i?1.08:1);
      const pulse=.5*Math.sin(4*time+i)+.5;
      halo(c,x,y,(15+pulse*4)*k,light?'#47fff9ee':'#ffbd58bf');
      if(active||light){
        ring(x,y,(11+pulse)*k,light?'#75fced':'#fff9fa',1.6);
        ring(x,y,(13+pulse)*k,light?'#75fced70':'#fff9fa62',.66);
      }
      bitmap(c,gold,yellow,x-8*k,y-8*k,k);
      glint(c,x+5*k,y-5*k,rnd(2*pulse),'#fffced');
    });
    if(complete&&motion()){
      const f=clamp((t-wonAt)/1600,0,1);
      for(let i=0;i<44;i++){
        const a=i*turn/44;
        const distance=r*(1+(1-(1-f)**3)*(.42+.17*(i%3)));
        c.globalAlpha=1-f;
        glint(c,cx+distance*Math.cos(a),cy+distance*Math.sin(a)+10*f*f,1+(i%2),['#fff4b8','#ffb1e3','#8cf5ff'][i%3]);
      }
      c.globalAlpha=1;
    }
  }
  function update(t){
    frame=0;
    if(closed||document.hidden)return;
    if(t-last>=1000/30||drag||fly||!motion()){
      draw(t);last=t;
    }
    if(motion()||fly)request();
  }
  function request(){
    if(!frame&&!closed&&!document.hidden)frame=requestAnimationFrame(update);
  }
  listen(document,'visibilitychange',request);
  reduce?.addEventListener?.('change',request,{signal:abort.signal});
  const resizeObserver=new ResizeObserver(resize);
  begin();
  resizeObserver.observe(board);
  return ()=>{
    closed=true;
    clearTimeout(delay);cancelAnimationFrame(frame);
    resizeObserver.disconnect();abort.abort();root.remove();
  };
}
