'use client'
import {useEffect,useState} from 'react'
import {Palette,LogOut,Check,User,CalendarRange} from 'lucide-react'
import PlanPicker from '@/components/PlanPicker'
import {InstallCard} from '@/components/PWA'
import {PLANS} from '@/lib/schedule'
import {supabase,card} from '@/lib/supabase'
import {ACCENTS,getAccent,setAccent} from '@/lib/accent'
export default function Settings(){
  const [a,setA]=useState('cyan'),[email,setEmail]=useState(''),[prof,setProf]=useState<{paper:string|null,plan_months:number|null,plan_start:string|null}|null>(null),[err,setErr]=useState(''),[busy,setBusy]=useState(false)
  useEffect(()=>{setA(getAccent());supabase.auth.getUser().then(async({data})=>{setEmail(data.user?.email||'');const {data:p}=await supabase.from('profiles').select('paper,plan_months,plan_start').eq('id',data.user!.id).maybeSingle();setProf(p)})},[])
  const pick=(id:string)=>{setAccent(id);setA(id)}
  async function change(m:number,start:string){setBusy(true);setErr('');const {data:{user}}=await supabase.auth.getUser();const {error}=await supabase.from('profiles').upsert({id:user!.id,plan_months:m,plan_start:start});if(error){setBusy(false);return setErr(error.message)};location.href='/'}
  return <div className="space-y-5">
    <h1 className="glow-text w-fit text-3xl font-extrabold">Settings</h1>
    <div className={card}><p className="mb-3 flex items-center gap-2 font-semibold"><Palette size={18} className="text-cyan-300"/>Accent colour</p>
      <div className="grid grid-cols-3 gap-3">{ACCENTS.map(x=><button key={x.id} onClick={()=>pick(x.id)} aria-pressed={a===x.id} className="relative rounded-2xl border p-4 text-sm font-medium transition"
        style={{borderColor:a===x.id?x.c:'rgba(255,255,255,.1)',boxShadow:a===x.id?`0 0 24px ${x.c}88`:'none',background:`linear-gradient(135deg,${x.c}33,${x.c2}22)`}}>
        <span className="mx-auto mb-2 block h-8 w-8 rounded-full" style={{background:`linear-gradient(135deg,${x.c},${x.c2})`,boxShadow:`0 0 14px ${x.c}`}}/>{x.name}
        {a===x.id&&<Check size={14} className="absolute right-2 top-2"/>}</button>)}</div>
      <p className="mt-3 text-xs text-zinc-500">Saved on this device. Set it on each device you use.</p></div>
    <InstallCard/>
    <div className={card+' space-y-3'}><p className="flex items-center gap-2 font-semibold"><CalendarRange size={18} className="text-cyan-300"/>Study plan</p>
      <p className="text-sm text-zinc-400">GATE paper: <b className="text-zinc-200">{prof?.paper||'CS'}</b> (other papers coming soon){prof?.plan_months&&<> · Current: <b className="text-zinc-200">{PLANS.find(p=>p.m===prof.plan_months)?.name}</b> from {prof.plan_start}</>}</p>
      <PlanPicker key={prof?.plan_months||0} initial={prof?.plan_months} busy={busy} label="Switch to this plan" onSubmit={change}/>
      <p className="text-xs text-zinc-500">Switching restarts the schedule from the start date. Your study hours, streak and notes are kept.</p>{err&&<p className="text-sm text-red-400">{err}</p>}</div>
    <div className={card+' flex items-center justify-between gap-3'}><div className="flex min-w-0 items-center gap-2 text-sm"><User size={18} className="shrink-0 text-cyan-300"/><span className="truncate">{email}</span></div>
      <button onClick={()=>supabase.auth.signOut()} className="flex shrink-0 items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm hover:text-cyan-300"><LogOut size={16}/>Log out</button></div></div>
}
