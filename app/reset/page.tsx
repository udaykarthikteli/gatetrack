'use client'
import {useState} from 'react'
import {useRouter} from 'next/navigation'
import {supabase,inp,card} from '@/lib/supabase'
export default function Reset(){
  const r=useRouter(),[p,setP]=useState(''),[m,setM]=useState('')
  async function go(e:React.FormEvent){e.preventDefault();const {error}=await supabase.auth.updateUser({password:p});if(error)setM(error.message);else r.replace('/')}
  return <form onSubmit={go} className={card+' mx-auto mt-16 max-w-sm space-y-3'}><h1 className="font-bold">Set a new password</h1>
  <input className={inp} type="password" minLength={6} required placeholder="New password" value={p} onChange={e=>setP(e.target.value)}/>
  <button className="w-full rounded-xl bg-indigo-600 py-2 text-white">Update password</button>{m&&<p className="text-sm text-red-500">{m}</p>}</form>
}
