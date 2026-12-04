'use client'
import {useEffect,useRef,useState} from 'react'
import {X,Play,Pause,Volume2} from 'lucide-react'
import {startAmbient,AMBIENT} from '@/lib/ambient'
export default function FocusOverlay({title,left,cap,on,onToggle,onClose}:{title:string,left:number,cap:number,on:boolean,onToggle:()=>void,onClose:()=>void}){
  const [kind,setKind]=useState('off'),[vol,setVol]=useState(.5),stop=useRef<null|(()=>void)>(null),setv=useRef<null|((v:number)=>void)>(null)
  useEffect(()=>{
    stop.current?.();stop.current=null;setv.current=null
    if(kind!=='off'){try{const a=startAmbient(kind,vol);stop.current=a.stop;setv.current=a.setVolume}catch{}}
    return()=>{stop.current?.();stop.current=null}
  },[kind])
  useEffect(()=>{setv.current?.(vol)},[vol])
  const r=120,c=2*Math.PI*r,p=cap?1-left/cap:0
  return <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-6 bg-[#05060f]/95 p-6 text-center backdrop-blur" role="dialog" aria-label="Focus mode">
    <button onClick={onClose} aria-label="Exit focus mode" className="absolute right-4 top-4 rounded-full border border-white/10 p-2 text-zinc-300"><X size={20}/></button>
    <p className="max-w-xs truncate text-zinc-400">{title}</p>
    <div className="relative h-72 w-72"><svg viewBox="0 0 280 280" className="h-full w-full -rotate-90"><circle cx="140" cy="140" r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="12"/>
      <circle cx="140" cy="140" r={r} fill="none" stroke="rgb(var(--c400))" strokeWidth="12" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c*(1-p)} style={{filter:'drop-shadow(0 0 10px rgb(var(--c400)))',transition:'stroke-dashoffset 1s linear'}}/></svg>
      <span className="absolute inset-0 grid place-items-center font-mono text-6xl font-bold">{String(Math.floor(left/60)).padStart(2,'0')}:{String(left%60).padStart(2,'0')}</span></div>
    {left>0&&<button onClick={onToggle} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500 px-8 py-3 text-lg font-semibold text-white shadow-[0_0_30px_rgb(var(--c400)_/_0.5)]">{on?<><Pause size={20}/>Pause</>:<><Play size={20}/>{left<cap?'Resume':'Start'}</>}</button>}
    {left===0&&<p className="text-xl text-emerald-300">Session complete ✓</p>}
    <div className="flex flex-wrap items-center justify-center gap-2"><Volume2 size={16} className="text-zinc-400"/>{AMBIENT.map(a=><button key={a.id} onClick={()=>setKind(a.id)} className={`rounded-full border px-3 py-1 text-xs ${kind===a.id?'border-cyan-400 bg-cyan-400/10 text-cyan-300':'border-white/10 text-zinc-400'}`}>{a.name}</button>)}</div>
    {kind!=='off'&&<input type="range" min={0} max={1} step={0.05} value={vol} onChange={e=>setVol(+e.target.value)} aria-label="Volume" className="w-48 accent-cyan-400"/>}
    <p className="max-w-xs text-xs text-zinc-500">Stay on this screen. Leaving the app pauses the timer. In focus mode it only pauses for inactivity after 30 minutes.</p>
  </div>
}
