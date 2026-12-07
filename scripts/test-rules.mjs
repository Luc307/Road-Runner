import assert from 'node:assert/strict'
import {game,player,step,getLane,lane,input,hit,cutoff,near,usePowerUp,vehicleKey} from '../src/game.ts'

{
 const p=player('A',0),g=game(42,0,'solo',[p])
 input(g,p,0)
 step(g,.03)
 assert.ok(p.r>.23,'The hop moves promptly after input')
 step(g,.05)
 const beforeLanding=p.r
 step(g,.025)
 assert.equal(p.r,1)
 assert.ok(1-beforeLanding<.16,'The hop slows before landing')
 assert.equal(p.j,0)
}

for(const type of ['solo','multi','special']){
 const p=player('A',0),g=game(42,0,type,[p])
 step(g,.1)
 assert.equal(p.j,0,'Standing still requires no input')
 input(g,p,0)
 assert.equal(p.j,1,'An input starts the hop immediately')
 getLane(g,2).kind='g'
 assert.equal(input(g,p,0),true,'A second tap extends the current hop immediately')
 assert.equal(p.tr,2)
 step(g,.4)
 step(g,.4)
 assert.deepEqual([p.r,p.j],[2,0],'Two taps complete two steps')
}

{
 const p=player('A',0),g=game(42,0,'solo',[p])
 input(g,p,0)
 step(g,.025)
 const r=p.r
 assert.equal(input(g,p,1),true,'A new direction immediately redirects the active hop')
 assert.deepEqual([p.x,p.r,p.tx,p.tr],[0,r,1,0],'Redirect starts at the visible position')
 step(g,.08)
 assert.equal(input(g,p,1),true,'A late input continues directly into the next tile')
 assert.equal(p.tx,2)
 step(g,.2)
 assert.deepEqual([p.x,p.r,p.j],[2,0,0],'Only the newest destination remains active')
}

for(let s=0;s<5;s++){
 const p=player('A',s),g=game(42,0,'solo',[p])
 const road=getLane(g,2)
 road.kind='r'
 road.length=2
 road.speed=0
 road.offset=1.10
 p.r=2
 step(g,.01)
 assert.equal(p.death,'','Every skin survives the same close pass')
 road.offset=.9
 step(g,.01)
 assert.equal(p.death,'Splat!','Every skin collides on a direct hit')
}

