export const LEVELS=[{n:1,name:'Bit',min:0},{n:2,name:'Nibble',min:300},{n:3,name:'Byte',min:900},{n:4,name:'Kilobyte',min:2000},{n:5,name:'Megabyte',min:4000},
  {n:6,name:'Gigabyte',min:7000},{n:7,name:'Terabyte',min:11000},{n:8,name:'Petabyte',min:16000},{n:9,name:'Exabyte',min:22000},{n:10,name:'Zettabyte',min:30000}]
export function levelOf(xp:number){
  let i=0;LEVELS.forEach((l,k)=>{if(xp>=l.min)i=k})
  const c=LEVELS[i],n=LEVELS[i+1]
  return {n:c.n,name:c.name,next:n?n.min:0,nextName:n?n.name:'',pct:n?Math.round((xp-c.min)/(n.min-c.min)*100):100}
}
