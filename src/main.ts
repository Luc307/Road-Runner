import * as T from 'three'
import '@fontsource-variable/pixelify-sans'
import './style.css'
import {landProp,landTraffic,landRail,landPlatform} from './land-assets'
import {drawParkAlpineProp,drawParkAlpineRoad,drawParkAlpineRail,drawLiftCable,drawMouflon} from './park-alpine-assets'
import {shark,oceanProp,oceanTraffic,oceanPlatform,blueWhale,oceanWarning} from './ocean-assets'

const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
document.body.prepend(renderer.domElement)
const scene=new T.Scene(), camera=new T.OrthographicCamera(-10,10,6,-6,.1,150)
const cube=new T.BoxGeometry()
const shades:number[]=[]
for(const s of [.37,.78,1,.28,.62,.65]) for(let i=0;i<12;i++) shades.push(s)
cube.setAttribute('color',new T.Float32BufferAttribute(shades,3))
const mesh=new T.InstancedMesh(cube,new T.MeshBasicMaterial({vertexColors:true}),30000)
mesh.frustumCulled=false
scene.add(mesh)
import {crossingLamp} from './game'
const glow=document.createElement('canvas')
glow.width=glow.height=64
const ctx=glow.getContext('2d')!
const fade=ctx.createRadialGradient(32,32,0,32,32,32)
fade.addColorStop(0,'#ffac55')
fade.addColorStop(.32,'#ff2727df')
fade.addColorStop(1,'#d8062100')
ctx.fillStyle=fade
ctx.fillRect(0,0,64,64)
const lightMap=new T.CanvasTexture(glow)
lightMap.colorSpace=T.SRGBColorSpace
const pools=new T.InstancedMesh(new T.PlaneGeometry(2.6,1).rotateX(-Math.PI/2),
 new T.MeshBasicMaterial({map:lightMap,transparent:true,depthWrite:false}),320)
pools.frustumCulled=false
pools.count=0
scene.add(pools)
const matrix=new T.Matrix4(), colors=new Map<number,T.Color>()
let count=0,originX=0,originZ=0,base=0,angle=0,scaleY=1,scaleXZ=1
function at(x:number,z:number,y=0,a=0,sy=1,size=1){
 originX=x;originZ=z;base=y;angle=a;scaleY=sy*size;scaleXZ=size
}
function box(c:number,x:number,y:number,z:number,w:number,h:number,d:number){
 const u=Math.cos(angle)*scaleXZ,v=Math.sin(angle)*scaleXZ
 matrix.set(u*w,0,v*d,originX+u*x+v*z,0,h*scaleY,0,base+(y+h/2)*scaleY,-v*w,0,u*d,originZ-v*x+u*z,0,0,0,1)
 mesh.setMatrixAt(count,matrix)
 if(!colors.has(c))colors.set(c,new T.Color(c))
 mesh.setColorAt(count++,colors.get(c)!)
}
const white=0xfffdf2,black=0x222035,gold=0xffcb22,red=0xff423a
import {names,worlds,powerUps,usePowerUp,vehicleKey,mod,cutoff,game,player,fillRace,step,input,getLane,near,type Lane,type Game,type Player,type PowerUp} from './game'

const botsOnly=import.meta.env.MODE==='sites'
const mascotSize=[.64,.72,1.05,.88,.93]
const mascotHeight=[1.49,.94,1.30,1.02,.68]
function mascot(s:number){
 const blue=0x2861dd,sky=0x60bcff,navy=0x283f9d,orange=0xffa21c
 const pair=(c:number,x:number,y:number,z:number,w:number,h:number,d:number)=>{
  for(const i of [-1,1])box(c,x*i,y,z,w,h,d)
 }
 if(s===0){
  pair(orange,.112,0,.1,.13,.075,.31)
  pair(orange,.11,.05,0,.062,.31,.067)
  box(blue,0,.32,-.04,.39,.34,.54)
  box(sky,0,.36,.206,.31,.33,.106)
  pair(navy,.2,.44,-.12,.09,.16,.38)
  pair(blue,.215,.53,-.09,.085,.1,.34)
  for(let i=0;i<5;i++)box(i>2?navy:blue,0,.5+i*.075,-.32-i*.127,.205,.14,.22)
  box(sky,0,.62,.16,.18,.45,.18)
  box(sky,0,.97,.16,.39,.35,.39)
  for(let i=0;i<3;i++)box(i===2?navy:blue,0,1.23+i*.072,.07-i*.126,.24,.115,.3)
  box(navy,0,1.21,-.16,.2,.078,.29)
  pair(white,.128,1.085,.304,.164,.24,.16)
  pair(black,.152,1.12,.382,.073,.12,.038)
  box(orange,0,.967,.39,.42,.121,.31)
  box(gold,0,1.024,.526,.31,.07,.31)
  box(orange,0,.994,.685,.182,.075,.09)
 }else if(s===1){
  pair(orange,.13,0,.05,.16,.15,.23)
  box(0xac7851,0,.14,-.04,.52,.39,.69)
  pair(0xd0b493,.26,.24,-.1,.09,.22,.4)
  pair(blue,.31,.28,-.16,.02,.09,.17)
  box(white,0,.49,.16,.37,.1,.32)
  box(0x1dba76,0,.58,.16,.42,.36,.39)
  pair(black,.19,.733,.29,.07,.088,.09)
  box(gold,0,.62,.44,.36,.095,.24)
 }else if(s===2){
  for(const z of [-.24,.24]){
   pair(black,.145,0,z,.13,.13,.145)
   pair(white,.145,.1,z,.12,.28,.13)
  }
  box(white,0,.32,0,.46,.43,.72)
  for(const z of [-.26,-.06,.14])box(black,0,.4,z,.47,.36,.087)
  box(black,0,.62,.09,.11,.59,.16)
  box(white,0,.69,.28,.35,.46,.32)
  for(const y of [.76,.93])box(black,0,y,.205,.36,.07,.19)
  pair(white,.124,1.14,.23,.089,.158,.09)
  pair(black,.162,.984,.397,.06,.081,.063)
  box(0x514758,0,.82,.501,.362,.18,.22)
  box(black,0,.3,-.404,.073,.36,.09)
 }else if(s===3){
  drawMouflon(box)
 }else{
  shark(box)
 }
}
const land=[0xffcc87,0xafe268,0xf1d467,0x85ab72,0x8ad2b9]
const tint=[0xf6b571,0x9ad357,0xe3bf54,0x769d65,0x79c4af]
const river=[0x38cbd9,0x57cafd,0x2caeb2,0x54badc,0x247992]
function prop(s:number,i:number,b:number,n=1){
 if(s===4)oceanProp(box,i,b,n)
 else if(s===1||s===3)drawParkAlpineProp(box,s,i,b,n)
 else landProp(box,s,i,b,n)
}
function scenery(r:number,l:Lane,lo:number,hi:number){
 const s=g.theme,nearest=(l:Lane,x:number)=>near(l,x,worldTime())
 const {kind,blocks,seed}=l
 const grass=kind==='g',water=kind==='w'
 at(0,-r)
 box(grass?(r%2?land[s]:tint[s]):water?river[s]:kind==='l'?[0xbc986e,0x958f88,0x928b89,0xbdd2bd,0x358c9c][s]:[0xe9b275,0x505568,0xb18a54,0xcadcd7,0x48a4a8][s],0,-.44,0,90,grass?.44:water?.28:.38,1)
 if(grass){
  for(let i=lo;i<=hi;i++){
   const b=blocks.get(i),n=mod(i*71+seed,19)
   if(s===3&&mod(i+Math.floor(seed/4),11)<3)box(0xe4f0e6,i,.001,.04,.96,.012,.72)
   if(b!==undefined&&!g.broken[r+'/'+i]){
    prop(s,i,b,n)
   }else if(n<5&&s!==1){
    box(tint[s],i+.24,0,.19,.24,.022,.13)
    if(n<2)box([0xee9157,0,0xad9437,white,0xa5dcc5][s],i+.14,0,.22,.1,s===2?.22:.05,.11)
   }else if(n<5){
    box(0x98c646,i+.22,0,.23,.19,.04,.1)
    box(0x86b53b,i+.14,0,.19,.07,.12,.08)
    if(n<2)box(n?white:gold,i+.14,.12,.19,.12,.08,.12)
   }
  }
 }else{
  if(kind==='r'){
   if(s===1){
    if(getLane(g,r-1)?.kind==='r')
     for(let i=lo;i<=hi;i++)if(i%2===0)box(s===1?0xffe89f:0x97deff,i,-.059,.5,1,.004,.06)
   }else if(s!==4)for(const z of [-.31,.31])box([0xb97548,0,0x895b39,0xa0bbd2][s],0,-.059,z,90,.003,.11)
  }
  if(water)for(let i=lo;i<=hi;i++){
   if(s===4){
    for(let j=0;j<3;j++)box((i+j)%2?white:0x94d8c8,i+j*.28,-.159,Math.sin(i*17+j)*.4,.035,.005,.035)
   }else if(mod(i+seed,3)===0)box(0xdafaff,i+.16*Math.sin(time*2+i),-.159,.1,.31,.005,.68)
  }
  if(kind==='l'){
   if(s===3)drawLiftCable(box,lo,hi)
   else if(s!==4){
    for(let i=lo;i<=hi;i+=.5)box(0x655458,i,-.06,0,.19,.04,.87)
    for(const z of [-.27,.27])box(0xc4c5d1,0,-.02,z,90,.06,.07)
   }
   const lamp=crossingLamp(l,worldTime())
   for(const i of [-7.5,-3.5,.5,4.5,8.5]){
    if(s===4){if(lamp>=0)oceanWarning(box,i,time);continue}
    box(black,i,0,-.57,.08,.9,.08)
    box(black,i,.75,-.57,.41,.23,.13)
    for(const j of [0,1])box(lamp===j?0xff3025:0x592636,i-.1+j*.2,.8,-.49,.15,.15,.09)
    if(lamp>=0){
     const x=i-.1+lamp*.2
     box(0xffe389,x,.84,-.44,.08,.08,.02)
     pools.setMatrixAt(pools.count++,matrix.makeTranslation(x,.045,-r))
    }
   }
  }
  for(let x=nearest(l,lo-l.length);x<hi+l.length;x+=l.gap){
   if(x+l.length/2<lo||x-l.length/2>hi)continue
   at(x,-r,water||kind==='l'?0:-.05,l.speed<0?Math.PI:0)
   if(water){
    if(s===4)oceanPlatform(box,l.platform==='lily'?1:l.variant,l.length)
    else if(l.platform==='ice'){
     box(0x86d4e0,0,-.15,0,l.length,.19,.78)
     box(0xe4fbff,0,.04,0,l.length-.06,.02,.68)
    }else if(l.platform!=='reef'){
     const snap=l.platform==='crocodile'&&g.players.some(p=>p.death==='Chomp!'&&p.r===r&&Math.abs(p.x-x)<l.length)
     landPlatform(box,l.platform,l.length,time,s,snap)
    }
   }else if(kind==='l'){
    if(s===4)blueWhale(box,l.length,time)
    else if(s===1||s===3)drawParkAlpineRail(box,s,l.length)
    else landRail(box,s,l.length,time)
   }else{
    if(g.broken[vehicleKey(l,r,x,worldTime())])continue
    const index=Math.round((x-l.offset-l.speed*(worldTime()))/l.gap)
    const variant=mod(l.variant+index*17,1000)
    if(s===4)oceanTraffic(box,variant,l.length,time)
    else if(s===1||s===3)drawParkAlpineRoad(box,s,variant,l.length,time)
    else landTraffic(box,s,variant,l.length,time)
   }
  }
 }
 if(!g.taken[r]&&Number.isFinite(l.coin)){
  at(l.coin,-r,.17+.055*Math.sin(time*4),time*2)
  box(gold,0,0,0,.33,.34,.12)
  box(0xff8321,0,.08,0,.16,.18,.125)
 }
}

