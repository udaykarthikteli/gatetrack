'use client'
import {useEffect,useState} from 'react'
import Link from 'next/link'
import {usePathname,useRouter} from 'next/navigation'
import {LayoutDashboard,CalendarCheck,NotebookPen,LogOut,Sigma,Trophy,ClipboardCheck,Users,Repeat2,Zap,Menu,Settings as Cog} from 'lucide-react'
import {supabase} from '@/lib/supabase'
import {setPlan} from '@/lib/schedule'
const nav=[{h:'/',l:'Dashboard',i:LayoutDashboard,s:'Home'},{h:'/plan',l:"Today's Plan",i:CalendarCheck,s:'Plan'},{h:'/revision',l:'Revision',i:Repeat2,s:'Revise'},{h:'/notes',l:'Notes',i:NotebookPen,s:'Notes'},{h:'/mock',l:'Mega Mock',i:ClipboardCheck,s:'Mock'},{h:'/leaderboard',l:'Leaderboard',i:Trophy,s:'Ranks'},{h:'/friends',l:'Friends',i:Users,s:'Friends'},{h:'/progress',l:'My Progress',i:Zap,s:'Progress'},{h:'/settings',l:'Settings',i:Cog,s:'Settings'}]
const bottom=[nav[0],nav[1],nav[2],nav[4],nav[6],{h:'/more',l:'More',i:Menu,s:'More'}]
export default function L({children}:{children:React.ReactNode}){
  const r=useRouter(),p=usePathname(),[ok,setOk]=useState(false),[needs,setNeeds]=useState(false)
  useEffect(()=>{
    void (async()=>{const {data:{session}}=await supabase.auth.getSession();if(!session){r.replace('/login');return}
      const {data:pf}=await supabase.from('profiles').select('paper,plan_months,plan_start').eq('id',session.user.id).maybeSingle()
      if(pf?.plan_months&&pf?.plan_start)setPlan(pf.plan_months,pf.plan_start)
      setNeeds(!(pf?.paper&&pf?.plan_months&&pf?.plan_start));setOk(true)})()
    const {data:s}=supabase.auth.onAuthStateChange((_e,ss)=>{if(!ss)r.replace('/login')})
    return()=>s.subscription.unsubscribe()
  },[r])
  useEffect(()=>{if(ok&&needs&&p!=='/onboarding')r.replace('/onboarding')},[ok,needs,p,r])
  if(!ok||(needs&&p!=='/onboarding'))return <div className="grid min-h-screen place-items-center"><Sigma className="animate-spin text-cyan-400" size={36}/></div>
  if(p==='/onboarding')return <div className="mx-auto max-w-3xl p-5">{children}</div>
  const out=()=>supabase.auth.signOut()
  const act='border border-cyan-400/40 bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-300 shadow-[0_0_20px_rgb(var(--c400)_/_0.25)]'
  const idle='border border-transparent text-zinc-400 hover:bg-white/5 hover:text-cyan-300 hover:shadow-[0_0_16px_rgb(var(--c400)_/_0.2)]'
  return <div className="min-h-screen md:flex">
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col gap-1.5 border-r border-white/10 bg-black/30 p-4 backdrop-blur-xl md:flex">
      <div className="mb-5 flex items-center gap-2"><Sigma className="text-cyan-300" size={26}/><h1 className="glow-text text-xl font-extrabold">GATETrack</h1></div>
      {nav.map(n=><Link key={n.h} href={n.h} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition ${p===n.h?act:idle}`}><n.i size={18}/>{n.l}</Link>)}
      <button onClick={out} className={`mt-auto flex items-center gap-3 rounded-xl px-3 py-2.5 transition ${idle}`}><LogOut size={18}/>Log out</button>
    </aside>
    <main className="mx-auto w-full min-w-0 max-w-4xl flex-1 p-4 pb-28 md:p-8">{children}</main>
    <nav className="fixed inset-x-3 bottom-3 flex justify-around rounded-2xl border border-white/10 bg-black/60 py-2 shadow-[0_0_30px_rgba(99,102,241,0.25)] backdrop-blur-xl md:hidden">
      {bottom.map(n=><Link key={n.h} href={n.h} className={`flex flex-col items-center gap-0.5 text-[10px] ${p===n.h?'text-cyan-300 drop-shadow-[0_0_8px_rgb(var(--c400))]':'text-zinc-400'}`}><n.i size={20}/>{n.s||n.l.replace("Today's ",'')}</Link>)}
      
    </nav></div>
}
