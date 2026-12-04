'use client'
import {useEffect,useState} from 'react'
import {Zap,Share2,Award,FileBarChart,Download} from 'lucide-react'
import Heatmap from '@/components/Heatmap'
import {supabase,card} from '@/lib/supabase'
import {iso,addDays,planFor} from '@/lib/schedule'
import {stats,Row} from '@/lib/stats'
import {levelOf} from '@/lib/levels'
import {ACH,AchIcon} from '@/components/Achievements'
import {accentRGB} from '@/lib/accent'
type Mock={score:number,total_marks:number,week_no:number}
const hm=(s:number)=>`${Math.floor(s/3600)}h ${Math.round(s%3600/60)}m`
export default function Progress(){
  const [pg,setPg]=useState<{xp:number,achievements:string[]}|null>(null),[rows,setRows]=useState<Row[]|null>(null),[mocks,setMocks]=useState<Mock[]>([]),[name,setName]=useState(''),[err,setErr]=useState('')
  useEffect(()=>{(async()=>{
    const {data:{user}}=await supabase.auth.getUser();setName((user?.user_metadata?.full_name||'').split(' ')[0])
    const [p,r,m]=await Promise.all([supabase.rpc('my_progress'),supabase.from('session_progress').select('study_date,session_idx,done,seconds'),
      supabase.from('mock_attempts').select('score,total_marks,week_no').not('submitted_at','is',null).gte('week_no',0).order('week_no',{ascending:false}).limit(3)])
    if(p.error)setErr(p.error.message);setPg(p.data);setRows(r.data||[]);setMocks(m.data||[])})()},[])
  if(!pg||!rows)return <p className="text-zinc-500">{err||'Loading…'}</p>
  const L=levelOf(pg.xp),today=iso(new Date()),days=[6,5,4,3,2,1,0].map(n=>addDays(today,-n)),inW=rows.filter(r=>r.study_date>=days[0]&&r.study_date<=today)
  const secs=inW.reduce((a,r)=>a+r.seconds,0),sess=inW.filter(r=>r.done).length,full=days.filter(d=>inW.filter(r=>r.study_date===d&&r.done).length===4).length
  const by:Record<string,number>={};inW.filter(r=>r.session_idx===1).forEach(r=>{const n=planFor(r.study_date)?.[1].n;if(n)by[n]=(by[n]||0)+r.seconds})
  const best=Object.entries(by).sort((a,b)=>b[1]-a[1])[0]?.[0]||'–',streak=stats(rows).streak
  const mk=mocks[0]?`${mocks[0].score}/${mocks[0].total_marks}${mocks[1]?` (${mocks[0].score>=mocks[1].score?'+':''}${(mocks[0].score-mocks[1].score).toFixed(1)})`:''}`:'–'
  const tiles:[string,string][]=[['Study time',hm(secs)],['Full days',`${full}/7`],['Sessions done',`${sess}/28`],['Streak',`${streak} days`],['Top subject',best],['Last mock',mk]]
  const range=`${days[0].slice(5)} to ${today.slice(5)}`
  function exportCsv(){const N=['General Aptitude','Core subject','PYQs and practice','Revision'];const lines=['date,session,completed,minutes',...[...(rows||[])].sort((a,b)=>a.study_date.localeCompare(b.study_date)||a.session_idx-b.session_idx).map(r=>`${r.study_date},${N[r.session_idx]},${r.done?'yes':'no'},${Math.round(r.seconds/60)}`)];const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/csv'}));a.download='gatetrack-study-log.csv';a.click()}
  async function shareImage(){
    const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d')!,rgb=accentRGB(),ac=`rgb(${rgb})`
    const g=x.createLinearGradient(0,0,1080,1350);g.addColorStop(0,'#05060f');g.addColorStop(1,'#16143c');x.fillStyle=g;x.fillRect(0,0,1080,1350)
    const rg=x.createRadialGradient(900,160,0,900,160,520);rg.addColorStop(0,`rgba(${rgb},.38)`);rg.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=rg;x.fillRect(0,0,1080,1350)
    x.fillStyle='#fff';x.font='bold 72px system-ui,sans-serif';x.fillText('GATETrack',70,140)
    x.fillStyle=ac;x.font='38px system-ui,sans-serif';x.fillText(`${name?name+"'s":'My'} week · ${range}`,70,205)
    x.fillStyle='#e4e4e7';x.font='bold 46px system-ui,sans-serif';x.fillText(`Level ${L.n} · ${L.name} · ${pg!.xp} XP`,70,300)
    const rr=(a:number,b:number,w:number,h:number,r:number)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
    tiles.forEach(([l,v],i)=>{const a=70+(i%2)*480,b=360+Math.floor(i/2)*270
      rr(a,b,460,240,32);x.fillStyle='rgba(255,255,255,.07)';x.fill();x.strokeStyle=`rgba(${rgb},.6)`;x.lineWidth=3;x.stroke()
      x.fillStyle='#a1a1aa';x.font='32px system-ui,sans-serif';x.fillText(l,a+36,b+70)
      x.fillStyle='#fff';x.font=`bold ${v.length>12?40:64}px system-ui,sans-serif`;x.fillText(v.length>18?v.slice(0,17)+'…':v,a+36,b+160)})
    x.fillStyle='#71717a';x.font='30px system-ui,sans-serif';x.fillText(`${pg!.achievements.length}/${Object.keys(ACH).length} achievements unlocked · gate prep with friends`,70,1250)
    const blob=await new Promise<Blob|null>(r=>c.toBlob(r,'image/png'));if(!blob)return
    const file=new File([blob],'gatetrack-week.png',{type:'image/png'})
    if(navigator.canShare?.({files:[file]}))navigator.share({files:[file],title:'My GATETrack week'}).catch(()=>{})
    else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='gatetrack-week.png';a.click()}
  }
  return <div className="space-y-5">
    <h1 className="glow-text flex w-fit items-center gap-2 text-3xl font-extrabold"><Zap className="text-cyan-300"/>My progress</h1>
    <div className={card}><div className="flex items-center justify-between"><p className="text-xl font-bold">Level {L.n} · {L.name}</p><span className="text-cyan-300">{pg.xp} XP</span></div>
      <div className="my-3 h-3 rounded-full bg-white/10"><div className="h-3 rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-500 transition-all" style={{width:L.pct+'%'}}/></div>
      <p className="text-xs text-zinc-400">{L.next?`${L.next-pg.xp} XP to ${L.nextName}`:'Max level reached'}</p>
      <p className="mt-3 text-xs text-zinc-500">XP: 1 per study minute, 15 per finished session, 40 per full day, 10 per streak day, 150 per Mega Mock plus your marks. Only time counted by the timer earns XP.</p></div>
    <div className={card+' space-y-3'}><p className="flex items-center gap-2 font-semibold"><Award size={18} className="text-cyan-300"/>Achievements ({pg.achievements.length}/{Object.keys(ACH).length})</p>
      <div className="grid gap-2 sm:grid-cols-2">{Object.entries(ACH).map(([k,a])=>{const on=pg.achievements.includes(k);return <div key={k} className={`flex items-center gap-3 rounded-xl border border-white/10 p-3 ${on?'':'opacity-60'}`}><AchIcon id={k} on={on}/>
        <div className="min-w-0"><p className="text-sm font-medium">{a.name}</p><p className="text-xs text-zinc-400">{a.desc}</p></div></div>})}</div></div>
    <Heatmap rows={rows}/>
    <div className={card+' space-y-3'}><p className="flex items-center gap-2 font-semibold"><FileBarChart size={18} className="text-cyan-300"/>Weekly report card <span className="text-xs font-normal text-zinc-400">{range}</span></p>
      <div className="grid grid-cols-2 gap-2">{tiles.map(([l,v])=><div key={l} className="rounded-xl bg-white/5 p-3"><p className="text-xs text-zinc-400">{l}</p><p className="truncate text-lg font-bold">{v}</p></div>)}</div>
      <button onClick={shareImage} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 py-2.5 font-semibold text-white"><Share2 size={16}/>Share as image</button>
      <button onClick={exportCsv} className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 py-2 text-sm text-zinc-300"><Download size={16}/>Export study log (CSV)</button>
      <p className="text-xs text-zinc-500">The image is drawn on your device. Nothing is uploaded.</p></div>
  </div>
}
