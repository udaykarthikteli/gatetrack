'use client'
import {useCallback,useEffect,useState} from 'react'
import Link from 'next/link'
import {Timer,Flag,ChevronLeft,ChevronRight,Trophy,AlertTriangle,Send} from 'lucide-react'
import {supabase,card,inp} from '@/lib/supabase'
type Q={id:number,q_no:number,section:string,qtype:'MCQ'|'MSQ'|'NAT',marks:number,body:string,options:string[]|null,subject:string|null}
type Info={week_no:number,test_no:number,is_sunday:boolean,questions:number,next_sunday:string,admin:boolean,attempt:{id:string,submitted:boolean,score:number,total:number}|null}
type Res={score:number,total:number,correct:number,wrong:number,skipped:number}
const LET='ABCDEF'
const hms=(s:number)=>[Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(x=>String(x).padStart(2,'0')).join(':')
export default function Mock(){
  const [info,setInfo]=useState<Info|null>(null),[err,setErr]=useState(''),[busy,setBusy]=useState(false),[pt,setPt]=useState('1')
  const [att,setAtt]=useState<string|null>(null),[qs,setQs]=useState<Q[]>([]),[end,setEnd]=useState(0),[left,setLeft]=useState(0),[cur,setCur]=useState(0)
  const [ans,setAns]=useState<Record<number,string>>({}),[mark,setMark]=useState<Record<number,boolean>>({}),[seen,setSeen]=useState<Record<number,boolean>>({})
  const [res,setRes]=useState<Res|null>(null),[rev,setRev]=useState<any[]|null>(null),[an,setAn]=useState<any>(null),[errs,setErrs]=useState(0)
  const loadInfo=useCallback(()=>{supabase.rpc('mock_info').then(({data,error})=>{if(error)setErr(error.message);else setInfo(data)})},[])
  useEffect(()=>{loadInfo()},[loadInfo])
  useEffect(()=>{supabase.from('error_notes').select('id',{count:'exact',head:true}).eq('reviewed',false).then(({count})=>setErrs(count||0))},[])
  useEffect(()=>{const id=att||(info?.attempt?.submitted?info.attempt.id:null);if(!id||!(res||info?.attempt?.submitted))return;supabase.rpc('mock_analytics',{p_attempt:id}).then(({data})=>{if(data)setAn(data)})},[res,info,att])
  async function open(id:string){
    const {data,error}=await supabase.rpc('mock_paper',{p_attempt:id});if(error)return setErr(error.message)
    const e=Date.parse(data.started_at)+180*60000-(Date.now()-Date.parse(data.server_now))
    setQs(data.questions);setEnd(e);setLeft(Math.max(0,Math.round((e-Date.now())/1000)))
    try{const s=JSON.parse(localStorage.getItem('gt-mock-'+id)||'{}');setAns(s.ans||{});setMark(s.mark||{})}catch{}
    setAtt(id);setCur(0)
  }
  async function start(test?:number){setBusy(true);setErr('');const {data,error}=await supabase.rpc('mock_start',test?{p_test:test}:{});setBusy(false);if(error)return setErr(error.message);open(data.id)}
  async function loadReview(id:string){const r=await supabase.rpc('mock_review',{p_attempt:id});if(r.error)setErr(r.error.message);else setRev(r.data)}
  const submit=useCallback(async()=>{
    if(!att)return;setBusy(true)
    const {data,error}=await supabase.rpc('mock_submit',{p_attempt:att,p_answers:ans});setBusy(false)
    if(error)return setErr(error.message)
    localStorage.removeItem('gt-mock-'+att);setRes(data);loadInfo();loadReview(att);supabase.rpc('save_mock_errors',{p_attempt:att}).then(()=>{})
  },[att,ans,loadInfo])
  useEffect(()=>{if(!att||res)return;const t=setInterval(()=>{const l=Math.max(0,Math.round((end-Date.now())/1000));setLeft(l);if(l===0){clearInterval(t);submit()}},500);return()=>clearInterval(t)},[att,res,end,submit])
  useEffect(()=>{if(att&&!res)localStorage.setItem('gt-mock-'+att,JSON.stringify({ans,mark}))},[att,res,ans,mark])
  useEffect(()=>{if(qs[cur])setSeen(s=>({...s,[qs[cur].id]:true}))},[cur,qs])
  if(!info)return <p className="text-zinc-500">{err||'Loading…'}</p>
  const done=res||(info.attempt?.submitted&&!att?{score:info.attempt.score,total:info.attempt.total}:null)
  if(done)return <div className="space-y-4">
    <h1 className="glow-text w-fit text-3xl font-extrabold">Mock #{info.test_no} result</h1>
    <div className={card+' text-center'}><p className="text-5xl font-extrabold">{done.score}<span className="text-xl text-zinc-500"> / {done.total}</span></p>
      {res&&<p className="mt-2 text-sm text-zinc-400">{res.correct} correct · {res.wrong} wrong · {res.skipped} skipped</p>}
      <Link href="/leaderboard" className="mt-3 inline-flex items-center gap-2 text-cyan-300"><Trophy size={16}/>See leaderboard</Link></div>
    {an&&<div className={card+' space-y-3'}><p className="font-semibold">Mock analytics</p>
      <p className="text-sm text-zinc-300">You scored <b>{an.score}</b> · average <b>{an.avg_score}</b> · top <b>{an.top_score}</b> · rank <b>#{an.rank}</b> of {an.takers}</p>
      {an.subjects?.map((s:any)=>{const pm=Math.max(0,s.mine/s.possible*100),pa=Math.max(0,s.avg/s.possible*100);return <div key={s.subject} className="space-y-1"><div className="flex justify-between text-xs"><span>{s.subject}</span><span className="text-zinc-400">{s.mine}/{s.possible} · avg {s.avg}</span></div><div className="h-2 rounded-full bg-white/10"><div className="h-2 rounded-full bg-cyan-400" style={{width:pm+'%'}}/></div><div className="h-1.5 rounded-full bg-white/10"><div className="h-1.5 rounded-full bg-fuchsia-500/70" style={{width:pa+'%'}}/></div></div>})}
      <p className="text-xs text-zinc-500">Cyan: you. Pink: the average of everyone who took this paper. Weakest: {[...(an.subjects||[])].sort((x:any,y:any)=>x.mine/x.possible-y.mine/y.possible).slice(0,3).map((s:any)=>s.subject).join(', ')||'–'}</p>
      <Link href="/revision?tab=errors" className="text-sm text-cyan-300">Review your mistakes in the error notebook →</Link></div>}
    {!rev&&info.attempt&&<button onClick={()=>loadReview(info.attempt!.id)} className={card+' w-full text-cyan-300'}>Review answers and solutions</button>}
    {rev?.map(r=><div key={r.q_no} className={card+' space-y-2'}>
      <p className="text-xs text-zinc-400">Q{r.q_no} · {r.section==='GA'?'General Aptitude':'Core'} · {r.qtype} · {r.marks} mark{r.marks>1?'s':''} · <b className={Number(r.earned)>0?'text-emerald-300':Number(r.earned)<0?'text-red-300':''}>{Number(r.earned)>0?'+':''}{r.earned}</b></p>
      <p className="whitespace-pre-wrap">{r.body}</p>
      {r.options&&<ul className="text-sm text-zinc-300">{r.options.map((o:string,i:number)=><li key={i} className={r.answer.split(',').includes(LET[i])?'text-emerald-300':(r.your||'').split(',').includes(LET[i])?'text-red-300':''}>{LET[i]}. {o}</li>)}</ul>}
      <p className="text-sm">Your answer: <b>{r.your||'—'}</b> · Correct: <b className="text-emerald-300">{r.answer}</b></p>
      {r.solution&&<p className="text-sm text-zinc-400">{r.solution}</p>}</div>)}
  </div>
  if(att&&qs.length){
    const q=qs[cur],answered=Object.keys(ans).length
    const setA=(v:string)=>setAns(a=>{const n={...a};if(v)n[q.id]=v;else delete n[q.id];return n})
    const msq=(l:string)=>{const s=new Set((ans[q.id]||'').split(',').filter(Boolean));if(s.has(l))s.delete(l);else s.add(l);setA([...s].sort().join(','))}
    const next=()=>setCur(c=>Math.min(c+1,qs.length-1))
    const btn='rounded-xl border border-white/10 px-3 py-2 text-sm hover:border-cyan-400/60'
    return <div className="space-y-4">
      <div className={card+' sticky top-2 z-20 flex items-center justify-between !bg-black/80'}>
        <span className={`flex items-center gap-2 font-mono text-xl ${left<600?'text-red-300':'text-cyan-300'}`}><Timer size={18}/>{hms(left)}</span>
        <span className="text-xs text-zinc-400">{answered}/{qs.length} answered</span>
        <button disabled={busy} onClick={()=>{if(confirm(`Submit the test? ${answered} answered, ${qs.length-answered} unanswered. You cannot retake it.`))submit()}} className="flex items-center gap-1 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-3 py-1.5 text-sm font-semibold text-white"><Send size={14}/>Submit</button></div>
      {err&&<p className="text-sm text-red-400">{err}</p>}
      <div className="flex flex-wrap gap-1.5">{qs.map((x,i)=><button key={x.id} onClick={()=>setCur(i)} className={`h-8 w-8 rounded-lg text-xs font-medium ${i===cur?'ring-2 ring-cyan-400 ':''}${mark[x.id]?'bg-purple-500/60':ans[x.id]?'bg-emerald-500/50':seen[x.id]?'bg-red-500/30':'bg-white/10'}`}>{x.q_no}</button>)}</div>
      <div className={card+' space-y-3'}>
        <p className="text-xs text-zinc-400">Q{q.q_no} · {q.section==='GA'?'General Aptitude':'Core'} · {q.qtype} · {q.marks} mark{q.marks>1?'s':''}{q.qtype==='MCQ'&&` · −${q.marks===1?'1/3':'2/3'} for wrong`}</p>
        <p className="whitespace-pre-wrap">{q.body}</p>
        {q.qtype==='NAT'?<input className={inp+' max-w-xs'} inputMode="decimal" placeholder="Type your numerical answer" value={ans[q.id]||''} onChange={e=>setA(e.target.value)}/>
        :<div className="space-y-2">{q.options?.map((o,i)=>{const on=q.qtype==='MCQ'?ans[q.id]===LET[i]:(ans[q.id]||'').split(',').includes(LET[i])
          return <button key={i} onClick={()=>q.qtype==='MCQ'?setA(on?'':LET[i]):msq(LET[i])} className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left text-sm transition ${on?'border-cyan-400 bg-cyan-400/10':'border-white/10 hover:border-cyan-400/50'}`}><b>{LET[i]}</b><span>{o}</span></button>})}</div>}
        <div className="flex flex-wrap gap-2">
          <button className={btn} disabled={cur===0} onClick={()=>setCur(c=>c-1)}><ChevronLeft size={14} className="inline"/>Prev</button>
          <button className={btn} onClick={()=>{setMark(m=>({...m,[q.id]:false}));next()}}>Save &amp; Next<ChevronRight size={14} className="inline"/></button>
          <button className={btn} onClick={()=>{setMark(m=>({...m,[q.id]:true}));next()}}><Flag size={14} className="mr-1 inline"/>Mark for review</button>
          <button className={btn} onClick={()=>setA('')}>Clear</button></div></div>
      <p className="text-xs text-zinc-500">Green: answered · Purple: marked for review · Red: seen, not answered. Your answers are saved on this device if you refresh. Marked questions with an answer still count.</p>
    </div>}
  const a=info.attempt
  return <div className="space-y-4">
    <h1 className="glow-text w-fit text-3xl font-extrabold">Sunday Mega Mock</h1>
    <div className={card+' space-y-3'}>
      <p className="text-xl font-bold">Mega Mock #{info.test_no}</p>
      <ul className="list-inside list-disc text-sm text-zinc-300"><li>GATE pattern: 65 questions · 100 marks · 180 minutes</li><li>General Aptitude 10 (5 × 1 mark + 5 × 2 marks), Core 55 (25 × 1 + 30 × 2)</li>
        <li>MCQ: −1/3 for a wrong 1-mark and −2/3 for a wrong 2-mark answer</li><li>MSQ and NAT: no negative marking, no partial credit</li><li>One attempt per Sunday. The timer keeps running if you close the page.</li></ul>
      {errs>0&&<Link href="/revision?tab=errors" className="block rounded-lg bg-amber-400/10 p-2 text-sm text-amber-200">📓 You have {errs} unreviewed mistake{errs>1?'s':''} in your error notebook. Review them before the mock →</Link>}
      {info.questions>0&&info.questions<65&&<p className="flex items-center gap-2 rounded-lg bg-amber-400/10 p-2 text-sm text-amber-200"><AlertTriangle size={16}/>This paper currently has {info.questions} of 65 questions, so it is a sample.</p>}
      {info.questions===0&&<p className="text-sm text-zinc-400">This week&apos;s paper has not been uploaded yet.</p>}
      {a&&!a.submitted&&info.is_sunday?<button onClick={()=>open(a.id)} className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 py-2.5 font-semibold text-white">Resume test</button>
      :info.is_sunday&&info.questions>0?<button disabled={busy} onClick={()=>start()} className="w-full rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 py-2.5 font-semibold text-white shadow-[0_0_24px_rgba(99,102,241,0.5)]">Start Mega Mock (3 hours)</button>
      :<p className="text-sm text-cyan-300">Next Mega Mock: {new Date(info.next_sunday+'T00:00:00').toDateString()}</p>}
      {err&&<p className="text-sm text-red-400">{err}</p>}</div>
    {info.admin&&<div className={card+' flex items-center gap-2'}><span className="text-sm text-zinc-400">Admin preview of test no.</span><input className={inp+' !w-20'} type="number" min={1} max={52} value={pt} onChange={e=>setPt(e.target.value)}/><button onClick={()=>start(+pt)} className="rounded-xl border border-white/10 px-3 py-2 text-sm text-cyan-300">Preview</button><Link href="/admin" className="ml-auto text-sm text-cyan-300">Admin →</Link></div>}
  </div>
}
