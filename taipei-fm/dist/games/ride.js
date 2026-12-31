// Rooftop Rush. World coordinates are metres for distance and logical pixels for height.
// Physics runs at 120 Hz, independent of display refresh rate or the player's viewport.
const length = 500;
const seconds = 60;
const px = 17;
const pace = t => t * (7 + t / 45); // 7 m/s at the start, 9.67 at the finish
const round = Math.round;
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const dark = '#221636';
const yellow = '#ffe169';
const white = '#fff6ed';

function route() {
  // Grouping by time to contact keeps the double cones equally jumpable at any pace.
  const gates = [
    4.7, 8.2, 11.2, 13.8, 16.8, 19.1, 21.25, 24.1, 26.25,
    28.1, 31, 33.5, 35.55, 37.4, 40.1, 42.3, 44.1, 46.55,
    48.95, 50.7, 52.4, 54.7, 56.65, 58.75
  ];
  const cones = [];
  const notes = [];
  function note(t, y) {
    notes.push({ at: pace(t), height: y, taken: false, phase: t * 17 });
  }
  [1.6, 1.96, 2.32].forEach(t => note(t, 0));
  gates.forEach((t, i) => {
    const pair = [4, 7, 10, 14, 18, 21, 23].includes(i);
    const first = pair ? t - .094 : t;
    cones.push({ at: pace(first), hit: false });
    if (pair) cones.push({ at: pace(t + .094), hit: false });
    // Mark the good take-off timing with arcs of collectible notes.
    note(t - .37, .18);
    note(t, .83);
    note(t + .37, .2);
    const gap = gates[i + 1] - t;
    if (gap >= 2.72) {
      note(t + gap * .5 - .24, .69);
      note(t + gap * .5, 1.38);
      note(t + gap * .5 + .24, .69);
    } else if (gap > 2.12) note(t + gap / 2, 0);
  });
  return { cones, notes };
}

function prng(seed) {
  return () => {
    seed = Math.imul(seed, 1664525) + 1013904223 | 0;
    return (seed >>> 0) / 4294967296;
  };
}
function layer(w, h) {
  const surface = document.createElement('canvas');
  surface.width = w;
  surface.height = h;
  const g = surface.getContext('2d');
  g.imageSmoothingEnabled = false;
  return g;
}
function rect(g, x, y, w, h, c) {
  g.fillStyle = c;
  g.fillRect(round(x), round(y), round(w), round(h));
}
function disk(g, x, y, r, c, h = r) {
  for (let j = -h; j <= h; j++) {
    const radius = round(Math.sqrt(1 - (j / (h + .18)) ** 2) * r);
    rect(g, x - radius, y + j, 2 * radius + 1, 1, c);
  }
}
function glow(g, x, y, r, c) {
  const grad = g.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, c);
  grad.addColorStop(1, c.slice(0, 7) + '00');
  rect(g, x - r, y - r, 2 * r, 2 * r, grad);
}
function star(g, x, y, r, c) {
  rect(g, x, y-r, 1, 2*r+1, c);
  rect(g, x-r, y, 2*r+1, 1, c);
}
function sprite(g, x, y, rows, colors) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const color = colors[row[i]];
      if (color) rect(g, x+i, y+j, 1, 1, color);
    }
  });
}

const noteArt = [
  '......####.',
  '....##www#.',
  '..##wwyyy#.',
  '..#wyy####.',
  '..#wy#.....',
  '..#wy#.....',
  '..#wy#.....',
  '.##wy#.....',
  '#wwyy#.....',
  '#wyyy#.....',
  '#yyyh#.....',
  '.#hh#......',
  '..##.......'
];
const heartArt = [
  '.###..###.',
  '#www##rrr#',
  '#wwrrrrrr#',
  '#rrrrrrrr#',
  '#rrrrrrrh#',
  '.#rrrrrh#.',
  '..#rrrh#..',
  '...#rh#...',
  '....##....'
];
const goldPalette = { '#':'#702853', w:'#fffde3', y:yellow, h:'#ff9e38' };
const coneArt = [
  '.......####......',
  '......#wwrr#.....',
  '......#wfrr#.....',
  '......#wfrr#.....',
  '.....#wwffrr#....',
  '.....#wwwsss#....',
  '.....#wwwwss#....',
  '....#wwwwwsss#...',
  '....#wffffrrr#...',
  '....#wffffrrr#...',
  '...#wwffffrrrr#..',
  '...#wwwwwwwsss#..',
  '...#wwwwwwssss#..',
  '..#wwwwwwwsssss#.',
  '..#wwffffffrrrr#.',
  '..#wwfffffrrrrr#.',
  '.#wwfffffrrrrrr#.',
  '.###############.',
  '#wffffffffffrrrr#',
  '#rrrrrrrrrrrrrrr#',
  '.###############.'
];
const conePalette = { '#':'#301633', r:'#c82457', f:'#ff524a', w:'#fff7d7', s:'#ffc4bf' };

