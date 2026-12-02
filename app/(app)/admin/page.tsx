'use client'
import {useEffect,useState} from 'react'
import {supabase,card,inp} from '@/lib/supabase'
const EX=`[{"test_no":1,"q_no":1,"section":"GA","qtype":"MCQ","marks":1,"body":"Question text","options":["A text","B text","C text","D text"],"subject":"General Aptitude","answer":"B","solution":"Why B is correct"}]`
export default function Admin(){
  const [ok,setOk]=useState<boolean|null>(null),[txt,setTxt]=useState(''),[msg,setMsg]=useState(''),[cnt,setCnt]=useState<Record<string,number>>({})
  const refresh=()=>supabase.rpc('admin_counts').then(({data})=>data&&setCnt(data))
  useEffect(()=>{supabase.rpc('is_admin').then(({data})=>{setOk(!!data);if(data)refresh()})},[])
  async function imp(){
    setMsg('')
    let p:unknown;try{p=JSON.parse(txt)}catch{return setMsg('That is not valid JSON.')}
    const {data,error}=await supabase.rpc('admin_import',{p});if(error)return setMsg(error.message)
    setMsg(`Imported ${data} questions ✓`);refresh()
  }
  if(ok===null)return <p className="text-zinc-500">Loading…</p>
  if(!ok)return <p className="text-zinc-400">Admins only.</p>
  return <div className="space-y-4">
    <h1 className="glow-text w-fit text-3xl font-extrabold">Mock admin</h1>
    <div className={card+' space-y-2'}><p className="text-sm text-zinc-400">Paste a JSON array of questions. Existing test_no + q_no pairs are overwritten. MCQ answer: &quot;B&quot;. MSQ: &quot;A,C&quot;. NAT: &quot;45&quot; or a range &quot;44.9:45.1&quot;. Mark only questions you wrote or have the rights to as GATE-style practice; do not label invented questions as official PYQs.</p>
      <pre className="overflow-x-auto rounded-lg bg-black/40 p-2 text-xs text-zinc-400">{EX}</pre>
      <textarea className={inp+' min-h-[40vh] font-mono text-xs'} value={txt} onChange={e=>setTxt(e.target.value)} placeholder="[ ... ]"/>
      <button onClick={imp} className="rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-4 py-2 font-semibold text-white">Import</button>{msg&&<p className="text-sm text-cyan-300">{msg}</p>}</div>
    <div className={card}><p className="mb-2 text-sm font-medium">Questions uploaded per test (65 = complete)</p>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">{Array.from({length:52},(_,i)=>i+1).map(n=><div key={n} className={`rounded-lg p-2 text-center text-xs ${(cnt[n]||0)>=65?'bg-emerald-500/30':cnt[n]?'bg-amber-400/20':'bg-white/5'}`}>#{n}<br/><b>{cnt[n]||0}</b></div>)}</div></div>
  </div>
}
