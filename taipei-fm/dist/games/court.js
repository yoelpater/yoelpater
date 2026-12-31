// Neon Rally. x is measured in half-court widths and z in court lengths,
// from Tabby's baseline (0) to Poyi's (1). Resize never changes a shot.
const PI = Math.PI;
const tau = 2 * PI;
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const mix = (a, b, t) => a + (b - a) * t;
const toward = (x, y, step) => x + clamp(y - x, -step, step);
const ink = '#141531', pink = '#ffa4af', mint = '#6cf6ee', yellow = '#ecff78';
const reach = .285;

function projection(width, height) {
  const near = Math.min(width * .426, height * .765);
  const depth = z => .485 / (1 - .515 * z);
  const x = (pos, z) => width / 2 + pos * near * depth(z);
  const y = (z, up = 0) => height * (.385 + depth(z) * (.44 * z - up));
  return { width, height, near, depth, x, y };
}

function line(c, color, width, x1, y1, x2, y2) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
}
function disc(c, color, x, y, rx, ry = rx, stroke = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, tau);
  if (stroke) {
    c.lineWidth = stroke;
    c.strokeStyle = color;
    c.stroke();
  } else {
    c.fillStyle = color;
    c.fill();
  }
}
function rect(c, color, x, y, w, h) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function glow(c, color, x, y, radius) {
  const light = c.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, color);
  light.addColorStop(1, color.slice(0, 7) + '00');
  c.fillStyle = light;
  c.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
}
function gradient(c, y1, y2, ...colors) {
  const g = c.createLinearGradient(0, y1, 0, y2);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}

