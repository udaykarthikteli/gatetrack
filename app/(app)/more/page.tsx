'use client'
import {useEffect,useState} from 'react'
import Link from 'next/link'
import {NotebookPen,Trophy,Zap,Settings,ShieldCheck} from 'lucide-react'
import {supabase,card} from '@/lib/supabase'
export default function More(){
  const [admin,setAdmin]=useState(false)
  useEffect(()=>{supabase.rpc('is_admin').then(({data})=>setAdmin(!!data))},[])
  const items=[['/notes','Notes','Markdown notes, search and export',NotebookPen],['/leaderboard','Leaderboard','Mock marks ranking',Trophy],['/progress','My progress','XP, achievements, heatmap, report card',Zap],['/settings','Settings','Accent colour, study plan, install app',Settings],...(admin?[['/admin','Mock admin','Upload mock papers',ShieldCheck]]:[])] as [string,string,string,React.ElementType][]
  return <div className="space-y-3"><h1 className="glow-text w-fit text-3xl font-extrabold">More</h1>
    {items.map(([h,t,d,I])=><Link key={h} href={h} className={card+' flex items-center gap-3'}><I className="text-cyan-300"/><div><p className="font-medium">{t}</p><p className="text-xs text-zinc-400">{d}</p></div></Link>)}</div>
}
