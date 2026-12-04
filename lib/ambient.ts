export const AMBIENT=[{id:'off',name:'Silent'},{id:'rain',name:'Rain'},{id:'lofi',name:'Lo-fi hum'},{id:'white',name:'White noise'},{id:'brown',name:'Deep brown'}]
// Sounds are generated in the browser with the Web Audio API. No audio files, no network, no API.
export function startAmbient(kind:string,vol:number){
  const AC=(window.AudioContext||(window as any).webkitAudioContext) as typeof AudioContext
  const ctx=new AC(),master=ctx.createGain();master.gain.value=vol;master.connect(ctx.destination)
  const srcs:AudioScheduledSourceNode[]=[]
  const noise=(type:'white'|'brown')=>{
    const len=ctx.sampleRate*3,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);let last=0
    for(let i=0;i<len;i++){const w=Math.random()*2-1;if(type==='white')d[i]=w;else{last=(last+0.02*w)/1.02;d[i]=last*3.5}}
    const s=ctx.createBufferSource();s.buffer=buf;s.loop=true;srcs.push(s);return s}
  const path=(src:AudioNode,gain:number,...fx:AudioNode[])=>{const g=ctx.createGain();g.gain.value=gain;let n:AudioNode=src;fx.forEach(f=>{n.connect(f);n=f});n.connect(g);g.connect(master);return g}
  const filt=(type:BiquadFilterType,f:number)=>{const b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;return b}
  if(kind==='white'){const n=noise('white');path(n,.3);n.start()}
  if(kind==='brown'){const n=noise('brown');path(n,.9);n.start()}
  if(kind==='rain'){const n=noise('white');path(n,.45,filt('highpass',700),filt('lowpass',6500));n.start();const b=noise('brown');path(b,.5);b.start()}
  if(kind==='lofi'){
    const lp=filt('lowpass',900),g=ctx.createGain();g.gain.value=.18;lp.connect(g);g.connect(master)
    ;[130.81,164.81,196,246.94].forEach((f,i)=>{const o=ctx.createOscillator();o.type=i%2?'triangle':'sine';o.frequency.value=f;o.detune.value=(i-1.5)*4;o.connect(lp);o.start();srcs.push(o)})
    const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=.12;lg.gain.value=.06;lfo.connect(lg);lg.connect(g.gain);lfo.start();srcs.push(lfo)
    const n=noise('brown');path(n,.12);n.start()}
  return {setVolume:(v:number)=>{master.gain.value=v},stop:()=>{srcs.forEach(s=>{try{s.stop()}catch{}});ctx.close().catch(()=>{})}}
}