// The stationary city is rendered once at pixel-art resolution. All windows
// come from a separate deterministic sequence so play isn't affected by size.
function city(W, H) {
  const el = document.createElement('canvas');
  const w = el.width = Math.round(W / Math.max(1, H / 405));
  const h = el.height = Math.round(H / Math.max(1, H / 405));
  const c = el.getContext('2d');
  let seed = 999;
  function rnd() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const bank = Math.round(h * .283);
  rect(c, gradient(c, 0, bank, '#101441', '#2c2b83', '#8157bf', '#f88b99'), 0, 0, w, bank + 1);
  for (let i = 0; i < w / 3; i++) {
    const x = rnd() * w, y = rnd() * bank * .85;
    rect(c, i % 3 ? '#f5d4ffb0' : '#ffa5c3', x, y, 1, 1);
    if (!(i % 19)) {
      rect(c, '#fff9db', x - 1, y, 3, 1);
      rect(c, '#fff9db', x, y - 2, 1, 5);
    }
  }
  const moonX = w * .775, moonY = h * .135, r = Math.max(h * .024, 6);
  glow(c, '#ffd8b960', moonX, moonY, r * 3.3);
  for (let y = -Math.floor(r); y <= r; y++) {
    const dx = Math.sqrt(r * r - y * y);
    rect(c, y < r / 2 ? '#fff6c9' : '#ffdfb4', moonX - dx, moonY + y, dx * 2, 1);
  }
  for (let j = 0; j < 9; j++) {
    const x = rnd() * w, y = bank * (.4 + rnd() * .34);
    for (let i = 0; i < 10; i++) {
      rect(c, i < 8 ? '#cf83c658' : '#ffb2c361', x + rnd() * 37 - 12, y - rnd() * 6, 9 + rnd() * 35, 1 + rnd() * 2.4);
    }
  }
  for (let i = 0; i < 2; i++) {
    for (let x = 0; x < w; x++) {
      const y = h * (.208 + .026 * i + .023 * Math.sin(x * .037 + i * 5) +
        .007 * Math.cos(x * .11) + .004 * rnd());
      rect(c, i ? '#433d8b' : '#684aa5', x, y, 1, bank - y + 1);
    }
  }
  const lights = ['#ffada8', '#fff2c2', '#6bcaff', '#bf96eb', '#fab071'];
  for (let j = 0; j < 2; j++) {
    for (let x = 0; x < w;) {
      const size = Math.floor(5 + rnd() * 12);
      const y = bank - 5 - Math.round(h * (.016 + rnd() * (.07 - j * .032)));
      rect(c, j ? '#191e4e' : '#39387b', x, y, size + 1, bank - y);
      rect(c, j ? '#2d2e66' : '#514587', x, y, size * .24, bank - y);
      if (rnd() < .5) rect(c, '#282557', x + size * .3, y - 3, size / 2, 4);
      for (let a = x + 1; a < x + size - 1; a += 3) {
        for (let b = y + 2; b < bank - 1; b += 3) {
          if (rnd() < .48) rect(c, lights[Math.floor(rnd() * lights.length)], a, b, (j ? 2 : 1), 1);
        }
      }
      x += size + 1;
    }
  }
  // Taipei 101's eight stacked sections, antenna and warning light.
  const tx = Math.round(.236 * w), ty = h * .117;
  const u = Math.max(1, h / 400);
  rect(c, '#201d54', tx - 6 * u, ty - 3 * u, 12 * u, bank - ty + 3 * u);
  rect(c, '#2e295f', tx - 3 * u, ty - 8 * u, 6 * u, 7 * u);
  rect(c, '#fde7bc', tx, ty - 15 * u, u, 7 * u);
  rect(c, '#fd6279', tx - u, ty - 16 * u, 3 * u, 2 * u);
  for (let i = 0; i < 8; i++) {
    const y = ty + i * 6 * u;
    rect(c, '#23326b', tx - 8 * u, y, 16 * u, 4 * u);
    rect(c, '#76e0f6', tx - 8 * u, y, 16 * u, u);
    rect(c, '#71aeef', tx - 7 * u, y + u, 2 * u, 3 * u);
    rect(c, '#ffc7a5', tx + 2 * u, y + 2 * u, 4 * u, u);
  }
  rect(c, '#5aa8d7', tx - 8 * u, bank - 2, 16 * u, 2);
  // River and a lit cable-stayed bridge.
  rect(c, gradient(c, bank, h * .35, '#22245b', '#59458d', '#1f2553'), 0, bank, w, h * .09);
  for (let i = 0; i < w; i++) {
    rect(c, lights[i % lights.length] + 'a0', rnd() * w, bank + rnd() * h * .05, 1 + rnd() * 6, 1);
  }
  const bx = .674 * w;
  for (let direction of [-1, 1]) {
    for (let i = 1; i <= 6; i++) {
      line(c, '#ffb5be', .86, bx, bank - 17 * u, bx + i * 7 * u * direction, bank + 1);
    }
  }
  rect(c, '#fff5d0', bx - u, bank - 19 * u, 2 * u, 24 * u);
  rect(c, '#ffb392', bx - 62 * u, bank, 124 * u, u);
  // Chain-link fence and backboard.
  const edge = h * .357;
  for (let x = -12; x < w; x += 6) {
    line(c, '#18174495', 1, x, h * .302, x + h * .055, edge);
    line(c, '#18174495', 1, x, edge, x + h * .055, h * .302);
  }
  for (let i = 0; i < 11; i++) rect(c, '#201c4d', w * i / 10, h * .296, 2, h * .06);
  rect(c, '#211c44', 0, h * .302, w, 2);
  rect(c, '#151d4a', 0, h * .334, w, h * .06);
  rect(c, '#635499', 0, h * .334, w, 1);
  // Floodlights along both side fences.
  for (const dir of [-1, 1]) {
    const x = w * (.5 + dir * .426), y = h * .137;
    const s = Math.min(u, w / 325);
    rect(c, '#191944', x - 2 * s, y, 4 * s, edge - y);
    rect(c, '#7378aa', x - 2 * s, y, s, edge - y);
    c.save();
    c.translate(x, y);
    c.rotate(-dir * .24);
    rect(c, '#242148', -15 * s, -8 * s, 30 * s, 16 * s);
    glow(c, '#a5edff99', 0, 0, 36 * s);
    for (let i = 0; i < 8; i++) {
      rect(c, '#fff8d6', (-13 + i % 4 * 7) * s, (i < 4 ? -6 : 1) * s, 5 * s, 5 * s);
    }
    c.restore();
  }
  return el;
}