// Head, ear pads and blaze stay on a single grid. Feet, scarf and tail move independently.
const poyi = [
  '...##...........##..',
  '...#g#...#####.#g#..',
  '...#gg###ppppp#gg#..',
  '...#gag#k####kgag#..',
  '...#gahgwwwswwghg#..',
  '..#ggggggwwwwwgggg#.',
  '..#ghhhgggwwwgghhh#.',
  '.##hhhhhgggwwghhhh#.',
  '#kk###h####wwwh###h#',
  '#kpppk#KwkKwwwKwkKh#',
  '#pwwpp#KbBKwwwKbBKw#',
  '#pfffp#KBBKwwwKBBKw#',
  '#pfffp#wwwawwwwwaaw#',
  '#kpppk#wwwwwwppwww#.',
  '.#kkk#swwwwwwkwww#..',
  '..###sswwwwwwwww#...',
  '....##sssswwsss#....',
  '......#########.....'
];
const fur = { '#': dark, K:'#141937', w:'#fffaf0', s:'#d6d5ec', g:'#73728c', h:'#9898b2',
  k:'#392752', a:'#ffacab', p:'#ff6385', f:'#a8235e', b:'#5adeff', B:'#368af0' };
const feetFrames = [
  [-6, -3,  3,  5], [-5, 1, 2, 4], [-3, 3,-2, 2], [0,5, -4,-1],
  [3, 4, -6,-4], [4, 1,-3,-5], [1,-2,0,-2], [-3,-4,2,1]
];
function cat(g, x, y, t, airborne, rising, hurt) {
  g.save();
  g.translate(round(x), round(y));
  const phase = Math.floor(t * 15) % 8;
  const bob = airborne ? (rising ? -1 : 0) : [1,0,0,-1,-1,0,1,1][phase];
  const feet = airborne ? (rising ? [-6,-3,0,5] : [-3,0,6,3]) : feetFrames[phase];
  // Long, plumed, cool grey tail.
  const tail = [];
  for (let i=0;i<12;i++) {
    const th = Math.sin(t * 10 - i*.2);
    tail.push([-7-i*1.55,-10+bob+th*2-i*(rising && airborne ? -.14 : 0.58),i<3 ? 2:3]);
  }
  for (const pad of [1,0]) {
    for (const [tx,ty,r] of tail) disk(g,tx,ty,r+pad,pad ? dark : '#74718c');
  }
  for (const [tx,ty] of tail) rect(g,tx-1,ty-2,3,2,'#ada8c3');
  function paw(x0,shift,col,back) {
    const py = airborne ? -4 + (back?1:0) : (Math.abs(shift)>4 ? -3 : -2);
    const xm = x0+shift*.5;
    disk(g,xm,py-3,3,dark,4);
    disk(g,x0+shift,py,4,dark,2);
    disk(g,xm,py-3,2,col,3);
    disk(g,x0+shift,py,3,col,1);
    rect(g,x0+shift+1,py,1,1,fur.s);
  }
  paw(-8,feet[1],fur.h,true);
  paw(5,feet[2],fur.h,true);
  disk(g,-2,-10+bob,13,dark,8);
  disk(g,-2,-10+bob,12,fur.s,7);
  disk(g,-1,-12+bob,11,fur.w,5);
  disk(g,-9,-13+bob,4,fur.g,3);
  paw(-9,feet[0],fur.w,false);
  paw(5,feet[3],fur.w,false);
  // A streaming pink scarf.
  for (let i=0;i<14;i++) {
    const sy=-13+bob-Math.sin(i*.35+t*16)*1.6-i*.19;
    rect(g,-1-i,sy-1,2,5,dark);
    rect(g,-1-i,sy,2,3,i>9?'#ff98a9':'#fa386f');
  }
  rect(g,1,-14+bob,11,3,fur.p);
  sprite(g,-3,-28+bob,poyi,fur);
  if (hurt) {
    rect(g,4,-19+bob,5,3,fur.h);
    rect(g,11,-19+bob,5,3,fur.h);
    rect(g,4,-18+bob,4,1,dark);
    rect(g,11,-18+bob,4,1,dark);
  }
  rect(g,15,-14+bob,4,1,white);
  rect(g,16,-12+bob,2,1,white);
  g.restore();
}