const ui=document.querySelector('main')!
// The test wallet key doubles as the one-time grant marker.
const testCoinGrant=100_000
const testWallet='runner-coins-test-v1'
function get(k:string){
 try{
  if(botsOnly&&k==='coins'){
   const balance=localStorage.getItem(testWallet)
   if(balance!==null)return Number(balance)||0
   const granted=(Number(localStorage.getItem('runner-coins'))||0)+testCoinGrant
   localStorage.setItem(testWallet,String(granted))
   return granted
  }
  return Number(localStorage.getItem('runner-'+k))||0
 }catch{return 0}
}
function save(k:string,v:number){
 try{localStorage.setItem(botsOnly&&k==='coins'?testWallet:'runner-'+k,String(v))}catch{}
}
let audio:AudioContext|undefined
function tone(f:number,end:number,d=.1){
 if(muted||!audio)return
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 o.type='square';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,t+d)
 g.gain.value=.035;g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g);g.connect(audio.destination);o.start();o.stop(t+d)
}
function activate(){if(!muted){audio??=new AudioContext();void audio.resume()}}
const icons:Record<string,string>={
 play:'M5 2h3v2h3v2h3v2h3v2h2v4h-2v2h-3v2h-3v2H8v2H5Z',
 pause:'M4 3h6v18H4zM14 3h6v18h-6z',
 sound:'M2 8h5V6h3V3h3v18h-3v-3H7v-2H2zM16 8h2v8h-2zM20 5h2v14h-2z',
 mute:'M2 8h5V6h3V3h3v18h-3v-3H7v-2H2zM16 9h2v2h2V9h2v2h-2v2h2v2h-2v-2h-2v2h-2v-2h2v-2h-2z',
 cup:'M5 2h14v2h4v7h-2v2h-4v2h-3v4h4v3H6v-3h4v-4H7v-2H3v-2H1V4h4zM3 6v4h2V6zM19 6v4h2V6z',
 bird:'M3 10h8V5h9v13h-3v2H5v-3H3z',
 home:'M2 10h3V7h3V4h3V2h2v2h3v3h3v3h3v3h-3v9h-5v-7h-4v7H5v-9H2z',
 retry:'M2 3h3v4h2V5h2V3h10v2h2v2h2v11h-2v2h-2v2H7v-4h10v-2h2V9h-2V7h-6v2H9v2h4v3H2z'
}
function icon(k:string){
 return '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="'+(k==='cup'?'#ffda34':'white')+'" fill-rule="evenodd" d="'+icons[k]+'"/>'+(k==='bird'?'<path fill="#ff463e" d="M13 2h5v3h-5zM19 12h2v3h-2z"/><path fill="#ffaa16" d="M20 9h4v3h-4zM8 20h2v3H8zM14 20h2v3h-2z"/><path fill="#252547" d="M16 7h2v2h-2z"/>':'')+'</svg>'
}
const logo='<div class="logo">ROAD<br><em>RUNNER</em></div>'


