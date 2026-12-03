import {Rocket,Flame,Zap,Clock,Star,CalendarCheck,Target,Trophy,Moon,Sunrise,Users} from 'lucide-react'
export const ACH:Record<string,{name:string,desc:string,Icon:React.ElementType,c:string}>={
  first_session:{name:'First Step',desc:'Complete your first study session',Icon:Rocket,c:'#22d3ee'},
  streak_7:{name:'Week Warrior',desc:'Study 7 days in a row',Icon:Flame,c:'#fb923c'},
  streak_30:{name:'Unstoppable',desc:'Study 30 days in a row',Icon:Zap,c:'#facc15'},
  hours_25:{name:'Getting Serious',desc:'Log 25 study hours',Icon:Clock,c:'#4ade80'},
  hours_100:{name:'Century Club',desc:'Log 100 study hours',Icon:Star,c:'#e879f9'},
  perfect_week:{name:'Perfect Week',desc:'Finish all 4 sessions for 7 days in a row',Icon:CalendarCheck,c:'#34d399'},
  first_mock:{name:'Mock Debut',desc:'Take your first Sunday Mega Mock',Icon:Target,c:'#60a5fa'},
  mock_50:{name:'Sharpshooter',desc:'Score 50 or more in a Mega Mock',Icon:Trophy,c:'#facc15'},
  night_owl:{name:'Night Owl',desc:'Finish a session between midnight and 4 AM',Icon:Moon,c:'#a78bfa'},
  early_bird:{name:'Early Bird',desc:'Finish a session between 4 AM and 7 AM',Icon:Sunrise,c:'#fdba74'},
  squad_3:{name:'Squad Goals',desc:'Have 3 friends on GATETrack',Icon:Users,c:'#f472b6'}}
export function AchIcon({id,on=true,size=20}:{id:string,on?:boolean,size?:number}){
  const a=ACH[id];if(!a)return null;const {Icon}=a
  return <span title={a.name} className="grid shrink-0 place-items-center rounded-xl border" style={{width:size*1.9,height:size*1.9,borderColor:on?a.c:'rgba(255,255,255,.12)',background:on?a.c+'22':'transparent',boxShadow:on?`0 0 14px ${a.c}66`:'none',opacity:on?1:.35}}><Icon size={size} style={{color:on?a.c:'#a1a1aa'}}/></span>
}
