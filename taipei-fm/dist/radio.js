export const tracks = [
  {id:'golden', title:'Golden Hour',     scene:'Rooftop',       genre:'Lo-fi beats',  place:'Dadaocheng',   duration:142},
  {id:'rally',  title:'One More Set',    scene:'Night Court',   genre:'City pop',     place:'Yanping',      duration:134},
  {id:'cafe',   title:'Coffee for Two',  scene:'Rainy Café',    genre:'Jazzhop',      place:'Yongkang St.',  duration:146.4},
  {id:'train',  title:'Window Seat',     scene:'Last Train',    genre:'Downtempo',    place:'Wenhu Line',   duration:143.7},
  {id:'code',   title:'Midnight Commit', scene:'Midnight Desk', genre:'Ambient beats',place:'Neihu',        duration:165},
  {id:'sky',    title:'A Year in Lights',scene:'New Year',      genre:'Indie pop',    place:'Xinyi',        duration:116},
  {id:'poyi',   title:'Soft Paws',       scene:'Poyi’s Place',  genre:'Lo-fi pop',    place:'Taipei',       duration:138},
  {id:'nap',    title:'Upside Down',     scene:'Power Nap',     genre:'Bossa nova',   place:'At home',      duration:147},
  {id:'duo',    title:'Extra Life',      scene:'Night Market',  genre:'Synthwave',    place:'Raohe St.',    duration:133}
];
// Preserve the original indices saved in queue snapshots. Display order is independent.
export const bonus = 5;
export const home = 6;
export const prize = 8;
const order = [home,0,1,2,7,3,4,bonus,prize];
export const clamp = (n, min, max) => Math.min(max,Math.max(min,n));
export function clock(seconds) {
  const value = Math.max(0,Math.floor(seconds || 0));
  return Math.floor(value/60) + ':' + String(value%60).padStart(2,'0');
}
export function getCountdown(timer, now) {
  return Math.max(0,Math.ceil((timer.end ? timer.end-now : timer.remaining)/1000));
}
export class Queue {
  constructor(state={}, random=Math.random) {
    this.random = random;
    this.bonus = state.bonus === true;
    this.prize = state.prize === true;
    this.liked = new Set(this.all.filter(i=>Array.isArray(state.liked)&&state.liked.includes(i)));
    this.favorites = !!(state.favorites && this.liked.size);
    this.index = this.list.includes(state.index)?state.index:this.list[0];
    this.shuffle = state.shuffle === true;
    this.repeat = state.repeat === true;
    this.reset();
  }
  get all() {return order.filter(i=>(this.bonus||i!==bonus)&&(this.prize||i!==prize))}
  get list() {return this.favorites?this.all.filter(i=>this.liked.has(i)):this.all}
  get current() {return tracks[this.index]}
  snapshot() {
    const {index,bonus,prize,shuffle,repeat,favorites}=this;
    return {index,bonus,prize,shuffle,repeat,favorites,liked:[...this.liked]};
  }
  reset(){ this.history=[]; this.ahead=[]; this.bag=[]; }
  select(index, favorites = this.favorites) {
    if(!this.all.includes(index)) return;
    this.favorites = favorites && this.liked.has(index);
    this.index=index;
    this.reset();
  }
  toggleLike(){
    if(this.liked.has(this.index)){
      this.liked.delete(this.index);
      if(!this.liked.size) this.favorites=false;
    } else this.liked.add(this.index);
    this.reset();
  }
  step(direction, auto=false) {
    if(auto && this.repeat)return;
    const list=this.list;
    const pos=list.indexOf(this.index);
    let next;
    if(this.shuffle && list.length>1) {
      if(direction===-1 && this.history.length) {
        this.ahead.push(this.index);
        next=this.history.pop();
      } else {
        if(pos!==-1 && direction===1) this.history.push(this.index);
        if(this.history.length>100) this.history.shift();
        if(direction===1 && this.ahead.length) next=this.ahead.pop();
        else {
          if(!this.bag.length) this.bag=list.filter(i=>i!==this.index);
          next=this.bag.splice(Math.floor(this.random()*this.bag.length),1)[0];
        }
      }
    } else {
      next=pos===-1?list[direction===1?0:list.length-1]:list[(pos+direction+list.length)%list.length];
    }
    this.index=next;
  }
}
