'use client'
import {useEffect,useState} from 'react'
import Link from 'next/link'
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts'
import {Clock,CheckCircle2,ListTodo,Flame,Rocket,Trophy,Zap} from 'lucide-react'
import Celebrate from '@/components/Celebrate'
import Nudges from '@/components/Nudges'
import DueCard from '@/components/DueCard'
import {levelOf} from '@/lib/levels'
import {ACH} from '@/components/Achievements'
import {supabase,card} from '@/lib/supabase'
import {syncBoard} from '@/lib/stats'
import {accentRGB} from '@/lib/accent'
import {iso,addDays,planFor,START,END,DAYS} from '@/lib/schedule'
type Row={study_date:string,session_idx:number,done:boolean,seconds:number}
function Ring({p}:{p:number}){const r=42,c=2*Math.PI*r
  return <div className="relative h-28 w-28 shrink-0"><svg viewBox="0 0 100 100" className="h-full w-full -rotate-90"><defs><linearGradient id="g"><stop offset="0" stopColor={`rgb(${accentRGB()})`}/><stop offset="1" stopColor="#a855f7"/></linearGradient></defs>
    <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="9"/>
    <circle cx="50" cy="50" r={r} fill="none" stroke="url(#g)" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c*(1-p/100)} className="transition-all duration-700" style={{filter:`drop-shadow(0 0 6px rgb(${accentRGB()}))`}}/></svg>
    <span className="absolute inset-0 grid place-items-center text-2xl font-bold">{p}%</span></div>}
