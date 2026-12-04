'use client'
import {useCallback,useEffect,useState} from 'react'
import {Copy,Share2,UserPlus,Check,X,Flame,Clock,Trash2,UserRound} from 'lucide-react'
import {BarChart,Bar,XAxis,Tooltip,ResponsiveContainer} from 'recharts'
import {supabase,card,inp} from '@/lib/supabase'
import {BADGES,KEYS,BadgeIcon} from '@/components/Badges'
import {accentRGB} from '@/lib/accent'
import Duels from '@/components/Duels'
import Squads from '@/components/Squads'
import HallOfFame from '@/components/HallOfFame'
import {levelOf} from '@/lib/levels'
import {ACH,AchIcon} from '@/components/Achievements'
type F={id:string,name:string,streak:number,hours:number,week_rank:number|null,all_rank:number|null,badges:string[]}
type D={code:string,friends:F[],incoming:{id:string,name:string}[],outgoing:number,mine:string[],holders:{badge:string,name:string,me:boolean}[]}
const PLAN:Record<number,string>={1:'1 Month',2:'2 Months',5:'5 Months',12:'1 Year'}
export default function Friends(){
  const [live,setLive]=useState<string[]>([]),[xp,setXp]=useState<Record<string,number>>({}),[ach,setAch]=useState<string[]>([]),[d,setD]=useState<D|null>(null),[err,setErr]=useState(''),[msg,setMsg]=useState(''),[code,setCode]=useState(''),[prof,setProf]=useState<any>(null),[pid,setPid]=useState('')
  const load=useCallback(async()=>{await supabase.rpc('my_friend_code');const {data,error}=await supabase.rpc('friends_list');if(error)setErr(error.message);else setD(data);const x=await supabase.rpc('friends_xp');if(x.data)setXp(x.data);const lv=await supabase.rpc('friends_live');setLive(lv.data||[])},[])
  useEffect(()=>{load();const c=new URLSearchParams(location.search).get('add');if(c)setCode(c.toUpperCase())},[load])
  useEffect(()=>{const t=setInterval(()=>{supabase.rpc('friends_live').then(({data})=>{if(data)setLive(data)})},30000);return()=>clearInterval(t)},[])
  async function add(){setErr('');setMsg('');const {data,error}=await supabase.rpc('friend_request',{p_code:code});if(error)return setErr(error.message);setMsg(data);setCode('');load()}
  async function respond(id:string,ok:boolean){await supabase.rpc('friend_respond',{p_id:id,p_accept:ok});load()}
  async function view(id:string){setErr('');const {data,error}=await supabase.rpc('friend_profile',{p_user:id});if(error)return setErr(error.message);setProf(data);setPid(id);const ex=await supabase.rpc('friend_extras',{p_user:id});setAch(ex.data?.achievements||[]);if(ex.data)setXp(x=>({...x,[id]:ex.data.xp}))}
  async function viewMe(){const {data:{user}}=await supabase.auth.getUser();view(user!.id)}
  async function remove(){if(!confirm('Remove this friend?'))return;await supabase.rpc('friend_remove',{p_user:pid});setProf(null);load()}
  async function nudge(id:string,kind:string){setErr('');setMsg('');const {error}=await supabase.rpc('nudge_send',{p_to:id,p_kind:kind});if(error)return setErr(error.message);setMsg('Nudge sent 🎉')}
  const link=d?`${location.origin}/friends?add=${d.code}`:''
  const share=()=>{if(!d)return;const t=`Add me on GATETrack! My friend code: ${d.code}`;if(navigator.share)navigator.share({title:'GATETrack',text:t,url:link}).catch(()=>{});else{navigator.clipboard.writeText(`${t} ${link}`);setMsg('Invite link copied ✓')}}
  if(!d)return <p className="text-zinc-500">{err||'Loading…'}</p>
  return <div className="space-y-5">
    <h1 className="glow-text flex w-fit items-center gap-2 text-3xl font-extrabold"><UserRound className="text-cyan-300"/>Friends</h1>
    {err&&<p className="text-sm text-red-400">{err}</p>}{msg&&<p className="text-sm text-emerald-300">{msg}</p>}
    <div className={card+' space-y-3'}>
      <div className="flex items-center justify-between"><p className="font-semibold">Weekly badges</p><button onClick={viewMe} className="text-sm text-cyan-300">View my profile →</button></div>
      <div className="grid gap-2 sm:grid-cols-3">{KEYS.map(k=>{const b=BADGES[k],on=d.mine.includes(k),h=d.holders.filter(x=>x.badge===k)
        return <div key={k} className="flex items-center gap-3 rounded-xl border border-white/10 p-3"><BadgeIcon id={k} on={on}/>
          <div className="min-w-0"><p className="truncate text-sm font-medium">{b.name}</p><p className="text-xs text-zinc-400">{b.desc}</p>
            <p className="mt-1 text-xs text-cyan-300">{h.length?h.map(x=>x.me?'You':x.name).join(', '):'Not awarded yet'}</p></div></div>})}</div>
      <p className="text-xs text-zinc-500">Badges go to last week&apos;s winners (Sunday to Saturday, IST) and change every week. Names show only for people who turned on name sharing in Leaderboard.</p></div>
    <div className={card+' space-y-3'}>
      <p className="font-semibold">Invite friends</p>
      <div className="flex flex-wrap items-center gap-2"><span className="rounded-xl border border-cyan-400/50 bg-cyan-400/10 px-3 py-2 font-mono text-lg tracking-widest text-cyan-200">{d.code}</span>
        <button onClick={()=>{navigator.clipboard.writeText(d.code);setMsg('Code copied ✓')}} className="flex items-center gap-1 rounded-xl border border-white/10 px-3 py-2 text-sm"><Copy size={14}/>Copy</button>
        <button onClick={share} className="flex items-center gap-1 rounded-xl border border-white/10 px-3 py-2 text-sm"><Share2 size={14}/>Share link</button></div>
      <div className="flex gap-2"><input className={inp} placeholder="Enter a friend's code" value={code} onChange={e=>setCode(e.target.value)} maxLength={12}/>
        <button onClick={add} disabled={!code.trim()} className="flex items-center gap-1 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-4 text-sm font-semibold text-white disabled:opacity-50"><UserPlus size={16}/>Add</button></div>
      <p className="text-xs text-zinc-500">Friends need to accept your request. Once you are friends you can see each other&apos;s streak, study hours, plan progress, mock scores and ranks. Your notes stay private.{d.outgoing>0&&` ${d.outgoing} request(s) waiting for a reply.`}</p></div>
    {d.incoming.length>0&&<div className={card+' space-y-2'}><p className="font-semibold">Friend requests</p>{d.incoming.map(r=><div key={r.id} className="flex items-center justify-between"><span>{r.name}</span>
      <span className="flex gap-2"><button onClick={()=>respond(r.id,true)} className="rounded-lg bg-emerald-500/20 p-2 text-emerald-300" aria-label="Accept"><Check size={16}/></button><button onClick={()=>respond(r.id,false)} className="rounded-lg bg-red-500/20 p-2 text-red-300" aria-label="Decline"><X size={16}/></button></span></div>)}</div>}
    <Duels friends={d.friends.map(f=>({id:f.id,name:f.name}))}/>
    <Squads/>
    <HallOfFame/>
    <div className="space-y-2"><p className="font-semibold">Your friends ({d.friends.length})</p>
      {d.friends.length===0&&<p className={card+' text-sm text-zinc-400'}>No friends yet. Share your code to get started.</p>}
      {d.friends.map(f=><div key={f.id} className={card+' flex flex-wrap items-center gap-3 !p-3'}>
        <div className="min-w-0 flex-1"><p className="flex items-center gap-2 truncate font-medium">{live.includes(f.id)&&<span title="Studying now" className="inline-block h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]"/>}{f.name}<span className="rounded bg-white/10 px-1.5 text-[10px] text-cyan-300">{levelOf(xp[f.id]||0).name}</span>{f.badges.map(b=><BadgeIcon key={b} id={b} size={11}/>)}</p>
          <p className="text-xs text-zinc-400"><Flame size={12} className="mr-1 inline text-orange-300"/>{f.streak}d streak · <Clock size={12} className="mx-1 inline text-cyan-300"/>{f.hours}h · Week {f.week_rank?`#${f.week_rank}`:'–'} · All-time {f.all_rank?`#${f.all_rank}`:'–'}</p></div>
        <span className="flex gap-1">{['fire','muscle','wave'].map(k=><button key={k} onClick={()=>nudge(f.id,k)} aria-label={'Nudge '+k} className="rounded-lg border border-white/10 px-2 py-1 text-sm">{k==='fire'?'🔥':k==='muscle'?'💪':'👋'}</button>)}</span>
        <button onClick={()=>view(f.id)} className="rounded-xl border border-white/10 px-3 py-1.5 text-sm text-cyan-300">View profile</button></div>)}</div>
    {prof&&<div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm" onClick={()=>setProf(null)}>
      <div className={card+' max-h-[90vh] w-full max-w-md space-y-4 overflow-y-auto !bg-[#0b0d1a]'} onClick={e=>e.stopPropagation()}>
        <div className="flex items-center justify-between"><h2 className="glow-text text-2xl font-extrabold">{prof.me?'My profile':prof.name}</h2><button onClick={()=>setProf(null)} aria-label="Close"><X/></button></div>
        <div className="flex flex-wrap gap-3">{KEYS.map(k=>{const on=prof.badges.includes(k);return <div key={k} className="flex items-center gap-2 text-xs"><BadgeIcon id={k} on={on}/><span className={on?'':'text-zinc-500'}>{BADGES[k].name}</span></div>})}</div>
        <div><p className="text-sm text-cyan-300">Level {levelOf(xp[pid]||0).n} · {levelOf(xp[pid]||0).name} · {xp[pid]||0} XP</p><div className="mt-2 flex flex-wrap gap-2">{Object.keys(ACH).map(k=><AchIcon key={k} id={k} on={ach.includes(k)} size={14}/>)}</div></div>
        <div className="grid grid-cols-2 gap-2 text-center">{[['Streak',`${prof.streak} days`],['Study hours',prof.hours],['Full days done',prof.days_completed],['Week / All-time rank',`${prof.week_rank?'#'+prof.week_rank:'–'} / ${prof.all_rank?'#'+prof.all_rank:'–'}`]].map(([l,v])=><div key={l as string} className="rounded-xl bg-white/5 p-3"><p className="text-lg font-bold">{v}</p><p className="text-xs text-zinc-400">{l}</p></div>)}</div>
        {prof.plan_total?<div><p className="mb-1 text-sm text-zinc-300">{PLAN[prof.plan_months]} plan · day {prof.plan_day}/{prof.plan_total} · {prof.topics_done} topics done</p>
          <div className="h-2 rounded-full bg-white/10"><div className="h-2 rounded-full bg-cyan-400" style={{width:Math.min(100,prof.topics_done/prof.plan_total*100)+'%'}}/></div></div>:<p className="text-sm text-zinc-500">No study plan chosen yet.</p>}
        <div className="h-32"><ResponsiveContainer><BarChart data={prof.week}><XAxis dataKey="d" fontSize={10} stroke="#71717a"/><Tooltip cursor={{fill:'rgba(255,255,255,.05)'}} contentStyle={{background:'#0b0d1a',border:'1px solid rgba(255,255,255,.2)',borderRadius:12}}/><Bar dataKey="min" fill={`rgb(${accentRGB()})`} radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div>
        <p className="text-xs text-zinc-500">Minutes studied, last 7 days</p>
        <div><p className="mb-1 text-sm font-medium">Recent mega mocks</p>{prof.mocks.length===0?<p className="text-sm text-zinc-500">No mocks taken yet.</p>:prof.mocks.map((m:any,i:number)=><p key={i} className="text-sm text-zinc-300">Mock #{m.test}: <b>{m.score}</b> / {m.total}</p>)}</div>
        {!prof.me&&<button onClick={remove} className="flex items-center gap-1 text-sm text-red-300"><Trash2 size={14}/>Remove friend</button>}
      </div></div>}
  </div>
}
