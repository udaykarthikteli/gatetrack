'use client'
import {useCallback,useEffect,useState} from 'react'
import {Trophy,ShieldCheck} from 'lucide-react'
import {supabase,card,inp} from '@/lib/supabase'
type Row={rank:number,name:string,points:number,tests:number,me:boolean}
type B={top:Row[],me:{rank:number,points:number,tests:number}|null,total:number}
const LIFT=[150,95,60],COL=['#facc15','#e5e7eb','#fb923c']
export default function Board(){
  const [scope,setScope]=useState<'week'|'all'>('week'),[b,setB]=useState<B|null>(null),[err,setErr]=useState(''),[name,setName]=useState(''),[share,setShare]=useState(false),[msg,setMsg]=useState('')
  const load=useCallback(async()=>{const {data,error}=await supabase.rpc('mock_board',{p_scope:scope});if(error)setErr(error.message);else{setErr('');setB(data)}},[scope])
  useEffect(()=>{load()},[load])
  useEffect(()=>{(async()=>{const {data:{user}}=await supabase.auth.getUser();const {data}=await supabase.from('leaderboard').select('display_name,share').eq('user_id',user!.id).maybeSingle()
    if(data){setName(data.display_name);setShare(data.share)}else setName((user?.user_metadata?.full_name||'Student').split(' ')[0])})()},[])
  async function save(){setMsg('');const {data:{user}}=await supabase.auth.getUser()
    const {error}=await supabase.from('leaderboard').upsert({user_id:user!.id,display_name:name.trim().slice(0,30)||'Student',share,updated_at:new Date().toISOString()})
    if(error)return setErr(error.message);setMsg('Saved ✓');load()}
  const t3=b?.top.slice(0,3)||[],rest=b?.top.slice(3)||[],order=[1,0,2].filter(i=>t3[i])
  const tab=(k:'week'|'all',l:string)=><button onClick={()=>setScope(k)} className={`flex-1 rounded-lg py-1.5 text-sm ${scope===k?'bg-cyan-500/20 text-cyan-300':'text-zinc-400'}`}>{l}</button>
  return <div className="space-y-5">
    <style>{`@keyframes rocket{0%,100%{transform:translateY(0) rotate(-45deg)}50%{transform:translateY(-16px) rotate(-45deg)}}`}</style>
    <h1 className="glow-text flex w-fit items-center gap-2 text-3xl font-extrabold"><Trophy className="text-cyan-300"/>Leaderboard</h1>
    <div className="flex gap-1 rounded-xl bg-white/5 p-1">{tab('week','This Sunday')}{tab('all','All-time marks')}</div>
    {err&&<p className="text-sm text-red-400">{err}</p>}
    {!b?<p className="text-zinc-500">Loading…</p>:b.top.length===0?<p className={card+' text-sm text-zinc-400'}>No mock scores yet. Mega Mocks open every Sunday, and ranks are based on the marks you score.</p>:<>
      <div className={card+' flex items-end justify-center gap-6 overflow-hidden !pt-8'} style={{minHeight:300}}>
        {order.map(i=>{const r=t3[i];return <div key={i} className="flex w-24 flex-col items-center text-center" style={{marginBottom:LIFT[i]-60}}>
          <span className="text-5xl" style={{animation:`rocket ${2+i*.4}s ease-in-out infinite`,filter:`drop-shadow(0 0 12px ${COL[i]})`}}>🚀</span>
          <span className="h-7 w-3 animate-pulse rounded-full bg-gradient-to-b from-orange-400 via-yellow-300 to-transparent"/>
          <b className="mt-1 text-lg" style={{color:COL[i]}}>#{r.rank}</b><p className={`w-full truncate text-sm ${r.me?'text-cyan-300':''}`}>{r.name}{r.me&&' (you)'}</p><p className="text-xs text-zinc-400">{r.points} marks</p></div>})}</div>
      {rest.length>0&&<div className="space-y-2">{rest.map(r=><div key={r.rank} className={card+' flex items-center gap-3 !p-3 '+(r.me?'!border-cyan-400/60':'')}>
        <span className="w-8 text-center font-bold text-zinc-300">{r.rank}</span><span className="min-w-0 flex-1 truncate">{r.name}{r.me&&<span className="ml-2 rounded bg-cyan-500/20 px-1.5 text-xs text-cyan-300">You</span>}</span><span className="text-sm text-cyan-300">{r.points} marks</span></div>)}</div>}
      {b.me&&b.me.rank>10&&<div className={card+' text-center'}><p className="text-sm text-zinc-400">Your rank</p><p className="text-3xl font-extrabold">#{b.me.rank} <span className="text-base font-normal text-zinc-400">of {b.total}</span></p><p className="text-sm text-cyan-300">{b.me.points} marks</p></div>}
      {!b.me&&<p className="text-sm text-zinc-500">Take a Sunday Mega Mock to get a rank.</p>}</>}
    <div className={card+' space-y-3'}>
      <p className="flex items-start gap-2 text-sm text-zinc-400"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-cyan-300"/>Ranks use only your Mega Mock marks. Others see your name only if you turn sharing on, otherwise you appear as Anonymous.</p>
      <div className="grid gap-2 sm:grid-cols-2"><input className={inp} placeholder="Display name" maxLength={30} value={name} onChange={e=>setName(e.target.value)}/>
        <label className="flex cursor-pointer items-center gap-3 text-sm"><button type="button" role="switch" aria-checked={share} onClick={()=>setShare(!share)} className={`h-6 w-11 rounded-full p-0.5 transition ${share?'bg-cyan-500':'bg-white/15'}`}><span className={`block h-5 w-5 rounded-full bg-white transition ${share?'translate-x-5':''}`}/></button>Show my name</label></div>
      <button onClick={save} className="rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-4 py-2 text-sm font-semibold text-white">Save</button>{msg&&<span className="ml-3 text-sm text-emerald-300">{msg}</span>}</div>
  </div>
}