export default function Dash(){
  const [rows,setRows]=useState<Row[]|null>(null),[name,setName]=useState(''),[err,setErr]=useState('')
  useEffect(()=>{(async()=>{
    const {data:{user}}=await supabase.auth.getUser();setName((user?.user_metadata?.full_name||'').split(' ')[0])
    const {data,error}=await supabase.from('session_progress').select('study_date,session_idx,done,seconds')
    if(error)setErr(error.message);setRows(data||[]);syncBoard(data||[])})()},[])
  const [mk,setMk]=useState<any>(null)
  useEffect(()=>{Promise.all([supabase.from('mock_attempts').select('score,total_marks,week_no,test_no').not('submitted_at','is',null).order('week_no',{ascending:false}).limit(1),supabase.rpc('mock_board',{p_scope:'week'}),supabase.rpc('mock_board',{p_scope:'all'})]).then(([l,w,a])=>setMk({last:l.data?.[0]||null,wk:w.data,all:a.data}))},[])
  const [pg,setPg]=useState<{xp:number,achievements:string[]}|null>(null),[cele,setCele]=useState<{t:string,x:string}|null>(null)
  useEffect(()=>{supabase.rpc('my_progress').then(({data})=>{if(!data)return;setPg(data)
    try{const L=levelOf(data.xp),pl=localStorage.getItem('gt-level'),pa=localStorage.getItem('gt-ach')
      localStorage.setItem('gt-level',String(L.n));localStorage.setItem('gt-ach',JSON.stringify(data.achievements))
      if(pl&&L.n>+pl)setCele({t:'Level up!',x:`You are now ${L.name} (level ${L.n}). Keep climbing! 🚀`})
      else if(pa){const old:string[]=JSON.parse(pa),nw=data.achievements.filter((a:string)=>!old.includes(a));if(nw.length)setCele({t:'Achievement unlocked!',x:nw.map((a:string)=>ACH[a]?.name).filter(Boolean).join(', ')})}
    }catch{}})},[])
  if(rows===null)return <p className="text-zinc-500">Loading…</p>
  const today=iso(new Date()),plan=planFor(today),h=new Date().getHours()
  const doneToday=rows.filter(r=>r.study_date===today&&r.done)
  const doneMin=plan?doneToday.reduce((a,r)=>a+plan[r.session_idx].m,0):0
  const pct=Math.round(doneMin/210*100)
  const core=rows.filter(r=>r.done&&r.session_idx===1&&r.study_date>=START&&r.study_date<=END).length
  const mins=(d:string)=>Math.round(rows.filter(r=>r.study_date===d).reduce((a,r)=>a+r.seconds,0)/60)
  const week=[6,5,4,3,2,1,0].map(n=>{const d=addDays(today,-n);return {d:d.slice(5),min:mins(d)}})
  let streak=0,d=rows.some(r=>r.study_date===today&&r.done)?today:addDays(today,-1)
  while(rows.some(r=>r.study_date===d&&r.done)){streak++;d=addDays(d,-1)}
  const stat=[[Clock,'Study hours',(rows.reduce((a,r)=>a+r.seconds,0)/3600).toFixed(1),'text-cyan-300'],[CheckCircle2,'Topics done',core,'text-emerald-300'],[ListTodo,'Topics pending',Math.max(DAYS-core,0),'text-indigo-300'],[Flame,'Day streak',streak,'text-orange-300']] as const
  const left=Math.max(Math.ceil((Date.parse(END)-Date.now())/864e5),0)
  return <div className="space-y-5">
    {cele&&<Celebrate title={cele.t} text={cele.x} onClose={()=>setCele(null)}/>}
    <Nudges/>
    <div><h1 className="text-3xl font-extrabold">{h<12?'Good morning':h<18?'Good afternoon':'Good evening'}{name&&<>, <span className="glow-text">{name}</span></>} 👋</h1>
      <p className="mt-1 text-sm text-zinc-400">{new Date().toDateString()} · {left} days left in your plan (ends {new Date(END+'T00:00:00').toDateString().slice(4)})</p></div>
    {err&&<p className="text-sm text-red-400">{err}</p>}
    <div className={card+' flex flex-col gap-4 sm:flex-row sm:items-center'}>
      <Ring p={pct}/>
      <div className="min-w-0 flex-1"><p className="font-semibold">Today&apos;s mission · {doneMin}/210 min</p>
        {plan?<ul className="mt-2 space-y-1 text-sm text-zinc-300">{plan.map((s,i)=><li key={i} className="truncate">{doneToday.some(r=>r.session_idx===i)?'✅':'⬜'} {s.n}: <span className="text-zinc-400">{s.t}</span></li>)}</ul>:<p className="mt-2 text-sm text-zinc-400">No scheduled sessions today.</p>}
        <Link href="/plan" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 px-5 py-2.5 font-semibold text-white shadow-[0_0_24px_rgba(99,102,241,0.5)] transition hover:shadow-[0_0_36px_rgb(var(--c400)_/_0.6)]"><Rocket size={18}/>Start Today&apos;s Study</Link></div></div>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{stat.map(([I,l,v,c])=><div key={l} className={card}><I size={20} className={c}/><p className="mt-2 text-2xl font-bold">{v}</p><p className="text-xs text-zinc-400">{l}</p></div>)}</div>
    <DueCard/>
    {pg&&(()=>{const L=levelOf(pg.xp);return <Link href="/progress" className={card+' block'}>
      <div className="flex items-center justify-between"><p className="flex items-center gap-2 font-semibold"><Zap size={18} className="text-cyan-300"/>Level {L.n} · {L.name}</p><span className="text-sm text-cyan-300">{pg.xp} XP</span></div>
      <div className="my-2 h-2 rounded-full bg-white/10"><div className="h-2 rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-500 transition-all" style={{width:L.pct+'%'}}/></div>
      <p className="text-xs text-zinc-400">{L.next?`${L.next-pg.xp} XP to ${L.nextName}`:'Max level reached'} · {pg.achievements.length}/{Object.keys(ACH).length} achievements · Progress and report card →</p></Link>})()}
    <div className={card}><p className="mb-3 flex items-center gap-2 text-sm font-medium"><Trophy size={16} className="text-cyan-300"/>Sunday Mega Mocks</p>
      {mk?.last?<div className="grid grid-cols-3 gap-3 text-center">
        <div><p className="text-2xl font-bold">{mk.last.score}<span className="text-sm text-zinc-500">/{mk.last.total_marks}</span></p><p className="text-xs text-zinc-400">Last mock marks</p></div>
        <div><p className="text-2xl font-bold">{mk.wk?.me?`#${mk.wk.me.rank}`:'–'}</p><p className="text-xs text-zinc-400">Rank this week</p></div>
        <div><p className="text-2xl font-bold">{mk.all?.me?`#${mk.all.me.rank}`:'–'}</p><p className="text-xs text-zinc-400">All-time rank</p></div></div>
      :<p className="text-sm text-zinc-400">No mock taken yet. Mega Mocks open every Sunday.</p>}
      <Link href="/mock" className="mt-3 inline-block text-sm text-cyan-300">Open mock tests →</Link></div>
    <div className={card}><p className="mb-3 text-sm font-medium">Minutes studied · last 7 days</p>
      <div className="h-52"><ResponsiveContainer><BarChart data={week}><XAxis dataKey="d" fontSize={12} stroke="#71717a"/><YAxis fontSize={12} width={30} stroke="#71717a"/>
        <Tooltip cursor={{fill:'rgba(255,255,255,.05)'}} contentStyle={{background:'#0b0d1a',border:`1px solid rgba(${accentRGB()},.4)`,borderRadius:12}}/><Bar dataKey="min" fill={`rgb(${accentRGB()})`} radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div></div>
  </div>
}
