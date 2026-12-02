'use client'
import {useEffect,useState} from 'react'
import {Palette,LogOut,Check,User} from 'lucide-react'
import {supabase,card} from '@/lib/supabase'
import {ACCENTS,getAccent,setAccent} from '@/lib/accent'
export default function Settings(){
  const [a,setA]=useState('cyan'),[email,setEmail]=useState('')
  useEffect(()=>{setA(getAccent());supabase.auth.getUser().then(({data})=>setEmail(data.user?.email||''))},[])
  const pick=(id:string)=>{setAccent(id);setA(id)}
  return <div className="space-y-5">
    <h1 className="glow-text w-fit text-3xl font-extrabold">Settings</h1>
    <div className={card}><p className="mb-3 flex items-center gap-2 font-semibold"><Palette size={18} className="text-cyan-300"/>Accent colour</p>
      <div className="grid grid-cols-3 gap-3">{ACCENTS.map(x=><button key={x.id} onClick={()=>pick(x.id)} aria-pressed={a===x.id} className="relative rounded-2xl border p-4 text-sm font-medium transition"
        style={{borderColor:a===x.id?x.c:'rgba(255,255,255,.1)',boxShadow:a===x.id?`0 0 24px ${x.c}88`:'none',background:`linear-gradient(135deg,${x.c}33,${x.c2}22)`}}>
        <span className="mx-auto mb-2 block h-8 w-8 rounded-full" style={{background:`linear-gradient(135deg,${x.c},${x.c2})`,boxShadow:`0 0 14px ${x.c}`}}/>{x.name}
        {a===x.id&&<Check size={14} className="absolute right-2 top-2"/>}</button>)}</div>
      <p className="mt-3 text-xs text-zinc-500">Saved on this device. Set it on each device you use.</p></div>
    <div className={card+' flex items-center justify-between gap-3'}><div className="flex min-w-0 items-center gap-2 text-sm"><User size={18} className="shrink-0 text-cyan-300"/><span className="truncate">{email}</span></div>
      <button onClick={()=>supabase.auth.signOut()} className="flex shrink-0 items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm hover:text-cyan-300"><LogOut size={16}/>Log out</button></div></div>
}