// Static scenery is cached as tiny pixel layers. Only the fast-moving skyline,
// passenger train, notes, clouds and distant lights need redrawing on each frame.
function skyLayer(w,h,road,midnight=false) {
  const g=layer(w,h);
  const rng=prng(451);
  const bg=g.createLinearGradient(0,0,0,road);
  const skyColors=midnight
    ? [[0,'#0b113b'],[.21,'#242260'],[.4,'#5d43bb'],[.53,'#e050aa'],[.67,'#ff8f95'],[1,'#453297']]
    : [[0,'#28165d'],[.2,'#7741ae'],[.38,'#ec669f'],[.55,'#ff9b8b'],[.66,'#ffce92'],[1,'#824097']];
  for (const [stop,c] of skyColors) bg.addColorStop(stop,c);
  rect(g,0,0,w,h,bg);
  const sx=round(w*.695),sy=round(road*.49), radius=round(Math.min(w*.09,road*.126));
  if(!midnight){
    glow(g,sx,sy,round(radius*2.6),'#ffb95fc0');
    disk(g,sx,sy,radius,'#ffefa1');
    for(let i=0;i<4;i++){
      const y=sy+radius*.2+i*radius*.2;
      rect(g,sx-radius,y,radius*(i===2?1.7:1.25),1,'#ffac8a');
    }
  }else{
    const mx=round(w*.602),my=round(road*.264),mr=round(radius*.64);
    glow(g,mx,my,round(radius*2),'#77ecffac');
    for(let i=-mr;i<=mr;i++)for(let j=-mr;j<=mr;j++){
      if(i*i+j*j>mr*mr)continue;
      if((i+mr*.52)**2+(j+mr*.45)**2<mr*mr)continue;
      rect(g,mx+i,my+j,1,1,'#fff8c4');
    }
  }
  for(let i=0;i<140;i++){
    const x=rng()*w,y=rng()*sy*.9;
    const n=rng();
    if(n>.92)star(g,x,y,1,'#ffe1be');
    else rect(g,x,y,1,1,n>.4?'#fff5cb82':'#ffc7ff50');
  }
  // Layered, stepped mountains above the river.
  for(let d=0;d<3;d++){
    const color=(midnight?['#874eae','#603a99','#422867']:['#dd728d','#a05797','#75448c'])[d];
    const y0=road*(.578+.057*d);
    for(let x=0;x<w;x+=2){
      const y=y0+Math.cos(x/38+d*2)*road*.045+Math.sin(x/12+d*3)*road*.025+rng()*2;
      rect(g,x,y,2,h,color);
      if(d===1 && rng()<.06)rect(g,x,y+rng()*8,1,1,'#ffc8ad');
    }
  }
  // Taipei 101. Alternating tapered sections, two lit crown tiers and tall spire.
  const tx=round(w*.306),base=round(road*.775),u=clamp(road/217,.72,1.63);
  function tower(x,y,ww,hh,c){rect(g,tx+x*u,base+y*u,Math.max(1,ww*u),Math.max(1,hh*u),c)}
  tower(-11,-34,22,36,'#402d60');
  tower(-9,-41,18,36,'#402d60');
  for(let i=0;i<8;i++){
    const y=-51-i*9;
    tower(-8,y,16,4,'#742659');
    tower(-7,y+3,14,6,'#432a61');
    tower(-6,y+2,11,6,'#523472');
    tower(4,y+1,3,7,'#2f2856');
    tower(-8,y,16,1,midnight?'#6af2ed':'#ffaf96');
    tower(-8,y+1,16,1,'#25224f');
    tower(-7,y+2,1,5,'#f1949c');
    tower(-4,y+3,1,3,'#d989b3');
    tower(0,y+3,1,3,i%3===0?'#ffc997':'#a797f4');
    tower(5,y+3,1,2,'#68e4e4');
  }
  tower(-5,-118,10,4,'#342556');
  tower(-3,-125,6,8,'#4f2b5b');
  tower(-2,-124,4,2,'#91fdf5');
  tower(-1,-132,2,8,'#36325c');
  tower(0,-139,.65,8,'#4a2d5c');
  tower(0,-139,1,1,'#ff613d');
  for(let i=0;i<16;i++){
    const x=round(rng()*w);
    const y=round(road*(.63+rng()*.12));
    rect(g,x,y,7+rng()*21,road,'#653a7e');
    rect(g,x,y,5,1,'#fc8f9f');
  }
  rect(g,0,road*.79,w,road*.24,midnight?'#453281':'#b45a9c');
  for(let i=0;i<180;i++){
    const x=rng()*w,y=road*(.79+rng()*.19);
    rect(g,x,y,2+rng()*9,1,Math.abs(x-sx)<radius*1.15?(midnight?'#7b9fe9':'#ffbc9e'):'#fc86af');
  }
  return g.canvas;
}
function cloudLayer(w,h) {
  const g=layer(w,h),rng=prng(57);
  for(let i=0;i<10;i++){
    const x=round(w*(i+.25+rng()*.5)/10),y=round(h*(.1+rng()*.42));
    const r=round(5+rng()*h*.046);
    const top=i%2?'#ff9caac0':'#ff99b29c';
    const body=i%2?'#be55938c':'#e676a189';
    for(let j=-5;j<=5;j++){
      const hh=round(r*(.32+rng()*.7)*(1-Math.abs(j)*.13));
      const cx=x+j*r*.57;
      disk(g,round(cx),y,hh,top,hh);
      disk(g,round(cx),y+1,hh,body,hh);
    }
    g.clearRect(round(x-r*4),y,round(r*8),r+3);
    rect(g,x-3.6*r,y,7.2*r,1,top);
    rect(g,x-4.6*r,y+2,4.9*r,1,top);
  }
  return g.canvas;
}
function cityLayer(w,h,road,near) {
  const g=layer(w,h),rng=prng(near?5753:33);
  const colors=near?['#362558','#382059','#292052','#4d2b65']:['#633776','#664080','#78478e','#82448a'];
  const lights=['#f58ca8','#fec77d','#fff5bd','#69e3f5'];
  for(let x=0;x<w;){
    const width=Math.floor(near?14+rng()*22:8+rng()*14);
    const b=round(road*(near ? 0.86 : 0.796)), y=round(b-road*(near ? 0.04+rng()*.097 : 0.067+rng()*.126));
    const col=colors[Math.floor(rng()*4)];
    rect(g,x,y,width,b-y,col);
    rect(g,x,y,width,1,near?'#cc649f':'#e598bb');
    rect(g,x,y+1,round(width*.29),b-y,'#1e1a3b2f');
    rect(g,x+1,y-3,4+rng()*5,3,col);
    if(rng()>.68){
      rect(g,x+3,y-12,1,10,col);
      rect(g,x+1,y-10,6,1,col);
      rect(g,x+3,y-13,1,1,'#ffa491');
    }
    const space=near?5:3;
    const light=lights[Math.floor(rng()*4)];
    for(let yy=y+3;yy<b-1;yy+=space){
      for(let xx=x+2;xx<x+width-1;xx+=space){
        if(rng()<.6)continue;
        rect(g,xx,yy,near?3:1,near?2:1,rng()>.6?'#fa99b4':light);
      }
    }
    if(near && rng()>.61){
      rect(g,x+width-7,y+2,6,14,'#ff77a6');
      rect(g,x+width-6,y+3,4,12,'#9b316f');
      for(let i=0;i<4;i++)rect(g,x+width-5,y+4+i*3,2,1,'#ffccab');
    }
    x+=width+Math.floor(rng()*2);
  }
  return g.canvas;
}
function viaduct(w,h,road) {
  const g=layer(w,h);
  const y=round(road*.797);
  rect(g,0,y,w,3,'#612862');
  rect(g,0,y,w,1,'#ffafbd');
  for(let x=0;x<w;x+=64){
    rect(g,x,y+2,13,3,'#3d2254');
    rect(g,x+4,y+5,5,road*.205,'#432352');
    rect(g,x+4,y+4,1,road*.205,'#c37094');
    for(let i=0;i<8;i++)rect(g,x+i*8,y,2,1,'#fff4ba');
  }
  return g.canvas;
}
function trainLayer() {
  const g=layer(144,12);
  for(let i=0;i<4;i++) {
    const x=i*36;
    rect(g,x+1,0,34,10,'#412055');
    rect(g,x,2,36,7,'#ffd8dc');
    rect(g,x+1,1,34,8,'#eac0d8');
    rect(g,x+1,6,34,2,'#d43372');
    for(let j=0;j<6;j++){
      rect(g,x+j*5+3,2,4,3,'#51346b');
      rect(g,x+j*5+4,2,3,2,'#ffdfa1');
    }
    rect(g,x+3,9,4,2,'#1b1236');
    rect(g,x+28,9,4,2,'#1b1236');
  }
  return g.canvas;
}
function roofLayer(w,h,road) {
  const g=layer(w,h),rng=prng(300);
  rect(g,0,road,w,h,'#211832');
  rect(g,0,road,w,2,'#ffe3b0');
  rect(g,0,road+2,w,3,'#ff7c8e');
  rect(g,0,road+5,w,5,'#5b3369');
  rect(g,0,road+7,w,2,'#974a7c');
  for(let x=0;x<w;x+=64) {
    rect(g,x,road,1,10,'#562f64');
    rect(g,x+2,road+2,46,1,'#ff9aab');
    rect(g,x+5,road+10,2,h,'#49305d');
    rect(g,x+8,road+10,4,h,'#180f2b');
    for(let y=road+16;y<h;y+=24){
      rect(g,x+17,y,39,17,'#3b2654');
      for(let k=0;k<5;k++){
        const xx=x+19+k*7;
        rect(g,xx,y+2,6,13,rng()<.7?'#221b3e':rng()>.5?'#bd5a83':'#ffaf83');
        rect(g,xx,y+5,6,1,'#49305d');
        if(rng()>.6) rect(g,xx,y+2,6,6,'#49305d');
      }
    }
    rect(g,x+42,road+6,12,2,'#fe67a2');
  }
  return g.canvas;
}
function tile(g,img,offset) {
  for (let x=-round(offset%img.width);x<g.canvas.width;x+=img.width) g.drawImage(img,x,0);
}

