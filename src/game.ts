export const names=['Road Runner','Duck','Zebra','Mouflon','Shark']
export const worlds=['Desert Dash','City Park','Wild Savanna','Alpine Peaks','Coral Reef']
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
 return {seed,theme,type,players,t:0,edge:-5,trail:5,taken:{} as Record<string,boolean>,done:false}
}
export type Game=ReturnType<typeof game>
// Grow each seeded course in irregular stretches. Random access and network
// snapshots reconstruct the same rows regardless of simulation or camera order.
const mixes=['rrrrwwl','rrrrwwwl','rrrwwwll','rrrwwwll','rrrwwwll']
const courses=new Map<string,{rows:string[],random:()=>number}>()
function crossing(seed:number,theme:number,row:number){
 const key=seed+'/'+theme
 let course=courses.get(key)
 if(!course){
  if(courses.size>=24)courses.delete(courses.keys().next().value!)
  course={rows:['g','g'],random:rng(seed^0x56cae73b)}
  courses.set(key,course)
 }
 const {rows,random}=course
 while(rows.length<=row){
  const mix=mixes[theme],kind=mix[Math.floor(random()*mix.length)]
  const limit=kind==='l'?4:7
  const length=1+Math.floor(random()**1.5*limit)
  for(let i=0;i<length;i++)rows.push(kind)
  if(length<=3&&random()<.38)rows.push(kind==='r'?'l':'r')
  const rest=1+Math.floor(random()**1.8*6)
  for(let i=0;i<rest;i++)rows.push('g')
 }
 return rows[row]
}
type Platform='log'|'lily'|'carpet'|'crocodile'|'ice'|'reef'
const platforms:Platform[][]=[
 ['carpet','carpet','lily'],['log','log','lily','lily'],['log','lily','crocodile'],
 ['ice','log','lily'],['reef','reef','lily'],
]
export function lane(g:Game,r:number){
 const special=g.type==='special'
 const seed=special?g.seed:Math.imul(g.seed,0x45d9f3b)^Math.imul(g.theme,0x9e3779b9)
 const n=rng(Math.imul(r+438,0x45d9f3b)^seed)
 const int=(v:number)=>Math.floor(n()*v)
 const level=Math.max(0,Math.min(1,r/120))
 const kind=r<2?'g':special?(r<finishRow&&[3,7,8,11].includes(r%12)?'r':'g'):crossing(seed,g.theme,r)
 const platform=platforms[g.theme][int(platforms[g.theme].length)]
 const direction=n()<.5?1:-1
 const variant=int(1000)
 const length=kind==='l'?[5,9,13,3,7][g.theme]:kind==='w'?(platform==='lily'?1:platform==='crocodile'?3+int(2):2+int(3)):1+int(3)
 const speed=direction*(kind==='w'?(platform==='lily'?0:.55+n()*1.25+.35*level):kind==='l'?22+n()*20+level*5:1.35+n()*2.2+1.6*level)
 const gap=kind==='l'?Math.abs(speed)*(4+n()*2):kind==='w'?length+(platform==='lily'?1:1+int(3)):length+3+int(5)
 const blocks=new Map<number,number>()
 // Interpolate seeded waypoints at most twelve tiles apart over twelve rows.
 const waypoint=(i:number)=>Math.floor(13*rng(seed^Math.imul(i,0x85ebca6b))())-6
 const path=(i:number)=>{
  const section=Math.floor(i/12),t=mod(i,12)
  return Math.round((waypoint(section)*(12-t)+waypoint(section+1)*t)/12)
 }
 const entry=path(r-1),exit=path(r)
 // One connected clearing per row prevents pockets. The shared waypoint
 // links neighboring clearings, including occasional one-square passes.
 const grove=rng(seed^Math.imul(Math.floor(r/4),0x51f126bd))
 const shore=r>1&&!special&&(crossing(seed,g.theme,r-1)==='w'||crossing(seed,g.theme,r+1)==='w')
 const width=grove()<.14?(shore?1:0):3+Math.floor(grove()*9)
 const left=Math.min(entry,exit)-width-int(width?3:1)
 const right=Math.max(entry,exit)+width+int(width?3:1)
 if(kind==='g')for(let i=-28;i<=28;i++){
  const outside=Math.abs(i)>8
  if(outside?(Math.abs(i)===9||n()<.53):!special&&(r< -2||r>1)&&(i<left||i>right))blocks.set(i,int(10))
 }
 const clear=Array.from({length:17},(_,i)=>i-8).filter(x=>!blocks.has(x))
 const coin=special?Infinity:r===1?2:r>2&&kind!=='w'&&n()<.44?clear[int(clear.length)]:Infinity
 const drops=new Map<number,number>()
 if(special&&r<finishRow&&r%12===6){
  const shift=int(4)
  for(let x=-8+shift;x<8;x+=4)drops.set(x,4)
 }
 return {kind,blocks,drops,speed,gap,offset:kind==='w'&&platform==='lily'?mod(seed,2):Math.floor(n()*gap)+(length%2===0?.5:0),length,platform,variant,coin,seed:int(1000)}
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
 if(l.kind==='w'){
  if(inAir)return ''
  if(dist>l.length/2||Math.abs(x)>8.55)return 'Splash!'
  if(l.platform==='crocodile'&&(x-near(l,x,t))*Math.sign(l.speed)>l.length/2-.65)return 'Chomp!'
  return ''
 }
 if(inAir&&vault)return ''
 const halfWidth=l.kind==='l'||l.kind==='r'?l.length/2:0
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
 if(l.kind==='w'){
  const center=near(l,x,g.t+.1),first=center-(l.length-1)/2
  // Only snap a landing already over a platform. Each occupied square
  // has its own moving center, including even-length logs.
  if(Math.abs(x-center)<=l.length/2)x=first+Math.min(l.length-1,Math.max(0,Math.round(x-first)))
 }else x=Math.round(x)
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
// Look beyond the next landing. A pad may be safe now but lead straight
// into the trees on the far bank. Moving hazards are timed by safeHop.
function routeDistances(g:Game,p:Player){
 const first=Math.max(-1,p.score-5,p.r-5),last=p.r+9,columns=17
 const distances=new Int16Array((last-first+1)*columns).fill(-1)
 const passable=new Uint8Array(distances.length)
 const queue:number[]=[]
 for(let row=first;row<=last;row++){
  const l=getLane(g,row)
  for(let x=-8;x<=8;x++){
   const i=(row-first)*columns+x+8
   if(l.blocks.has(x)||l.kind==='w'&&!l.speed&&Math.abs(near(l,x,0)-x)>.49)continue
   passable[i]=1
   if(row===last){distances[i]=0;queue.push(i)}
  }
 }
 for(let cursor=0;cursor<queue.length;cursor++){
  const i=queue[cursor],column=i%columns
  for(const next of [i-columns,i+columns,column>0?i-1:-1,column<16?i+1:-1]){
   if(passable[next]&&distances[next]===-1){
    distances[next]=distances[i]+1
    queue.push(next)
   }
  }
 }
 return (x:number,row:number)=>{
  const distance=distances[(row-first)*columns+Math.round(x)+8]
  return distance>=0?distance:1000
 }
}
function botMove(g:Game,p:Player){
 const race=g.type==='special',phase=mod(p.r,12)
 const pads=race&&phase<6?[...getLane(g,p.r+6-phase).drops.keys()]:[]
 const padDistance=(x:number)=>pads.length?Math.min(...pads.map(pad=>Math.abs(pad-x))):0
 const directions=g.players.indexOf(p)%2?[0,1,3,2]:[0,3,1,2]
 const distance=race?undefined:routeDistances(g,p)
 const remaining=distance?.(p.x,p.r)??0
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
  const gain=distance?remaining-distance(a.x,a.r):0
  if(waitingIsSafe&&(race?d===2:gain<0||d===2&&gain===0))continue
  const heading=d===p.d?.12:0
  const score=(a.r-p.r)*(race?4:1)+gain*4-padDistance(a.x)*.85-Math.abs(a.x)*.04+heading+(advances?1.2:0)+Math.random()*.5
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
  if(p&&!p.death)g.edge=Math.max(g.edge+.50*dt,p.score-g.trail)
 }
 const edge=cutoff(g)
 for(const p of g.players){
  if(p.death)continue
  p.idle+=dt
  if(p.bot&&!p.j&&p.ice<=g.t&&g.t>=p.think)botMove(g,p)
  if(p.j){
   const next=Math.max(0,p.j-dt/hopDuration(g,p.vault))
   const progress=1-hopRemaining(next)/hopRemaining(p.j)
   const oldRow=p.r
   p.x+=(p.tx-p.x)*progress;p.r+=(p.tr-p.r)*progress;p.j=next
   if(!race&&!multi&&p.r>Math.max(oldRow,p.score))
    g.edge+=Math.min(.55*(p.r-Math.max(oldRow,p.score)),Math.max(0,p.r-2-g.edge))
   if(!p.j){
    p.x=p.tx;p.r=p.tr;p.vault=false;p.landed=g.t
    if(p.r>p.score){p.score=p.r;p.idle=0}
    const l=getLane(g,p.r)
    if(l.kind==='w'&&!danger(g,p.x,p.r,g.t)){
     const first=near(l,p.x,g.t)-(l.length-1)/2
     p.x=first+Math.round(p.x-first)
    }
   }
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
 const remaining=mod(-8.5-l.length/2-Math.sign(l.speed)*near(l,0,t),l.gap)/Math.abs(l.speed)
 const flash=Math.floor((1.4-remaining)*5+1e-9)
 return flash>=0&&flash<6?flash%2:-1
}

