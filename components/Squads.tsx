'use client'
import {useCallback,useEffect,useState} from 'react'
import {Shield,LogOut} from 'lucide-react'
import {supabase,card,inp} from '@/lib/supabase'
const hm=(m:number)=>`${Math.floor(m/60)}h ${m%60}m`
export default function Squads(){
  const [d,setD]=useState<any>(null),[name,setName]=useState(''),[code,setCode]=useState(''),[err,setErr]=useState(''),[msg,setMsg]=useState('')
  const load=useCallback(async()=>{const {data,error}=await supabase.rpc('squads_info');if(error)setErr(error.message);else setD(data)},[])
  useEffect(()=>{load()},[load])
  async function act(fn:string,args:object,ok:string){setErr('');setMsg('');const {error}=await supabase.rpc(fn,args);if(error)return setErr(error.message);setMsg(ok);setName('');setCode('');load()}
  if(!d)return null
  const m=d.mine,top=Math.max(1,...(m?.members||[]).map((x:any)=>x.week_min))
  return <div className={card+' space-y-3'}>
    <p className="flex items-center gap-2 font-semibold"><Shield size={18} className="text-cyan-300"/>Squads</p>
    {err&&<p className="text-sm text-red-400">{err}</p>}{msg&&<p className="text-sm text-emerald-300">{msg}</p>}
    {m?<><div className="flex items-center justify-between"><p className="text-lg font-bold">{m.name}</p><span className="rounded-lg border border-cyan-400/40 px-2 py-1 font-mono text-sm text-cyan-200">{m.code}</span></div>
      <p className="text-xs text-zinc-500">Share the code so friends can join (up to 12 members). Study minutes this week:</p>
      {m.members.map((x:any,i:number)=><div key={i}><div className="flex justify-between text-sm"><span className={x.me?'text-cyan-300':''}>{x.me?'You':x.name}</span><span className="text-zinc-400">{hm(x.week_min)}</span></div>
        <div className="h-1.5 rounded-full bg-white/10"><div className="h-1.5 rounded-full bg-cyan-400" style={{width:x.week_min/top*100+'%'}}/></div></div>)}
      <button onClick={()=>act('squad_leave',{},'You left the squad')} className="flex items-center gap-1 text-sm text-red-300"><LogOut size={14}/>Leave squad</button></>
    :<div className="grid gap-2 sm:grid-cols-2">
      <div className="flex gap-2"><input className={inp} placeholder="New squad name" maxLength={30} value={name} onChange={e=>setName(e.target.value)}/><button disabled={name.trim().length<2} onClick={()=>act('squad_create',{p_name:name},'Squad created')} className="rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-3 text-sm font-semibold text-white disabled:opacity-50">Create</button></div>
      <div className="flex gap-2"><input className={inp} placeholder="Squad code" maxLength={8} value={code} onChange={e=>setCode(e.target.value)}/><button disabled={!code.trim()} onClick={()=>act('squad_join',{p_code:code},'Joined the squad')} className="rounded-xl border border-white/10 px-3 text-sm text-cyan-300 disabled:opacity-50">Join</button></div></div>}
    {d.board.length>0&&<div className="space-y-1 border-t border-white/10 pt-2"><p className="text-xs text-zinc-400">Top squads this week</p>{d.board.map((b:any)=><p key={b.rank+b.name} className={`flex justify-between text-sm ${b.mine?'text-cyan-300':''}`}><span>#{b.rank} {b.name} <span className="text-xs text-zinc-500">({b.members})</span></span><span>{hm(b.total)}</span></p>)}</div>}
  </div>
}
