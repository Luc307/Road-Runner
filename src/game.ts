export const names=['Road Runner','Duck','Zebra','Mouflon','Astronaut']
export const worlds=['Desert Dash','City Park','Wild Savanna','Alpine Peaks','Lunar Outpost']
export const finishRow=60, raceLimit=35
const runnerHalfWidth=.09,runnerHalfDepth=.08
export const mod=(x:number,n:number)=>((x%n)+n)%n
export function rng(seed:number){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
export function player(name:string,s:number,x=0,bot=false){
 return {name,s,x,r:0,bot,d:0,j:0,landed:-10,fx:x,fr:0,tx:x,tr:0,score:0,coins:0,idle:0,death:'',at:0,vault:false,shield:0,ice:0,got:-10,think:0,place:0}
}
export function fillRace(players:Player[],size:number){
 while(players.length<size){
  const bot=player('Bot '+players.length,players.length%5,0,true)
  bot.think=.12+Math.random()*.32
  players.push(bot)
 }
 players.forEach((p,i)=>{p.x=i%2?Math.ceil(i/2):-i/2})
 return players
}
export type Player=ReturnType<typeof player>
export function game(seed:number,theme:number,type:string,players:Player[]){
 return {seed,theme,type,players,t:0,edge:-8,taken:{} as Record<string,boolean>,done:false}
}
export type Game=ReturnType<typeof game>
// Weighted crossings, longest starting stretch and scenery density by world.
const terrain=[
 {mix:'rrrrrrwl',length:3,density:.14},
 {mix:'rrwwwwwl',length:2,density:.24},
 {mix:'rrrrwwwl',length:2,density:.16},
 {mix:'rrwwwlll',length:2,density:.31},
 {mix:'rrrwwllll',length:3,density:.2},
]
function crossing(seed:number,theme:number,row:number){
 // Replay at most twelve rows, independent of simulation time and cache order.
 const start=row-mod(row-2,12),world=terrain[theme]
 const random=rng(seed^Math.imul(start,0x27d4eb2d))
 const level=Math.min(1,start/120)
 for(let i=start;i<start+11;){
  const kind=world.mix[Math.floor(random()*world.mix.length)]
  const max=kind==='l'?1+level:world.length+2*level
  i=Math.min(start+11,i+1+Math.floor(random()*max))
  if(row<i)return kind
  i+=1+Math.floor(random()*(3-level))
  if(row<i)return 'g'
 }
 return 'g'
}
export function lane(g:Game,r:number){
 const special=g.type==='special'
 const seed=special?g.seed:Math.imul(g.seed,0x45d9f3b)^Math.imul(g.theme,0x9e3779b9)
 const n=rng(Math.imul(r+438,0x45d9f3b)^seed)
 const int=(v:number)=>Math.floor(n()*v)
 const level=Math.max(0,Math.min(1,r/120))
 const kind=r<2?'g':special?(r<finishRow&&[3,7,8,11].includes(r%12)?'r':'g'):crossing(seed,g.theme,r)
 const truck=kind==='r'&&r>4&&n()<.24
 const direction=special?(r%2?1:-1):n()<.5?1:-1
 const speed=direction*(kind==='w'?1+n()*.6+.45*level:kind==='l'?55+6*n()+7*level:1.8+n()*1.5+(special?Math.min(1,r*.012):1.4*level))
 const gap=kind==='l'?Math.abs(speed)*(5-level+n()*2):kind==='w'?4.4+n()+.5*level:6.6+n()*2+(truck?2:0)
 const blocks=new Map<number,number>()
 // Interpolate seeded waypoints at most twelve tiles apart over twelve rows.
 const waypoint=(i:number)=>Math.floor(13*rng(seed^Math.imul(i,0x85ebca6b))())-6
 const path=(i:number)=>{
  const section=Math.floor(i/12),t=mod(i,12)
  return Math.round((waypoint(section)*(12-t)+waypoint(section+1)*t)/12)
 }
 const entry=path(r-1),exit=path(r)
 if(kind==='g')for(let i=-28;i<=28;i++){
  if(Math.abs(i)<=8&&(r>=-2&&r<=1||i===entry||i===exit))continue
  if(n()<(Math.abs(i)>8?.74:special?0:terrain[g.theme].density+.06*level)||Math.abs(i)===9)blocks.set(i,int(10))
 }
 const coin=special?Infinity:r===1?2:r>2&&kind!=='w'&&n()<.44?int(15)-7:Infinity
 blocks.delete(coin)
 const drops=new Map<number,number>()
 if(special&&r<finishRow&&r%12===6){
  const shift=int(4)
  for(let x=-8+shift;x<8;x+=4)drops.set(x,4)
 }
 return {kind,blocks,drops,speed,gap,offset:n()*gap,truck,color:int(6),coin,seed:int(1000)}
}
export type Lane=ReturnType<typeof lane>
const cache=new WeakMap<Game,Map<number,Lane>>()
export function getLane(g:Game,r:number){
 let m=cache.get(g)
 if(!m){m=new Map();cache.set(g,m)}
 if(!m.has(r)){if(m.size>160)m.clear();m.set(r,lane(g,r))}
 return m.get(r)!
}
export function near(l:Lane,x:number,t:number){
 return x+mod(l.offset+l.speed*t-x+l.gap/2,l.gap)-l.gap/2
}
function danger(g:Game,x:number,row:number,t:number,inAir=false,vault=false){
 const r=Math.round(row),l=getLane(g,r)
 const dist=Math.abs(near(l,x,t)-x)
 if(l.kind==='w')return !inAir&&(dist>1.68||Math.abs(x)>8.55)?'Splash!':''
 if(inAir&&vault)return ''
 const halfWidth=l.kind==='l'?8.95:l.kind==='r'?l.truck?1.5:.86:0
 const halfDepth=l.kind==='l'?.44:.39
 return halfWidth&&Math.abs(row-r)<halfDepth+runnerHalfDepth&&dist<halfWidth+runnerHalfWidth?'Splat!':''
}
export function hit(g:Game,p:Player,why:string){
 if(p.death)return
 if(why!=='Left behind!'&&why!=='Snatched!'){
  if(p.shield>g.t)return
  if(g.type==='special'){
   p.ice=g.t+.85;p.shield=p.ice+.65
   return
  }
 }
 p.place=g.players.filter(o=>!o.death).length;p.death=why;p.at=g.t
}
export function input(g:Game,p:Player,d:number){
 if(g.done||p.death||p.ice>g.t||g.t<0)return
 if(!Number.isInteger(d)||d<0||d>3)return
 const continuing=p.j>0&&!p.vault&&(d===p.d||p.j<=.55)
 const x=!p.j?p.x:continuing?p.tx:p.fx
 const r=!p.j?p.r:continuing?p.tr:p.fr
 const a=target(g,{x,r,score:p.score},d)
 if(!a||p.j&&a.x===p.tx&&a.r===p.tr)return
 p.fx=x;p.fr=r;p.tx=a.x;p.tr=a.r
 if(!p.j)p.j=1
 else p.j=Math.max(p.j,.65)
 p.d=d
 if(a.vault&&!p.vault)p.got=g.t
 p.vault=a.vault
 if(g.players.length>1)p.idle=0
 return true
}
export function cutoff(g:Game){
 if(g.type==='special')return -Infinity
 if(g.players.length===1)return g.edge
 return Math.max(g.t+Math.max(0,g.t-25)*.85-6,Math.max(...g.players.map(o=>o.score))-10)
}
function target(g:Game,p:Pick<Player,'x'|'r'|'score'>,d:number){
 if(g.type==='special'){
  if(p.r>=finishRow)return null
  const vault=d!==2&&getLane(g,p.r).drops.has(p.x)
  return {x:Math.max(-8,Math.min(8,p.x+(d===1?1:d===3?-1:0))),r:p.r+(d===2?0:vault?3:1),vault}
 }
 const r=p.r+[1,0,-1,0][d],l=getLane(g,r)
 let x=p.x+[0,1,0,-1][d]
 if(l.kind!=='w')x=Math.round(x)
 return r>=Math.max(-1,p.score-5)&&Math.abs(x)<=8.45&&!l.blocks.has(x)?{x,r,vault:false}:null
}
const hopDuration=(g:Game,vault:boolean)=>g.type==='special'?(vault?.38:.23):.1
const hopRemaining=(timeLeft:number)=>timeLeft*(.4+.6*timeLeft)
function safeHop(g:Game,p:Player,a:NonNullable<ReturnType<typeof target>>,t:number){
 const duration=hopDuration(g,a.vault)
 for(let elapsed=.125;elapsed<=1;elapsed+=.125){
  const progress=1-hopRemaining(1-elapsed)
  if(danger(g,p.x+(a.x-p.x)*progress,p.r+(a.r-p.r)*progress,t+duration*elapsed,elapsed<1,a.vault))return false
 }
 const landing=getLane(g,a.r),drift=landing.kind==='w'?landing.speed*.08:0
 return !danger(g,a.x+drift,a.r,t+duration+.08)
}
function botMove(g:Game,p:Player){
 const race=g.type==='special',phase=mod(p.r,12)
 const pads=race&&phase<6?[...getLane(g,p.r+6-phase).drops.keys()]:[]
 const padDistance=(x:number)=>pads.length?Math.min(...pads.map(pad=>Math.abs(pad-x))):0
 const directions=g.players.indexOf(p)%2?[0,1,3,2]:[0,3,1,2]
 const forward=target(g,p,0)
 const lane=getLane(g,p.r)
 const waitingIsSafe=[.08,.16,.24].every(delay=>
  !danger(g,p.x+(lane.kind==='w'?lane.speed*delay:0),p.r,g.t+delay))
 let best=-Infinity,move=-1
 let landing:NonNullable<ReturnType<typeof target>>|undefined
 for(const d of directions){
  const a=target(g,p,d)
  if(!a||!safeHop(g,p,a,g.t))continue
  const next={...p,x:a.x,r:a.r}
  const ahead=target(g,next,0)
  const advances=(race&&a.r>=finishRow)||(ahead&&safeHop(g,next,ahead,g.t+hopDuration(g,a.vault)+.025))
  if(waitingIsSafe&&(d===2||!race&&d!==0&&forward&&!advances))continue
  const heading=d===p.d?.12:0
  const score=(a.r-p.r)*4-padDistance(a.x)*.85-Math.abs(a.x)*.04+heading+(advances?1.2:0)+Math.random()*.5
  if(score>best){best=score;move=d;landing=a}
 }
 if(!landing){
  p.think=g.t+.08+Math.random()*.09
  return
 }
 const safeGround=getLane(g,landing.r).kind==='g'
 const reaction=safeGround?(race?.15:.19)+Math.random()*.16:.035+Math.random()*.045
 p.think=g.t+hopDuration(g,landing.vault)+reaction
 input(g,p,move)
}
export function step(g:Game,dt:number){
 if(g.done)return
 g.t+=dt
 if(g.t<0)return
 const race=g.type==='special'
 const multi=g.players.length>1
 if(!race&&!multi){
  const p=g.players[0]
  if(p&&p.idle>=3)g.edge=Math.max(g.edge,p.score-8+(p.idle+dt-3)*1.6)
 }
 const edge=cutoff(g)
 for(const p of g.players){
  if(p.death)continue
  p.idle+=dt
  if(p.bot&&!p.j&&p.ice<=g.t&&g.t>=p.think)botMove(g,p)
  if(p.j){
   const next=Math.max(0,p.j-dt/hopDuration(g,p.vault))
   const progress=1-hopRemaining(next)/hopRemaining(p.j)
   p.x+=(p.tx-p.x)*progress;p.r+=(p.tr-p.r)*progress;p.j=next
   if(!p.j){p.x=p.tx;p.r=p.tr;p.vault=false;p.landed=g.t;if(p.r>p.score){p.score=p.r;p.idle=0}}
  }else if(getLane(g,p.r).kind==='w')p.x+=getLane(g,p.r).speed*dt
  const why=danger(g,p.x,p.r,g.t,!!p.j,p.vault)
  if(why)hit(g,p,why)
  if(race)continue
  if(p.r<=edge)hit(g,p,multi?'Left behind!':'Snatched!')
  if(p.death||p.j)continue
  const r=Math.round(p.r),l=getLane(g,r)
  if(p.x===l.coin&&!g.taken[r]){g.taken[r]=true;p.coins++}
 }
 const alive=g.players.filter(p=>!p.death)
 if(race&&(alive.some(p=>p.score>=finishRow)||g.t>=raceLimit)){
  g.done=true
  for(const p of alive)p.place=1+alive.filter(o=>o.r>p.r+1e-6).length
  return
 }
 if(!alive.length||multi&&alive.length===1){g.done=true;if(alive.length)alive[0].place=1}
}

// Time until the front reaches the playable strip, in either direction.
export function crossingLamp(l:Lane,t:number){
 const remaining=mod(-8.5-8.95-Math.sign(l.speed)*near(l,0,t),l.gap)/Math.abs(l.speed)
 const flash=Math.floor((1.4-remaining)*5+1e-9)
 return flash>=0&&flash<6?flash%2:-1
}

