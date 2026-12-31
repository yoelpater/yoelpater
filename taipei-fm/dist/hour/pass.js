// The night express souvenir is drawn at twice the layout dimensions.
// All type and artwork stays local, including the passenger's message.
const editions={
  coffee:{id:'02',ink:'#3c2346',accent:'#9b3850',stub:'#f9ab9c',trim:'#ffbf83'},
  rally: {id:'01',ink:'#163652',accent:'#116d70',stub:'#91d8c6',trim:'#90e6cc'},
  home:  {id:'03',ink:'#302447',accent:'#77457e',stub:'#d8b5ee',trim:'#ffc093'}
};
const paper='#ffedcd';
const mono='Mono, monospace';
const sans='Radio, system-ui, sans-serif';
const serif='Georgia, "Times New Roman", Times, serif';

function sprite(c,x,y,s,pixels,palette){
  pixels.forEach((row,j)=>[...row].forEach((n,i)=>{
    if(!palette[n])return;
    c.fillStyle=palette[n];
    c.fillRect(x+i*s,y+j*s,s,s);
  }));
}

const engine=[
  '    ooooooo    ',
  '     o   o     ',
  '   ttttttttt   ',
  '  ttttoootttt  ',
  '  tt       tt  ',
  '  t  o  o   t  ',
  '  t        ot  ',
  '  ttttttttttt  ',
  '  t oottt o t  ',
  '  ttttttttttt  ',
  '    oo   oo    ',
  '   oooooo oo   ',
  '  oo       oo  '
];
const heart=[' xx xx ','xxxxxxx','xxxxxxx',' xxxxx ','  xxx  ','   x   '];
const poyi=[
  '  kk              kk  ',
  '  kgk            kgk  ',
  '  kggkk        kkggk  ',
  '  kgppgkkkkkkkkgppgk  ',
  '  kgppgggwwwwgggppgk  ',
  '  kgpgggwwwwwwgggpgk  ',
  '  kgggggwwwwwwgggggk  ',
  ' kgggggwwwwwwwwgggggk ',
  ' kggggwwwwwwwwwwggggk ',
  ' kgggkkgwwwwwwgkkgggk ',
  'kwwwkwwkwwwwwwkwwkwwwk',
  'kwwppwwwwwppwwwwwppwwk',
  'kwppppwwwwkkwwwwppppwk',
  ' kwwwwwwwkwwkwwwwwwwk ',
  '  kkwwwwwwwwwwwwwwkk  ',
  '    kkkkkkkkkkkkkk    '
];

function graphemes(text){
  return typeof Intl.Segmenter==='function'
    ?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text),g=>g.segment)
    :Array.from(text);
}

// Choose balanced line breaks, retaining grapheme clusters and preferring
// whole words. Chinese can break between characters except by punctuation.
function wrap(c,text,width){
  const chars=graphemes(text);
  const best=[{cost:0,lines:[]}];
  const last=chars.length;
  for(let j=1;j<=last;j++){
    const split=j!==last&&/[\p{Script=Latin}\d]/u.test(chars[j-1])&&/[\p{Script=Latin}\d]/u.test(chars[j]);
    const awkward=j!==last&&(/[.,!?、，。！？：”」』）…]/u.test(chars[j])||/[“「『（]/u.test(chars[j-1]));
    for(let i=j-1;i>=0;i--){
      const row=chars.slice(i,j).join('').trim();
      const size=c.measureText(row).width;
      if(size>width&&j-i>1)break;
      if(!best[i]||!row)continue;
      const cost=best[i].cost+1+Math.pow(1-size/width,2)+(split||awkward?1.75:0);
      if(!best[j]||cost<best[j].cost)best[j]={cost,lines:[...best[i].lines,row]};
    }
  }
  return best[last]?.lines??[text];
}

