'use client'
import {useEffect,useRef} from 'react'
import {PartyPopper} from 'lucide-react'
export default function Celebrate({onClose,title='Daily goal crushed!',text='All 4 sessions complete · 3.5 hours of focus. Tomorrow, again. 🔥'}:{onClose:()=>void,title?:string,text?:string}){
  const cv=useRef<HTMLCanvasElement>(null),cb=useRef(onClose);cb.current=onClose
  useEffect(()=>{
    const t=setTimeout(()=>cb.current(),5500);let raf=0
    const c=cv.current!,x=c.getContext('2d')!
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const W=c.width=innerWidth,H=c.height=innerHeight
      const ac=getComputedStyle(document.documentElement).getPropertyValue('--c400').trim().split(/\s+/).join(',')
      const cols=[`rgb(${ac})`,'#e879f9','#818cf8','#facc15','#ffffff']
      const ps=Array.from({length:150},()=>({x:W/2,y:H*0.4,vx:(Math.random()-.5)*18,vy:-Math.random()*17-4,s:4+Math.random()*6,r:Math.random()*6,vr:(Math.random()-.5)*.3,c:cols[Math.floor(Math.random()*cols.length)],l:1}))
      const tick=()=>{x.clearRect(0,0,W,H);ps.forEach(p=>{p.vy+=.35;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;p.l-=.006
        x.save();x.globalAlpha=Math.max(p.l,0);x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.shadowColor=p.c;x.shadowBlur=10;x.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6);x.restore()})
        if(ps.some(p=>p.l>0))raf=requestAnimationFrame(tick)}
      tick()}
    return()=>{cancelAnimationFrame(raf);clearTimeout(t)}
  },[])
  return <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-6 backdrop-blur-sm" onClick={onClose} role="dialog" aria-label="Daily goal complete">
    <canvas ref={cv} className="pointer-events-none absolute inset-0 h-full w-full"/>
    <div className="relative max-w-sm animate-pulse rounded-3xl border border-cyan-400/60 bg-black/70 p-8 text-center shadow-[0_0_80px_rgb(var(--c400)_/_0.6)] backdrop-blur-xl">
      <PartyPopper className="mx-auto mb-3 text-cyan-300" size={44}/>
      <h2 className="glow-text text-3xl font-extrabold">{title}</h2>
      <p className="mt-2 text-zinc-300">{text}</p>
      <button className="mt-5 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 px-6 py-2 font-semibold text-white">Keep going</button></div></div>
}
