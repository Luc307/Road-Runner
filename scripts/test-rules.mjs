import assert from 'node:assert/strict'
import {game,player,step,getLane,lane,input,hit} from '../src/game.ts'
const p=player('A',0),b=player('B',1,2)
const g=game(42,0,'special',[p,b])
const collect=i=>{
 getLane(g,0).drops.set(0,i)
 delete g.taken['0,0']
 step(g,.01)
}
collect(1)
hit(g,p,'Splat!')
assert.ok(!p.life&&!p.death&&p.shield>0)
collect(2)
hit(g,p,'Blasted!')
assert.ok(!p.death&&p.shield>=3)
collect(3)
assert.ok(b.ice>g.t)
collect(4)
assert.ok(p.boost>g.t)
collect(0)
input(g,p,4)
step(g,.01)
assert.ok(g.done&&p.place===1&&b.death==='Blasted!')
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
 assert.deepEqual(m.players.map(o=>o.place).sort((a,b)=>a-b),Array.from({length:size},(_,i)=>i+1))
}
for(const r of [7,10]){
 const p=player('A',0),g=game(123,0,'solo',[p])
 p.r=r
 const l=getLane(g,r)
 l.offset=0
 step(g,.01)
 if(r===7){assert.ok(p.x!==0&&!p.death);l.offset=2.5;step(g,.01)}
 assert.equal(p.death,r===7?'Splash!':'Splat!')
}
console.log('Rules passed')
