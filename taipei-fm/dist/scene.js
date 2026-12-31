// Desktop and portrait art use separate compositions. Map details through
// object-fit so the cat stays tappable on a narrow phone or a widescreen.
export function setupScene(art, cat, canvas, state) {
  const ctx=canvas.getContext('2d');
  const portrait=matchMedia('(max-aspect-ratio: 4/5)');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const sparks=Array.from({length:84},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
  const notes=['0011111','0010001','0010001','1110111','1110111','0100010'];
  const heart=['0110110','1111111','1111111','0111110','0011100','0001000'];
  const pads=document.getElementById('pads');
  let suspended=false;
  let id='poyi',W,H,left,top,w,h,frame,previous=-100,birth=-5000;
  const toX=x=>left+x*w, toY=y=>top+y*h;
  function resize(){
    W=art.clientWidth;H=art.clientHeight;
    if(!W||!H)return;
    const styles=getComputedStyle(art);
    const x=(parseFloat(styles.getPropertyValue('--ax'))||50)/100;
    const y=(parseFloat(styles.getPropertyValue('--ay'))||46)/100;
    const pixel=Math.max(1,Math.round(W/700));
    canvas.width=Math.round(W/pixel);canvas.height=Math.round(H/pixel);
    const aspect=portrait.matches?2/3:1672/941;
    w=Math.max(W,H*aspect);h=w/aspect;
    left=(W-w)*x;top=(H-h)*y;
    const spots=portrait.matches
      ?{poyi:[.54,.35,.33,.205],nap:[.21,.37,.66,.24],duo:[.445,.405,.47,.22]}
      :{poyi:[.603,.21,.25,.43],nap:[.31,.408,.56,.32],duo:[.522,.29,.37,.40]};
    const [cx,cy,cw,ch]=spots[id]||(portrait.matches
      ? (id==='code'?[.54,.45,.38,.19]:[.59,.36,.24,.27])
      : (id==='code'?[.635,.396,.245,.269]:[.65,.255,.147,.427]));
    pads.hidden=id!=='poyi';
    if(!pads.hidden){
      const [x,y,a,b]=portrait.matches?[.50,.555,.274,.082]:[.55,.648,.24,.105];
      Object.assign(pads.style,{left:toX(x)+'px',top:toY(y)+'px',width:w*a+'px',height:h*b+'px'});
    }
    Object.assign(cat.style,{left:toX(cx)+'px',top:toY(cy+(id==='train' ? 0.045:0))+'px',width:w*cw+'px',height:h*ch+'px'});
    ctx.setTransform(1/pixel,0,0,1/pixel,0,0);
  }
  function box(x,y,size,color,alpha=1,dy=size){
    ctx.fillStyle=color;
    ctx.globalAlpha=Math.max(0,Math.min(1,alpha));
    ctx.fillRect(Math.floor(x),Math.floor(y),size,dy);
  }
  function glint(x,y,size,alpha,color){
    if(x<0||x>W||y<0||y>H)return;
    box(x-size,y,3*size,color,alpha);
    box(x,y-size,size,color,alpha,3*size);
  }
  function symbol(bitmap,x,y,scale,alpha,color){
    for(let i=0;i<bitmap.length;i++)for(let j=0;j<bitmap[i].length;j++){
      if(bitmap[i][j]!=='1')continue;
      box(x+j*scale,y+(i+1)*scale,scale,'#2b123a',alpha*.6);
      box(x+j*scale,y+i*scale,scale,color,alpha);
    }
  }
  function paint(now) {
    frame=requestAnimationFrame(paint);
    if(now-previous<42 || !W)return;
    previous=now;
    ctx.clearRect(0,0,W,H);
    const t=now/1000;
    const unit=Math.max(1,Math.round(w/720));
    const code=id==='code',train=id==='train',cafe=id==='cafe';
    if(!cafe) {
      for(let i=0;i<42;i++){
        const [a,b,c,d]=sparks[i];
        const x=toX((train||code) ? 0.21+a*.60:a);
        const y=toY((train ? 0.145:code ? 0.05 : 0.035)+b*(train ? 0.19:code ? 0.21 : 0.32));
        const alpha=Math.pow(.5+.5*Math.sin(c*24+t*(.8+1.2*d)),5);
        if(alpha>.03 && !(a>.65&&b>.7))glint(x,y,unit,alpha*.9,'#ffecc8');
      }
    }
    for(const [a,b,c,d] of sparks){
      if(cafe || state.rain()){
        const x=toX(.04+.92*a),y=toY((b+t*(.12+d*.28))%1);
        const indoors=(cafe||id==='poyi'||id==='nap') && (x>toX(.65)&&y>toY(.26)||y>toY(.64));
        if(!indoors&&y<toY(.78)) box(x,y,unit,'#acecff',.11+.3*c,(1+4*c)*unit);
      }
      if(id==='rally'||id==='golden'||id==='nap'||id==='duo') {
        const x=toX(a+Math.sin(t*.4+c*10)*.021);
        const y=toY(.44+.48*b+.034*Math.cos(c*5+t*.64));
        if(x<toX(.65)||x>toX(.8)){
          const alpha=Math.pow(.5+.5*Math.sin(t*d*2+c*47),5);
          box(x,y,unit*(d>.6?2:1),'#ffeaa6',alpha*(id==='rally' ? 0.95 : 0.65));
        }
      }
      if(id==='sky') {
        const phase=(t*.38+c)%1;
        const a0=a*2*Math.PI;
        const scale=(1-(1-phase)**2)*.115*h;
        box(toX([.155,.515,.742][Math.floor(d*3)])+Math.cos(a0)*scale,
          toY((portrait.matches?[.278,.29,.217]:[.14,.195,.105])[Math.floor(d*3)])+Math.sin(a0)*scale+phase**2*h*.079,
          unit*2,c>.4?'#fffbd1':'#ff839b',.95*(1-phase));
      }
    }
    if((id==='golden'||code) && state.playing()){
      const u=(t%15)/1.55;
      if(u<1)for(let i=0;i<13;i++){
        box(toX(.609-.188*u+.0026*i),toY(.047+.116*u-.0016*i),unit*1.5,'#fff4cd',(1-i/13)*Math.sin(u*Math.PI));
      }
    }
    // Pulse the eight pads on Poyi’s desk in time with the player clock.
    if(id==='poyi'&&state.playing()){
      const mobile=portrait.matches;
      const step=Math.floor(state.seconds()*2.9)%8;
      const seq=[0,5,2,7,4,1,6,3];
      const phase=state.seconds()*2.9%1;
      const index=seq[step],row=index<4?0:1,col=index%4;
      const x=mobile ? .614+.0298*col-.011*row : .65+.0266*col-.008*row;
      const y=mobile ? .561+.0106*row : .666+.022*row;
      const side=Math.max(2,Math.floor(w*(mobile ? .018 : .015)));
      box(toX(x)-side/2,toY(y)-side/5,side,'#fff8ae',.75*(1-phase),Math.round(side*.38));
    }
    if(state.playing() || now-birth<1700) {
      const pet=now-birth<1700;
      const v=pet?(now-birth)/1700:(t%6)/3.7;
      if(v<1) {
        const poyi=id==='poyi', nap=id==='nap', duo=id==='duo';
        const x=(portrait.matches?(code ? .51:poyi ? .54:nap ? .68:duo ? .675:.57):(nap ? .73:poyi ? .611:duo ? .699:.646))-.029*v+Math.sin(v*8)*.005;
        const y=(portrait.matches?(code ? .47:nap ? .44:duo ? .395:.405):(code ? .44:nap ? .46:duo ? .265:train ? .38:.31))-v*.11;
        symbol(pet?heart:notes,toX(x),toY(y),Math.max(2,Math.round(w/520)),Math.sin(v*Math.PI),pet?'#ff8aa5':'#ffe8bb');
      }
    }
  }
  function schedule() {
    cancelAnimationFrame(frame);
    ctx.clearRect(0,0,W||0,H||0);
    if(!suspended&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(paint);
  }
  const observer=new ResizeObserver(resize);
  observer.observe(art);
  portrait.addEventListener?.('change',resize);
  document.addEventListener('visibilitychange',schedule);
  reduced.addEventListener?.('change',schedule);
  resize();
  schedule();
  return {
    set(next) {
      id=next;
      const old=art.querySelector('.skyline:last-of-type');
      const src='./art/'+next+'.webp';
      if(old.dataset.id!==next){
        const picture=document.createElement('picture');
        picture.className='skyline';
        picture.dataset.id=next;
        picture.style.opacity='0';
        const source=document.createElement('source');
        source.media=portrait.media;
        source.srcset='./art/'+next+'-portrait.webp';
        const img=new Image();
        img.alt='';
        picture.append(source,img);
        img.onload=()=>{
          if(next!==id||!img.isConnected)return;
          requestAnimationFrame(()=>{picture.style.opacity='1'});
          setTimeout(()=>{
            if(!img.isConnected)return;
            while(picture.previousElementSibling?.classList.contains('skyline'))picture.previousElementSibling.remove();
          },800);
        };
        img.onerror=()=>picture.remove();
        art.insertBefore(picture,canvas);
        img.src=src;
      }
      resize();
    },
    suspend(value){suspended=value;schedule()},
    pet(){birth=performance.now()},
    resize
  };
}
