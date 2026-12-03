'use client'
import {useEffect,useState} from 'react'
import {Smartphone} from 'lucide-react'
import {card} from '@/lib/supabase'
export default function SW(){
  useEffect(()=>{if('serviceWorker' in navigator&&process.env.NODE_ENV==='production')navigator.serviceWorker.register('/sw.js').catch(()=>{})},[])
  return null
}
export function InstallCard(){
  const [ev,setEv]=useState<any>(null),[ios,setIos]=useState(false),[done,setDone]=useState(false)
  useEffect(()=>{
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));setDone(matchMedia('(display-mode: standalone)').matches||(navigator as any).standalone===true)
    const h=(e:Event)=>{e.preventDefault();setEv(e)};window.addEventListener('beforeinstallprompt',h);return()=>window.removeEventListener('beforeinstallprompt',h)
  },[])
  if(done)return <div className={card+' text-sm text-emerald-300'}>✓ GATETrack is installed on this device.</div>
  return <div className={card+' space-y-2'}><p className="flex items-center gap-2 font-semibold"><Smartphone size={18} className="text-cyan-300"/>Install the app</p>
    {ev?<button onClick={async()=>{ev.prompt();await ev.userChoice;setEv(null)}} className="rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-4 py-2 text-sm font-semibold text-white">Install GATETrack</button>
    :<p className="text-sm text-zinc-400">{ios?'On iPhone: tap the Share button in Safari, then "Add to Home Screen".':'On Android: open the browser menu and tap "Install app" or "Add to Home screen". On a laptop, use the install icon in the address bar.'}</p>}</div>
}
