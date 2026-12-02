'use client'
import {useEffect,useState} from 'react'
import {CheckCircle2,Circle,ChevronLeft,ChevronRight,Play,Pause,RotateCcw} from 'lucide-react'
import {supabase,card,inp} from '@/lib/supabase'
import {iso,addDays,clamp,planFor,START,END} from '@/lib/schedule'
import Celebrate from '@/components/Celebrate'
import Link from 'next/link'
type P={done:boolean,seconds:number}
function Timer({k,mins,saved,onSave}:{k:string,mins:number,saved:number,onSave:(s:number)=>void}){
  const [st,setSt]=useState<{acc:number,since:number|null}>(()=>{try{const s=localStorage.getItem(k);if(s)return JSON.parse(s)}catch{}return {acc:saved,since:null}})
  const [,tick]=useState(0)
  useEffect(()=>{if(st.since===null)return;const t=setInterval(()=>tick(x=>x+1),500);return()=>clearInterval(t)},[st.since])
  const upd=(s:{acc:number,since:number|null})=>{setSt(s);localStorage.setItem(k,JSON.stringify(s))}
  const el=st.acc+(st.since?Math.floor((Date.now()-st.since)/1000):0),left=Math.max(0,mins*60-el)
  const b='flex items-center gap-1 rounded-xl border border-zinc-300 px-3 py-1.5 text-sm dark:border-zinc-700'
  return <div className="mt-3 flex flex-wrap items-center gap-2">
    <span className="w-20 font-mono text-xl">{String(Math.floor(left/60)).padStart(2,'0')}:{String(left%60).padStart(2,'0')}</span>
    {st.since===null?<button className={b} onClick={()=>upd({acc:el,since:Date.now()})}><Play size={14}/>{el?'Resume':'Start'}</button>
      :<button className={b} onClick={()=>{upd({acc:el,since:null});onSave(el)}}><Pause size={14}/>Pause</button>}
    <button className={b} onClick={()=>{upd({acc:0,since:null});onSave(0)}}><RotateCcw size={14}/>Reset</button>
    {left===0&&<span className="text-sm text-green-600">Time&apos;s up ✓</span>}</div>
}
export default function Plan(){
  const [date,setDate]=useState(()=>clamp(iso(new Date())))
  const [rows,setRows]=useState<Record<number,P>>({}),[loaded,setLoaded]=useState(false),[err,setErr]=useState('')
  const plan=planFor(date)!,[cele,setCele]=useState(false),[locked,setLocked]=useState(false)
  useEffect(()=>{setLoaded(false);(async()=>{
    const {data,error}=await supabase.from('session_progress').select('session_idx,done,seconds').eq('study_date',date)
    if(error)setErr(error.message);const m:Record<number,P>={};(data||[]).forEach(r=>{m[r.session_idx]={done:r.done,seconds:r.seconds}});setRows(m)
    if(date>START){const {data:pv}=await supabase.from('session_progress').select('done').eq('study_date',addDays(date,-1)).eq('done',true);setLocked((pv||[]).length<4)}else setLocked(false)
    setLoaded(true)})()},[date])
  async function save(i:number,patch:Partial<P>){
    if(locked)return
    const cur:P={...{done:false,seconds:0},...rows[i],...patch};setRows(r=>({...r,[i]:cur}))
    if(patch.done&&[0,1,2,3].every(k=>k===i||rows[k]?.done))setCele(true)
    const {data:{user}}=await supabase.auth.getUser()
    const {error}=await supabase.from('session_progress').upsert({user_id:user!.id,study_date:date,session_idx:i,...cur,updated_at:new Date().toISOString()})
    if(error)setErr(error.message)
  }
  const done=plan.reduce((a,s,i)=>a+(rows[i]?.done?s.m:0),0)
  return <div className="space-y-4">
    {cele&&<Celebrate onClose={()=>setCele(false)}/>}
    <div className="flex items-center gap-2">
      <button aria-label="Previous day" disabled={date<=START} onClick={()=>setDate(addDays(date,-1))} className="p-2 disabled:opacity-30"><ChevronLeft/></button>
      <input type="date" min={START} max={END} value={date} onChange={e=>e.target.value&&setDate(clamp(e.target.value))} className={inp+' !w-auto'}/>
      <button aria-label="Next day" disabled={date>=END} onClick={()=>setDate(addDays(date,1))} className="p-2 disabled:opacity-30"><ChevronRight/></button>
      <button onClick={()=>setDate(clamp(iso(new Date())))} className="ml-auto text-sm text-indigo-600">Today</button></div>
    <p className="text-sm text-zinc-500">{done} / 210 min completed · {Math.round(done/2.1)}%</p>
    {locked&&<p className="rounded-xl border border-amber-400/40 bg-amber-400/10 p-3 text-sm text-amber-200">🔒 Locked. Finish all 4 sessions of the previous day to unlock this day. You can still read the topics below.</p>}
    {date===iso(new Date())&&new Date().getDay()===0&&<Link href="/mock" className="block rounded-xl border border-cyan-400/50 bg-cyan-400/10 p-3 text-sm text-cyan-200 shadow-[0_0_20px_rgb(var(--c400)_/_0.25)]">🚀 Sunday Mega Mock is live today: 3 hours, GATE pattern. Tap to start →</Link>}
    {err&&<p className="text-sm text-red-500">{err}</p>}
    {!loaded?<p className="text-zinc-500">Loading…</p>:plan.map((s,i)=><div key={date+i} className={card}>
      <div className="flex items-start gap-3">
        <button aria-label="Toggle complete" disabled={locked} onClick={()=>save(i,{done:!rows[i]?.done})}>{rows[i]?.done?<CheckCircle2 className="text-green-600"/>:<Circle className="text-zinc-400"/>}</button>
        <div className="min-w-0"><p className="text-xs text-zinc-500">Session {i+1} · {s.m} min</p><p className="font-semibold">{s.n}</p><p className="break-words text-sm">{s.t}</p></div></div>
      {!locked&&<Timer k={`gt:${date}:${i}`} mins={s.m} saved={rows[i]?.seconds||0} onSave={sec=>save(i,{seconds:sec})}/>}</div>)}
  </div>
}
