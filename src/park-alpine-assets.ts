type Box = (color:number, x:number, y:number, z:number, width:number, height:number, depth:number) => void

const steel=0x51616a, dark=0x293740, cream=0xffefcf, glass=0x6bbbc9
const woods=[0x865232,0x714831,0xa36c42]
const skin=[0xb97954,0xe7b18b,0x87523e,0xf0c6a1]
const jackets=[0xe76649,0x397d89,0xe7b54a,0x5569ae,0x5c965f]
const index=(value:number,n:number)=>((Math.floor(value)%n)+n)%n

// People face along the lane. Lift knees and swing opposite arms in pairs.
function person(b:Box,x:number,y:number,z:number,style:number,seed:number,phase:number) {
 const suit=style===1,snow=style>=3,seated=style===5
 const coat=suit?0x324150:jackets[index(seed,jackets.length)]
 const face=skin[index(seed+Math.floor(seed/5),4)]
 const stride=snow?0:Math.sin(phase)*.09
 for(const side of [-1,1]){
  const foot=x+side*stride+(seated?.12:0)
  b(dark,foot+.025,y,z+side*.074,.17,.072,.10)
  b(suit?0x343b4f:0x435969,foot,y+.065,z+side*.074,.1,seated?.13:.245,.11)
 }
 const waist=y+(seated?.16:.285)
 b(coat,x,waist,z,.22,.28,.28)
 for(const side of [-1,1]){
  const hand=x-side*stride+(snow?.09:0)
  b(coat,hand,waist+.04,z+side*.167,.094,.21,.076)
  b(face,hand+.018,waist,z+side*.167,.084,.072,.075)
  if(style===3)b(steel,hand+.02,y,z+side*.20,.025,.36,.025)
 }
 b(face,x+.008,waist+.28,z,.18,.18,.20)
 b(snow?coat:woods[index(seed,3)],x-.005,waist+.42,z,.20,.08,.215)
 if(snow)b(0x25445d,x+.10,waist+.355,z,.025,.058,.205)
 if(style===0)b(coat,x+.066,waist+.428,z,.17,.035,.23)
 if(suit){
  b(cream,x+.113,waist+.09,z,.012,.17,.074)
  b(0xa84643,x+.124,waist+.105,z,.014,.15,.029)
  b(0x6b4737,x+.03,waist-.075,z+.20,.23,.15,.077)
 }
}

function dog(b:Box,x:number,phase:number,seed:number) {
 const fur=index(seed,2)?0xb77b46:0xe9ceac
 for(const end of [-1,1])for(const side of [-1,1])
  b(fur,x+end*.175+Math.sin(phase+end*side)*.04,0,side*.098,.078,.19,.075)
 b(fur,x,.15,0,.49,.21,.23)
 b(fur,x+.23,.27,0,.21,.21,.21)
 b(0x62402e,x+.18,.365,.105,.093,.13,.06)
 b(fur,x+.34,.274,0,.15,.10,.155)
 b(dark,x+.41,.323,0,.055,.05,.11)
 b(dark,x+.277,.377,.109,.04,.043,.018)
 b(fur,x-.266,.27,0,.08,.16,.085)
}

function parkCar(b:Box,length:number,kind:number,seed:number) {
 const emergency=kind>=18,fire=kind===19,taxi=kind<9
 const paint=fire?0xd84437:emergency?0xf2f1e7:taxi?0xffc72b:jackets[index(seed,5)]
 const end=length/2
 b(dark,0,.085,0,length*.97,.18,.61)
 b(paint,0,.22,0,length,.28,.72)
 b(glass,-length*.035,.50,0,length*.51,.22,.63)
 b(paint,-length*.035,.72,0,length*.53,.08,.66)
 for(const side of [-1,1]){
  b(paint,-length*.085,.5,side*.32,.055,.23,.024)
  for(const sign of [-1,1]){
   const x=sign*length*.305
   b(dark,x,.028,side*.325,.235,.235,.11)
   b(0xbcc4bd,x,.09,side*.385,.1,.1,.02)
  }
  b(cream,end-.01,.34,side*.24,.035,.084,.105)
  b(0xc13631,-end+.012,.34,side*.24,.035,.074,.11)
 }
 if(taxi){
  b(cream,0,.8,0,.23,.11,.21)
  for(const side of [-1,1])for(let i=-1;i<=1;i++)
   b(dark,i*.16,.33,side*.365,.08,.055,.015)
 }
 if(emergency){
  b(0x2863c4,0,.8,-.102,.14,.08,.17)
  b(0xf3544a,0,.8,.102,.14,.08,.17)
  if(fire){
   b(paint,-length*.31,.46,0,length*.33,.26,.7)
   for(const side of [-1,1])b(0xcdd4d6,-length*.26,.78,side*.13,length*.42,.044,.038)
   for(let i=0;i<5;i++)b(0xcdd4d6,length*(-.44+i*.085),.78,0,.036,.044,.29)
  }else for(const side of [-1,1])b(0x345477,0,.28,side*.365,length*.56,.095,.016)
 }
}

