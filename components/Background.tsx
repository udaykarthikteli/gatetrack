'use client'
import {useEffect,useRef,useState} from 'react'
const S=['∑','∫','π','√','∞','λ','Δ','θ','≠','≤','∂','⊕','∀','∃','{ }','</>','01','10','&&','||','O(n)','f(x)','x²','->','#','%','0xFF','∈','∪','⊆']
type Sym={s:string,x:number,y:number,sz:number,t:number,dx:number,r:number}
export default function Background(){
  const [syms,setSyms]=useState<Sym[]>([]),root=useRef<HTMLDivElement>(null)
  useEffect(()=>{setSyms(Array.from({length:34},(_,i)=>({s:S[i%S.length],x:Math.random()*96,y:Math.random()*94,sz:18+Math.random()*34,t:14+Math.random()*16,dx:(Math.random()-.5)*90,r:(Math.random()-.5)*40})))},[])
  useEffect(()=>{
    let raf=0
    const mv=(e:PointerEvent)=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
      document.body.style.setProperty('--mx',e.clientX+'px');document.body.style.setProperty('--my',e.clientY+'px')
      root.current?.querySelectorAll<HTMLElement>('.sym').forEach(el=>{const b=el.getBoundingClientRect();el.classList.toggle('lit',Math.hypot(e.clientX-(b.left+b.width/2),e.clientY-(b.top+b.height/2))<110)})})}
    window.addEventListener('pointermove',mv);return()=>{window.removeEventListener('pointermove',mv);cancelAnimationFrame(raf)}
  },[])
  return <div ref={root} aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
    {syms.map((o,i)=><span key={i} className="sym" style={{left:o.x+'%',top:o.y+'%',fontSize:o.sz,'--t':o.t+'s','--dx':o.dx+'px','--r':o.r+'deg'} as React.CSSProperties}>{o.s}</span>)}</div>
}