function court(c, p) {
  const {width:w, height:h, x, y} = p;
  const strip = Math.max(1.4, Math.min(w,h) / 226);
  const far = y(0), near = y(1);
  rect(c, gradient(c, h * .354, h, '#284783','#1c376e','#152054','#100e2a'), 0, h * .354, w, h);
  rect(c, '#9ca6ff', 0, h * .353, w, 1.5);
  function box(x1, x2, z1, z2, fill) {
    c.fillStyle = fill;
    c.beginPath();
    c.moveTo(x(x1, z1), y(z1)); c.lineTo(x(x2, z1), y(z1));
    c.lineTo(x(x2, z2), y(z2)); c.lineTo(x(x1, z2), y(z2));
    c.closePath();
    c.fill();
  }
  box(-1,1,0,1,gradient(c, far, near, '#2674a4','#10788e','#12617c','#175576'));
  for (let i = 0; i < 8; i += 2) box(-1,1,i/8,(i+1)/8,'#4ffad00c');
  for (const d of [-1,1]) {
    box(.775*d,d,0,1,'#2e388752');
    for (const edge of [.775,1]) {
      line(c, '#a0efed', strip, x(edge*d,0), far, x(edge*d,1), near);
    }
    // Sloped light pools under the two banks of floodlights.
    box(.08*d,.48*d,0,.5,'#d4fdff07');
    box(.52*d,.93*d,.5,1,'#c4faff07');
  }
  const service = .23;
  for (const z of [0, service, 1 - service, 1]) {
    const r = z === 0 || z === 1 ? 1 : .775;
    line(c, '#b8f9eb', strip * (.7 + z * .4), x(-r,z), y(z), x(r,z), y(z));
  }
  line(c, '#a9e9e0', strip, w/2,y(service),w/2,y(1-service));
  line(c, '#dcffff', strip, w/2,near-h*.016,w/2,near);
  // Thin lip of colored light on the acrylic surface.
  for (const d of [-1,1]) {
    line(c, '#8a90fa8a', strip, x(1.15*d,0),far,x(1.15*d,1),near);
  }
  const l=x(-1.08,.5), r=w-l, bottom=y(.5), netH=Math.max(10,h*.041);
  const sag=a=>bottom-netH*(1-.16*Math.sin(PI*a));
  rect(c,'#131847a0',l,bottom-netH*.88,r-l,netH*.88);
  for(let j=0;j<4;j++) {
    const b=bottom-j*netH*.25;
    line(c,'#101941bf',1,l,b,r,b);
  }
  for(let a=l;a<r;a+=5)line(c,'#101941bf',1,a,bottom,a,sag((a-l)/(r-l)));
  for(let i=0;i<24;i++)line(c,'#fff5ea',strip*1.5,mix(l,r,i/24),sag(i/24),mix(l,r,(i+1)/24),sag((i+1)/24));
  for (const px of [l,r]) {
    rect(c,ink,px-3,bottom-netH-4,6,netH+6);
    rect(c,pink,px-2,bottom-netH-5,4,4);
    rect(c,'#8fa0ca',px-2,bottom-netH,1,netH);
  }
}

// Side-specific details. Poyi wears a pink warm-up jacket, Tabby a teal one.
const poyi = [
  '  ##             ##  ',
  ' #aa#           #aa# ',
  ' #baa###########aab# ',
  ' #cbaafffffffffaaac# ',
  ' #cbbfffffffffffbbc# ',
  ' #ccfffffffffffffcc# ',
  ' #pwwwwwwwwwwwwwwwp# ',
  ' #rrrrrrrrrrrrrrrrr# ',
  '#pwwwwpwwwwwwwwwwwwp#',
  '#ccccfffffffffffffcc#',
  ' #ccfffffffffffffcc# ',
  '#ccfffffffffffffffcc#',
  ' #cfffffffffffffffc# ',
  '  ##cffffcfcffffc##  ',
  '   #dccdcdcdcdccd#   ',
  '    #ppwwpppwwpp#    ',
  '    #rpppppppppr#    ',
  '    #rrppppppprr#    ',
  '    #ddrrrrrrrdd#    ',
  '    #bbbbaaaaaab#    '
];
const tabby = [
  '  ##             ##  ',
  ' #ff#           #ff# ',
  ' #fpf###########fpf# ',
  ' #fppfbaafbaafbfppf# ',
  ' #fffbfaaffafffbfff# ',
  ' #wwwwwwwwwwwwwwwww# ',
  ' #ppppppppppppppppp# ',
  '#bfffffffffffffffffb#',
  '#fffcfffffffffffccff#',
  '#affc##fffffff##cffa#',
  '#fff#i#fffffff#i#fff#',
  '#aff###ccccccc###ffa#',
  '#ffrrccccvvvccccrrff#',
  ' #ffccccccvccccccff# ',
  '  #fcccccvcvcccccf#  ',
  '   ##ccccccccccc##   ',
  '    #ppwwpppwwpp#    ',
  '    #rpppppppppr#    ',
  '    #rrppppppprr#    ',
  '    #ddrrrrrrrdd#    '
];
const grey = {'#':ink,a:'#575273',b:'#777a98',c:'#d2daf2',d:'#a1b1d4',f:'#fffdf3',p:'#ff829e',r:'#af426e',w:'#ffedf8'};
const ginger = {'#':ink,a:'#8f3726',b:'#ce5a2f',c:'#ffe9be',d:'#544582',f:'#ff9d4e',p:'#58e4df',r:'#228a99',w:'#d7ffff',v:'#602f47',i:'#fcffeb'};

