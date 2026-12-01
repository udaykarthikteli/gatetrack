'use client'
import {useState} from 'react'
import {useRouter} from 'next/navigation'
import {supabase,inp,card} from '@/lib/supabase'
export default function Login(){
  const r=useRouter()
  const [mode,setMode]=useState<'login'|'signup'|'forgot'>('login')
  const [f,setF]=useState({name:'',email:'',password:'',year:'2027',target:'3.5',theme:'system'})
  const [msg,setMsg]=useState(''),[busy,setBusy]=useState(false)
  const set=(k:string)=>(e:React.ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>setF({...f,[k]:e.target.value})
  async function go(e:React.FormEvent){
    e.preventDefault();setBusy(true);setMsg('')
    let error:{message:string}|null=null,session=false
    if(mode==='login'){const x=await supabase.auth.signInWithPassword({email:f.email,password:f.password});error=x.error;session=!!x.data.session}
    else if(mode==='signup'){const x=await supabase.auth.signUp({email:f.email,password:f.password,options:{data:{full_name:f.name,target_exam_year:+f.year,daily_study_target:+f.target,theme:f.theme}}});error=x.error;session=!!x.data.session
      if(!error&&!session)setMsg('Check your email to confirm your account, then log in.')}
    else{const x=await supabase.auth.resetPasswordForEmail(f.email,{redirectTo:location.origin+'/reset'});error=x.error;if(!error)setMsg('Reset link sent. Check your email.')}
    setBusy(false)
    if(error)setMsg(error.message);else if(session)r.replace('/')
  }
  return <div className="mx-auto max-w-sm p-4 pt-16"><h1 className="mb-1 text-2xl font-bold">GATETrack</h1><p className="mb-6 text-zinc-500">Your GATE preparation companion</p>
  <form onSubmit={go} className={card+' space-y-3'}>
    {mode==='signup'&&<input className={inp} placeholder="Full name" required value={f.name} onChange={set('name')}/>}
    <input className={inp} type="email" placeholder="Email" required value={f.email} onChange={set('email')}/>
    {mode!=='forgot'&&<input className={inp} type="password" placeholder="Password (min 6)" minLength={6} required value={f.password} onChange={set('password')}/>}
    {mode==='signup'&&<div className="grid grid-cols-3 gap-2">
      <label className="text-xs">Exam year<input className={inp} type="number" value={f.year} onChange={set('year')}/></label>
      <label className="text-xs">Hours/day<input className={inp} type="number" step="0.5" value={f.target} onChange={set('target')}/></label>
      <label className="text-xs">Theme<select className={inp} value={f.theme} onChange={set('theme')}><option>system</option><option>light</option><option>dark</option></select></label></div>}
    <button disabled={busy} className="w-full rounded-xl bg-indigo-600 py-2 font-medium text-white disabled:opacity-60">{busy?'Please wait…':mode==='login'?'Log in':mode==='signup'?'Create account':'Send reset link'}</button>
    {msg&&<p className="text-sm text-indigo-600 dark:text-indigo-400" role="status">{msg}</p>}
  </form>
  <div className="mt-4 flex justify-between text-sm text-zinc-500">
    <button onClick={()=>setMode(mode==='login'?'signup':'login')}>{mode==='login'?'Create account':'Back to log in'}</button>
    {mode==='login'&&<button onClick={()=>setMode('forgot')}>Forgot password?</button>}</div></div>
}
