'use client'
import {useEffect,useState} from 'react'
import {Crown} from 'lucide-react'
import {supabase,card} from '@/lib/supabase'
import {BADGES,BadgeIcon} from '@/components/Badges'
const label=(n:number)=>new Date(2026,11,6+7*n).toLocaleDateString(undefined,{day:'numeric',month:'short'})
export default function HallOfFame(){
  const [w,setW]=useState<any[]|null>(null)
  useEffect(()=>{supabase.rpc('hall_of_fame').then(({data})=>setW(data||[]))},[])
  if(!w)return null
  const weeks=w.filter(x=>x.holders.length)
  return <div className={card+' space-y-3'}><p className="flex items-center gap-2 font-semibold"><Crown size={18} className="text-cyan-300"/>Hall of Fame</p>
    {weeks.length===0?<p className="text-sm text-zinc-400">No badge winners yet. The first ones appear after the first full week.</p>
    :weeks.map(x=><div key={x.week_no} className="rounded-xl border border-white/10 p-3"><p className="mb-2 text-xs text-zinc-400">Week of {label(x.week_no)}</p>
      <div className="space-y-1">{x.holders.map((h:any,i:number)=><div key={i} className="flex items-center gap-2 text-sm"><BadgeIcon id={h.badge} size={11}/><span className={h.me?'text-cyan-300':''}>{h.me?'You':h.name}</span><span className="text-xs text-zinc-500">{BADGES[h.badge]?.name}</span></div>)}</div></div>)}</div>
}
