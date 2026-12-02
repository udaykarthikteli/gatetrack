'use client'
import {useState} from 'react'
import {useRouter} from 'next/navigation'
import {Mail,Lock,User,Eye,EyeOff,Timer,NotebookPen,Flame,Sigma} from 'lucide-react'
import {supabase} from '@/lib/supabase'
const base='w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pr-3 text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-cyan-400 focus:shadow-[0_0_0_3px_rgb(var(--c400)_/_0.2)]'
function F({icon:I,right,...p}:{icon:React.ElementType,right?:React.ReactNode}&React.InputHTMLAttributes<HTMLInputElement>){
  return <div className="relative"><I size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"/><input {...p} className={base+' pl-10'}/>{right&&<div className="absolute right-3 top-1/2 -translate-y-1/2">{right}</div>}</div>}
const feats=[[Timer,'Daily 3.5-hour plan','Four focused sessions with built-in timers'],[NotebookPen,'Smart notes','Markdown notes that sync across devices'],[Flame,'Streaks & progress','Track every topic until Jan 31, 2027']] as const
export default function Login(){
  const r=useRouter()
  const [mode,setMode]=useState<'login'|'signup'|'forgot'>('login')
  const [f,setF]=useState({name:'',email:'',password:'',year:'2027',target:'3.5',theme:'dark'})
  const [msg,setMsg]=useState(''),[ok,setOk]=useState(false),[busy,setBusy]=useState(false),[show,setShow]=useState(false)
  const set=(k:string)=>(e:React.ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>setF({...f,[k]:e.target.value})
  async function go(e:React.FormEvent){
    e.preventDefault();setBusy(true);setMsg('')
    let error:{message:string}|null=null,session=false
    if(mode==='login'){const x=await supabase.auth.signInWithPassword({email:f.email,password:f.password});error=x.error;session=!!x.data.session}
    else if(mode==='signup'){const x=await supabase.auth.signUp({email:f.email,password:f.password,options:{data:{full_name:f.name,target_exam_year:+f.year,daily_study_target:+f.target,theme:f.theme}}});error=x.error;session=!!x.data.session
      if(!error&&!session){setOk(true);setMsg('Account created! Check your email to confirm, then log in.')}}
    else{const x=await supabase.auth.resetPasswordForEmail(f.email,{redirectTo:location.origin+'/reset'});error=x.error;if(!error){setOk(true);setMsg('Reset link sent. Check your email.')}}
    setBusy(false)
    if(error){setOk(false);setMsg(error.message)}else if(session)r.replace('/')
  }
  const tab=(m:'login'|'signup',l:string)=><button type="button" onClick={()=>{setMode(m);setMsg('')}} className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${mode===m?'bg-gradient-to-r from-cyan-500 to-indigo-500 text-white shadow-[0_0_18px_rgb(var(--c400)_/_0.4)]':'text-zinc-400 hover:text-cyan-300'}`}>{l}</button>
  return <div className="mx-auto grid min-h-screen max-w-5xl items-center gap-10 p-5 md:grid-cols-2">
    <div className="space-y-6">
      <div className="flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-2xl border border-cyan-400/50 bg-cyan-400/10 shadow-[0_0_28px_rgb(var(--c400)_/_0.4)]"><Sigma className="text-cyan-300"/></div>
        <h1 className="glow-text text-4xl font-extrabold tracking-tight">GATETrack</h1></div>
      <p className="text-lg text-zinc-300">Your GATE CSE 2027 preparation companion. Plan it. Study it. Track it.</p>
      <ul className="hidden space-y-3 md:block">{feats.map(([I,t,d])=><li key={t} className="neon flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3 backdrop-blur-md"><I className="text-cyan-300" size={20}/><div><p className="font-medium">{t}</p><p className="text-sm text-zinc-400">{d}</p></div></li>)}</ul></div>
    <form onSubmit={go} className="space-y-3 rounded-3xl border border-white/10 bg-black/40 p-6 shadow-[0_0_60px_rgba(99,102,241,0.25)] backdrop-blur-xl">
      {mode!=='forgot'?<div className="flex gap-1 rounded-xl bg-white/5 p-1">{tab('login','Log in')}{tab('signup','Sign up')}</div>:<h2 className="text-lg font-semibold">Reset your password</h2>}
      {mode==='signup'&&<F icon={User} placeholder="Full name" required value={f.name} onChange={set('name')}/>}
      <F icon={Mail} type="email" placeholder="Email" required value={f.email} onChange={set('email')}/>
      {mode!=='forgot'&&<F icon={Lock} type={show?'text':'password'} placeholder="Password (min 6)" minLength={6} required value={f.password} onChange={set('password')}
        right={<button type="button" aria-label="Show password" onClick={()=>setShow(!show)} className="text-zinc-400 hover:text-cyan-300">{show?<EyeOff size={17}/>:<Eye size={17}/>}</button>}/>}
      {mode==='signup'&&<div className="grid grid-cols-3 gap-2 text-xs text-zinc-400">
        <label>Exam year<input className={base+' mt-1 px-3'} type="number" value={f.year} onChange={set('year')}/></label>
        <label>Hours/day<input className={base+' mt-1 px-3'} type="number" step="0.5" value={f.target} onChange={set('target')}/></label>
        <label>Theme<select className={base+' mt-1 px-2'} value={f.theme} onChange={set('theme')}><option value="dark">dark</option><option value="light">light</option><option value="system">system</option></select></label></div>}
      <button disabled={busy} className="w-full rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 py-2.5 font-semibold text-white shadow-[0_0_24px_rgba(99,102,241,0.5)] transition hover:shadow-[0_0_36px_rgb(var(--c400)_/_0.6)] disabled:opacity-60">{busy?'Please wait…':mode==='login'?'Log in':mode==='signup'?'Create account':'Send reset link'}</button>
      {msg&&<p role="status" className={`rounded-lg px-3 py-2 text-sm ${ok?'bg-emerald-500/10 text-emerald-300':'bg-red-500/10 text-red-300'}`}>{msg}</p>}
      <div className="flex justify-between text-sm text-zinc-400">
        {mode==='forgot'?<button type="button" onClick={()=>setMode('login')} className="hover:text-cyan-300">Back to log in</button>:mode==='login'?<button type="button" onClick={()=>setMode('forgot')} className="hover:text-cyan-300">Forgot password?</button>:<span/>}</div>
    </form></div>
}
