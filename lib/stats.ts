import {supabase} from './supabase'
import {iso,addDays} from './schedule'
export type Row={study_date:string,session_idx:number,done:boolean,seconds:number}
export function stats(rows:Row[]){
  const today=iso(new Date())
  let streak=0,d=rows.some(r=>r.study_date===today&&r.done)?today:addDays(today,-1)
  while(rows.some(r=>r.study_date===d&&r.done)){streak++;d=addDays(d,-1)}
  return {streak,total_seconds:rows.reduce((a,r)=>a+r.seconds,0),sessions_done:rows.filter(r=>r.done).length}
}
// updates the leaderboard row only if the user already created one
export async function syncBoard(rows:Row[]){
  const {data:{user}}=await supabase.auth.getUser();if(!user)return
  await supabase.from('leaderboard').update({...stats(rows),updated_at:new Date().toISOString()}).eq('user_id',user.id)
}
