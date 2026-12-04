'use client'
import {useEffect,useRef,useState} from 'react'
import {Pin,Trash2,Plus,ArrowLeft,CheckCheck,Eye,Download} from 'lucide-react'
import Markdown from '@/components/Markdown'
import {supabase,inp,card} from '@/lib/supabase'
import {SUBJECTS} from '@/lib/schedule'
type N={id:string,title:string,subject:string,content:string,is_pinned:boolean,is_revised:boolean,updated_at:string}
export default function Notes(){
  const [prev,setPrev]=useState(false),[notes,setNotes]=useState<N[]>([]),[sel,setSel]=useState<string|null>(null),[q,setQ]=useState(''),[sj,setSj]=useState('')
  const [err,setErr]=useState(''),[loading,setLoading]=useState(true),ref=useRef(notes),t=useRef<ReturnType<typeof setTimeout>>()
  ref.current=notes
  useEffect(()=>{supabase.from('notes').select('*').order('is_pinned',{ascending:false}).order('updated_at',{ascending:false}).then(({data,error})=>{if(error)setErr(error.message);setNotes(data||[]);setLoading(false)})},[])
  async function add(){const {data,error}=await supabase.from('notes').insert({title:'Untitled',subject:sj||'General'}).select().single();if(error)return setErr(error.message);setNotes(n=>[data,...n]);setSel(data.id)}
  function edit(id:string,p:Partial<N>){
    setNotes(n=>n.map(x=>x.id===id?{...x,...p}:x));clearTimeout(t.current)
    t.current=setTimeout(async()=>{const n=ref.current.find(x=>x.id===id);if(!n)return
      const {error}=await supabase.from('notes').update({title:n.title,subject:n.subject,content:n.content,is_pinned:n.is_pinned,is_revised:n.is_revised,updated_at:new Date().toISOString()}).eq('id',id);if(error)setErr(error.message)},700)}
  async function del(id:string){if(!confirm('Delete this note?'))return;const {error}=await supabase.from('notes').delete().eq('id',id);if(error)return setErr(error.message);setNotes(n=>n.filter(x=>x.id!==id));setSel(null)}
  const exportMd=()=>{const md=notes.map(n=>`# ${n.title||'Untitled'}\n_${n.subject} · ${new Date(n.updated_at).toLocaleDateString()}_\n\n${n.content}\n`).join('\n---\n\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([md],{type:'text/markdown'}));a.download='gatetrack-notes.md';a.click()}
  const list=notes.filter(n=>(!sj||n.subject===sj)&&`${n.title} ${n.content}`.toLowerCase().includes(q.toLowerCase()))
  const cur=notes.find(n=>n.id===sel)
  return <div className="grid gap-4 md:grid-cols-[16rem_1fr]">
    <div className={`space-y-2 ${sel?'hidden md:block':''}`}>
      <div className="flex gap-2"><input className={inp} placeholder="Search notes" value={q} onChange={e=>setQ(e.target.value)}/><button aria-label="New note" onClick={add} className="rounded-xl bg-indigo-600 px-3 text-white"><Plus size={18}/></button><button aria-label="Export notes as Markdown" onClick={exportMd} className="rounded-xl border border-white/10 px-3 text-zinc-300"><Download size={18}/></button></div>
      <select className={inp} value={sj} onChange={e=>setSj(e.target.value)}><option value="">All subjects</option>{SUBJECTS.map(s=><option key={s}>{s}</option>)}</select>
      {err&&<p className="text-sm text-red-500">{err}</p>}
      {loading?<p className="text-zinc-500">Loading…</p>:list.length===0?<p className="text-sm text-zinc-500">No notes yet. Tap + to add one.</p>:
      list.map(n=><button key={n.id} onClick={()=>setSel(n.id)} className={card+' block w-full !p-3 text-left '+(n.id===sel?'ring-2 ring-indigo-600':'')}>
        <p className="truncate font-medium">{n.is_pinned&&'📌 '}{n.title||'Untitled'}</p><p className="text-xs text-zinc-500">{n.subject} · {new Date(n.updated_at).toLocaleDateString()}{n.is_revised&&' · revised'}</p></button>)}
    </div>
    <div className={!cur?'hidden md:block':''}>{cur?<div className={card+' space-y-3'}>
      <div className="flex items-center gap-2"><button aria-label="Back" className="md:hidden" onClick={()=>setSel(null)}><ArrowLeft/></button>
        <input className={inp+' font-semibold'} value={cur.title} onChange={e=>edit(cur.id,{title:e.target.value})}/>
        <button aria-label="Pin" onClick={()=>edit(cur.id,{is_pinned:!cur.is_pinned})} className={cur.is_pinned?'text-indigo-600':'text-zinc-400'}><Pin size={18}/></button>
        <button aria-label="Mark revised" onClick={()=>edit(cur.id,{is_revised:!cur.is_revised})} className={cur.is_revised?'text-green-600':'text-zinc-400'}><CheckCheck size={18}/></button>
        <button aria-label={prev?'Edit':'Preview'} onClick={()=>setPrev(!prev)} className={prev?'text-cyan-300':'text-zinc-400'}><Eye size={18}/></button>
        <button aria-label="Delete" onClick={()=>del(cur.id)} className="text-red-500"><Trash2 size={18}/></button></div>
      <select className={inp} value={cur.subject} onChange={e=>edit(cur.id,{subject:e.target.value})}>{SUBJECTS.map(s=><option key={s}>{s}</option>)}</select>
      {prev?<div className="min-h-[50vh] rounded-xl border border-white/10 p-3"><Markdown text={cur.content}/></div>:<textarea className={inp+' min-h-[50vh] font-mono text-sm'} placeholder="Write notes in Markdown… (autosaves)" value={cur.content} onChange={e=>edit(cur.id,{content:e.target.value})}/>}
    </div>:<p className="hidden text-zinc-500 md:block">Select or create a note.</p>}</div></div>
}