function uniform(rows, palette) {
  const sheet = document.createElement('canvas');
  sheet.width = 21;
  sheet.height = rows.length;
  const c = sheet.getContext('2d');
  rows.forEach((row,y) => [...row].forEach((token,x) => {
    if (token !== ' ') rect(c,palette[token],x,y,1,1);
  }));
  return sheet;
}

function paintCat(c, x, y, size, player, isPoyi, t) {
  const palette = isPoyi ? grey : ginger;
  const beat = Math.sin(t * (player.running ? 26 : 5));
  const step = player.running ? Math.round(beat * 2) : 0;
  const swing = player.swing > 0 ? Math.sin(player.swing / .32 * PI) : 0;
  c.save();
  c.translate(x, y);
  disc(c, '#0a15317d', 0, 0, size*12, size*2.6);
  c.scale(size * player.side, size);
  for(const d of [-1, 1]) {
    const px = d*5 - 3 + step*d, py = Math.min(0, step*d);
    rect(c,ink,px-1,py-6,8,7);
    rect(c,palette.c,px,py-5,5,4);
    rect(c,palette.p,px,py-3,6,2);
    rect(c,'#fdf5e9',px,py-1,6,1);
  }
  c.translate(-10.5, -24 + Math.round(beat*.55 - swing*2));
  const tailY = Math.round(Math.sin(t * 4) * 1.4);
  function fluffyTail() {
    const tail = [[6,18],[3,19],[-1,19],[-3,18],[-5,16],[-6,13+tailY],[-6,11+tailY]];
    for (const back of [true,false]) {
      for (const [i,[a,b]] of tail.entries()) {
        const color = i%2 ? palette.b : palette.f;
        rect(c, back ? ink : color,a,b,back?6:4,back?5:3);
        if(!back)rect(c,i<2?palette.c:palette.d,a,b,2,1);
      }
    }
  }
  if (!isPoyi) fluffyTail();
  c.imageSmoothingEnabled = false;
  c.drawImage(player.sprite,0,0);
  if (isPoyi) {
    // Dark edging separates Poyi's smoky tail from the forecourt.
    const a = 10 + tailY;
    c.lineCap = "round";
    for (const [color,w] of [[ink,6],[palette.a,4]]) {
      line(c,color,w,9,19,0,19);
      line(c,color,w,0,19,-4,16);
      line(c,color,w,-4,16,-5,a);
    }
    c.lineCap = "butt";
    rect(c,palette.b,-6,a,3,4);
    rect(c,palette.d,3,17,4,2);
    rect(c,palette.c,7,17,3,3);
  }
  rect(c,ink,1,15,5,5);
  rect(c,palette.f,2,16,3,3);
  // Swing tracks the side the ball actually arrived on.
  c.save();
  c.translate(18,16);
  c.rotate(.55 - 1.33 * swing - beat*.06);
  rect(c,ink,0,-5,3,8);
  rect(c,'#eee8f7',1,-4,1,6);
  disc(c,ink,1.5,-10,4.8,6.6);
  disc(c,isPoyi?pink:mint,1.5,-10,4.1,5.9);
  disc(c,'#273563',1.5,-10,3,4.65);
  for (const j of [-1,1]) line(c,'#dec6f6',.37,1.5+j,-13.8,1.5+j,-6.2);
  for (const j of [-2,0,2]) line(c,'#f7ccfc',.44,-1,-10+j,4,-10+j);
  c.restore();
  rect(c,ink,16,15,5,5);
  rect(c,palette.f,17,16,3,3);
  c.restore();
}

