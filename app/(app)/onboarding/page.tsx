'use client'
import {useState} from 'react'
import {Lock,Check,Sigma} from 'lucide-react'
import {supabase,card} from '@/lib/supabase'
import PlanPicker from '@/components/PlanPicker'
const PAPERS:[string,string,boolean][]=[['CS','Computer Science & IT',true],['DA','Data Science & AI',false],['EC','Electronics & Communication',false],['EE','Electrical Engineering',false],['ME','Mechanical Engineering',false],['CE','Civil Engineering',false]]
export default function Onboarding(){
  const [step,setStep]=useState(1),[err,setErr]=useState(''),[busy,setBusy]=useState(false)
  async function finish(m:number,start:string){
    setBusy(true);setErr('')
    const {data:{user}}=await supabase.auth.getUser()
    const {error}=await supabase.from('profiles').upsert({id:user!.id,paper:'CS',plan_months:m,plan_start:start})
    if(error){setBusy(false);return setErr(error.message)}
    location.href='/'
  }
  return <div className="space-y-6 pt-6">
    <div className="flex items-center gap-3"><Sigma className="text-cyan-300" size={30}/><h1 className="glow-text text-3xl font-extrabold">Let&apos;s set up your prep</h1></div>
    <p className="text-sm text-zinc-400">Step {step} of 2 · {step===1?'Choose your GATE paper':'Choose your study plan'}</p>
    {step===1?<>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{PAPERS.map(([c,n,on])=><button key={c} disabled={!on} onClick={()=>on&&setStep(2)}
        className={card+' relative text-left '+(on?'!border-cyan-400 shadow-[0_0_24px_rgb(var(--c400)_/_0.3)]':'opacity-50')}>
        <p className="text-2xl font-extrabold">{c}</p><p className="text-sm text-zinc-400">{n}</p>
        {on?<Check size={16} className="absolute right-3 top-3 text-cyan-300"/>:<p className="mt-2 flex items-center gap-1 text-xs text-zinc-500"><Lock size={12}/>Coming soon</p>}</button>)}</div>
      <button onClick={()=>setStep(2)} className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 py-2.5 font-semibold text-white">Continue with CS</button></>
    :<><PlanPicker busy={busy} label="Start my plan" onSubmit={finish}/>
      <button onClick={()=>setStep(1)} className="text-sm text-zinc-400 hover:text-cyan-300">← Back</button>{err&&<p className="text-sm text-red-400">{err}</p>}</>}
  </div>
}
