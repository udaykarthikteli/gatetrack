'use client'
import {useCallback,useEffect,useState} from 'react'
import {Trophy,Flame,Clock,ShieldCheck} from 'lucide-react'
import {supabase,card,inp} from '@/lib/supabase'
import {stats} from '@/lib/stats'
type L={user_id:string,display_name:string,share:boolean,group_code:string|null,total_seconds:number,streak:number,sessions_done:number}
const cols='study_date,session_idx,done,seconds'
export default function Board(){
  const [me,setMe]=useState(''),[list,setList]=useState<L[]>([]),[loading,setLoading]=useState(true),[err,setErr]=useState(''),[msg,setMsg]=useState('')
  const [name,setName]=useState(''),[code,setCode]=useState(''),[share,setShare]=useState(false),[sort,setSort]=useState<'hours'|'streak'>('hours')
  const load=useCallback(async()=>{
    const {data:{user}}=await supabase.auth.getUser();if(!user)return;setMe(user.id)
    const {data:rows}=await supabase.from('session_progress').select(cols)
    await supabase.from('leaderboard').update({...stats(rows||[]),updated_at:new Date().toISOString()}).eq('user_id',user.id)
    const {data,error}=await supabase.from('leaderboard').select('*')
    if(error)setErr(error.message)
    const mine=(data||[]).find((x:L)=>x.user_id===user.id)
    if(mine){setName(mine.display_name);setCode(mine.group_code||'');setShare(mine.share)}else setName((user.user_metadata?.full_name||'Student').split(' ')[0])
    setList(data||[]);setLoading(false)
  },[])
  useEffect(()=>{load()},[load])
  async function save(){
    setMsg('');setErr('')
    const {data:{user}}=await supabase.auth.getUser()
    const {data:rows}=await supabase.from('session_progress').select(cols)
    const {error}=await supabase.from('leaderboard').upsert({user_id:user!.id,display_name:name.trim().slice(0,30)||'Student',group_code:code.trim().toLowerCase().slice(0,40)||null,share,...stats(rows||[]),updated_at:new Date().toISOString()})
    if(error)return setErr(error.message)
    setMsg('Saved ✓');load()
  }
  const rows=list.filter(x=>x.user_id===me||x.share).sort((a,b)=>sort==='hours'?b.total_seconds-a.total_seconds:(b.streak-a.streak)||(b.total_seconds-a.total_seconds))
  const tab=(k:'hours'|'streak',l:string)=><button onClick={()=>setSort(k)} className={`flex-1 rounded-lg py-1.5 text-sm ${sort===k?'bg-cyan-500/20 text-cyan-300':'text-zinc-400'}`}>{l}</button>
  return <div className="space-y-5">
    <h1 className="glow-text flex w-fit items-center gap-2 text-3xl font-extrabold"><Trophy className="text-cyan-300"/>Leaderboard</h1>
    <div className={card+' space-y-3'}>
      <p className="flex items-start gap-2 text-sm text-zinc-400"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-cyan-300"/>Private by default. Only friends who enter the same group code <b className="text-zinc-200">and</b> turn sharing on can see your name, study hours and streak. Notes and everything else stay private. Treat the group code like a password.</p>
      <div className="grid gap-2 sm:grid-cols-2"><input className={inp} placeholder="Display name" maxLength={30} value={name} onChange={e=>setName(e.target.value)}/><input className={inp} placeholder="Group code, e.g. gate27-squad-x7k" maxLength={40} value={code} onChange={e=>setCode(e.target.value)}/></div>
      <div className="flex items-center justify-between"><label className="flex cursor-pointer items-center gap-3 text-sm"><button type="button" role="switch" aria-checked={share} onClick={()=>setShare(!share)} className={`h-6 w-11 rounded-full p-0.5 transition ${share?'bg-cyan-500 shadow-[0_0_14px_rgb(var(--c400)_/_0.6)]':'bg-white/15'}`}><span className={`block h-5 w-5 rounded-full bg-white transition ${share?'translate-x-5':''}`}/></button>Share my stats with my group</label>
        <button onClick={save} className="rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-4 py-2 text-sm font-semibold text-white">Save</button></div>
      {msg&&<p className="text-sm text-emerald-300">{msg}</p>}{err&&<p className="text-sm text-red-400">{err}</p>}</div>
    <div className="flex gap-1 rounded-xl bg-white/5 p-1">{tab('hours','Most hours')}{tab('streak','Longest streak')}</div>
    {loading?<p className="text-zinc-500">Loading…</p>:rows.length===0?<p className="text-sm text-zinc-500">Save your settings above to join the board.</p>:
    <ol className="space-y-2">{rows.map((x,i)=><li key={x.user_id} className={card+' flex items-center gap-3 !p-3 '+(x.user_id===me?'!border-cyan-400/60':'')}>
      <span className="w-8 text-center text-xl">{['🥇','🥈','🥉'][i]||i+1}</span>
      <div className="min-w-0 flex-1"><p className="truncate font-medium">{x.display_name}{x.user_id===me&&<span className="ml-2 rounded bg-cyan-500/20 px-1.5 text-xs text-cyan-300">You</span>}</p></div>
      <span className="flex items-center gap-1 text-sm text-cyan-300"><Clock size={14}/>{(x.total_seconds/3600).toFixed(1)}h</span>
      <span className="flex items-center gap-1 text-sm text-orange-300"><Flame size={14}/>{x.streak}d</span></li>)}</ol>}
    {rows.length===1&&!loading&&<p className="text-sm text-zinc-500">Share your group code with friends so they can join the same board.</p>}
  </div>
}
