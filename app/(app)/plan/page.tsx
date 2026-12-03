'use client'
import {useEffect,useRef,useState} from 'react'
import {CheckCircle2,Circle,ChevronLeft,ChevronRight,Play,Pause,RotateCcw} from 'lucide-react'
import {supabase,card,inp} from '@/lib/supabase'
import {iso,addDays,clamp,planFor,START,END} from '@/lib/schedule'
import Celebrate from '@/components/Celebrate'
import Link from 'next/link'
type P={done:boolean,seconds:number}
function Timer({k,mins,saved,onSave}:{k:string,mins:number,saved:number,onSave:(s:number)=>void}){
  const cap=mins*60
  const [st,setSt]=useState<{acc:number,on:boolean}>(()=>{let a=saved;try{const s=JSON.parse(localStorage.getItem(k)||'null');if(s&&typeof s.acc==='number')a=Math.max(a,s.acc)}catch{}return {acc:Math.min(a,cap),on:false}})
  const [note,setNote]=useState(''),[warn,setWarn]=useState(false)
  const ref=useRef(st),cb=useRef(onSave),L=useRef({t:Date.now(),act:Date.now(),saved:Math.floor(st.acc),away:false})
  ref.current=st;cb.current=onSave
  const put=(s:{acc:number,on:boolean})=>{ref.current=s;setSt(s);try{localStorage.setItem(k,JSON.stringify({acc:s.acc}))}catch{}}
  // Time counts only while this tab is open, in front and in use. Away time and idle time are never counted.
  useEffect(()=>{
    const mark=()=>{L.current.act=Date.now();setWarn(false)}
    const ev=['pointerdown','keydown','touchstart','scroll','mousemove'];ev.forEach(e=>window.addEventListener(e,mark,{passive:true}))
    const vis=()=>{if(document.hidden){if(ref.current.on)L.current.away=true}else{L.current.t=Date.now();if(L.current.away){L.current.away=false;setNote('Welcome back. Time spent away was not counted.')}}}
    document.addEventListener('visibilitychange',vis)
    const id=setInterval(()=>{
      const now=Date.now(),l=L.current,dt=Math.min((now-l.t)/1000,2);l.t=now
      const s=ref.current;if(!s.on)return
      if(document.hidden||!document.hasFocus())return
      const idle=(now-l.act)/1000
      if(idle>=600){put({...s,on:false});l.saved=Math.floor(s.acc);cb.current(l.saved);setWarn(false);setNote('Paused: no activity for 10 minutes. Tap Resume when you are back.');return}
      setWarn(idle>=480)
      const acc=Math.min(s.acc+dt,cap);put({acc,on:acc<cap})
      if(Math.floor(acc)-l.saved>=30||acc>=cap){l.saved=Math.floor(acc);cb.current(l.saved)}
    },1000)
    return()=>{ev.forEach(e=>window.removeEventListener(e,mark));document.removeEventListener('visibilitychange',vis);clearInterval(id)}
  },[])
  const el=Math.floor(st.acc),left=Math.max(0,cap-el)
  const b='flex items-center gap-1 rounded-xl border border-zinc-300 px-3 py-1.5 text-sm dark:border-zinc-700'
  const start=()=>{L.current.act=Date.now();L.current.t=Date.now();setNote('');put({...ref.current,on:true})}
  const pause=()=>{put({...ref.current,on:false});L.current.saved=Math.floor(ref.current.acc);cb.current(L.current.saved)}
  return <div className="mt-3 space-y-2"><div className="flex flex-wrap items-center gap-2">
    <span className="w-20 font-mono text-xl">{String(Math.floor(left/60)).padStart(2,'0')}:{String(left%60).padStart(2,'0')}</span>
    {left===0?<span className="text-sm text-green-600">Time&apos;s up ✓</span>:st.on?<button className={b} onClick={pause}><Pause size={14}/>Pause</button>:<button className={b} onClick={start}><Play size={14}/>{el?'Resume':'Start'}</button>}
    <button className={b} onClick={()=>{put({acc:0,on:false});L.current.saved=0;cb.current(0)}}><RotateCcw size={14}/>Reset</button></div>
    {warn&&<p className="text-xs text-amber-300">Still studying? Tap anywhere to keep the timer running.</p>}
    {note&&<p className="text-xs text-amber-300">{note}</p>}
    <p className="text-[11px] text-zinc-500">Counts only while this tab is open, in front and in use.</p></div>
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
