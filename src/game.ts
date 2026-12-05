export const names=['Road Runner','Duck','Zebra','Among Us','Astronaut']
export const worlds=['Desert Dash','Willow Creek','Wild Savanna','The Skeld','Lunar Outpost']
export const items=['Blaster','Extra life','Shield','Freeze','Dash']
export const mod=(x:number,n:number)=>((x%n)+n)%n
export function rng(seed:number){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
export function player(name:string,s:number,x=0,bot=false){
 return {name,s,x,r:0,bot,d:0,j:0,tx:x,tr:0,score:0,coins:0,idle:0,death:'',at:0,q:[] as number[],life:false,shield:0,ice:0,ammo:0,boost:0,shot:0,item:-1,got:-10,think:0,place:0}
}
export type Player=ReturnType<typeof player>
export function game(seed:number,theme:number,type:string,players:Player[]){
 return {seed,theme,type,players,t:0,taken:{} as Record<string,boolean>,done:false}
}
export type Game=ReturnType<typeof game>
export function lane(g:Game,r:number){
 const special=g.type==='special'
 const n=rng(Math.imul(r+438,0x45d9f3b)^g.seed)
 const int=(v:number)=>Math.floor(n()*v)
 const sets=['rrrgg','rgrrg','wwggg','rrglg','wwwgg','lgrrg','rrrrg']
 const mix=[[0,1,2,3,5,6],[2,4,2,0,1,3],[0,2,1,6,3],[5,3,1,2,0],[4,5,1,3,0]][g.theme]
 const group=rng(Math.imul(Math.floor((r-2)/5),0x27d4eb2d)^g.seed)()
 const kind=r<2?'g':special?(r%7===6?'r':'g'):r<12?['rrrggwwglg','wwggrrrglg','rrgwwgrrrg','rglgrrgwwg','wwgrrglgrg'][g.theme][r-2]:sets[mix[Math.floor(group*mix.length)]][(r-2)%5]
 const truck=kind==='r'&&r>4&&n()<.24
 const speed=(r%2?1:-1)*(kind==='w'?1+n()*.6:kind==='l'?18:1.8+n()*1.5+Math.min(1,r*.012))
 const gap=kind==='l'?125:kind==='w'?5.3:6.6+n()*2+(truck?2:0)
 const blocks=new Map<number,number>()
 const path=(i:number)=>Math.round(4*Math.sin(i*.19+g.seed))
 if(kind==='g')for(let i=-28;i<=28;i++){
  if(Math.abs(i)<=8&&(r===0||r===1||i===path(r)||i===path(r-1)))continue
  if(n()<(Math.abs(i)>8?.74:special?.065:.25)||Math.abs(i)===9)blocks.set(i,int(6))
 }
 const coin=r===1?2:r>2&&kind!=='w'&&n()<.44?int(15)-7:Infinity
 blocks.delete(coin)
 const drops=new Map<number,number>()
 if(special&&r>0&&kind==='g'&&r%2)for(let i=-8;i<=8;i+=4){
  const x=Math.min(8,i+int(3))
  if(x!==coin){drops.set(x,int(5));blocks.delete(x)}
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
function danger(l:Lane,x:number,t:number){
 const dist=Math.abs(near(l,x,t)-x)
 return l.kind==='w'?(dist>1.68||Math.abs(x)>8.55?'Splash!':''):dist<(l.kind==='l'?9.13:l.kind==='r'?l.truck?1.66:1.03:0)?'Splat!':''
}
export function hit(g:Game,p:Player,why:string){
 if(p.death)return
 if(why!=='Left behind!'&&why!=='Snatched!'){
  if(p.shield>g.t)return
  if(p.life){p.life=false;p.shield=g.t+2;return}
 }
 p.place=g.players.filter(o=>!o.death).length;p.death=why;p.at=g.t
}
export function input(g:Game,p:Player,d:number){
 if(g.done||p.death||p.ice>g.t||g.t<0)return
 if(d===4){
  if(!p.ammo||p.shot>g.t)return
  p.ammo--;p.shot=g.t+.35
  for(const o of g.players)if(o!==p&&Math.hypot(o.r-p.r,o.x-p.x)<3.2)hit(g,o,'Blasted!')
 }else if(Number.isInteger(d)&&d>=0&&d<=3&&p.q.length<2){
  p.q.push(d)
  if(d===0&&p.boost>g.t&&p.q.length===1)p.q.push(d)
 }
}
export function cutoff(g:Game){
 const speed=g.type==='special'?1.65:1
 return Math.max(g.t*speed+Math.max(0,g.t-25)*.85-6,Math.max(...g.players.map(o=>o.score))-10)
}
function target(g:Game,p:Player,d:number){
 const r=p.r+[1,0,-1,0][d],l=getLane(g,r)
 let x=p.x+[0,1,0,-1][d]
 if(l.kind!=='w')x=Math.round(x)
 return r>=Math.max(-1,p.score-5)&&Math.abs(x)<=8.45&&!l.blocks.has(x)?{x,r,l}:null
}
export function step(g:Game,dt:number){
 if(g.done)return
 g.t+=dt
 if(g.t<0)return
 const multi=g.players.length>1
 for(const p of g.players){
  if(p.death)continue
  p.idle+=dt
  if(p.bot&&!p.j&&g.t>p.think){
   p.think=g.t+.21+Math.random()*.25
   if(p.ammo&&g.players.some(o=>o!==p&&!o.death&&Math.hypot(o.r-p.r,o.x-p.x)<3.2))input(g,p,4)
   const side=Math.random()<.5?1:3
   for(const d of Math.random()<.18?[side,0,4-side]:[0,side,4-side]){
    const a=target(g,p,d)
    if(a&&(!danger(a.l,a.x,g.t+.2)||Math.random()<.05)){input(g,p,d);break}
   }
  }
  if(!p.j&&p.q.length&&p.ice<=g.t){
   p.d=p.q.shift()!
   const a=target(g,p,p.d)
   if(a){p.tx=a.x;p.tr=a.r;p.j=1;p.idle=0}
  }
  if(p.j){
   const delta=Math.min(p.j,dt/(p.boost>g.t?.075:.115))
   p.x+=(p.tx-p.x)*delta/p.j;p.r+=(p.tr-p.r)*delta/p.j;p.j-=delta
   if(!p.j){p.x=p.tx;p.r=p.tr;p.score=Math.max(p.score,p.r)}
  }else if(getLane(g,p.r).kind==='w')p.x+=getLane(g,p.r).speed*dt
  const r=Math.round(p.r),l=getLane(g,r),why=danger(l,p.x,g.t)
  if(why&&(!p.j||l.kind!=='w'))hit(g,p,why)
  if(p.idle>9)hit(g,p,'Snatched!')
  if(multi&&p.r<cutoff(g))hit(g,p,'Left behind!')
  if(p.death||p.j)continue
  if(p.x===l.coin&&!g.taken[r]){g.taken[r]=true;p.coins++}
  const id=r+','+p.x,item=l.drops.get(p.x)
  if(item!==undefined&&!g.taken[id]){
   g.taken[id]=true;p.item=item;p.got=g.t
   if(item===0)p.ammo=2
   if(item===1)p.life=true
   if(item===2)p.shield=g.t+3
   if(item===3)for(const o of g.players)if(o!==p&&o.shield<=g.t&&Math.abs(o.r-p.r)<6)o.ice=g.t+1.25
   if(item===4)p.boost=g.t+3
  }
 }
 const alive=g.players.filter(p=>!p.death)
 if(!alive.length||multi&&alive.length===1){g.done=true;if(alive.length)alive[0].place=1}
}

