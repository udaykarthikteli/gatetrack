import React from 'react'
function inline(t:string,k:string):React.ReactNode[]{
  const out:React.ReactNode[]=[],re=/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g;let last=0,m:RegExpExecArray|null,i=0
  while((m=re.exec(t))){if(m.index>last)out.push(t.slice(last,m.index));const s=m[0],key=k+'-'+i++
    if(s[0]==='`')out.push(<code key={key} className="rounded bg-white/10 px-1 font-mono text-[0.9em]">{s.slice(1,-1)}</code>)
    else if(s.startsWith('**'))out.push(<b key={key}>{s.slice(2,-2)}</b>)
    else if(s[0]==='*')out.push(<i key={key}>{s.slice(1,-1)}</i>)
    else{const x=/\[([^\]]+)\]\(([^)]+)\)/.exec(s)!;out.push(<a key={key} href={x[2]} target="_blank" rel="noopener noreferrer" className="text-cyan-300 underline">{x[1]}</a>)}
    last=m.index+s.length}
  if(last<t.length)out.push(t.slice(last));return out}
// Small, safe Markdown renderer: headings, bold, italic, code, links, lists, quotes. Nothing is injected as raw HTML.
export default function Markdown({text}:{text:string}){
  const L=text.split('\n'),els:React.ReactNode[]=[];let i=0,n=0
  while(i<L.length){const l=L[i],key='b'+n++
    if(l.startsWith('```')){const buf:string[]=[];i++;while(i<L.length&&!L[i].startsWith('```')){buf.push(L[i]);i++};i++;els.push(<pre key={key} className="overflow-x-auto rounded-xl bg-black/40 p-3 text-sm"><code>{buf.join('\n')}</code></pre>);continue}
    const h=/^(#{1,3})\s+(.*)/.exec(l);if(h){els.push(<p key={key} className={`${['text-2xl','text-xl','text-lg'][h[1].length-1]} mt-2 font-bold`}>{inline(h[2],key)}</p>);i++;continue}
    if(/^\s*[-*]\s+/.test(l)){const it:string[]=[];while(i<L.length&&/^\s*[-*]\s+/.test(L[i])){it.push(L[i].replace(/^\s*[-*]\s+/,''));i++};els.push(<ul key={key} className="list-inside list-disc">{it.map((x,j)=><li key={j}>{inline(x,key+j)}</li>)}</ul>);continue}
    if(/^\s*\d+\.\s+/.test(l)){const it:string[]=[];while(i<L.length&&/^\s*\d+\.\s+/.test(L[i])){it.push(L[i].replace(/^\s*\d+\.\s+/,''));i++};els.push(<ol key={key} className="list-inside list-decimal">{it.map((x,j)=><li key={j}>{inline(x,key+j)}</li>)}</ol>);continue}
    if(l.startsWith('> ')){els.push(<blockquote key={key} className="border-l-2 border-cyan-400/60 pl-3 text-zinc-300">{inline(l.slice(2),key)}</blockquote>);i++;continue}
    if(!l.trim()){i++;continue}
    els.push(<p key={key}>{inline(l,key)}</p>);i++}
  return <div className="space-y-2 text-sm leading-relaxed">{els.length?els:<p className="text-zinc-500">Nothing to preview yet.</p>}</div>
}
