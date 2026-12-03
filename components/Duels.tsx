'use client'
import {useCallback,useEffect,useState} from 'react'
import {Swords,Check,X} from 'lucide-react'
import {supabase,card,inp} from '@/lib/supabase'
type Cur={id:string,status:string,mine:boolean,opp_id:string,opp:string,my_min:number,their_min:number}
type DL={week_no:number,current:Cur[],past:{week_no:number,opp:string,my_min:number,their_min:number}[],record:{won:number,lost:number,drawn:number}}
const hm=(m:number)=>`${Math.floor(m/60)}h ${m%60}m`
const wk=(w:number)=>new Date(2026,11,6+7*w).toLocaleDateString(undefined,{day:'numeric',month:'short'})
export default function Duels({friends}:{friends:{id:string,name:string}[]}){
  const [d,setD]=useState<DL|null>(null),[pick,setPick]=useState(''),[err,setErr]=useState('')
  const load=useCallback(async()=>{const {data,error}=await supabase.rpc('duels_list');if(error)setErr(error.message);else setD(data)},[])
  useEffect(()=>{load()},[load])
  const free=friends.filter(f=>!d?.current.some(c=>c.opp_id===f.id))
  async function challenge(){setErr('');const {error}=await supabase.rpc('duel_challenge',{p_friend:pick});if(error)return setErr(error.message);setPick('');load()}
  async function respond(id:string,ok:boolean){await supabase.rpc('duel_respond',{p_id:id,p_accept:ok});load()}
  if(!d)return null
  return <div className={card+' space-y-3'}>
    <div className="flex items-center justify-between"><p className="flex items-center gap-2 font-semibold"><Swords size={18} className="text-cyan-300"/>Weekly duels</p>
      <span className="text-xs text-zinc-400">W {d.record.won} · L {d.record.lost} · D {d.record.drawn}</span></div>
    <p className="text-xs text-zinc-500">Most study minutes this week (Sunday to Saturday) wins. The result is decided when the week ends on Sunday.</p>
    {err&&<p className="text-sm text-red-400">{err}</p>}
    {d.current.map(c=>{const t=Math.max(c.my_min+c.their_min,1),lead=c.my_min>c.their_min?'You are ahead':c.my_min<c.their_min?`${c.opp} is ahead`:'Dead level'
      return <div key={c.id} className="space-y-1 rounded-xl border border-white/10 p-3">
        <div className="flex items-center justify-between text-sm"><b>You vs {c.opp}</b>
          {c.status==='pending'?(c.mine?<span className="text-xs text-zinc-400">Waiting for a reply</span>:<span className="flex gap-2"><button onClick={()=>respond(c.id,true)} aria-label="Accept duel" className="rounded-lg bg-emerald-500/20 p-1.5 text-emerald-300"><Check size={14}/></button><button onClick={()=>respond(c.id,false)} aria-label="Decline duel" className="rounded-lg bg-red-500/20 p-1.5 text-red-300"><X size={14}/></button></span>):<span className="text-xs text-cyan-300">{lead}</span>}</div>
        {c.status==='active'&&<><div className="flex h-3 overflow-hidden rounded-full bg-white/10"><div className="bg-cyan-400 transition-all" style={{width:c.my_min/t*100+'%'}}/><div className="bg-fuchsia-500 transition-all" style={{width:c.their_min/t*100+'%'}}/></div>
          <div className="flex justify-between text-xs text-zinc-400"><span>You {hm(c.my_min)}</span><span>{c.opp} {hm(c.their_min)}</span></div></>}</div>})}
    {friends.length>0&&free.length>0&&<div className="flex gap-2"><select className={inp} value={pick} onChange={e=>setPick(e.target.value)}><option value="">Challenge a friend…</option>{free.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select>
      <button disabled={!pick} onClick={challenge} className="rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-4 text-sm font-semibold text-white disabled:opacity-50">Duel</button></div>}
    {d.past.length>0&&<div className="space-y-1 border-t border-white/10 pt-2">{d.past.map((p,i)=>{const r=p.my_min>p.their_min?'Won':p.my_min<p.their_min?'Lost':'Draw'
      return <p key={i} className="flex justify-between text-xs text-zinc-400"><span>Week of {wk(p.week_no)} vs {p.opp}</span><span className={r==='Won'?'text-emerald-300':r==='Lost'?'text-red-300':''}>{r} · {hm(p.my_min)} to {hm(p.their_min)}</span></p>})}</div>}
  </div>
}