export function mount(canvas,api) {
  const screen=canvas.getContext('2d');
  const { cones, notes }=route();
  const fx=prng(877);
  const particles=[];
  const dt=1/120;
  const oldTouch=canvas.style.touchAction;
  canvas.style.touchAction='none';
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  let W,H,road,X,g,sky,night,clouds,far,bridge,near,train,roof,dpr,width,height,peak;
  let live=true,frame=0,last=0,budget=0,t=0,meters=0;
  let hearts=3,total=0,combo=0,flash=0,stun=0,immune=0;
  let jumps=0,alt=0,v=0,buffer=0,untilJump=0;
  let exit=0,result=null,message='',messageTTL=0;
  function size() {
    const bounds=canvas.getBoundingClientRect();
    width=round(bounds.width);
    height=round(bounds.height);
    if(width<1||height<1)return;
    dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=round(width*dpr);
    canvas.height=round(height*dpr);
    screen.imageSmoothingEnabled=false;
    // Keep at least a second of reaction time on a portrait device.
    const ratio=width/height;
    W=round(Math.max(242,Math.min(550,ratio*282),ratio*170));
    H=round(W/ratio);
    g=layer(W,H);
    road=round(H*.807);
    X=round(Math.min(W*.246,118));
    peak=Math.min(75,Math.max(42,road*.295));
    sky=skyLayer(W,H,road);
    night=skyLayer(W,H,road,true);
    const period=Math.ceil(Math.max(W,640)/64)*64;
    clouds=cloudLayer(period,road);
    far=cityLayer(period,H,road,false);
    bridge=viaduct(period,H,road);
    near=cityLayer(period,H,road,true);
    train=trainLayer();
    roof=roofLayer(period,H,road);
  }
  function effect(name) { api.sfx(name) }
  function hint(text){ message=text; messageTTL=1.15 }
  function burst(x,y,palette,count=8) {
    if(reduce)return;
    for(let i=0;i<count;i++) {
      particles.push({x,y,vx:fx()*80-60,vy:-15-fx()*67,c:palette[i%palette.length],life : 0.24+fx()*.36});
    }
  }
  function leap(){
    if(jumps>=2||untilJump>0)return;
    jumps++;
    v=2/.444;
    untilJump=.09;
    buffer=0;
    burst(X,road-alt*peak-3,jumps===1?['#fff1bd','#f5ac9b']:['#ff82c3','#fca1d6',white]);
    effect(jumps===1?'tap':'hit');
  }
  function press(evt) {
    if(!live||api.paused()||result)return;
    if(evt.type==='keydown'){
      if(!['Space','ArrowUp','KeyW'].includes(evt.code)||evt.metaKey||evt.altKey||evt.ctrlKey)return;
      evt.preventDefault();
      if(evt.repeat)return;
    }else{
      if(evt.button>0||evt.isPrimary===false)return;
      evt.preventDefault();
    }
    if(jumps===2&&v<0&&alt<.46)buffer=.12;
    else leap();
  }
  function hit(){
    hearts--;
    combo=0;
    flash=.2;
    stun=.25;
    immune=1.46;
    effect('bad');
    burst(X,road-12,['#ff416a','#ffab71','#ffd8d3'],16);
  }
  function finish(won) {
    const distance=won?length:Math.floor(meters);
    result={
      score:distance+total*5+(won?hearts*25:0),
      distance, won,
      detail:distance+' m · '+total+' notes'+(won?' · '+hearts+(hearts===1?' heart':' hearts'):'')
    };
    exit=won ? 0.88 : 0.53;
    if(won) {
      effect('win');
      burst(X,road-28,[yellow,white,'#fc82ad','#5ff6dc'],36);
    }
  }
  function update(){
    for(let i=particles.length-1;i>=0;i--) {
      const p=particles[i];
      p.x+=dt*p.vx;
      p.y+=dt*p.vy;
      p.vy+=dt*190;
      p.life-=dt;
      if(p.life<=0)particles.splice(i,1);
    }
    flash=Math.max(0,flash-dt);
    stun=Math.max(0,stun-dt);
    immune=Math.max(0,immune-dt);
    messageTTL-=dt;
    if(result) {
      exit-=dt;
      if(exit<=0){live=false;api.finish(result)}
      return;
    }
    t=Math.min(seconds,t+dt);
    meters=pace(t);
    untilJump=Math.max(0,untilJump-dt);
    buffer-=dt;
    if(jumps) {
      const gravity=2/(.444*.444);
      alt+=v*dt-.5*gravity*dt*dt;
      v-=gravity*dt;
      const max=(road-44)/peak;
      if(alt>max) {alt=max;v=0}
      if(alt<=0) {
        alt=0;v=0;jumps=0;
        burst(X-8,road-2,['#ffdc9d','#ebb8bc'],4);
        if(buffer>0)leap();
      }
    }
    for(const item of notes) {
      if(item.taken)continue;
      const dx=(item.at-meters)*px;
      if(dx>20)break;
      if(dx< -20)continue;
      if(Math.abs(dx)<18 && Math.abs(item.height-alt)*peak<19){
        item.taken=true;
        total++;combo++;
        burst(X+dx,road-alt*peak-15,[yellow,white,'#ffc062'],6);
        if(combo%20===0&&hearts<3){
          hearts++;
          hint('+1 heart');
        }
        effect('good');
      }
    }
    for(const cone of cones) {
      if(cone.hit)continue;
      const dx=(cone.at-meters)*px;
      if(dx>16)break;
      if(dx< -16)continue;
      if(alt*peak<15&&Math.abs(dx)<12.5){
        cone.hit=true;
        if(immune<=0)hit();
      }
    }
    if(!hearts)finish(false);
    else if(t>=seconds)finish(true);
  }
  function drawWorld(){
    const distance=meters*px;
    const late=clamp((t-12)/29,0,1);
    g.drawImage(sky,0,0);
    if(late) {
      g.globalAlpha=late;
      g.drawImage(night,0,0);
    }
    g.globalAlpha=1-late*.55;
    tile(g,clouds,distance*.012);
    g.globalAlpha=1;
    // Occasional meteors and a Taipei 101 fireworks finale.
    if(!reduce && late>.4) {
      const p=((t+3)%7)/1.32;
      if(p<1){
        g.globalAlpha=Math.sin(p*Math.PI);
        for(let i=0;i<15;i++){
          const x=W*(.58-p*.26)+i;
          const y=road*(.11+p*.22)-i*.42;
          rect(g,x,y,1,1,i<4?'#fffde1':i<10?'#ff9ddb':'#c498e0');
        }
      }
      if(t>48){
        for(let k=0;k<3;k++){
          const q=((t-48)+k*1.1)%3.3/1.65;
          if(q>=1)continue;
          const x=W*[.306,.8,.46][k],y=road*[.225,.32,.375][k];
          const color=['#ffe194','#9cfcfa','#ff97c4'][k];
          const radius=(1-(1-q)**3)*Math.min(road*.137,40);
          g.globalAlpha=1-q*q;
          for(let n=0;n<26;n++){
            const a=n*(2*Math.PI/26);
            const dx=Math.cos(a)*radius,dy=Math.sin(a)*radius;
            for(let s=0;s<3;s++){
              const scale=(n%2 ? 0.68:1)*(1-s*.09);
              rect(g,x+dx*scale,y+dy*scale+q*q*13,1,1,s?color:white);
            }
          }
        }
      }
      g.globalAlpha=1;
    }
    tile(g,far,distance*.067);
    tile(g,near,distance*.23);
    tile(g,bridge,distance*.127);
    const tx=round((t*37+W*.28)%(W+252))-150;
    g.drawImage(train,tx,round(road*.797)-11);
    const line=round(road*.835);
    // Riverside railing and cool shadows behind the gameplay plane.
    rect(g,0,line+1,W,road-line,'#211a4c70');
    rect(g,0,line,W,1,'#ff95be');
    rect(g,0,line+1,W,1,'#592f69');
    for(let x=-round(distance*.5%62);x<W;x+=62){
      rect(g,x,line,2,road-line,'#412654');
      rect(g,x,line,2,2,'#ffd598');
      if(!reduce)glow(g,x,line,6,'#ff909054');
    }
    tile(g,roof,distance);
    const finishX=X+(length-meters)*px;
    if(finishX<W+9) {
      rect(g,finishX,road-100,3,100,dark);
      rect(g,finishX+1,road-100,1,100,'#b07c98');
      for(let j=0;j<4;j++)for(let i=0;i<6;i++){
        rect(g,finishX+3+i*5,road-99+j*5,5,5,(i+j)%2?white:dark);
      }
    }
    for(const item of notes) {
      if(item.taken)continue;
      const x=round(X+(item.at-meters)*px);
      if(x>W+10)break;
      if(x< -10)continue;
      const y=round(road-item.height*peak-16+Math.sin(item.phase+4*t)*1.3);
      glow(g,x,y,14,'#ffd443ad');
      sprite(g,x-5,y-6,noteArt,goldPalette);
      if(!reduce&&Math.sin(item.phase+t*5)>.6)star(g,x-6,y-7,1,white);
    }
    for(const cone of cones) {
      const x=round(X+(cone.at-meters)*px);
      if(x>W+11)break;
      if(x< -11)continue;
      if(cone.hit){
        rect(g,x-7,road-4,16,4,'#e44652');
        rect(g,x-3,road-5,8,2,white);
      }else {
        disk(g,x,road-1,10,'#281935',1);
        sprite(g,x-8,road-21,coneArt,conePalette);
      }
    }
    const y=road-round(alt*peak);
    disk(g,X,road,round(14-alt*3),'#421b49a9',1);
    if(immune>.01 && Math.floor(immune*8)%2===0 && !reduce)g.globalAlpha=.62;
    cat(g,X,y,t,!!jumps,v>0,stun>0||!hearts);
    g.globalAlpha=1;
    for(const p of particles) {
      if(p.life>.3)star(g,p.x,p.y,1,p.c);
      else rect(g,p.x,p.y,2,2,p.c);
    }
    if(!reduce&&flash>0)rect(g,0,0,W,H,'rgba(255,58,99,'+flash+')');
  }
  function hud() {
    screen.save();
    screen.scale(dpr,dpr);
    const unit=clamp(Math.min(width/400,height/315),.88,1.35);
    screen.scale(unit,unit);
    const w=width/unit,h=height/unit;
    const label=(txt,x,y,scale=14,color=white,align='left')=>{
      screen.fillStyle=color;
      screen.font='700 '+scale+'px Radio, sans-serif';
      screen.textAlign=align;
      screen.textBaseline='middle';
      screen.fillText(txt,x,y);
    };
    function plate(x,y,w,h,fill='#180e33ce'){
      screen.fillStyle=fill;
      screen.beginPath();
      if(screen.roundRect)screen.roundRect(x,y,w,h,h*.5);
      else screen.rect(x,y,w,h);
      screen.fill();
    }
    plate(12,12,142,34);
    plate(w-132,12,120,34);
    screen.save();
    screen.translate(22,22);
    screen.scale(1.55,1.55);
    for(let i=0;i<3;i++){
      sprite(screen,i*13,0,heartArt,i<hearts?{'#':'#381736',r:'#ff5c83',w:'#ffd7c8',h:'#b72e62'}:{'#':'#976d96',r:'#533757',w:'#533757',h:'#533757'});
    }
    screen.restore();
    rect(screen,86,21,1,16,'#766085');
    sprite(screen,97,23,noteArt,goldPalette);
    label(String(total).padStart(2,'0'),115,30,15,yellow);
    label(Math.floor(meters)+' / 500 m',w-72,26,14,white,'center');
    plate(w-116,36,88,3,'#604675');
    const fill=88*meters/length;
    if(fill>1)plate(w-116,36,fill,3,'#ff91ad');
    const show=messageTTL>0?message:t<2.8 && !jumps?'Tap to jump':t>4&&t<4.51&&!jumps?'Jump now!':null;
    if(show && !result) {
      const center=h*.908;
      plate(w/2-62,center-14,124,28,'#170e2cdf');
      label(show,w/2,center+1,14,messageTTL>0?'#ffb7c9':white,'center');
    }
    screen.restore();
  }
  function draw(){
    if(!width||!height||!g)return;
    drawWorld();
    screen.drawImage(g.canvas,0,0,canvas.width,canvas.height);
    hud();
  }
  function loop(now){
    if(!live)return;
    const elapsed=last?Math.min(.08,(now-last)/1000):0;
    last=now;
    if(!api.paused()&&!document.hidden){
      budget+=elapsed;
      while(budget>=dt&&live){update();budget-=dt}
      if(live)draw();
    }
    if(live)frame=requestAnimationFrame(loop);
  }
  const observer=new ResizeObserver(()=>{if(live){size();draw()}});
  size();
  draw();
  observer.observe(canvas);
  canvas.addEventListener('pointerdown',press);
  window.addEventListener('keydown',press);
  frame=requestAnimationFrame(loop);
  return ()=>{
    live=false;
    cancelAnimationFrame(frame);
    observer.disconnect();
    canvas.removeEventListener('pointerdown',press);
    window.removeEventListener('keydown',press);
    canvas.style.touchAction=oldTouch;
  };
}
