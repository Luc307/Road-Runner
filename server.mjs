import {WebSocketServer} from 'ws'
import {DatabaseSync} from 'node:sqlite'
import {createHash} from 'node:crypto'
import {game,player,input,step,hit} from './src/game.ts'

export function attach(server){
 const db=new DatabaseSync(process.env.RANK_DB||'ranks.sqlite')
 db.exec('CREATE TABLE IF NOT EXISTS scores(day INTEGER,id TEXT,name TEXT,score INTEGER,PRIMARY KEY(day,id))')
 const ranked='WITH ranked AS (SELECT *, rank() over(partition by day order by score desc) pos FROM scores) '
 const board=db.prepare(ranked+'SELECT name,score,pos,id=? mine FROM ranked WHERE day=? ORDER BY pos LIMIT 100')
 const best=db.prepare(ranked+'SELECT min(pos) best FROM ranked WHERE id=?')
 const own=db.prepare(ranked+'SELECT score,pos FROM ranked WHERE day=? AND id=?')
 const record=db.prepare('INSERT INTO scores VALUES(?,?,?,?) ON CONFLICT(day,id) DO UPDATE SET score=max(score,excluded.score),name=excluded.name')
 const rooms=new Set(),ws=new WebSocketServer({noServer:true,maxPayload:1024})
 server.on('upgrade',(req,socket,head)=>{
  if(req.url.split('?')[0].endsWith('/race'))ws.handleUpgrade(req,socket,head,c=>ws.emit('connection',c))
 })
 const day=()=>Math.floor(Date.now()/86400000)
 function send(c,m){if(c.readyState===1&&c.bufferedAmount<65536)c.send(JSON.stringify(m))}
 function leave(c){
  const a=c.room
  if(!a)return
  if(a.g)hit(a.g,c.p,'Left behind!')
  a.clients.delete(c);c.room=null
  if(!a.clients.size)rooms.delete(a)
 }
 ws.on('connection',c=>{
  c.on('error',()=>leave(c));c.on('close',()=>leave(c))
  c.on('message',raw=>{
   let m;try{m=JSON.parse(raw)}catch{return}
   if(!m)return
   if(m.cmd==='leave'){leave(c);return}
   if(c.room){
    if(c.room.g&&m.cmd==='input')input(c.room.g,c.p,m.d)
    return
   }
   if(typeof m.id!=='string'||m.id.length<20)return
   c.id=createHash('sha256').update(m.id).digest('hex')
   if(m.cmd==='board'){
    send(c,{board:board.all(c.id,day()),own:own.get(day(),c.id),best:best.get(c.id).best,day:day()});return
   }
   if(!['daily','multi','special'].includes(m.cmd)||![3,5,10].includes(m.size))return
   const daily=m.cmd==='daily'
   let a=[...rooms].find(a=>!daily&&!a.g&&a.type===m.cmd&&a.size===m.size&&a.clients.size<a.size)
   if(!a){a={clients:new Set(),type:m.cmd,size:daily?1:m.size,end:Date.now()+8500,day:day()};rooms.add(a)}
   c.p=player((typeof m.name==='string'?m.name:'').replace(/[^a-z0-9 _-]/gi,'').slice(0,15)||'Runner',daily?a.day%5:[0,1,2,3,4].includes(m.s)?m.s:0)
   a.clients.add(c);c.room=a
  })
 })
 const loop=setInterval(()=>{
  for(const a of rooms){
   const clients=[...a.clients]
   if(!a.g){
    const wait=Math.ceil((a.end-Date.now())/1000)
    if(clients.length<a.size&&wait>0){
     for(const c of clients)send(c,{wait,humans:clients.length})
     continue
    }
    const players=clients.map(c=>c.p)
    while(players.length<a.size)players.push(player('Bot '+players.length,players.length%5,0,true))
    players.forEach((p,i)=>p.x=i%2?Math.ceil(i/2):-i/2)
    const daily=a.type==='daily'
    a.g=game(daily?a.day:Math.random()*2**32>>>0,daily?a.day%5:0,a.type,players)
    a.g.t=-3
   }
   for(let i=0;i<3;i++)step(a.g,1/90)
   for(const c of clients){
    if(a.g.done&&a.type==='daily')record.run(a.day,c.id,c.p.name,c.p.score)
    send(c,{g:a.g,me:a.g.players.indexOf(c.p)})
    if(a.g.done)c.room=null
   }
   if(a.g.done)rooms.delete(a)
  }
 },1000/30)
 server.on('close',()=>{clearInterval(loop);ws.close();db.close()})
}

