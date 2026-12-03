import './globals.css'
import type {Metadata,Viewport} from 'next'
import SW from '@/components/PWA'
import Background from '@/components/Background'
export const metadata:Metadata={title:'GATETrack',description:'Your GATE preparation companion',appleWebApp:{capable:true,title:'GATETrack',statusBarStyle:'black-translucent'},icons:{apple:'/icon-192.png'}}
export const viewport:Viewport={themeColor:'#05060f'}
const init="try{var a=localStorage.getItem('gt-accent');if(a)document.documentElement.setAttribute('data-accent',a)}catch(e){}"
export default function R({children}:{children:React.ReactNode}){return <html lang="en" className="dark" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:init}}/></head><body className="text-zinc-100 antialiased"><Background/><SW/><div className="relative z-10">{children}</div></body></html>}
