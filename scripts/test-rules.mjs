import assert from 'node:assert/strict'
import {game,player,step,getLane,lane,input,hit} from '../src/game.ts'
const p=player('A',0),b=player('B',1,2)
const g=game(42,0,'special',[p,b])
for(let r=0;r<=60;r++)assert.equal(lane(g,r).drops.size,r%12===6?4:0)
for(const o of [p,b]){o.r=6;o.x=[...lane(g,6).drops.keys()][0]}
step(g,.01)
assert.equal(p.tr,9)
assert.equal(b.tr,9)
hit(g,p,'Splat!')
assert.ok(!p.death&&p.ice>g.t)
b.j=0;b.r=b.score=60
step(g,.01)
assert.ok(g.done&&b.place===1)
const race=game(7,0,'special',[player('C',0),player('D',0)])
const [c,d]=race.players
input(race,c,2);input(race,d,1)
step(race,1/90)
assert.equal(c.tr,0)
assert.equal(d.tx,1)
assert.equal(d.tr,1)
race.t=35
step(race,1/90)
assert.ok(race.done&&d.place===1&&c.place===2)
const tied=game(7,0,'special',[player('C',0),player('D',0)])
while(!tied.done)step(tied,1/90)
assert.ok(tied.players.every(o=>o.place===1&&!o.death))
for(let s=0;s<5;s++){
 const d=game(100,s,'daily',[player('A',s)])
 for(let r=0;r<80;r++)assert.deepEqual(lane(d,r),lane({...d,t:30},r))
 d.players[0].idle=9;step(d,.01)
 assert.equal(d.players[0].death,'Snatched!')
}
for(const type of ['multi','special'])for(const size of [3,5,10]){
 const m=game(42,0,type,Array.from({length:size},(_,i)=>player('Bot',i%5,i-5,true)))
 for(let i=0;i<20000&&!m.done;i++)step(m,1/90)
 assert.ok(m.done)
 if(type==="special"){assert.ok(m.players.some(p=>p.place===1&&p.score===60));continue}
 assert.deepEqual(m.players.map(o=>o.place).sort((a,b)=>a-b),Array.from({length:size},(_,i)=>i+1))
}
for(let theme=0;theme<5;theme++){
 const openings=new Set()
 for(let seed=0;seed<32;seed++){
  const g=game(seed,theme,'solo',[])
  openings.add(Array.from({length:12},(_,r)=>lane(g,r).kind).join(''))
 }
 assert.ok(openings.size>4)
}
for(const kind of ['w','l']){
 const p=player('A',0),g=game(123,0,'solo',[p])
 const r=Array.from({length:200},(_,i)=>i).find(i=>lane(g,i).kind===kind)
 assert.ok(r)
 p.r=r
 const l=getLane(g,r)
 l.offset=0
 step(g,.01)
 if(kind==='w'){assert.ok(p.x!==0&&!p.death);l.offset=2.5;step(g,.01)}
 assert.equal(p.death,kind==='w'?'Splash!':'Splat!')
}
console.log('Rules passed')
