'use client'
import {useEffect,useState} from 'react'
import Link from 'next/link'
import {Repeat2} from 'lucide-react'
import {supabase,card} from '@/lib/supabase'
import {iso} from '@/lib/schedule'
export default function DueCard(){
  const [c,setC]=useState<{r:number,e:number}|null>(null)
  useEffect(()=>{const t=iso(new Date());Promise.all([supabase.from('revisions').select('id',{count:'exact',head:true}).is('done_at',null).lte('due_date',t),
    supabase.from('error_notes').select('id',{count:'exact',head:true}).eq('reviewed',false)]).then(([a,b])=>setC({r:a.count||0,e:b.count||0}))},[])
  if(!c||(c.r===0&&c.e===0))return null
  return <Link href="/revision" className={card+' block'}><p className="flex items-center gap-2 font-semibold"><Repeat2 size={18} className="text-cyan-300"/>Time to revise</p>
    <p className="text-sm text-zinc-300">{c.r} topic{c.r===1?'':'s'} due · {c.e} mistake{c.e===1?'':'s'} to review →</p></Link>
}
