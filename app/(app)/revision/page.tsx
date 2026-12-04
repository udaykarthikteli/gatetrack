'use client'
import {useCallback,useEffect,useState} from 'react'
import Link from 'next/link'
import {CheckCircle2,Trash2,Repeat2,CalendarX,Plus} from 'lucide-react'
import {supabase,card,inp} from '@/lib/supabase'
import {iso,addDays,planFor,START,END,SUBJECTS} from '@/lib/schedule'
type Rev={id:string,subject:string|null,topic:string,source_date:string,step:number,due_date:string,done_at:string|null}
type Err={id:string,test_no:number|null,q_no:number|null,subject:string|null,body:string,your_answer:string|null,correct_answer:string|null,solution:string|null,note:string,reviewed:boolean}
type Row={study_date:string,session_idx:number,done:boolean}
export default function Revision(){
  const [tab,setTab]=useState<'rev'|'err'|'miss'>('rev'),[revs,setRevs]=useState<Rev[]|null>(null),[errs,setErrs]=useState<Err[]>([]),[rows,setRows]=useState<Row[]>([]),[err,setErr]=useState(''),[msg,setMsg]=useState('')
  const [sj,setSj]=useState(''),[onlyNew,setOnlyNew]=useState(true),[nb,setNb]=useState(''),[nsj,setNsj]=useState('General'),[mv,setMv]=useState<Record<string,string>>({})
  const today=iso(new Date())
  const load=useCallback(async()=>{
    const [r,e,p]=await Promise.all([supabase.from('revisions').select('*').order('due_date'),supabase.from('error_notes').select('*').order('created_at',{ascending:false}),supabase.from('session_progress').select('study_date,session_idx,done')])
    if(r.error)setErr(r.error.message);setRevs(r.data||[]);setErrs(e.data||[]);setRows(p.data||[])},[])
  useEffect(()=>{load();if(new URLSearchParams(location.search).get('tab')==='errors')setTab('err')},[load])
  const patchRev=async(id:string,p:object)=>{await supabase.from('revisions').update(p).eq('id',id);load()}
  const patchErr=async(id:string,p:object)=>{await supabase.from('error_notes').update(p).eq('id',id);load()}
  async function addErr(){if(!nb.trim())return;const {error}=await supabase.from('error_notes').insert({body:nb.trim().slice(0,4000),subject:nsj});if(error)return setErr(error.message);setNb('');load()}
  async function reschedule(d:string,n:string,t:string){const to=mv[d+n]||today;const {error}=await supabase.from('tasks').insert({study_date:to,title:`Catch up: ${n} · ${t}`.slice(0,200)});setMsg(error?error.message:`Added to ${to}. Find it under My tasks on that day.`)}
  const due=(revs||[]).filter(r=>!r.done_at&&r.due_date<=today),up=(revs||[]).filter(r=>!r.done_at&&r.due_date>today),fin=(revs||[]).filter(r=>r.done_at).length
  const shown=errs.filter(e=>(!sj||e.subject===sj)&&(!onlyNew||!e.reviewed))
  const missed:{d:string,items:{n:string,t:string}[]}[]=[]
  for(let d=addDays(today,-1),k=0;d>=START&&k<45;d=addDays(d,-1),k++){const p=d<=END?planFor(d):null;if(!p)continue
    const it=p.filter((_,i)=>!rows.some(r=>r.study_date===d&&r.session_idx===i&&r.done)).map(s=>({n:s.n,t:s.t}));if(it.length)missed.push({d,items:it})}
  const T=(k:'rev'|'err'|'miss',l:string,c:number)=><button onClick={()=>setTab(k)} className={`flex-1 rounded-lg py-1.5 text-sm ${tab===k?'bg-cyan-500/20 text-cyan-300':'text-zinc-400'}`}>{l}{c>0&&<span className="ml-1 rounded bg-white/10 px-1 text-xs">{c}</span>}</button>
  return <div className="space-y-4">
    <h1 className="glow-text flex w-fit items-center gap-2 text-3xl font-extrabold"><Repeat2 className="text-cyan-300"/>Revision</h1>
    <div className="flex gap-1 rounded-xl bg-white/5 p-1">{T('rev','Revise',due.length)}{T('err','Mistakes',errs.filter(e=>!e.reviewed).length)}{T('miss','Missed',missed.length)}</div>
    {err&&<p className="text-sm text-red-400">{err}</p>}{msg&&<p className="text-sm text-emerald-300">{msg}</p>}
    {tab==='rev'&&(revs===null?<p className="text-zinc-500">Loading…</p>:<>
      <p className="text-xs text-zinc-500">Finish a core session and its topic comes back after 1, 3, 7 and 14 days. You can change any date.</p>
      {due.length===0&&<p className={card+' text-sm text-zinc-400'}>Nothing due. {up.length>0?`Next up: ${up[0].topic} on ${up[0].due_date}.`:'Complete a core session to start your revision schedule.'}</p>}
      {due.map(r=><div key={r.id} className={card+' space-y-2 !p-3'}><div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="truncate font-medium">{r.topic}</p><p className="text-xs text-zinc-400">{r.subject} · Revision {r.step}/4</p></div>
        <button onClick={()=>patchRev(r.id,{done_at:new Date().toISOString()})} className="flex shrink-0 items-center gap-1 rounded-lg bg-emerald-500/20 px-2 py-1 text-sm text-emerald-300"><CheckCircle2 size={14}/>Revised</button></div>
        <label className="flex items-center gap-2 text-xs text-zinc-400">Due<input type="date" className={inp+' !w-auto !py-1 text-xs'} value={r.due_date} onChange={e=>e.target.value&&patchRev(r.id,{due_date:e.target.value})}/>{r.due_date<today&&<span className="text-amber-300">overdue</span>}</label></div>)}
      {up.length>0&&<div className={card+' space-y-1'}><p className="text-sm font-medium">Coming up ({up.length})</p>{up.slice(0,15).map(r=><div key={r.id} className="flex items-center justify-between gap-2 text-xs text-zinc-400"><span className="truncate">{r.topic} · R{r.step}</span>
        <input type="date" className={inp+' !w-auto !py-0.5 text-xs'} value={r.due_date} onChange={e=>e.target.value&&patchRev(r.id,{due_date:e.target.value})}/></div>)}</div>}
      <p className="text-xs text-zinc-500">{fin} revision{fin===1?'':'s'} completed so far.</p></>)}
    {tab==='err'&&<>
      <p className="text-xs text-zinc-500">Wrong answers from your Mega Mocks land here automatically. Review them before the next mock.</p>
      <div className={card+' space-y-2'}><textarea className={inp+' min-h-[70px]'} placeholder="Add your own mistake or doubt…" value={nb} onChange={e=>setNb(e.target.value)} maxLength={4000}/>
        <div className="flex gap-2"><select className={inp} value={nsj} onChange={e=>setNsj(e.target.value)}>{SUBJECTS.map(s=><option key={s}>{s}</option>)}</select><button onClick={addErr} className="flex items-center gap-1 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-4 text-sm font-semibold text-white"><Plus size={14}/>Add</button></div></div>
      <div className="flex gap-2"><select className={inp} value={sj} onChange={e=>setSj(e.target.value)}><option value="">All subjects</option>{Array.from(new Set(errs.map(e=>e.subject||'General'))).map(s=><option key={s}>{s}</option>)}</select>
        <label className="flex shrink-0 items-center gap-2 text-sm text-zinc-400"><input type="checkbox" checked={onlyNew} onChange={e=>setOnlyNew(e.target.checked)}/>To review</label></div>
      {shown.length===0&&<p className={card+' text-sm text-zinc-400'}>{errs.length?'Nothing left to review. 🎉':'No mistakes saved yet. They appear after you take a Mega Mock.'}</p>}
      {shown.map(e=><div key={e.id} className={card+' space-y-2'}><p className="text-xs text-zinc-400">{e.test_no?`Mock #${e.test_no} · Q${e.q_no} · `:'My note · '}{e.subject||'General'}</p>
        <p className="whitespace-pre-wrap text-sm">{e.body}</p>
        {e.correct_answer&&<p className="text-sm">Your answer: <b className="text-red-300">{e.your_answer||'—'}</b> · Correct: <b className="text-emerald-300">{e.correct_answer}</b></p>}
        {e.solution&&<p className="text-sm text-zinc-400">{e.solution}</p>}
        <textarea className={inp+' text-sm'} placeholder="What went wrong? Your own note…" defaultValue={e.note} maxLength={2000} onBlur={ev=>{if(ev.target.value!==e.note)patchErr(e.id,{note:ev.target.value})}}/>
        <div className="flex items-center justify-between"><button onClick={()=>patchErr(e.id,{reviewed:!e.reviewed})} className={`rounded-lg px-3 py-1 text-sm ${e.reviewed?'bg-white/10 text-zinc-300':'bg-emerald-500/20 text-emerald-300'}`}>{e.reviewed?'Mark as not reviewed':'Mark reviewed'}</button>
          <button aria-label="Delete" onClick={async()=>{await supabase.from('error_notes').delete().eq('id',e.id);load()}} className="text-red-400"><Trash2 size={16}/></button></div></div>)}</>}
    {tab==='miss'&&<>
      <p className="flex items-start gap-2 text-xs text-zinc-500"><CalendarX size={14} className="mt-0.5 shrink-0"/>Sessions you did not finish. Nothing is marked complete automatically. Add a catch-up task on a day you choose, or open the day and finish it.</p>
      {missed.length===0&&<p className={card+' text-sm text-zinc-400'}>No missed sessions. Great consistency! 🔥</p>}
      {missed.map(m=><div key={m.d} className={card+' space-y-2 !p-3'}><div className="flex items-center justify-between"><p className="font-medium">{new Date(m.d+'T00:00:00').toDateString()}</p><Link href={`/plan?d=${m.d}`} className="text-sm text-cyan-300">Open day →</Link></div>
        {m.items.map((it,i)=><div key={i} className="flex flex-wrap items-center gap-2 text-sm"><span className="min-w-0 flex-1 truncate text-zinc-300">{it.n}: <span className="text-zinc-500">{it.t}</span></span>
          <input type="date" className={inp+' !w-auto !py-0.5 text-xs'} value={mv[m.d+it.n]||today} onChange={e=>setMv({...mv,[m.d+it.n]:e.target.value})}/>
          <button onClick={()=>reschedule(m.d,it.n,it.t)} className="rounded-lg border border-white/10 px-2 py-1 text-xs text-cyan-300">Reschedule</button></div>)}</div>)}</>}
  </div>
}
