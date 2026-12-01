import './globals.css'
import Background from '@/components/Background'
export const metadata={title:'GATETrack',description:'Your GATE preparation companion'}
export default function R({children}:{children:React.ReactNode}){return <html lang="en" className="dark"><body className="text-zinc-100 antialiased"><Background/><div className="relative z-10">{children}</div></body></html>}
