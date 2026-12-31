// Keep the soundtrack in a native media element for media keys and lock-screen playback.
// Only decode the short ambience loops when a listener actually turns a layer up.
export const defaults = {music:70, rain:0, night:0, vinyl:0, purr:0};
export class Mixer {
  constructor(media, state, onError) {
    this.media=media;
    this.levels={...defaults};
    this.onError=onError;
    for (const key of Object.keys(defaults)) {
      if(Number.isInteger(state?.[key]) && state[key]>=0 && state[key]<=100)
        this.levels[key]=state[key];
    }
    this.userGain=this.levels.music!==defaults.music;
    this.muted=false;
    this.layers={};
    this.active=false;
    this.context=null;
    try {
      this.media.volume=.4;
      this.nativeVolume=Math.abs(this.media.volume-.4)<.01;
      this.media.volume=1;
    }catch { this.nativeVolume=false; }
    this.apply();
  }
  prepare() {
    if(!this.context) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if(!Context)return;
      try{this.context=new Context()}catch{return}
    }
    if(this.context.state!=='running') this.context.resume().catch(()=>{});
    // Some mobile browsers expose only hardware volume on the media element.
    // Set up a gain stage on these devices when the music slider is used.
    if(!this.nativeVolume && !this.gain && this.userGain){
      try {
        this.gain=this.context.createGain();
        this.source=this.context.createMediaElementSource(this.media);
        this.source.connect(this.gain).connect(this.context.destination);
      } catch { this.gain=null; }
    }
  }
  async load(key) {
    if(this.layers[key] || !this.context)return;
    const ctx=this.context;
    this.layers[key]={loading:true};
    try {
      const response=await fetch('./music/'+key+'.mp3');
      if(!response.ok)throw Error('Audio unavailable');
      const bytes=await response.arrayBuffer();
      const buffer=await ctx.decodeAudioData(bytes);
      const gain=ctx.createGain();
      gain.gain.value=0;
      gain.connect(ctx.destination);
      this.layers[key]={gain,buffer};
      this.apply();
    } catch {
      delete this.layers[key];
      this.levels[key]=0;
      this.onError('Couldn’t load the '+key+' layer. Try again.');
    }
  }
  set(key,value) {
    if(key==='music')this.userGain=true;
    this.levels[key]=value;
    if(value>0)this.muted=false;
    this.prepare();
    this.apply();
  }
  apply() {
    const vol=this.levels.music/100;
    this.media.muted=this.muted||!vol;
    if(this.nativeVolume)this.media.volume=vol;
    if(this.gain)this.gain.gain.setTargetAtTime(vol,this.context.currentTime,.035);
    for (const key of ['rain','night','vinyl','purr']){
      const v=(!this.active||this.muted)?0:this.levels[key]/100;
      const layer=this.layers[key];
      if(!layer && v){this.load(key);continue}
      if(!layer?.gain)continue;
      clearTimeout(layer.stop);
      if(v && !layer.source){
        const src=this.context.createBufferSource();
        src.buffer=layer.buffer;
        src.loop=true;
        src.connect(layer.gain);
        src.start();
        layer.source=src;
      }
      layer.gain.gain.setTargetAtTime(v,this.context.currentTime,.08);
      if(!v && layer.source)layer.stop=setTimeout(()=>{
        layer.source?.stop();
        layer.source?.disconnect();
        layer.source=null;
      },520);
    }
  }
  chime(){
    const ctx=this.context;
    if(!ctx || ctx.state!=='running' || this.muted)return;
    [523.25,659.26,783.99].forEach((hz,i)=>{
      const osc=ctx.createOscillator(),g=ctx.createGain();
      const t=ctx.currentTime+.18*i;
      osc.frequency.value=hz;
      g.gain.setValueAtTime(.00001,t);
      g.gain.exponentialRampToValueAtTime(.07,t+.035);
      g.gain.exponentialRampToValueAtTime(.0001,t+1.6);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);osc.stop(t+1.65);
    });
  }
}