export function drawParkAlpineRoad(b:Box,theme:number,seed:number,length:number,time:number) {
 const kind=index(seed,20)
 if(theme===1&&(kind<9||kind>=16)){
  parkCar(b,length,kind,seed)
  return
 }
 const number=Math.max(1,Math.round(length/(theme===3?1.52:.83)))
 const spacing=length/number
 for(let i=0;i<number;i++){
  const x=(i+.5)*spacing-length/2
  const phase=time*(kind%2?7:4)+seed+i*2
  if(theme===1){
   if(kind===15||(i>0&&kind===14))dog(b,x,phase,seed)
   else person(b,x,0,0,kind<12?1:kind%2?0:2,seed+i,phase)
   continue
  }
  const board=Math.min(spacing*.9,1.42),style=kind<9?3:kind<16?4:5
  if(style===3){
   for(const side of [-1,1]){
    b(0xf4af42,x,.015,side*.096,board,.04,.075)
    b(0xe86a40,x+board*.455,.054,side*.096,board*.085,.04,.075)
   }
  }else if(style===4){
   b(0x368795,x,.012,0,board,.05,.25)
   for(const side of [-1,1])b(0xf3cb60,x+side*board*.415,.059,0,board*.13,.025,.19)
  }else{
   for(const side of [-1,1]){
    b(steel,x,.018,side*.16,board,.052,.04)
    b(steel,x+board*.46,.06,side*.16,board*.08,.1,.04)
   }
   b(0xa4683c,x,.10,0,board*.73,.08,.35)
  }
  person(b,x,style===5?.18:.057,0,style,seed+i,phase)
 }
}

// Each blocked tile contains one centered obstacle.
export function drawParkAlpineProp(b:Box,theme:number,x:number,kind:number,variant=1) {
 const v=index(variant,19)
 const p:Box=(c,dx,y,z,w,h,d)=>b(c,x+dx,y,z,w,h,d)
 if(theme===1){
  if(Math.abs(x)>9&&kind===1){
   const h=1.35+.08*v
   p(v%2?0xa58073:0x988d86,0,0,0,.85,h,.74)
   for(let y=.22;y<h-.1;y+=.38)for(const dx of [-.23,0,.23])
    p(0x9adde0,dx,y,.374,.125,.18,.015)
   p(0x6b737a,0,h,0,.90,.075,.79)
  }else if(kind<5){
   const leaf=[0x4e9a48,0x399459,0x76ad48,0x438854,0x65a24a][index(kind,5)]
   const h=.55+v*.025
   p(0x855a3f,0,0,0,.17,h,.17)
   p(leaf,-.085,h-.15,0,.61,.41,.62)
   p(leaf,.16,h+.045,-.01,.50,.40,.48)
   p(kind===4?0xf3acbd:0x8bc65d,-.04,h+.23,0,.45,.28,.43)
  }else if(kind===5){
   for(const dx of [-.29,.29])p(steel,dx,0,0,.06,.27,.39)
   for(const dz of [-.14,0,.14])p(0xb67d48,0,.26,dz,.85,.065,.09)
   p(0xa56c40,0,.34,-.16,.85,.18,.065)
  }else if(kind===6){
   p(steel,0,0,0,.22,.11,.22);p(steel,0,.11,0,.073,.93,.073)
   p(cream,0,1.04,0,.19,.22,.19);p(steel,0,1.26,0,.25,.056,.25)
  }else if(kind===7){
   p(0xd44439,0,0,0,.30,.065,.30);p(0xde493d,0,.065,0,.21,.38,.21)
   p(0xc23c34,0,.19,0,.42,.12,.135);p(0xe85a45,0,.445,0,.26,.078,.26)
   p(0xef6652,0,.52,0,.18,.062,.18)
  }else if(kind===8){
   p(0x448558,0,0,0,.73,.30,.53);p(0x6ca651,-.06,.30,0,.55,.09,.43)
   for(const dx of [-.20,.04,.18])p(dx>0?0xffcc79:0xf599a9,dx,.39,.09-dx,.065,.055,.07)
  }else person(p,0,0,0,v%3,v,0)
  return
 }
 if(kind<2||kind===8){
  const high=Math.abs(x)>9&&kind===1
  const h=high?1.05+v*.055:.27+v*.015
  p(0x75837e,-.05,0,0,.68,h*.55,.6)
  p(0x88928a,-.06,h*.55,-.025,.55,h*.45,.45)
  p(high||v%3===0?0xeaf0e7:0x9ba392,-.085,h,-.024,.39,h*.16,.34)
  p(0x939c92,.30,0,.17,.24,.14,.22)
 }else if(kind<6){
  const h=1+v*.027,snow=v%3===0
  p(0x6e513b,0,0,0,.17,.48,.17)
  for(let j=0;j<4;j++){
   const w=.76-j*.17,y=.28+j*.21*h
   p(j%2?0x376d54:0x437a57,0,y,0,w,.24*h,w*.91)
   if(snow)p(0xe1eee1,-w*.035,y+.21*h,0,w*.91,.06*h,w*.88)
  }
 }else if(kind===6){
  p(0x8c6444,0,0,0,.10,.75,.10);p(0xeeb44f,0,.57,0,.59,.17,.09)
  p(0xeeb44f,.24,.60,0,.18,.11,.09)
 }else if(kind===7){
  p(0x6c8863,0,0,0,.50,.10,.47)
  for(const dx of [-.16,.02,.16]){
   p(0x507846,dx,.08,dx/2,.045,.24,.045)
   p(0xffefcf,dx,.32,dx/2,.11,.052,.1)
   p(0xf0b851,dx,.37,dx/2,.05,.018,.05)
  }
 }else{
  p(0x926f55,0,.055,0,.33,.32,.28);p(0xa18060,.01,.34,.03,.24,.17,.23)
  for(const dx of [-.085,.085]){
   p(0x856149,dx,.49,.035,.068,.07,.07)
   p(dark,dx,.424,.147,.033,.036,.018)
  }
  p(0x806348,-.16,0,-.12,.28,.1,.13)
 }
}

