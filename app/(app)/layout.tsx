'use client'
import {useEffect,useState} from 'react'
import Link from 'next/link'
import {usePathname,useRouter} from 'next/navigation'
import {LayoutDashboard,CalendarCheck,NotebookPen,LogOut} from 'lucide-react'
import {supabase} from '@/lib/supabase'
const nav=[{h:'/',l:'Dashboard',i:LayoutDashboard},{h:'/plan',l:"Today's Plan",i:CalendarCheck},{h:'/notes',l:'Notes',i:NotebookPen}]
export default function L({children}:{children:React.ReactNode}){
  const r=useRouter(),p=usePathname(),[ok,setOk]=useState(false)
  useEffect(()=>{
    supabase.auth.getSession().then(({data})=>data.session?setOk(true):r.replace('/login'))
    const {data:s}=supabase.auth.onAuthStateChange((_e,ss)=>{if(!ss)r.replace('/login')})
    return()=>s.subscription.unsubscribe()
  },[r])
  if(!ok)return <div className="p-8 text-center text-zinc-500">Loading…</div>
  const out=()=>supabase.auth.signOut()
  return <div className="min-h-screen md:flex">
    <aside className="hidden w-56 shrink-0 flex-col gap-1 border-r border-zinc-200 p-4 dark:border-zinc-800 md:flex">
      <h1 className="mb-4 text-lg font-bold">GATETrack</h1>
      {nav.map(n=><Link key={n.h} href={n.h} className={`flex items-center gap-2 rounded-xl px-3 py-2 ${p===n.h?'bg-indigo-600 text-white':'hover:bg-zinc-200 dark:hover:bg-zinc-800'}`}><n.i size={18}/>{n.l}</Link>)}
      <button onClick={out} className="mt-auto flex items-center gap-2 px-3 py-2 text-zinc-500"><LogOut size={18}/>Log out</button>
    </aside>
    <main className="min-w-0 flex-1 p-4 pb-24 md:max-w-4xl md:p-8">{children}</main>
    <nav className="fixed inset-x-0 bottom-0 flex justify-around border-t border-zinc-200 bg-white py-2 dark:border-zinc-800 dark:bg-zinc-900 md:hidden">
      {nav.map(n=><Link key={n.h} href={n.h} className={`flex flex-col items-center text-xs ${p===n.h?'text-indigo-600':'text-zinc-500'}`}><n.i size={20}/>{n.l.replace("Today's ",'')}</Link>)}
      <button onClick={out} className="flex flex-col items-center text-xs text-zinc-500"><LogOut size={20}/>Log out</button>
    </nav></div>
}
