'use client'
import {useEffect,useState} from 'react'
import Link from 'next/link'
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts'
import {supabase,card} from '@/lib/supabase'
import {iso,addDays,planFor,END,DAYS} from '@/lib/schedule'
type Row={study_date:string,session_idx:number,done:boolean,seconds:number}
export default function Dash(){
  const [rows,setRows]=useState<Row[]|null>(null),[name,setName]=useState(''),[err,setErr]=useState('')
  useEffect(()=>{(async()=>{
    const {data:{user}}=await supabase.auth.getUser();setName(user?.user_metadata?.full_name||'')
    const {data,error}=await supabase.from('session_progress').select('study_date,session_idx,done,seconds')
    if(error)setErr(error.message);setRows(data||[])})()},[])
  if(rows===null)return <p className="text-zinc-500">Loading…</p>
  const today=iso(new Date()),plan=planFor(today)
  const doneToday=rows.filter(r=>r.study_date===today&&r.done)
  const doneMin=plan?doneToday.reduce((a,r)=>a+plan[r.session_idx].m,0):0
  const pct=Math.round(doneMin/210*100)
  const core=rows.filter(r=>r.done&&r.session_idx===1).length
  const mins=(d:string)=>Math.round(rows.filter(r=>r.study_date===d).reduce((a,r)=>a+r.seconds,0)/60)
  const week=[6,5,4,3,2,1,0].map(n=>{const d=addDays(today,-n);return {d:d.slice(5),min:mins(d)}})
  let streak=0,d=rows.some(r=>r.study_date===today&&r.done)?today:addDays(today,-1)
  while(rows.some(r=>r.study_date===d&&r.done)){streak++;d=addDays(d,-1)}
  const stat=[['Study hours',(rows.reduce((a,r)=>a+r.seconds,0)/3600).toFixed(1)],['Topics done',core],['Topics pending',DAYS-core],['Streak',`${streak} d`]]
  const left=Math.ceil((Date.parse(END)-Date.now())/864e5)
  return <div className="space-y-4">
    <div><h1 className="text-2xl font-bold">Hi{name&&`, ${name}`} 👋</h1>
    <p className="text-sm text-zinc-500">{new Date().toDateString()} · {Math.max(left,0)} days left in plan (ends Jan 31, 2027)</p></div>
    {err&&<p className="text-sm text-red-500">{err}</p>}
    <div className={card}><div className="flex justify-between text-sm"><span>Today: {doneMin} of 210 min planned done</span><b>{pct}%</b></div>
      <div className="my-2 h-2 rounded-full bg-zinc-200 dark:bg-zinc-800"><div className="h-2 rounded-full bg-indigo-600 transition-all" style={{width:pct+'%'}}/></div>
      <p className="text-sm text-zinc-500">Remaining: {210-doneMin} min</p>
      {plan&&<ul className="mt-2 text-sm">{plan.map((s,i)=><li key={i}>{doneToday.some(r=>r.session_idx===i)?'✅':'⬜'} {s.n}: {s.t}</li>)}</ul>}
      <Link href="/plan" className="mt-3 block rounded-xl bg-indigo-600 py-2 text-center font-medium text-white">Start Today&apos;s Study</Link></div>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{stat.map(([l,v])=><div key={l as string} className={card}><p className="text-xs text-zinc-500">{l}</p><p className="text-xl font-bold">{v}</p></div>)}</div>
    <div className={card}><p className="mb-2 text-sm font-medium">Minutes studied this week</p>
      <div className="h-48"><ResponsiveContainer><BarChart data={week}><XAxis dataKey="d" fontSize={12}/><YAxis fontSize={12} width={30}/><Tooltip/><Bar dataKey="min" fill="#4f46e5" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div></div>
  </div>
}