function ticket(c,scene,{key,title,note,serial}){
  const {id,ink,accent,stub,trim}=editions[key];
  const W=1200,H=564,S=981;
  const rect=(x,y,w,h,fill)=>{
    c.fillStyle=fill;c.fillRect(x,y,w,h);
  };
  const circle=(x,y,r,fill,stroke,width=1)=>{
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  };
  function text(value,x,y,font,fill=ink,align='left',max=W){
    c.font=font;
    c.fillStyle=fill;
    c.textBaseline='alphabetic';
    c.textAlign=align;
    c.fillText(value,x,y,max);
  }
  function spark(x,y,r,fill){
    rect(x-r,y-1,2*r,2,fill);
    rect(x-1,y-r,2,2*r,fill);
    rect(x-r*.4,y-r*.4,r*.8,r*.8,fill);
  }
  const seed=Number(serial)+Number(id);
  let state=seed;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  rect(0,0,W,H,paper);
  rect(S,0,W-S,H,stub);
  // A repeating wavy pattern on the tear-off half.
  c.lineWidth=1.3;c.strokeStyle=ink+'16';
  for(let j=0;j<72;j++){
    c.beginPath();
    for(let x=0;x<220;x+=2)c.lineTo(S+x,6+8*j+6*Math.sin((x+j*2)*.08));
    c.stroke();
  }
  rect(0,0,S,78,ink);
  rect(0,78,S,6,trim);
  sprite(c,24,13,4,engine,{o:paper,t:trim});
  text('TAIPEI FM',98,53,'700 39px '+sans,paper);
  for(const y of [30,38,46])rect(328,y,245,2,trim);
  spark(596,39,14,trim);
  text('NIGHT EXPRESS  025',942,49,'27px '+mono,paper,'right');
  rect(S,0,W-S,78,ink+'0f');
  text('ADMIT TWO',1090,49,'700 27px '+sans,ink,'center');

  // Frame the two passengers without cropping either face.
  const x=30,y=109,w=458,h=324;
  const crop=scene.naturalHeight*w/h;
  rect(x-4,y-4,w+8,h+8,ink);
  c.imageSmoothingQuality='high';
  c.drawImage(scene,(scene.naturalWidth-crop)/2,0,crop,scene.naturalHeight,x,y,w,h);
  for(const dx of [0,w])for(const dy of [0,h]){
    c.save();c.translate(x+dx,y+dy);c.scale(dx?-1:1,dy?-1:1);
    rect(-4,-4,13,13,paper);
    rect(9,-4,4,13,ink);rect(-4,9,17,4,ink);
    c.restore();
  }

  const left=519,right=946,center=(left+right)/2;
  text('Taipei',left,145,'700 32px '+sans);
  text('The 25th Hour',right,145,'700 32px '+sans,ink,'right');
  rect(635,132,71,4,accent);
  for(let i=0;i<4;i++){
    rect(706-i*4,132-i*4,5,4,accent);
    rect(706-i*4,132+i*4,5,4,accent);
  }
  rect(left,167,right-left,1.5,ink+'77');
  text(title,center,242,'700 58px '+sans,accent,'center',right-left);
  rect(left,278,184,2,accent+'80');
  rect(right-184,278,184,2,accent+'80');
  sprite(c,719,268,4,heart,{x:accent});

  const words=graphemes(note.trim()).slice(0,52).join('').replace(/\s+/g,' ')||'I’d take the long way home with you.';
  const noteFamily=/[\u3000-\u9fff\uac00-\ud7af]/u.test(words)
    ?'"Noto Serif CJK TC", "Songti TC", "PMingLiU", serif':serif;
  for(const size of [35,32,29,26,23,20]){
    const face='italic '+size+'px '+noteFamily;
    c.font=face;
    const line=Math.ceil(size*1.23);
    if(size>20&&c.measureText(words).width>430*Math.floor(141/line))continue;
    const lines=wrap(c,words,420);
    if(lines.length*line>141&&size>20)continue;
    lines.forEach((row,i)=>text(row,center,366+(i-(lines.length-1)/2)*line+size*.29,face,ink,'center',420));
    break;
  }

  rect(0,457,S,2,ink);
  rect(0,463,S,1,ink);
  const day='20'+serial.slice(0,2)+'.'+serial.slice(2,4)+'.'+serial.slice(4);
  for(const [x,label,value] of [[40,'PASSENGERS','Poyi + Mikan'],[335,'TRAVEL DATE',day],[605,'DEPARTS','23:59'],[779,'SEATS','1A + 1B']]){
    if(x!==40)rect(x-32,480,1,66,ink+'66');
    text(label,x,500,'19px '+mono,accent);
    text(value,x,539,'700 34px '+sans);
  }

  // Poyi's cancellation stamp. Small offsets mimic a hand-set ink pad.
  c.save();
  c.translate(1091,199);c.rotate(-.12);
  circle(0,0,87,stub,ink,4);
  circle(0,0,80,null,ink,1.7);
  for(let i=0;i<36;i++){
    c.rotate(Math.PI/18);
    rect(-1,-77,2,4,ink);
  }
  sprite(c,-55,-34,5,poyi,{k:ink,w:paper,g:'#97829d',p:'#f59696'});
  sprite(c,-10.5,-60,3,heart,{x:accent});
  spark(-40,-41,6,ink);spark(40,-41,6,ink);
  c.restore();
  text('POYI',1090,332,'700 34px '+sans,ink,'center');
  text('SERIES '+id+' / 03',1090,365,'18px '+mono,ink,'center');
  rect(1011,394,158,2,ink);
  // Decorative ticket bars are repeatable for this date and ending.
  for(let x=1011;x<1169;){
    const w=2*(1+Math.floor(random()*3));
    rect(x,424,w,76,ink);
    x+=w+(random()>.6?4:2);
  }
  text('TFM-'+serial,1090,533,'22px '+mono,ink,'center');

  // Perforations, punched corners and a fine paper grain.
  const grain=c.createImageData(192,192);
  for(let i=0;i<grain.data.length;i+=4){
    grain.data.fill(random()>.5?255:0,i,i+3);
    grain.data[i+3]=random()>.87?20:0;
  }
  const tile=document.createElement('canvas');
  tile.width=tile.height=192;
  tile.getContext('2d').putImageData(grain,0,0);
  rect(0,0,W,H,c.createPattern(tile,'repeat'));
  for(let y=32;y<H-24;y+=16)rect(S-1.5,y,3,8,ink+'99');
  c.globalCompositeOperation='destination-out';
  for(const x of [0,S,W])for(const y of [0,H])circle(x,y,18,ink);
  for(const x of [0,W])circle(x,H/2,16,ink);
  c.globalCompositeOperation='source-over';
}

export async function makePass({key,title,note='',serial}){
  if(!Object.hasOwn(editions,key))throw new Error('Unknown night express ticket');
  const scene=new Image();
  scene.src='./hour/'+key+'.webp';
  await Promise.all([scene.decode(),document.fonts?.load('700 32px Radio'),document.fonts?.load('22px Mono')]);
  const canvas=document.createElement('canvas');
  canvas.width=2400;canvas.height=1128;
  const c=canvas.getContext('2d');
  c.scale(2,2);
  ticket(c,scene,{key,title,note,serial:String(serial).padStart(6,'0')});
  return new Promise((resolve,reject)=>canvas.toBlob(
    blob=>blob?resolve(blob):reject(new Error('Cannot print ticket')),'image/png'
  ));
}
