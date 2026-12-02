import './globals.css'
import Background from '@/components/Background'
export const metadata={title:'GATETrack',description:'Your GATE preparation companion'}
const init="try{var a=localStorage.getItem('gt-accent');if(a)document.documentElement.setAttribute('data-accent',a)}catch(e){}"
export default function R({children}:{children:React.ReactNode}){return <html lang="en" className="dark" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:init}}/></head><body className="text-zinc-100 antialiased"><Background/><div className="relative z-10">{children}</div></body></html>}
