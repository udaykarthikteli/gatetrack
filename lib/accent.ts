export const ACCENTS=[{id:'cyan',name:'Neon Cyan',c:'#22d3ee',c2:'#06b6d4'},{id:'purple',name:'Neon Purple',c:'#c084fc',c2:'#a855f7'},{id:'green',name:'Neon Green',c:'#4ade80',c2:'#22c55e'}]
export const getAccent=()=>{try{return localStorage.getItem('gt-accent')||'cyan'}catch{return 'cyan'}}
export const setAccent=(id:string)=>{document.documentElement.setAttribute('data-accent',id);try{localStorage.setItem('gt-accent',id)}catch{}}
export const accentRGB=()=>{if(typeof document==='undefined')return '34,211,238';return getComputedStyle(document.documentElement).getPropertyValue('--c400').trim().split(/\s+/).join(',')||'34,211,238'}
