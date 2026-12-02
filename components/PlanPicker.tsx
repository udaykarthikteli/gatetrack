'use client'
import {useState} from 'react'
import {CalendarDays,Check} from 'lucide-react'
import {PLANS,iso} from '@/lib/schedule'
import {card,inp} from '@/lib/supabase'
export default function PlanPicker({initial,busy,label,onSubmit}:{initial?:number|null,busy?:boolean,label:string,onSubmit:(m:number,start:string)=>void}){
  const [m,setM]=useState<number>(initial||2),[start,setStart]=useState(iso(new Date()))
  return <div className="space-y-4">
    <div className="grid gap-3 sm:grid-cols-2">{PLANS.map(p=><button key={p.m} type="button" onClick={()=>setM(p.m)} aria-pressed={m===p.m}
      className={card+' relative text-left '+(m===p.m?'!border-cyan-400 shadow-[0_0_28px_rgb(var(--c400)_/_0.35)]':'')}>
      <p className="text-xs uppercase tracking-wide text-cyan-300">{p.tag}</p><p className="text-xl font-bold">{p.name}</p>
      <p className="text-sm text-zinc-400">{p.days} days · {p.desc}</p>{m===p.m&&<Check size={18} className="absolute right-3 top-3 text-cyan-300"/>}</button>)}</div>
    <label className="flex items-center gap-3 text-sm text-zinc-300"><CalendarDays size={18} className="text-cyan-300"/>Start date<input type="date" className={inp+' !w-auto'} value={start} onChange={e=>e.target.value&&setStart(e.target.value)}/></label>
    <button disabled={busy} onClick={()=>onSubmit(m,start)} className="w-full rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 py-2.5 font-semibold text-white shadow-[0_0_24px_rgba(99,102,241,0.5)] transition hover:shadow-[0_0_36px_rgb(var(--c400)_/_0.6)] disabled:opacity-60">{busy?'Saving…':label}</button></div>
}
