'use client'
import {useEffect,useState} from 'react'
import {supabase} from '@/lib/supabase'
const EMO:Record<string,string>={fire:'🔥',muscle:'💪',wave:'👋'},MSG:Record<string,string>={fire:'sent you some fire',muscle:'says keep pushing',wave:'waved at you'}
export default function Nudges(){
  const [n,setN]=useState<{id:string,kind:string,name:string}[]>([])
  useEffect(()=>{supabase.rpc('nudges_inbox').then(({data})=>{if(data)setN(data)})},[])
  if(!n.length)return null
  return <div className="space-y-2">{n.map(x=><div key={x.id} className="rounded-2xl border border-cyan-400/40 bg-cyan-400/10 p-3 text-sm">{EMO[x.kind]} <b>{x.name}</b> {MSG[x.kind]}</div>)}
    <button onClick={()=>{supabase.rpc('nudges_seen').then(()=>setN([]))}} className="text-xs text-zinc-400">Dismiss</button></div>
}
