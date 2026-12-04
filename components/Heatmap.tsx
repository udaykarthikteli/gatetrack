'use client'
import {card} from '@/lib/supabase'
import {iso,addDays} from '@/lib/schedule'
export default function Heatmap({rows}:{rows:{study_date:string,seconds:number}[]}){
  const today=iso(new Date()),start=addDays(today,-new Date().getDay()-19*7),m:Record<string,number>={}
  rows.forEach(r=>{m[r.study_date]=(m[r.study_date]||0)+r.seconds/60})
  const a=(v:number)=>v<=0?0:v<30?.25:v<90?.5:v<150?.75:1
  const cols=Array.from({length:20},(_,c)=>Array.from({length:7},(_,r)=>addDays(start,c*7+r)))
  const active=Object.keys(m).filter(d=>m[d]>0&&d>=start).length
  return <div className={card+' space-y-2'}><div className="flex items-center justify-between"><p className="font-semibold">Study heatmap</p><span className="text-xs text-zinc-400">{active} active days in 20 weeks</span></div>
    <div className="flex gap-1 overflow-x-auto pb-1">{cols.map((c,i)=><div key={i} className="flex flex-col gap-1">{c.map(d=>{const v=m[d]||0
      return <div key={d} title={d>today?'':`${d}: ${Math.round(v)} min`} className="h-3.5 w-3.5 rounded-[4px]" style={{background:d>today?'transparent':a(v)?`rgb(var(--c400) / ${a(v)})`:'rgba(255,255,255,.06)'}}/>})}</div>)}</div>
    <p className="flex items-center gap-1 text-[10px] text-zinc-500">Less{[0,.25,.5,.75,1].map(x=><span key={x} className="h-3 w-3 rounded-[3px]" style={{background:x?`rgb(var(--c400) / ${x})`:'rgba(255,255,255,.06)'}}/>)}More</p></div>
}