{
 const p=player('Bot',0,0,true),g=game(42,0,'multi',[p])
 g.t=2
 p.r=p.score=1
 const road=getLane(g,2)
 road.kind='r'
 road.speed=16
 road.offset=-road.speed*(g.t+.09)
 step(g,1/90)
 assert.ok(!p.j||p.tr!==2,'Bot avoids traffic crossing its path before landing')
}
for(const type of ['multi','special']){
 const p=player('Bot',0,0,true),g=game(42,0,type,[p])
 step(g,1/90)
 assert.equal(p.tr,1)
 while(p.j)step(g,1/90)
 assert.ok(p.think-g.t>=.12,'Bots pause to react after a safe landing')
 for(let i=0;i<9;i++)step(g,1/90)
 assert.equal(p.j,0,'Bots do not hop again immediately')
}
{
 const p=player('A',0),g=game(42,0,'solo',[p])
 for(const r of [1,2]){getLane(g,r).kind='g';getLane(g,r).blocks.clear()}
 getLane(g,1).coin=0
 input(g,p,0)
 input(g,p,0)
 step(g,.1)
 assert.equal(p.coins,1,'A chained hop collects a coin it passes over')
 step(g,.1)
 assert.equal(p.coins,1)
}
{
 const a=player('A',0),b=player('B',1,2),g=game(42,0,'special',[a,b])
 input(g,a,1)
 step(g,.1)
 assert.deepEqual([a.x,a.r],[1,0],'Special uses standard lateral movement')
 assert.ok(Array.from({length:60},(_,r)=>lane(g,r).kind).filter(k=>k!=='g').length<=12)
 hit(g,a,'Splat!')
 step(g,.01)
 assert.ok(g.done&&b.place===1&&a.place===2)
}
function powerMatch(){
 const a=player('A',0),b=player('B',1,2),c=player('C',2,4)
 const g=game(42,0,'special',[a,b,c])
 return {g,a,b,c}
}
{
 const {g,a,b}=powerMatch()
 const [col,item]=getLane(g,2).drops.entries().next().value
 a.x=b.x=col;a.r=b.r=2
 step(g,.01)
 assert.equal(a.item,item)
 assert.equal(b.item,null,'A lucky block can only be claimed once')
 const [next]=[...getLane(g,2).drops.keys()].filter(x=>x!==col)
 a.x=next;b.x=2
 step(g,.01)
 assert.ok(!g.taken['2/'+next],'A runner holding an item leaves the block available')
}
for(const item of ['peel','seeker','shell','rocket','ink','feather']){
 const {g,a,b,c}=powerMatch()
 a.r=3;b.r=2;c.r=4
 a.item=item
 if(item==='peel')b.x=0
 if(item==='shell'||item==='seeker')c.x=0
 if(item==='rocket'){
  const road=getLane(g,5)
  road.offset=road.speed=0
  b.r=c.r=6
  getLane(g,4).blocks.set(0,0)
 }
 assert.equal(usePowerUp(g,a),true)
 assert.equal(a.item,null)
 for(let i=0;i<20;i++)step(g,.01)
 if(item==='peel')assert.ok(b.ice>g.t)
 if(item==='shell'||item==='seeker'){
  assert.ok(c.ice>g.t&&b.ice===0)
  assert.equal(input(g,c,0),undefined,'A spinning runner cannot move')
 }
 if(item==='ink')assert.ok(b.ink===0&&c.ink===0&&a.ink<0)
 if(item==='feather')assert.ok(a.vault&&a.r>4)
 if(item==='rocket'){
  for(let i=0;i<131;i++)step(g,.01)
  assert.equal(a.r,10)
  assert.ok(g.broken['4/0'])
  assert.ok(g.broken[vehicleKey(getLane(g,5),5,0,g.t)])
 }
}
{
 const {g,a,c}=powerMatch()
 c.x=0;c.r=3
 getLane(g,2).blocks.set(0,0)
 a.item='shell'
 usePowerUp(g,a)
 step(g,.25)
 assert.equal(g.projectiles.length,0)
 assert.equal(c.ice,0,'A shell breaks on scenery before reaching the runner behind it')
}
for(let s=0;s<5;s++){
 const d=game(100,s,'daily',[player('A',s)])
 for(let r=0;r<80;r++)assert.deepEqual(lane(d,r),lane({...d,t:30},r))
 while(cutoff(d)<-.02){step(d,.01);assert.ok(!d.players[0].death)}
 step(d,.05)
 assert.equal(d.players[0].death,'Snatched!')
}
for(const type of ['multi','special'])for(const size of [3,5,10]){
 const m=game(42,0,type,Array.from({length:size},(_,i)=>player('Bot',i%5,i-5,true)))
 for(let i=0;i<20000&&!m.done;i++)step(m,1/90)
 assert.ok(m.done)
 assert.deepEqual(m.players.map(o=>o.place).sort((a,b)=>a-b),Array.from({length:size},(_,i)=>i+1))
}
for(let theme=0;theme<5;theme++){
 const openings=new Set()
 for(let seed=0;seed<32;seed++){
  const g=game(seed,theme,'solo',[])
  openings.add(Array.from({length:12},(_,r)=>lane(g,r).kind).join(''))
 }
 assert.ok(openings.size>=20,'Nearby seeds should generate varied opening stretches')
 const props=new Set(),roads=[[],[]]
 for(let seed=0;seed<12;seed++){
  const g=game(seed,theme,'solo',[])
  let reachable=new Set([0]),streak=0
  for(let r=0;r<180;r++){
   const l=lane(g,r)
   for(const prop of l.blocks.values())props.add(prop)
   streak=l.kind==='g'?0:streak+1
   assert.ok(streak<=7,'Players get regular safe ground')
   if(l.kind==='l'){
    assert.ok(Math.abs(l.speed)>=22&&Math.abs(l.speed)<=47)
    assert.ok(l.gap>=4*Math.abs(l.speed))
   }
   if(l.kind==='r'&&(r<30||r>=120))roads[Number(r>=120)].push(Math.abs(l.speed))
   reachable=new Set([...reachable].filter(x=>!l.blocks.has(x)))
   for(const x of reachable)for(const y of [x-1,x+1])
    if(Math.abs(y)<=8&&!l.blocks.has(y))reachable.add(y)
   assert.ok(reachable.size,'Static scenery must leave a connected route')
  }
 }
 assert.deepEqual([...props].sort(),Array.from({length:10},(_,i)=>i))
 const [early,late]=roads.map(values=>values.reduce((sum,v)=>sum+v,0)/values.length)
 assert.ok(late>early+.6,'Traffic grows faster with distance')
}
for(const kind of ['w','l']){
 const p=player('A',0),g=game(123,0,'solo',[p])
 const r=Array.from({length:200},(_,i)=>i).find(i=>lane(g,i).kind===kind)
 assert.ok(r)
 p.r=r
 const l=getLane(g,r)
 l.offset=0
 step(g,.01)
 if(kind==='w'){assert.equal(p.x,l.speed*.01);assert.ok(!p.death);l.offset=l.gap/2;step(g,.01)}
 assert.equal(p.death,kind==='w'?'Splash!':'Splat!')
}
import {crossingLamp} from '../src/game.ts'
for(const speed of [-60,60]){
 const l={length:17.9,gap:300,offset:-Math.sign(speed)*(8.5+8.95),speed}
 for(const entry of [0,5,10]){
  assert.equal(crossingLamp(l,entry-1.5),-1)
  assert.notEqual(crossingLamp(l,entry-.41),crossingLamp(l,entry-.21))
  assert.ok(crossingLamp(l,entry-.201)>=0)
  for(const t of [-.2,-.1,0,.4])assert.equal(crossingLamp(l,entry+t),-1)
 }
}
// A landing on either square of a drifting log stays centered as it moves.
for(const x of [-1,0]){
 const p=player('Duck',1,x),g=game(42,1,'solo',[p])
 const water=getLane(g,1)
 Object.assign(water,{kind:'w',platform:'log',length:2,speed:1,offset:-.25,gap:6})
 input(g,p,0)
 step(g,.1)
 const seat=()=>p.x-near(water,p.x,g.t)
 assert.ok(Math.abs(seat()-(x+.5))<1e-8)
 step(g,.05)
 assert.ok(Math.abs(seat()-(x+.5))<1e-8)
}
for(const direction of [-1,1])for(const front of [false,true]){
 const p=player('Zebra',2,front?direction:0),g=game(42,2,'solo',[p])
 const water=getLane(g,0)
 Object.assign(water,{kind:'w',platform:'crocodile',length:3,offset:0,speed:direction,gap:6})
 step(g,.01)
 assert.equal(p.death,front?'Chomp!':'')
}
{
 const p=player('Duck',1),g=game(42,1,'solo',[p]),start=cutoff(g)
 step(g,.1)
 assert.ok(cutoff(g)>start,'Camera starts scrolling immediately')
 const before=cutoff(g)
 input(g,p,0)
 step(g,.05)
 assert.ok(cutoff(g)-before>.1,'Forward hops advance the camera during the hop')
}
for(let theme=0;theme<5;theme++){
 const runs=new Set(),sizes=new Set()
 let tunnel=false
 for(let seed=0;seed<8;seed++){
  const g=game(seed,theme,'solo',[])
  let previous='',length=0
  for(let r=2;r<160;r++){
   const l=getLane(g,r)
   length=l.kind===previous?length+1:1
   previous=l.kind
   if(length>=3)runs.add(l.kind)
   if(l.kind==='r')sizes.add(l.length)
   if(l.kind==='g'){
    const open=Array.from({length:17},(_,i)=>i-8).filter(x=>!l.blocks.has(x))
    assert.equal(open.length,open.at(-1)-open[0]+1,'Clearings have no isolated bays')
    if(open.length===1)tunnel=true
   }
  }
 }
 assert.equal(runs.size,4)
 assert.equal(sizes.size,3)
 assert.ok(tunnel)
}
console.log('Rules passed')
