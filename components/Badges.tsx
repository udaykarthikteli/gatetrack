import {Flame,Crown,Medal} from 'lucide-react'
export const KEYS=['consistency','leader','mock']
export const BADGES:Record<string,{name:string,desc:string,Icon:React.ElementType,c:string}>={
  consistency:{name:'Consistency Champion',desc:'Most fully completed study days last week',Icon:Flame,c:'#fb923c'},
  leader:{name:'Leaderboard King',desc:'#1 on the all-time marks leaderboard',Icon:Crown,c:'#facc15'},
  mock:{name:'Mock Master',desc:'Highest score in last Sunday\u2019s Mega Mock',Icon:Medal,c:'#22d3ee'}}
export function BadgeIcon({id,on=true,size=20}:{id:string,on?:boolean,size?:number}){
  const b=BADGES[id];if(!b)return null;const {Icon}=b
  return <span title={b.name} className="grid shrink-0 place-items-center rounded-full border" style={{width:size*1.9,height:size*1.9,borderColor:on?b.c:'rgba(255,255,255,.12)',background:on?b.c+'22':'transparent',boxShadow:on?`0 0 14px ${b.c}88`:'none',opacity:on?1:.35}}><Icon size={size} style={{color:on?b.c:'#a1a1aa'}}/></span>
}