function text(c, s, x, y, size, color, align = 'center') {
  c.textAlign=align;
  c.textBaseline='middle';
  c.fillStyle=color;
  c.font='700 '+size+'px Radio, system-ui, sans-serif';
  c.fillText(s,x,y);
}
function panel(c, x, y, w, h) {
  c.fillStyle='#13132de6';
  c.strokeStyle='#c6d4ff4e';
  c.lineWidth=1;
  c.beginPath();
  if(c.roundRect) c.roundRect(x,y,w,h,Math.min(11,h*.32));
  else c.rect(x,y,w,h);
  c.fill();
  c.stroke();
}

// A timed ballistic arc, one bounce by the service line, and a shorter
// rebound that brings the ball back to the receiver's racket height.
function flight(shot, t) {
  const bounce = .713;
  const rise = .062;
  const a = t < bounce ? t/bounce : (t-bounce)/(1-bounce);
  const up = t < bounce ? rise*(1-a)+.49*a*(1-a) : rise*a+.135*a*(1-a);
  return {
    pos: mix(shot.from,shot.to,t),
    z: shot.incoming ? t : 1-t,
    up:Math.max(.004,up)
  };
}

export function mount(canvas, api) {
  const c = canvas.getContext('2d');
  const environment = document.createElement('canvas');
  const motion = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const originalTouch = canvas.style.touchAction;
  const originalCursor = canvas.style.cursor;
  canvas.style.touchAction = 'none';
  canvas.style.cursor = 'crosshair';
  let p, scale, frame, previous = null, done = false, finger = null;
  let time = 0, phase = 'ready', countdown = 1.35, rally = 0, longest = 0, hits = 0;
  let destination = 0, targetAI = 0, aiDelay = 0, aiSpeed = 1, streak = 0;
  let shot = null, flash = '', flashTime = 0, flashX = 0;
  let pointWon = false, lastDirection = 1;
  const drives = new Set();
  const flecks = [];
  const cat = () => ({x:0,side:1,score:0,running:false,swing:0});
  const user = cat(), cpu = cat();
  user.sprite = uniform(poyi,grey);
  cpu.sprite = uniform(tabby,ginger);
  cpu.side=-1;

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    const w = Math.max(1,Math.round(bounds.width)), h = Math.max(1,Math.round(bounds.height));
    scale = Math.min(window.devicePixelRatio || 1, 2.5);
    if (p?.width===w && p?.height===h && canvas.width===Math.round(w*scale)) return;
    p=projection(w,h);
    environment.width=canvas.width=Math.round(w*scale);
    environment.height=canvas.height=Math.round(h*scale);
    const bg=environment.getContext('2d');
    bg.scale(scale,scale);
    bg.imageSmoothingEnabled=false;
    bg.drawImage(city(w,h),0,0,w,h);
    court(bg,p);
    c.setTransform(scale,0,0,scale,0,0);
  }

  function aim(e) {
    if(done || api.paused() || finger!==e.pointerId)return;
    const r = canvas.getBoundingClientRect();
    destination=clamp((e.clientX - r.left - p.width/2)/p.near,-.98,.98);
  }
  function down(e) {
    if(done || api.paused() || e.button!==0 || finger!==null) return;
    finger=e.pointerId;
    canvas.setPointerCapture?.(finger);
    aim(e);
  }
  function up(e) {
    if(e.pointerId===finger) finger=null;
  }
  function key(e) {
    const name = e.key.toLowerCase();
    const dir = ['arrowleft','a'].includes(name) ? -1 : ['arrowright','d'].includes(name) ? 1 : 0;
    if (!dir || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.type==='keyup') { drives.delete(name); return; }
    if (done || api.paused() || e.target?.matches?.('input,textarea,select')) return;
    e.preventDefault();
    e.stopPropagation();
    drives.add(name);
  }
  function clearKeys(){drives.clear(); finger=null; previous=null}
  function move(cat,target,speed,dt) {
    const old = cat.x;
    cat.x = toward(old,target,speed*dt);
    cat.running = Math.abs(old-cat.x)>.0001;
    cat.swing=Math.max(0,cat.swing-dt);
    if (cat.running && cat.swing===0) cat.side = Math.sign(cat.x - old);
  }

  function scatter(x,z,up,color,count) {
    if(!motion)return;
    for(let i=0;i<count;i++){
      const a=tau*i/count, velocity= .06 + Math.random()*.13;
      flecks.push({x,z,up,vx:Math.cos(a)*velocity*2,vy:Math.sin(a)*velocity-.06,
        life:.42,color:i%3 ? color:'#fffada'});
    }
  }

  function serve() {
    phase='play';
    rally=0;
    returnFromTabby(true);
  }
  function returnFromTabby(serving) {
    const played=user.score+cpu.score;
    // First serve is always within reach of a centered player.
    const side=serving ? (played%2===0 ? 1 : -1) :
      Math.abs(user.x)>.38&&Math.random()<.8 ? -Math.sign(user.x) :
      Math.random()<.72 ? -lastDirection : lastDirection;
    lastDirection=side;
    const pos = serving ? (!played ? .075 : .34+Math.random()*.27) :
      .29+Math.random()*.46+Math.min(.09,rally*.018);
    const seconds=serving ? (played ? 1.2 : 1.5) : Math.max(.70,1.15-.048*rally-.042*user.score);
    shot={from:cpu.x,to:side*pos,t:0,incoming:true,seconds};
    cpu.swing=.32;
    targetAI=0;
    aiDelay=.2;
    aiSpeed=.51;
    api.sfx('hit');
    scatter(cpu.x,0,.062,pink,9);
  }
  function returnFromPoyi(gap) {
    const pos=shot.to, angle=clamp(gap/reach,-1,1);
    const side=Math.abs(cpu.x)>.08 ? -Math.sign(cpu.x) : -Math.sign(pos||1);
    rally++;
    longest=Math.max(longest,rally);
    hits++;
    const wide=Math.abs(angle)>.55;
    const center=Math.abs(angle)<.19;
    // Poyi aims at open space on a clean return. Striking either edge
    // of the racket deliberately bends the shot toward that sideline.
    const landing = clamp(side*(.61+.047*rally)*(1-Math.abs(angle))+.98*angle,-.946,.946);
    const seconds = Math.max(.65,.926-.029*rally-(wide ? .08 : 0)-(center ? .04 : 0));
    shot={from:pos,to:landing,t:0,incoming:false,seconds};
    user.side=gap===0 ? -side : Math.sign(gap);
    user.swing=.32;
    targetAI=landing;
    aiSpeed=Math.max(.78,1.34+.087*user.score-.087*rally);
    aiDelay=.16+.1*Math.random();
    if(center||wide) {
      flash=center?'Perfect!':'Angle!';
      flashX=pos;
      flashTime=.52;
    }
    scatter(pos,1,.062,center?mint:yellow,16);
    api.sfx(center?'good':'hit');
  }
  function point(won) {
    pointWon=won;
    const scorer = won ? user : cpu;
    scorer.score++;
    streak=won ? streak+1 : 0;
    phase='point';
    countdown=1.22;
    api.sfx(won?'good':'bad');
    scatter(shot.to,won?0:1,.04,won?mint:pink,24);
  }
  function update(dt) {
    time+=dt;
    for(let i=flecks.length-1;i>=0;i--) {
      const f=flecks[i];
      f.life-=dt;
      f.x+=dt*f.vx;
      f.up-=dt*f.vy;
      f.vy+=dt*.64;
      if(f.life<=0)flecks.splice(i,1);
    }
    flashTime-=dt;
    const left=drives.has('a')||drives.has('arrowleft');
    const right=drives.has('d')||drives.has('arrowright');
    if(left||right)destination=clamp(user.x+dt*(Number(right)-Number(left))*2.48,-.98,.98);
    move(user,destination,3.7,dt);
    if (phase==='ready') {
      countdown-=dt;
      if(countdown<=0) serve();
      return;
    }
    if(phase==='point') {
      countdown-=dt;
      if(shot.t<1.13)shot.t+=dt/shot.seconds;
      if(countdown<.9) {
        move(cpu,0,1.8,dt);
        if(!left&&!right&&finger===null && countdown>.35)destination=0;
      }
      if(countdown<=0) {
        if(Math.max(user.score,cpu.score)>=5) {
          done=true;
          const won=user.score===5;
          api.finish({
            score:user.score*100+hits*5+(won?50:0),
            won,
            detail:user.score+'–'+cpu.score+' · Best rally '+longest
          });
        }else serve();
      }
      return;
    }
    aiDelay-=dt;
    move(cpu,targetAI,aiDelay>0?0:aiSpeed,dt);
    const old = shot.t;
    shot.t+=dt/shot.seconds;
    if(old<.713 && shot.t>=.713){
      const bounce=flight(shot,.713);
      scatter(bounce.pos,bounce.z,.008,yellow,6);
      api.sfx('tap');
    }
    if(shot.t<1)return;
    if(shot.incoming){
      const gap=shot.to-user.x;
      if(Math.abs(gap)<=reach)returnFromPoyi(gap);
      else point(false);
    }else{
      const gap=shot.to-cpu.x;
      if(Math.abs(gap)<=.21){
        cpu.side=Math.sign(gap)||cpu.side;
        returnFromTabby(false);
      }else point(true);
    }
  }

  function renderBall() {
    if(!shot)return;
    const {height:h,x,y,depth}=p;
    const b=flight(shot,shot.t);
    const size=clamp(Math.min(p.width,h)*.0195,6.2,12.5)*Math.sqrt(depth(b.z));
    const px=x(b.pos,b.z), py=y(b.z,b.up);
    c.save();
    c.globalAlpha=phase==='point'?clamp((countdown-.69)/.45,0,1):1;
    if(motion){
      for(let i=8;i>0;i--){
        const t=shot.t-i*.008;
        if(t<0)continue;
        const a=flight(shot,t);
        disc(c,i>4?'#ecff783f':'#ecff7888',x(a.pos,a.z),y(a.z,a.up),size*(1-i*.102));
      }
    }
    glow(c, '#effd68a8', px,py,size*3.25);
    disc(c, '#504f39', px,py,size+1.25);
    disc(c, '#b2cc32', px,py,size);
    disc(c, yellow, px,py-size*.17,size*.91);
    c.translate(px,py);
    c.rotate(shot.t*15*(shot.incoming?1:-1));
    c.beginPath();
    c.moveTo(-size*.77,-size*.57);
    c.bezierCurveTo(.26*size,-.65*size,-.26*size,.65*size,.77*size,.57*size);
    c.strokeStyle='#fffee4';
    c.lineWidth=Math.max(1,size*.25);
    c.stroke();
    c.restore();
  }
  function renderTarget() {
    const {height:h,x,y,near}=p;
    const target=shot.to, px=x(target,1), py=y(1);
    const aligned=Math.abs(target-user.x)<=reach;
    const color=aligned?mint:yellow;
    const pulse=motion?1+Math.sin(time*10)*.08:1;
    // Show the precise landing line and a signal that turns mint in reach.
    const ring=clamp(near*.125,15,38)*pulse;
    glow(c,aligned?'#46fac077':'#fff78696',px,py,1.8*ring);
    disc(c,color,px,py,ring,ring*.32,2);
    disc(c,'#fff9c8',px,py,4,2);
    const chevronTop=py+h*.028;
    for(const d of [-1,1]) {
      line(c,color,3,px,chevronTop,px+d*6,chevronTop+6);
      line(c,color,3,px,chevronTop+6,px+d*6,chevronTop+12);
    }
    if(!aligned) {
      const dir=Math.sign(target-user.x);
      const n=Math.floor(Math.abs(target-user.x)*near/14)-1;
      for(let i=1;i<n;i++) {
        const u=px-14*i*dir;
        disc(c,'#ffec8b8a',u,py+h*.04,1.6);
      }
    }
  }
  function hud() {
    const {width:w,height:h}=p;
    const size=clamp(Math.min(w,h)*.034,12,17);
    const half= Math.min(w*.34,size*7.6), y=size*1.52;
    panel(c,w/2-half,y-size*1.03,half*2,size*2.07);
    text(c,'POYI',w/2-half*.64,y,size,pink);
    text(c,user.score,w/2-half*.21,y,size*1.36,'#fff8fa');
    text(c,'·',w/2,y,size*1.5,'#a896c7');
    text(c,cpu.score,w/2+half*.21,y,size*1.36,'#fff8fa');
    text(c,'TABBY',w/2+half*.64,y,size,mint);
    if(phase==='point' || phase==='ready'){
      const message=phase==='ready'?'First to 5':pointWon?(streak>=3?'On fire!':'Poyi scores!'):'Tabby scores';
      const y=h*.511, height=size*2.54;
      panel(c,w/2-size*6,y-height/2,size*12,height);
      text(c,message,w/2,y,size*1.38,phase==='ready'?'#fff3d2':pointWon?pink:mint);
    }
    const statusY=h*.943;
    if(phase==='ready' || (user.score+cpu.score<=1 && rally<1 && phase==='play')) {
      const message=phase==='ready'?'Tap or drag to move':'Meet the glowing marker';
      text(c,message,w/2,statusY,size,'#efe8ff');
    } else {
      text(c,'Rally   '+rally,w*.26,statusY,size,'#d4d3f8');
      text(c,'Best   '+longest,w*.74,statusY,size,'#d4d3f8');
      disc(c,'#7977a9',w*.5,statusY,1.8);
    }
    if(flashTime>0 && phase==='play') {
      c.save();
      c.globalAlpha=Math.min(1,flashTime*6);
      const px=clamp(p.x(flashX,1),size*3.2,w-size*3.2);
      const py=h*(.645-.06*(1-flashTime/.52));
      panel(c,px-size*2.67,py-size*.86,size*5.34,size*1.72);
      text(c,flash,px,py,size,flash==='Perfect!'?mint:yellow);
      c.restore();
    }
  }
  function render() {
    const {width:w,height:h,x,y}=p;
    c.drawImage(environment,0,0,w,h);
    if(motion) {
      const light=.5+.5*Math.sin(time*4);
      disc(c,'#ffd9db',w*.236,h*.077,light*1.5+.6);
      for(let i=0;i<8;i++) {
        const a=i*71.63+time*2;
        c.globalAlpha=.5+.45*Math.cos(a);
        rect(c,'#fff6cf',w*((.917*i+.111)%1),h*(.055+.104*((i*.269)%1)),2,2);
      }
      c.globalAlpha=1;
    }
    const size=clamp(Math.min(w*.0075,h*.0053),1.1,4.2);
    paintCat(c,x(cpu.x,0),y(0),size*.77,cpu,false,time);
    if(shot && phase==='play') {
      const b=flight(shot,shot.t);
      disc(c,'#0a173492',x(b.pos,b.z),y(b.z),4*size*p.depth(b.z),size*1.35*p.depth(b.z));
    }
    if(phase==='play' && shot.incoming)renderTarget();
    paintCat(c,x(user.x,1),y(1),size,user,true,time);
    if(phase==='ready'){
      disc(c,yellow,w/2+size*11,y(0)-size*10,size*2);
    }
    renderBall();
    for(const f of flecks) {
      c.globalAlpha=Math.min(1,f.life*5);
      rect(c,f.color,x(f.x,f.z),y(f.z,f.up),size,size);
    }
    c.globalAlpha=1;
    hud();
  }
  function loop(now){
    if(done)return;
    if(api.paused()||document.hidden) {
      if(previous!==null)clearKeys();
    } else {
      let dt=previous===null ? 0 : clamp((now-previous)/1000,0,.08);
      previous=now;
      while(dt>0 && !done) {
        const slice=Math.min(dt,1/120);
        update(slice);
        dt-=slice;
      }
      if(!done)render();
    }
    if(!done)frame=requestAnimationFrame(loop);
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  canvas.addEventListener('pointerdown',down);
  canvas.addEventListener('pointermove',aim);
  canvas.addEventListener('pointerup',up);
  canvas.addEventListener('pointercancel',up);
  canvas.addEventListener('lostpointercapture',up);
  window.addEventListener('keydown',key,true);
  window.addEventListener('keyup',key,true);
  window.addEventListener('blur',clearKeys);
  document.addEventListener('visibilitychange',clearKeys);
  render();
  frame=requestAnimationFrame(loop);
  return () => {
    done=true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    canvas.removeEventListener('pointerdown',down);
    canvas.removeEventListener('pointermove',aim);
    canvas.removeEventListener('pointerup',up);
    canvas.removeEventListener('pointercancel',up);
    canvas.removeEventListener('lostpointercapture',up);
    window.removeEventListener('keydown',key,true);
    window.removeEventListener('keyup',key,true);
    window.removeEventListener('blur',clearKeys);
    document.removeEventListener('visibilitychange',clearKeys);
    canvas.style.touchAction=originalTouch;
    canvas.style.cursor=originalCursor;
  };
}