export function drawLiftCable(b:Box,lo:number,hi:number) {
 const h=1.86
 b(steel,(lo+hi)/2,h,0,hi-lo+2,.047,.045)
 for(let x=Math.ceil(lo/8)*8;x<=hi;x+=8){
  b(0x909a91,x,0,-.46,.32,.12,.26)
  b(steel,x,.12,-.46,.11,h-.04,.11)
  b(0x849396,x,h+.065,-.20,.18,.09,.60)
  b(dark,x,h+.006,0,.32,.09,.11)
 }
}

export function drawParkAlpineRail(b:Box,theme:number,length:number) {
 if(theme===3){
  const cabins=Math.max(1,Math.round(length/2.5)),pitch=length/cabins
  for(let i=0;i<cabins;i++){
   const x=-length*.5+(i+.5)*pitch,w=pitch*.93
   b(0x8b3836,x,.12,0,w*.83,.14,.63)
   b(0xd75944,x,.26,0,w,.39,.76)
   b(glass,x,.65,0,w*.96,.44,.74)
   b(0xeece91,x,1.09,0,w,.085,.79)
   for(const dx of [-.43,0,.43])b(steel,x+w*dx,.65,0,.055,.44,.76)
   b(steel,x,1.17,0,.064,.60,.075)
   b(dark,x+.042,1.75,0,.15,.09,.078)
  }
  return
 }
 const cars=Math.max(1,Math.round(length/3)),pitch=length/cars
 for(let i=0;i<cars;i++){
  const x=-length*.5+(i+.5)*pitch,w=pitch*.956
  b(dark,x,.055,0,w*.9,.20,.67)
  b(0x327e64,x,.24,0,w,.75,.77)
  b(0xf2dda4,x,.55,0,w,.085,.79)
  const windows=Math.max(2,Math.round(w/.42))
  for(let j=0;j<windows;j++)
   b(glass,x+w*((j+.5)/windows-.5),.65,0,w/windows*.76,.30,.785)
  b(cream,x,.99,0,w,.095,.80)
  b(steel,x,1.08,0,.10,.17,.08);b(steel,x,1.24,0,.20,.045,.45)
  if(i===cars-1){
   b(glass,x+w/2,.62,0,.018,.32,.61)
   for(const dz of [-.23,.23])b(cream,x+w/2,.37,dz,.035,.097,.12)
  }
 }
}

export function drawMouflon(b:Box) {
 const wool=0x965439,face=0x5e4439,horn=0xb99465
 for(const z of [-.22,.20])for(const side of [-1,1]){
  b(dark,side*.143,0,z,.117,.088,.117)
  b(face,side*.143,.088,z,.115,.18,.12)
 }
 b(wool,0,.255,-.035,.45,.37,.66)
 b(0xe4d5b5,0,.425,-.10,.455,.175,.22)
 b(0xb06e48,0,.51,.10,.43,.21,.34)
 b(face,0,.55,.234,.36,.35,.30)
 b(0xc8ae8a,0,.57,.405,.24,.16,.16)
 b(dark,0,.65,.482,.19,.08,.065)
 for(const side of [-1,1]){
  b(dark,side*.155,.776,.375,.047,.055,.036)
  // Low spiral curves around each ear; the tapered tip turns towards the eye.
  const segments=[
   [.166,.838,.262,.155,.132,.16],[.235,.87,.161,.15,.135,.175],
   [.285,.816,.057,.145,.16,.16],[.302,.703,.046,.138,.145,.14],
   [.307,.620,.12,.13,.125,.142],[.31,.602,.214,.11,.10,.12],
   [.305,.633,.282,.088,.09,.094],[.299,.687,.297,.06,.067,.067],
  ]
  segments.forEach(([x,y,z,w,h,d],i)=>b(i===7?0xe6cf9e:i%3===1?0xcaaa7b:horn,side*x,y,z,w,h,d))
 }
 b(wool,0,.46,-.37,.11,.12,.12)
}