function render(){
 pools.instanceMatrix.needsUpdate=true
 mesh.count=count
 mesh.instanceMatrix.addUpdateRange(0,count*16)
 mesh.instanceColor!.addUpdateRange(0,count*3)
 mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor!.needsUpdate=true
 renderer.render(scene,camera)
 pools.count=0
}
function view(w:number,h:number,x:number,y:number,z:number,elevation=50){
 if(camera.right!==w/2||camera.top!==h/2){
  Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2})
  camera.updateProjectionMatrix()
 }
 camera.position.set(x+16,y+elevation,z+50);camera.lookAt(x,y,z)
}
function portrait(s:number,island:boolean|'full'){
 count=0
 renderer.setSize(island?640:180,island?380:160)
 const full=island==='full',h=full?2.15:island?2.74:s===0?1.89:s===2||s===3?1.6:1.39
 view(h*(island?640/380:180/160),h,0,full?.65:island?.43:s===0?.73:s===2?.61:.51,0,19)
 if(island&&!full){
  at(0,0)
  box([0xce6541,0x91613d,0xad7344,0x394664,0x757492][s],0,-.4,0,3.19,.27,1.85)
  box(land[s],0,-.15,0,3.25,.15,1.9)
  box(tint[s],.14,0,.07,1.21,.01,.48)
  at(-1.17,-.35,0,0,.78);prop(s,0,s===4?5:3)
  at(.86,-.48,0,0,.65);prop(s,0,0)
  at(0,0)
  for(const i of [-1,1]){
   box(tint[s],i*1.18,0,.54,.23,.1,.18)
   box(tint[s],i*.94,0,.61,.11,.063,.122)
  }
 }
 at(0,island&&!full?.18:0,.015,s<4?1.31:.86)
 mascot(s)
 render()
 return renderer.domElement.toDataURL()
}
const heads=names.map((_,i)=>portrait(i,false)),islands=names.map((_,i)=>portrait(i,true))
const lineup=names.map((_,i)=>portrait(i,'full'))
function resize(){renderer.setSize(innerWidth,innerHeight)}
resize();window.onresize=resize
const day=()=>Math.floor(Date.now()/86400000)
function read(k:string,fallback:string){
 try{const v=localStorage.getItem(k)||fallback;localStorage.setItem(k,v);return v}catch{return fallback}
}
const id=read('runner-id',Array.from(crypto.getRandomValues(new Uint32Array(5))).join('-'))
const clean=(v:string)=>v.replace(/[^a-z0-9 _-]/gi,'').trim().slice(0,15)||'Runner'
let nickname=clean(read('runner-name','Player '+id.slice(0,4)))
let muted=get('mute'),skin=get('skin'),pick=skin,size=3
const owned=(s:number)=>!s||!!get('owned'+s)
const add=(k:string,v:number)=>save(k,get(k)+v)
const cash=()=>get('coins')
let page='solo',mode='menu',me=0,time=0,cam=0,cx=0,cameraEdge=0,renderTime=0,ended=0,paid=0,online=false
const held=new Map<string,number>()
let charge=0
let pointer:{id:number,x:number,y:number}|undefined
function cancelInput(){held.clear();pointer=undefined;charge=0}
function fresh(s:number,type='solo'){
 return game(Math.random()*2**32>>>0,s,type,[player(nickname,s)])
}
let g=fresh(skin)
const self=()=>g.players[me]
const labels=document.createElement('div')
labels.id='labels';document.body.append(labels)
const smooth=new Map<number,{x:number,r:number,j:number,facing:number,stance:number,lift:number,tag:HTMLElement}>()
const snapshots:{t:number,players:Player[]}[]=[]
const worldTime=()=>g.done?g.t+time-ended:online?renderTime:g.t
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
function resetView(){
 smooth.clear();labels.replaceChildren();snapshots.length=0
 cam=self().r;cx=self().x;cameraEdge=cutoff(g);renderTime=g.t
}
function snapshot(){
 snapshots.push({t:g.t,players:g.players})
 if(snapshots.length>8)snapshots.shift()
}
function samplePlayers(dt:number){
 if(!online)return
 const target=g.t-.05
 renderTime=Math.min(g.t,Math.max(renderTime,renderTime+dt+(target-renderTime)*Math.min(1,dt*5)))
 while(snapshots.length>2&&snapshots[1].t<=renderTime)snapshots.shift()
}
const verticalPerRow=2500/(Math.hypot(16,50)*Math.hypot(16,50,50))
function groundHeight(g:Game,row:number){
 const k=getLane(g,row).kind
 return k==='w'||k==='l'?.06:k==='r'?-.044:.013
}
function viewHeight(ratio:number,multi:boolean){
 return Math.min(24,Math.max(multi?12:9.7,(multi?10:7.5)/ratio),34/ratio)
}
function draw(dt:number){
 count=0
 const p=self(),menu=mode==='menu'||mode==='queue',multi=g.players.length>1
 const charging=mode==='run'&&!dialog.open&&!p.death&&p.ice<=Math.max(0,g.t)&&(held.size>0||pointer!==undefined)
 charge+=((charging?1:0)-charge)*(1-Math.exp(-30*dt))
 samplePlayers(dt)
 const ratio=innerWidth/innerHeight,clock=worldTime(),ceremony=g.done&&multi
 const zoom=ceremony&&!reducedMotion.matches?1-.36*Math.min(1,(time-ended)*1.5):clock<0?.78+.22*Math.max(0,clock+1):1
 const height=viewHeight(ratio,multi)*zoom,width=height*ratio
 const watch=ceremony?g.players.findIndex(o=>o.place===1):p.death&&g.t-p.at>1.3?g.players.findIndex(o=>!o.death):me
 const [a,b]=snapshots
 const blend=b&&a.t<b.t?T.MathUtils.clamp((clock-a.t)/(b.t-a.t),0,1):0
 g.players.forEach((o,i)=>{
  const from=a?.players[i]??o,to=b?.players[i]??from
  const x=T.MathUtils.lerp(from.x,to.x,blend),r=T.MathUtils.lerp(from.r,to.r,blend)
  let v=smooth.get(i)
  if(!v){
   const tag=document.createElement('em')
   tag.textContent=i===me?'YOU':o.name
   tag.style.color=i===me?'#ffe449':'white'
   labels.append(tag)
   v={x,r,j:o.j,facing:Math.PI,stance:1,lift:0,tag};smooth.set(i,v)
  }
  v.x=x;v.r=r;v.j=T.MathUtils.lerp(from.j,to.j,blend)
 })
 const focus=smooth.get(watch<0?me:watch)!
 const follow=1-Math.exp(-(ceremony?5:9)*dt)
 cam+=(focus.r-cam)*follow;cx+=(focus.x-cx)*follow
 const offset=height*(ceremony?.04:menu?.16:.22),tx=cx-offset*.32
 cameraEdge+=(cutoff(g)-cameraEdge)*follow
 const edgeCenter=cameraEdge+height*.46/verticalPerRow-.32*(cx-tx)
 const tz=menu||ceremony?-(cam+offset):multi?-Math.max(cam+offset,edgeCenter):-edgeCenter
 view(width,height,tx,0,tz)
 camera.updateMatrixWorld()
 const bound=width*.5+height*.25+3
 for(let r=Math.floor(-tz-height*.74-width*.16-3);r<-tz+height*.74+width*.16+3;r++){
  const l=getLane(g,r)
  scenery(r,l,Math.floor(tx-bound),Math.ceil(tx+bound))
  for(const x of l.drops.keys()){
   if(g.taken[r+'/'+x])continue
   at(x,-r)
   box(0xc66521,0,0,0,.60,.44,.60)
   box(0xffcd38,0,.08,0,.54,.39,.54)
   for(const [u,v] of luckyMark)box(black,u,.475,v,.062,.02,.062)
  }
 }
 if(multi&&!ceremony){
  at(0,-cameraEdge)
  for(let i=-8;i<=8;i++)box(red,i,.08,0,.74,.018,.09)
 }
 for(const s of g.projectiles){
  at(s.x,-s.r,s.kind==='peel'?.05:.28,Math.PI-s.d*Math.PI/2)
  const color=s.kind==='peel'?gold:s.kind==='shell'?0x71d942:0x42afff
  box(color,0,0,0,.45,.21,.42)
  box(s.kind==='peel'?0xcd8618:white,0,.17,0,.20,.09,.19)
 }
 g.players.forEach((o,i)=>{
  const v=smooth.get(i)!,spinning=o.ice>clock
  const facing=menu?1.22:ceremony&&i===watch?.95:Math.PI-o.d*Math.PI/2
  v.facing+=(mod(facing-v.facing+Math.PI,2*Math.PI)-Math.PI)*(1-Math.exp(-35*dt))
  const x=v.x,z=-v.r,dead=ceremony&&i===watch?'':o.death,t=g.t-o.at+(g.done?time-ended:0)
  const hop=Math.sin(v.j*Math.PI)
  v.lift+=(hop*(o.vault?1.55:.39)-v.lift)*(1-Math.exp(-38*dt))
  const jumpHeight=v.lift
  v.tag.hidden=!multi||!!dead||ceremony
  if(dead&&t>1.25&&multi)return
  const eagle=dead==='Snatched!'||dead==='Left behind!',splash=dead==='Splash!',bitten=dead==='Chomp!'
  const escape=eagle?Math.max(0,t-.28):0,lift=escape*3.2
  const k=getLane(g,Math.round(o.r)).kind
  const row=Math.floor(v.r),floor=groundHeight(g,row)
  const ground=floor+(groundHeight(g,row+1)-floor)*(v.r-row)
  at(x,z,ground)
  box(k==='g'?[0xc9874f,0x77983d,0xb29341,0x465471,0x8985a7][g.theme]:k==='w'?0x684436:0x353848,.19,0,.03,.83,.008,.46)
  if(multi&&!dead){
   const c=spinning?0x57edff:i===me?gold:0xef6357
   box(c,0,.012,0,.78,.016,.75)

   const pos=new T.Vector3(x,ground+mascotHeight[o.s]*mascotSize[o.s]+.19+jumpHeight,z).project(camera)
   v.tag.style.left=(pos.x+1)*50+'%'
   v.tag.style.top=(1-pos.y)*50+'%'
  }
  if(!dead&&v.j){
   at(x,z,ground,v.facing)
   for(const d of [-1,1])box(g.theme>=3?0x81faff:0xffebc5,d*.17,.06+(1-v.j)*.12,-.67+v.j*.33,.08,.07,.09)
  }
  if(!splash&&(!bitten||t<.22)&&escape<1.6){
   const landing=.12*Math.max(0,1-(g.t-o.landed)/.075)
   const squash=i===me&&!v.j?charge*.23:0
   const stance=v.j ? .91+hop*.17:1+.018*Math.sin(time*5)-Math.max(squash,landing)
   v.stance+=(stance-v.stance)*(1-Math.exp(-55*dt))
   if(o.rocket>clock){
    at(x,z,ground+.12,Math.PI)
    box(0x47436f,0,0,0,.62,.51,.81)
    box(0xf47157,0,.1,.47,.42,.33,.23)
    box(0xffad43,0,.18,-.64,.24,.21,.55+.22*Math.sin(time*40))
    box(0xffe26d,0,.20,-.77,.12,.12,.35)
    box(0x9deaff,0,.42,.1,.36,.13,.29)
   }else{
    const cheer=ceremony&&i===watch&&!reducedMotion.matches?Math.abs(Math.sin((time-ended)*6))*.48:0
    at(x+escape*11,z-escape*4,ground+(dead?lift:jumpHeight+cheer),v.facing+(spinning?clock*24:0),dead&&!eagle?.13:v.stance,mascotSize[o.s])
    mascot(o.s)
   }
  }
  if(dead&&!eagle&&t<.72){
   at(x,z)
   for(let j=0;j<22;j++)box(splash?0x9ceeff:j%4?white:gold,Math.cos(j*4)*t*2,t*(4+j%4)-10*t*t,Math.sin(j*4)*t*2,.1,.11,.1)
  }
  if(eagle&&escape<1.6){
   const flight=t-.28
   at(x+flight*11,z-flight*4,1+(flight<0?-flight*4:lift),-Math.atan2(11,4))
   box(0x734936,0,0,0,.8,.55,1.3)
   for(const d of [-1,1])for(let j=0;j<5;j++)box(j>3?0x48322f:0x694130,d*(.5+j*.37),.26+j*.15*Math.sin(t*9),j*.04,.4,.22,.84-j*.053)
   for(const side of [-1,1])box(gold,side*.24,-.21,0,.13,.24,.29)
   box(white,0,.16,-.7,.65,.5,.61)
   box(gold,0,.16,-1.07,.37,.21,.27)
  }
 })
 render()
}


const art:Record<string,string>={
 shop:'..rrrrrrrrr../.rrwwrrrwwrr./rrrwwrrrwwrrr/dddssdddssddd/.ooooooooooo./.owwwookkkoo./.obbbookkkoo./.obbbookgyoo./.ooooookkkoo./.yyyyyyyyyyy.',
 profile:'..bbbbbbbb../.bccccccccb./.bcwwwwwwcb./.bcwwwwwwcb./.bccccccccb./.bckkkcccwb./.bcoooccwwb./.bcgggccwwb./.brrrrrcccb./.bbbbbbbbbb.',
 solo:'....kkkff..../....kwwkkwkk./....kkkwwkww./....kwwkkwkk./....kkkwwkww./....s..kkwkk./....s......../....s......../...sss......./..bbbbb......',
 multi:'..bbb...rrr../.bcccb.rfffr./.bcckb.rkffr./.bcooo.ooofr./bbcccb.rfffrr/bccccb.rffffr/.bbbb...rrrr./..oo.....oo..',
 special:'......yy...../.....yyy...../....wyy....../...wyy......./..wyyyyyyyy../.yyyyyyyyy.../oooooyyyy..../....yyyy...../....yyo....../...yyo......./...yo......../..o..........',
 trophy:'..yyyyyyy../oyywwyyyyyo/y.ywyyyyy.y/y.ywyyyyy.y/oyyyyyyyyyo/..oyyyyyo../...ooooo.../.....y...../....oyo..../...yyyyy.../..kkkkkkk..',
 coin:'..oooooo../.oyyyyyyo./oywwyyyyyo/oywoddoyyo/oyydyyyyyo/oyydyyyyyo/oyydyyyyyo/oyyoddoyyo/.oyyyyyyo./..oooooo..',
 lock:'..kkkkk../.kswwwsk./.kw...wk./.ks...sk./ooooooooo/yywwyyyyy/yyyykyyyy/yyyykyyyy/ooooooooo',
 gift:'..rr.rr../.rffrffr./.rrr.rrr./yyyyryyyy/wwwwfyyyy/ooooroooo/.yyyryyy./.yyyryyy./.ooorooo.',
 edit:'.......rr/......wrr/.....yow./....yyo../...yyo.../..yyo..../.yyo...../.ww....../k........',
 star:'.....y...../....yyy..../....yyy..../yyyyyyyyyyy/.ywyyyyyyy./..yyyyyyy../...yyyyy.../..yyyoyyy../..yo...oy..',
 block:'ooooooo/oyyyyyo/oykkkyo/oyyykyo/oyykyyo/oyyyyyo/oyykyyo/ooooooo',
 peel:'....k..../....yy.../...yyy.../..yyoyy../.yy.o.yy./yy..o..yy/kk.....kk',
 seeker:'..ccccc../.cbbbccc./cbccbccbc/cbbbccbbc/cbcbbcbcc/.cbbbbbc./..wwwww..',
 shell:'..hhhhh../.hmmmhmh./hmhhmhmhh/hmmhhmmmh/hmhhmmhmh/.hmmmmmh./..wwwww..',
 rocket:'...rr.../..rrrr../.rssssr./.rsccsr./.kkcckk./.kkkkkk./.k.oo.k./...yy...',
 ink:'..kkkkk../.kkbbkkk./kkkbbkkkk/kwwkkkwwk/kwbkkkbwk/.kkkkkkk./.kk.k.kk./.k..k..k.',
 feather:'.....ww./....www./...wwcw./..wwcww./.wwcww../wwcww.../.ccw..../c.......',
 heart:'.rrr.rrr./rfffrfffr/rwffffffr/rfffffffr/.rfffffr./..rfffr../...rfr.../....r....',
 shield:'ccccccccc/bwwcccccb/bwccccccb/bcccccccb/bcccccccb/.bcccccb./..bcccb../...bcb.../....b....',
 ice:'c...c...c/.c.ccc.c./..c.c.c../.c.cwc.c./cccwwwccc/.c.cwc.c./..c.c.c../.c.ccc.c./c...c...c',
 machine:'...rrrrrrr.../..ccccccccc../.cwwccccccwc./.cwcccyyccwc./.ccrrcoobbcc./.cyyddbbffcc./..oobbddrrc../..rrrrrrrrr../.rffrwwwrrfr./.rffrskwrrfr./.rffrrrrrrfr./.rrrkkkkkrrr./.dddkkkkkddd.'
}
const palette:Record<string,string>={k:'#202643',w:'#fffef0',s:'#9dafcb',r:'#fa454f',f:'#ff8190',d:'#bc3541',o:'#ef8b1c',y:'#ffdc32',b:'#2886df',c:'#65e3ff',g:'#ffc478',h:'#297247',m:'#a7e951'}
function pix(key:string){
 const rows=art[key].split('/')
 return '<svg class="pix" aria-hidden="true" viewBox="-1 -1 '+(rows[0].length+2)+' '+(rows.length+2)+'" shape-rendering="crispEdges">'+rows.map((r,y)=>[...r].map((c,x)=>c==='.'?'':'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+palette[c]+'"/>').join('')).join('')+'</svg>'
}
function btn(id:string,content:string,cls='',label='',disabled=false){
 return '<button '+(disabled?'disabled ':'')+'class="'+cls+'" data-id="'+id+'" '+(label?'aria-label="'+label+'"':'')+'>'+content+'</button>'
}
const tabs=['shop','solo','multi','special'],titles=['Shop','Classic','Multiplayer','Power-Up Rush']
const itemNames:Record<PowerUp,string>={peel:'Banana Peel',seeker:'Leader Shell',shell:'Green Shell',rocket:'Rocket Dash',ink:'Ink Squid',feather:'Feather'}
const itemHints:Record<PowerUp,string>={peel:'Drops behind you',seeker:'Chases first place',shell:'Shoots straight ahead',rocket:'Smashes through seven tiles',ink:'Blurs opponents for two seconds',feather:'Jumps over a tile'}
const luckyMark=art.block.split('/').slice(1,-1).flatMap((row,z)=>[...row].flatMap((c,x)=>
 c==='k'?[[(x-3)*.06,(z-2.5)*.06]]:[]))
const coins=(n:number)=>pix('coin')+' '+n.toLocaleString()
const head=(i:number)=>'<img draggable="false" class="head" src="'+heads[i]+'" alt="">'
const startButton=(id='start',t='PLAY')=>btn(id,icon('play')+t,'go')
const sound=()=>btn('audio',icon(muted?'mute':'sound'),'square',muted?'Enable sound':'Mute')
const scenerySVG='<svg class="vista" viewBox="0 0 420 220" preserveAspectRatio="none"><path fill="#fff" opacity=".85" d="M20 53h17V42h40v9h24v10H20zM300 32h17V20h37v7h31v13h-85z"/><path fill="currentColor" opacity=".58" d="M0 98h20V81h45v6h8v27h13v21h37v-15h32v23h140v-29h41v-26h9V67h50v20h10v28h15v105H0z"/><path fill="currentColor" d="M0 125h37v10h34v16h240v-9h51v-21h58v99H0z"/></svg>'
function showcase(i:number,browse=true){
 return '<div class="showcase world'+i+'">'+scenerySVG+'<div class="records">Runs '+get('runs'+i)+' &nbsp; Best '+get('record'+i)+'</div><img class="island" alt="" src="'+islands[i]+'">'+(browse?btn('prev','❮','arr','Previous runner')+btn('next','❯','arr right','Next runner'):'')+'<div class="caption"><div>'+names[i]+'<small>'+worlds[i]+'</small></div>'+(browse?i===skin?'<b>✓ Equipped</b>':btn(owned(i)?'equip':'shop',owned(i)?'Equip':'Unlock','gold'):'')+'</div></div>'
}
type Entry={score:number,name:string,pos:number,mine:number}
let board:Entry[]|undefined,own:Entry|undefined,serverDay=day(),connection='',ws:WebSocket|undefined
function profile(){
 const stats=[['solo','Singleplayer record',get('best')],['trophy','Total wins',get('multi')+get('special')],['coin','Cash',cash()],['star','Best daily rank',get('rank')?'#'+get('rank'):'—']]
 return '<div class="split"><div class="stats"><div class="name">'+head(skin)+'<div><small>PLAYER</small>'+nickname+'</div>'+btn('rename',pix('edit'),'plain','Edit name')+'</div>'+stats.map(([ic,k,v],i)=>'<div class="stat">'+pix(String(ic))+k+'<strong>'+v+'</strong></div>'+(i===1?'<div class="wins">Classic <b>'+get('multi')+'</b> Power-Up Rush <b>'+get('special')+'</b></div>':'')).join('')+'</div></div>'
}
const rarity=['Common','Rare','Epic','Mythic','Legendary']
const pool=()=>names.map((_,i)=>i).filter(i=>!owned(i))
const weight=[70,55,28,13,4]
let filter=-1, spinning=false
function card(i:number){
 return '<div class="foil r'+i+'"><i></i><i></i><i></i><b>'+names[i]+'</b>'+head(i)+'<span>'+rarity[i]+'</span></div>'
}
function detail(i:number,reveal:false|'unlock'|'repeat'=false){
 pick=i
 modal('<div class="detail '+(reveal?'reveal':'')+'">'+btn('close',reveal?'×':'<svg viewBox="0 0 16 16" fill="currentColor"><path d="M1 7h2V5h2V3h2V1h2v3H7v2H5v1h10v2H5v1h2v2h2v3H7v-2H5v-2H3V9H1z"/></svg>','exit',reveal?'Close':'Back')+(reveal?'<h2>'+(reveal==='repeat'?'Runner drawn!':'Runner unlocked!')+'</h2>':'')+card(i)+(reveal?'':'<div class="numbers"><div>Runs<b>'+get('runs'+i)+'</b></div><div>Best score<b>'+get('record'+i)+'</b></div></div>')+(owned(i)?!reveal?btn('wear',skin===i?'Equipped':'Equip','gold playrunner','',skin===i):btn('wear','Equip','gold playrunner'):btn('machine',pix('lock')+' Prize machine','blue'))+'</div>')
}
function challenge(i:number){
 const round=get('round'+i), type=i+(round%2)*3
 const goal=[30,3,5,2,2,2][type]+Math.floor(round%6/2)*[10,1,2,1,1,1][type]
 return {round,type,goal,label:['Cross rows','Finish runs','Gather coins','Reach row 15','Score 5+ in a run','Grab 2+ in a run'][type],progress:get('progress'+i)}
}
const giftWait=(i:number)=>Math.max(0,get('gift'+i)-Date.now())
function clock(ms:number){
 return new Date(Math.min(86399,Math.ceil(ms/1000))*1000).toISOString().slice(11,19)
}
const hour=3600000
type Ads={requestAd:(type:string,callbacks:{adStarted:()=>void,adFinished:()=>void,adError:()=>void})=>void}
type SDK={ad:Ads,init:()=>Promise<void>,environment:string}
let provider:Ads|undefined
const ads=()=>provider
if((import.meta as ImportMeta & {env:{VITE_CRAZYGAMES?:string}}).env.VITE_CRAZYGAMES==='1'){
 const script=document.createElement('script')
 script.src='https://sdk.crazygames.com/crazygames-sdk-v3.js'
 script.onload=async()=>{
  try{
   const sdk=(window as unknown as {CrazyGames:{SDK:SDK}}).CrazyGames.SDK
   await sdk.init()
   if(sdk.environment==='crazygames')provider=sdk.ad
   if(mode==='menu'&&page==='shop')menu()
  }catch{}
 }
 document.head.append(script)
}
function shop(){
 const locked=pool()
 return '<section class="prize"><h2>Prize machine</h2><div class="reel"><div class="track">'+[1,0,3,1,4,2,0,3,1].map(card).join('')+'</div></div>'+
 (locked.length||botsOnly?btn('spin','SPIN <span>'+coins(100)+'</span>','gold spin'):'<p>Collection complete</p>')+
 '</section><h3>Gifts</h3><div class="trio">'+['Daily gift','3-hour gift','Watch ad'].map((t,i)=>{
 const wait=giftWait(i)
 return '<div class="gift">'+pix(i===2?'coin':'gift')+'<div>'+t+'<small>+'+[35,15,10][i]+' coins</small></div>'+btn('gift'+i,i===2?ads()?'Watch':'Unavailable':wait?clock(wait):'Claim','blue','',i===2?!ads():!!wait)+'</div>'
 }).join('')+'</div><h3>Challenges</h3><div class="trio">'+[0,1,2].map(i=>{
 const {label,goal,progress}=challenge(i)
 return '<div class="task"><div>'+label+' <span>+'+coins(20)+'</span></div><progress value="'+progress+'" max="'+goal+'"></progress> '+progress+'/'+goal+btn('claim'+i,'Claim','gold','Claim 20 coins',progress<goal)+'</div>'
 }).join('')+'</div><h3 id="collection">Characters <small>'+(names.length-locked.length)+' / '+names.length+' collected</small></h3><div class="filters">'+
 ['My characters',...rarity].map((n,j)=>btn('filter'+j,n,'r'+(j-1)+(filter===j-1?' selected':''))).join('')+'</div><div class="gallery">'+
 names.map((_,i)=>(filter<0?owned(i):filter===i)?btn('pick'+i,card(i)+(skin===i?'Equipped':owned(i)?filter<0?'':'Owned':'Locked'),'runner'):'').join('')+'</div>'+profile()
}
function daily(){
 return '<div class="dailyhead">'+btn('solo','❮ Classic')+'<div>'+worlds[serverDay%5]+'<small>'+names[serverDay%5]+' · Resets 00:00 UTC</small></div>'+head(serverDay%5)+'</div><h3>Daily leaderboard '+btn('refresh','↻','plain','Refresh')+'</h3><div class="board">'+(!board?connection||'Connecting…':!board.length?'No scores yet. Set the first record!':board.map(e=>'<div class="'+(e.mine?'mine':'')+'">#'+e.pos+'　'+clean(e.name)+'<strong>'+e.score+'</strong></div>').join(''))+'</div><div class="bar">'+(own?'You · #'+own.pos+' · '+own.score:'Same course every attempt')+startButton('start','COMPETE')+'</div>'
}
function lobby(){
 const sp=page==='special'
 const opponents=botsOnly?'All opponents are bots.':'First runner sets the world. Bots join after 9 seconds.'
 const playLabel=botsOnly?'PLAY VS BOTS':'FIND MATCH'
 return '<div class="split">'+showcase(skin,false)+'<div class="rules"><h2>Last runner standing</h2><p>'+(sp?'Grab lucky blocks on an easier course. Use your item with Enter or tap it.':'Keep up or get snatched.')+' '+opponents+'</p><div class="sizes">'+[3,5,10].map(n=>btn('size'+n,String(n),n===size?'gold':'')).join('')+' players</div><p>Win +'+size*5+' coins · Lose up to 5</p>'+startButton('start',playLabel)+'</div></div>'+(sp?'<div class="power-guide">'+powerUps.map(item=>'<div>'+pix(item)+'<b>'+itemNames[item]+'</b><small>'+itemHints[item]+'</small></div>').join('')+'</div>':'')
}
function menu(){
 if(spinning)return
 const scroll=page==='shop'&&ui.classList.contains('shop')?ui.querySelector('.wrap')?.scrollTop:0
 const index=tabs.indexOf(page==='daily'?'solo':page)
 ui.className='menu '+page
 const header='<header>'+logo+'<h1>'+ (page==='daily'?'Daily compete':titles[index])+'</h1><div>'+sound()+btn('shop',coins(cash()),'wallet')+'</div></header>'
 const nav='<nav>'+tabs.map((t,i)=>btn(t,pix(t)+'<span>'+titles[i]+'</span>',i===index?'active':'')).join('')+'</nav>'
 const dailyLabel=botsOnly?'Unavailable on this test build':'Global leaderboard'
 const body=page==='shop'?shop():page==='daily'?daily():page==='solo'?btn('daily',pix('trophy')+'<span>Daily Compete</span>','banner',dailyLabel,botsOnly):lobby()
 ui.innerHTML=header+'<div class="wrap"><article>'+body+'</article></div>'+nav
 if(scroll)ui.querySelector('.wrap')!.scrollTop=scroll
}


const dialog=document.createElement('dialog')
document.body.append(dialog)
function modal(html:string){dialog.innerHTML=html;if(!dialog.open)dialog.showModal()}
function notice(msg:string){modal('<h2>'+msg+'</h2>'+btn('close','OK','gold'))}
type LobbyRunner=Pick<Player,'name'|'s'>
let queued:Game|undefined,queueUntil=0,queueStamp=''
function queueView(runners:LobbyRunner[],status:string){
 const key=JSON.stringify(runners)
 if(key!==queueStamp){
  queueStamp=key
  dialog.querySelector('.lineup')!.innerHTML=Array.from({length:size},(_,i)=>{
   const runner=runners[i]
   return '<div class="slot">'+(runner?'<img src="'+lineup[runner.s]+'" alt=""><b>'+clean(runner.name)+'</b>':'<b class="empty-slot">Waiting</b>')+'</div>'
  }).join('')
 }
 const wait=dialog.querySelector('#wait')!
 if(wait.textContent!==status)wait.textContent=status
}
function send(cmd:string,d?:number){
 if(ws?.readyState!==1)return false
 ws.send(JSON.stringify({cmd,id,d,size,s:skin,name:nickname}));return true
}
function connect(){
 if(botsOnly)return
 if(ws&&ws.readyState<2)return
 connection='Server unavailable. Open the hosted game.'
 if(location.protocol==='file:')return
 ws=new WebSocket(new URL('race',location.href.replace(/^http/,'ws')))
 ws.onopen=()=>{connection='';send('board');if(mode==='queue')send(page)}
 ws.onclose=()=>{
  connection='Disconnected. Try again.';board=undefined
  if(mode==='queue'||online&&mode==='run'){go(page);notice(connection)}
  else if(mode==='menu'&&page==='daily')menu()
 }
 ws.onmessage=e=>{
  const data=JSON.parse(e.data)
  if(data.board){
   board=data.board;own=data.own;serverDay=data.day;save('rank',data.best||0)
   if(mode==='menu'&&['daily','shop'].includes(page))menu()
  }else if(data.wait&&mode==='queue'){
   queueView(data.runners,data.runners.length+' / '+size+' joined · Bots in '+data.wait+'s')
  }else if(data.g&&(mode==='queue'||online&&mode==='run')){
   if(mode==='queue'){
    dialog.close();me=data.me;g=data.g
    if(page!=='daily'){paid=Math.min(5,cash());add('coins',-paid)}
    begin(true)
   }else {Object.assign(g,data.g);snapshot()}
   if(g.done)finish()
  }
 }
}
function go(tab:string){
 if(mode==='queue'||mode==='run'&&online)send('leave')
 if(spinning)return
 cancelInput();dialog.close();mode='menu';page=tab;online=false;me=0;queued=undefined;renderer.domElement.classList.remove('inked')
 if(tab==='shop')pick=skin
 g=fresh(tab==='daily'?serverDay%5:skin)
 g.players[0].s=skin
 resetView()
 if(tab==='daily'||tab==='shop'){connect();send('board')}
 if(tab==='multi'||tab==='special')connect()
 menu()
}
let prevCoins=0,prevItem=-10,prevDeath='',hudText='',reward=0
function begin(net:boolean){
 cancelInput();mode='run';online=net
 if(!net&&g.players.length===1){
  g.trail=viewHeight(innerWidth/innerHeight,false)*.30/verticalPerRow
  g.edge=self().r-g.trail
 }
 resetView();if(net)snapshot()
 prevCoins=0;prevItem=-10;prevDeath=hudText=''
 ui.className='play'
 ui.innerHTML='<header><strong id="score"></strong><div><span id="count"></span>'+btn('pause',icon('pause'),'square',net?'Leave match':'Pause')+'</div></header><div id="cue"></div><div id="status"></div><div id="slot" data-item=""></div><div id="ink-warning" hidden>'+pix('ink')+'<span>Ink incoming!</span></div>'
}
function start(){
 dialog.close()
 if(page==='solo'){
  if(mode!=='menu')g=fresh(skin)
  g.t=0
  begin(false)
  return
 }
 if(!botsOnly){
  connect()
  if(!ws){notice(connection);return}
  send(page)
 }
 mode='queue';paid=0;queueStamp=''
 if(page==='daily'){modal('<h2>Joining daily run</h2>'+btn('leave','Cancel'));return}
 modal('<div class="queue"><h2>Match lobby</h2><div class="lineup"></div><p id="wait" role="status"></p>'+btn('leave','Cancel')+'</div>')
 if(botsOnly){
  queued=game(Math.random()*2**32>>>0,skin,page,fillRace([player(nickname,skin)],size))
  queueUntil=time+1.6
 }
 queueView(queued?.players??[player(nickname,skin)],botsOnly?'Starting shortly…':'Finding runners…')
}
function finish(){
 if(mode!=='run')return
 cancelInput();dialog.close();mode='finish';ended=time;renderer.domElement.classList.remove('inked')
 const p=self(),multi=g.players.length>1,win=multi&&p.place===1
 add('runs'+p.s,1)
 save('record'+p.s,Math.max(get('record'+p.s),p.score))
 if(win)add(page,1)
 if(!multi)save('best',Math.max(get('best'),p.score))
 reward=p.coins+(win?size*5:multi?-paid:0)
 add('coins',reward+(multi?paid:0))
 const winner=g.players.find(o=>o.place===1)
 ui.innerHTML=winner&&multi?'<div class="round-winner">'+pix('trophy')+'<h2>'+clean(winner.name)+' wins!</h2><span>Last runner standing</span></div>':
  '<header><strong>'+p.score+'</strong><span id="count">'+coins(cash())+'</span></header>'
 for(let i=0;i<3;i++){
  const {type,goal,progress}=challenge(i), n=progress+[p.score,1,p.coins,+(p.score>=15),+(p.score>=5),+(p.coins>=2)][type]
  save('progress'+i,Math.min(n,goal))
 }
 if(page==='daily')send('board')
 tone(win?330:260,win?1200:38,.46)
}
function result(){
 mode='result'
 const p=self(),multi=g.players.length>1
 const standings=multi?'<ol class="standings" aria-label="Round standings">'+[...g.players].sort((a,b)=>a.place-b.place).map(o=>
  '<li class="'+(o===p?'mine':'')+'"><b>#'+o.place+'</b>'+head(o.s)+'<span>'+clean(o.name)+(o===p?' <small>You</small>':'')+'</span><strong>'+o.score+'</strong></li>').join('')+'</ol>':'<div class="result">'+p.score+'</div>'
 modal('<h2>'+(multi?p.place===1?'Victory!':'Place #'+p.place:p.death)+'</h2>'+standings+'<p>'+(multi?'Reward':'Best '+get('best'))+'　'+pix('coin')+' '+(reward>=0?'+':'')+reward+'</p>'+btn('leave',page==='daily'?'Leaderboard':'Back')+' '+startButton('start','RETRY'))
}
let lastAlarm=-10
function hud(){
 const p=self(),multi=g.players.length>1
 if(g.t>=0&&time-lastAlarm>.64){
  for(let r=Math.round(p.r)-1;r<=p.r+3;r++){
   const l=getLane(g,r)
   if(l.kind==='l'&&crossingLamp(l,g.t)>=0){tone(470,315,.24);lastAlarm=time;break}
  }
 }
 if(p.coins>prevCoins||p.got>prevItem)tone(780,1580,.22)
 if(p.death&&!prevDeath)tone(260,38,.45)
 prevCoins=p.coins;prevItem=p.got;prevDeath=p.death
 const behind=multi&&p.r<cutoff(g)+3
 const countdown=online||multi
 const inkAge=g.t-p.ink
 ui.querySelector<HTMLElement>('#ink-warning')!.hidden=inkAge>=.65
 renderer.domElement.classList.toggle('inked',inkAge>=.65&&inkAge<2.65)
 const cue=g.t<0?countdown?String(Math.ceil(-g.t)):'READY':g.t<.42&&countdown?'GO!':p.death?'#'+p.place+' · Spectating':p.ice>g.t?'Spinout!':behind?'Keep up!':''
 const status=multi?g.players.filter(o=>!o.death).length+' left':''
 const item=p.death?null:p.item
 const stamp=[p.score,p.coins,cue,status,item].join('/')
 const slot=ui.querySelector<HTMLElement>('#slot')!
 if(slot.dataset.item!==(item??'')){
  slot.dataset.item=item??''
  slot.innerHTML=item?btn('use-item',pix(item)+'<kbd>Enter</kbd>','item-button gold','Use '+itemNames[item]):''
 }
 if(stamp===hudText)return
 hudText=stamp
 ui.querySelector('#score')!.textContent=String(p.score)
 ui.querySelector('#count')!.innerHTML=coins(cash()+p.coins)
 ui.querySelector('#cue')!.textContent=cue
 ui.querySelector('#status')!.textContent=status
}
function award(n:number){
 add('coins',n);tone(650,1450,.3);menu()
 modal('<div class="pop">'+pix('coin')+'</div><h2>+'+n+' coins</h2>'+btn('close','Collect','gold'))
}
function action(k:string){
 if(spinning)return
 activate();tone(390,590,.06)
 if(tabs.includes(k)||k==='daily')return go(k)
 if(k==='leave')return go(page)
 if(k==='start')return start()
 if(k==='use-item')return activateItem()
 if(k==='refresh'){connect();send('board');return}
 if(k==='pause'){
  cancelInput()
  if(!online)mode='pause'
  modal('<h2>'+(online?'Leave match?':'Paused')+'</h2>'+(online?'<p>The game continues. Leaving forfeits this run.</p>':'')+sound()+' '+btn('leave','Leave')+' '+btn('close','Resume','gold'))
  return
 }
 if(k==='close'){dialog.close();if(mode==='pause')mode='run';return}
 if(k==='audio'){
  save('mute',muted=1-muted);activate()
  if(dialog.open){dialog.querySelector('[data-id=audio]')!.outerHTML=sound();return}
 }
 if(k==='rename'){
  modal('<h2>Player name</h2><input maxlength="15" aria-label="Player name" value="'+nickname+'"><p>'+btn('close','Cancel')+' '+btn('save','Save','gold')+'</p>')
  dialog.querySelector('input')!.select();return
 }
 if(k==='save'){
  nickname=clean(dialog.querySelector('input')!.value)
  try{localStorage.setItem('runner-name',nickname)}catch{}
  dialog.close()
 }
 if(k.startsWith('size'))size=Number(k.slice(4))
 if(k==='machine'){dialog.close();ui.querySelector('.wrap')!.scrollTop=0;return}
 if(k.startsWith('filter'))filter=Number(k.slice(6))-1
 if(k.startsWith('pick'))return detail(Number(k.slice(4)))
 if(k.startsWith('claim')){
  const i=Number(k.slice(5)), {progress,goal}=challenge(i)
  if(progress<goal)return
  save('progress'+i,0);add('round'+i,1);return award(20)
 }
 if(k==='wear'&&owned(pick)){save('skin',skin=pick);return go('shop')}
 if(k.startsWith('gift')){
  const i=Number(k.at(-1))
  if(i===2){
   if(!provider)return
   let complete=false
   modal('<h2>Loading ad…</h2>')
   const settle=(ok:boolean)=>{
    if(complete)return
    complete=true;clearTimeout(timer);dialog.removeAttribute('data-ad')
    void audio?.resume()
    if(ok)award(10);else notice('No ad available')
   }
   dialog.setAttribute('data-ad','')
   const timer=setTimeout(()=>settle(false),120000)
   try{provider.requestAd('rewarded',{adStarted:()=>{void audio?.suspend()},adFinished:()=>settle(true),adError:()=>settle(false)})}catch{settle(false)}
   return
  }
  if(giftWait(i))return
  save('gift'+i,i?Date.now()+3*hour:(day()+1)*24*hour);return award(i?15:35)
 }
 if(k==='spin'){
  const locked=pool()
  if(spinning||(!locked.length&&!botsOnly))return
  if(cash()<100)return notice('Need '+(100-cash())+' more coins')
  const candidates=locked.length?locked:names.map((_,i)=>i)
  let roll=Math.random()*candidates.reduce((n,i)=>n+weight[i],0)
  const winner=candidates.find(i=>(roll-=weight[i])<0)!
  add('coins',-100);save('owned'+winner,1)
  spinning=true;ui.inert=true
  ui.querySelector('.wallet')!.innerHTML=coins(cash())
  const track=ui.querySelector<HTMLElement>('.track')!
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const cards=[...track.children]
  const launchSlots=8,brakingSlots=36,launchTime=180,brakingTime=7200
  const winnerSlot=reduced?4:4+launchSlots+brakingSlots
  if(reduced){
   cards[4].replaceWith(cards.find(el=>el.classList.contains('r'+winner))!.cloneNode(true))
  }else{
   const strip=document.createDocumentFragment()
   for(let slot=cards.length;slot<=winnerSlot+4;slot++){
    const runner=slot===winnerSlot?winner:Math.floor(Math.random()*names.length)
    strip.append(cards.find(el=>el.classList.contains('r'+runner))!.cloneNode(true))
   }
   track.append(strip)
  }
  // Keep the original braking distance, duration and curve after the faster launch.
  const duration=launchTime+brakingTime
  const x=(slot:number)=>'translateX('+(-100*(slot+.5)/track.childElementCount)+'%)'
  const rollAnimation=reduced?Promise.resolve():track.animate([
   {transform:x(4),easing:'cubic-bezier(.3333,.39375,.6667,.72679)'},
   {transform:x(4+launchSlots),offset:launchTime/duration,easing:'cubic-bezier(.07,.51,.25,1)'},
   {transform:x(winnerSlot)}
  ],{duration,fill:'forwards'}).finished
  rollAnimation.then(()=>setTimeout(()=>{
   spinning=false;ui.inert=false;filter=-1;tone(440,1300,.4);detail(winner,locked.length?'unlock':'repeat')
   dialog.addEventListener('close',()=>{if(mode==='menu'&&page==='shop')menu()},{once:true})
  },reduced?0:450))
  return
 }
 menu()
}
document.onclick=e=>{const b=(e.target as Element).closest('button');if(b&&!b.disabled)action(b.dataset.id!)}
dialog.oncancel=e=>{e.preventDefault();if(!dialog.hasAttribute('data-ad'))action(['queue','result'].includes(mode)?'leave':'close')}
function activateItem(){
 if(mode!=='run'||dialog.open||!self().item||self().death)return
 activate()
 if(online?send('use-item'):usePowerUp(g,self()))tone(360,900,.14)
}
function move(d:number){
 if(mode==='menu'&&page==='solo')start()
 if(mode!=='run'||dialog.open||self().death||self().ice>Math.max(0,g.t))return
 activate()
 if(g.t>=0&&(online?send('input',d):input(g,self(),d)))tone(245+self().s*45,455,.068)
}
window.onkeydown=e=>{
 if(dialog.open){
  if(e.key==='Enter'&&dialog.querySelector('input'))action('save')
  else if(mode==='result'&&e.key===' '&&!e.repeat){e.preventDefault();action('start')}
  return
 }
 const key=e.key.toLowerCase()
 if(key==='escape'||key==='p'){
  if(e.repeat)return
  cancelInput()
  if(mode==='run')action('pause')
  else if(mode==='menu')go(page==='daily'?'solo':'shop')
  return
 }
 if(key==='enter'&&mode==='run'&&g.type==='special'){
  e.preventDefault();if(!e.repeat)activateItem();return
 }
 const keys=['arrowup','arrowright','arrowdown','arrowleft','w','d','s','a']
 const direction=key===' '&&!(e.target instanceof HTMLButtonElement)?0:keys.indexOf(key)
 if(direction<0)return
 if(mode==='run'||mode==='menu'&&page==='solo'){
  e.preventDefault()
  if(e.repeat)return
  held.set(key,direction%4)
 }
}
window.onkeyup=e=>{
 const key=e.key.toLowerCase(),direction=held.get(key)
 if(direction===undefined)return
 e.preventDefault()
 held.delete(key)
 move(direction)
}
renderer.domElement.onpointerdown=e=>{
 if(pointer||e.button!==0||dialog.open||mode!=='run'&&!(mode==='menu'&&page==='solo'))return
 if(mode==='menu'){move(0);return}
 pointer={id:e.pointerId,x:e.clientX,y:e.clientY}
 renderer.domElement.setPointerCapture(e.pointerId)
}
renderer.domElement.onpointerup=e=>{
 if(pointer?.id!==e.pointerId)return
 const x=e.clientX-pointer.x,y=e.clientY-pointer.y
 pointer=undefined
 move(Math.max(Math.abs(x),Math.abs(y))<20?0:Math.abs(x)>Math.abs(y)?x>0?1:3:y>0?2:0)
}
renderer.domElement.onpointercancel=renderer.domElement.onlostpointercapture=e=>{
 if(pointer?.id===e.pointerId)pointer=undefined
}
window.onblur=()=>{cancelInput();if(mode==='run'&&!online)action('pause')}
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelInput()})
let stamp=day()
setInterval(()=>{
 if(page==='shop'&&mode==='menu'){
  for(const i of [0,1]){
   const b=ui.querySelector<HTMLButtonElement>('[data-id=gift'+i+']')!
   const wait=giftWait(i), label=wait?clock(wait):'Claim'
   if(b.disabled!==!!wait)b.disabled=!!wait
   if(b.textContent!==label)b.textContent=label
  }
 }
 if(stamp!==day()){stamp=day();if(mode==='menu')go(page)}
},500)
go(page)
let last=performance.now()
renderer.setAnimationLoop(now=>{
 const dt=Math.max(0,Math.min(.06,(now-last)/1000));last=now
 if(mode==='pause'||mode==='menu'&&page==='shop')return
 time+=dt
 if(mode==='menu'||mode==='queue')g.t+=dt
 if(mode==='queue'&&queued&&time>=queueUntil){
  dialog.close();me=0;g=queued;queued=undefined;g.t=-3
  paid=Math.min(5,cash());add('coins',-paid)
  begin(false)
 }
 if(mode==='run'){
  if(!online){
   const steps=Math.ceil(dt*90)
   for(let i=0;i<steps;i++)step(g,dt/steps)
  }
  if(g.done)finish();else hud()
 }
 if(mode==='finish'&&time-ended>(g.players.length>1&&!reducedMotion.matches?2.15:1.26))result()
 draw(dt)
})


