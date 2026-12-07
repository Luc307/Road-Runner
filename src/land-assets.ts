type Box = (color:number, x:number, y:number, z:number, width:number, height:number, depth:number) => void

// Models use a one-tile local frame. Only the longitudinal axis stretches with lane occupancy.
function frame(box:Box, x:number, width=1, size=1):Box {
 return (c,u,y,z,w,h,d)=>box(c,x+u*width,y*size,z*size,w*width,h*size,d*size)
}

const ink=0x302b32, ivory=0xffecc9, bark=0x785039, sand=0xdc9e58
const skin=0xad714b, khaki=0xb59e58

function walker(box:Box, ranger:boolean, phase:number, alternate=false){
 const robe=alternate?0xe1ccac:0xfff3d9, shirt=ranger?khaki:robe
 for(const side of [-1,1]){
  const stride=side*Math.sin(phase)*.11
  box(ranger?0x5c573c:robe,stride,.08,side*.083,.14,.27,.12)
  box(ink,stride+.02,0,side*.083,.18,.09,.13)
  box(shirt,-stride,.36,side*.19,.12,.27,.10)
  box(skin,-stride+.025,.30,side*.19,.09,.09,.09)
 }
 box(shirt,0,ranger?.31:.14,0,.27,ranger?.34:.51,.33)
 if(ranger)box(0x554634,0,.32,0,.28,.05,.34)
 box(skin,.01,.64,0,.24,.22,.24)
 box(skin,.14,.70,0,.06,.07,.10)
 if(ranger){
  box(0x80613f,0,.84,0,.40,.05,.40)
  box(0xa4864d,0,.89,0,.26,.09,.25)
 }else{
  box(robe,-.06,.68,0,.20,.21,.30)
  box(robe,0,.84,0,.30,.09,.31)
  box(ink,0,.84,0,.31,.045,.32)
  box(0x563e32,.13,.65,0,.025,.05,.19)
 }
}

export function landProp(box:Box, theme:number, column:number, variant:number, variation=1){
 if(theme!==0&&theme!==2)return false
 const p=frame(box,column)
 p(theme===0?0xd9a262:0xc2a153,.04,.003,.04,.82,.007,.62)
 if(variant<2){
  const stone=theme===0?0xbc794c:0xa97f56,cap=theme===0?0xe8a669:0xcba173
  p(stone,-.08,0,0,.56,.27+variant*.13,.5)
  p(cap,-.10,.27+variant*.13,0,.44,.10,.41)
  p(cap,.27,0,.15,.23,.16,.22)
 }else if(theme===0){
  if(variant<6){
   const h=.63+(variation%5)*.11
   p(0x378963,0,0,0,.19,h,.23)
   p(0x6bb570,-.05,.05,.118,.035,h-.09,.012)
   for(const side of [-1,1]){
    const y=h*(side>0?.36:.52)
    p(0x378963,side*.16,y,0,.22,.13,.14)
    p(0x479c67,side*.24,y+.05,0,.13,.22+(variation%3)*.035,.14)
   }
   if(variant===4)p(0xf18182,0,h,0,.12,.07,.11)
  }else if(variant<9){
   for(const side of [-1,1]){
    p(bark,side*.13,.11,0,.24,.055,.055)
    p(bark,side*.25,.12,0,.055,.18,.055)
    p(bark,side*.30,.23,.01,.15,.04,.06)
   }
   p(0x95623c,0,0,0,.08,.36,.08)
   p(bark,.015,.25,-.08,.055,.055,.19)
  }else walker(p,false,0,variation%2===0)
 }else if(variant<5){
  const h=.54+.06*(variation%6)
  p(bark,-.05,0,0,.16,h,.16)
  p(bark,.08,h-.14,0,.38,.12,.12)
  p(bark,.24,h-.08,0,.13,.23,.12)
  p(0x81963e,-.15,h,0,.70,.19,.57)
  p(0x9faa4e,-.17,h+.17,0,.58,.08,.48)
  p(0x81963e,.24,h+.12,-.05,.48,.17,.46)
  p(0xaeb757,.23,h+.27,-.05,.40,.06,.37)
 }else if(variant===9)walker(p,true,0)
 else{
  for(const [x,z,height] of [[-.27,.02,.23],[-.12,-.13,.37],[.02,.08,.47],[.16,-.05,.31],[.27,.12,.19]]){
   p(0x9c9b46,x,0,z,.075,height,.09)
   p(0xc9ae52,x+.025,height-.05,z,.045,.14,.06)
  }
 }
 return true
}

function quadruped(p:Box, type:'camel'|'lion'|'elephant'|'cattle', phase:number){
 const coat={camel:sand,lion:0xd9a143,elephant:0x92908c,cattle:0x9c573a}[type]
 const gray=type==='elephant', hoof=gray?0x716f70:0x644d40
 const h=gray?.71:.51
 for(const x of [-.25,.25])for(const side of [-1,1]){
  const stride=Math.sin(phase+(x*side>0?0:Math.PI))*.058
  p(coat,x+stride,.07,side*.21,gray?.19:.115,gray?.35:.32,gray?.19:.13)
  p(hoof,x+stride+.012,0,side*.21,gray?.18:.12,.09,gray?.18:.13)
 }
 p(coat,-.04,.32,0,.71,h-.19,gray?.64:.43)
 p(coat,-.408,.40,0,.06,.24,.07)
 p(hoof,-.411,.34,0,.071,.08,.10)
 let faceY=.56
 if(type==='camel'){
  p(0xc68a4c,-.10,.63,0,.35,.17,.32)
  p(coat,-.10,.79,0,.20,.10,.22)
  p(coat,.263,.59,0,.13,.32,.19)
  p(coat,.325,.85,0,.15,.16,.18)
  faceY=.99
 }else if(type==='lion'){
  p(0x935733,.28,.37,0,.28,.47,.47)
 }else if(type==='cattle'){
  p(coat,.10,.62,0,.25,.19,.33)
  p(0xeee0bc,-.17,.48,.219,.18,.14,.014)
  p(0xe4c49d,.27,.30,0,.14,.16,.20)
 }
 if(gray)faceY=.68
 p(coat,.35,faceY,0,.22,gray?.31:.19,gray?.45:.27)
 for(const side of [-1,1]){
  p(coat,.31,faceY+.16,side*.105,.07,.09,.065)
  p(ink,.412,faceY+.10,side*(gray?.228:.138),.045,.04,.014)
  if(gray){
   p(0x7d7c7c,.255,.61,side*.23,.21,.31,.12)
   p(ivory,.439,.51,side*.133,.115,.07,.055)
  }else if(type==='cattle'){
   p(ivory,.30,.73,side*.20,.09,.075,.18)
   p(ivory,.30,.78,side*.274,.065,.13,.055)
  }
 }
 if(gray){
  p(coat,.448,.33,0,.095,.37,.135)
  p(coat,.409,.29,0,.13,.08,.135)
 }else{
  p(type==='lion'?ivory:coat,.448,faceY,0,.10,.10,.18)
  p(hoof,.486,faceY+.055,0,.025,.055,.14)
 }
}

function safari(p:Box){
 p(0x4d5040,0,.12,0,.89,.16,.64)
 p(0x929958,0,.26,0,.94,.23,.73)
 p(0xb4ad67,.34,.48,0,.26,.08,.70)
 p(0x516244,-.10,.47,0,.53,.12,.65)
 for(const z of [-.31,.31]){
  for(const x of [-.36,.18])p(0x685d3d,x,.48,z,.04,.30,.05)
  for(const x of [-.30,.30]){
   p(ink,x,.02,z,.20,.32,.16)
   p(0xa9a085,x,.11,z*1.25,.09,.13,.016)
  }
  p(ivory,.47,.34,z*.76,.025,.08,.12)
 }
 p(0xdac99b,-.09,.77,0,.65,.065,.76)
 p(0x47473c,.478,.29,0,.02,.10,.32)
}

export function landTraffic(box:Box,theme:number,variant:number,length:number,time:number){
 if(theme!==0&&theme!==2)return false
 const style=variant%6, p=frame(box,0,length)
 if(style===0||theme===0&&style===5){
  const count=Math.max(1,Math.round(length/.70))
  for(let i=0;i<count;i++)walker(frame(box,((i+.5)/count-.5)*length),theme===2,time*9+i,i%2===0)
 }else if(theme===2&&(style===1||style===5))safari(p)
 else quadruped(p,theme===0?'camel':style===2?'elephant':style===3?'lion':'cattle',time*9)
 return true
}

function coyote(p:Box,time:number){
 const fur=0x9f7150, light=0xddb882
 p(fur,-.08,.42,0,.26,.50,.30)
 p(light,.06,.50,0,.09,.34,.21)
 p(fur,-.21,.48,0,.29,.12,.16)
 p(light,-.37,.52,0,.11,.08,.13)
 for(const z of [-.09,.09]){
  p(fur,-.02,.83,z,.07,.38,.09)
  p(0xdc937a,-.017,.97,z,.052,.21,.06)
 }
 p(fur,.038,.82,0,.30,.26,.34)
 p(light,.209,.80,0,.25,.13,.27)
 p(ink,.32,.89,0,.085,.075,.11)
 for(const z of [-.164,.164]){
  p(ivory,.12,.94,z,.17,.13,.028)
  p(ink,.186,.96,z*1.09,.045,.075,.015)
  p(ink,.097,1.055,z,.17,.034,.036)
  p(fur,.12,.63,z,.21,.095,.08)
  p(fur,-.09,.31,z,.20,.14,.105)
  p(light,-.01+.03*Math.sin(time*16),.29,z,.23,.065,.12)
 }
}

export function landRail(box:Box, theme:number, length:number, time:number){
 if(theme!==0&&theme!==2)return false
 if(theme===0){
  const front=length/2
  box(0xa23632,0,.14,0,length*.90,.21,.50)
  box(0xe9553c,-length*.02,.33,0,length*.77,.13,.39)
  for(const x of [-length*.37,length*.28])box(ivory,x,.15,0,.09,.27,.51)
  box(0xefb345,front-.05,.18,0,.10,.12,.29)
  box(0x555363,-length*.465,.15,0,.07*length,.20,.47)
  box(0xffbf4d,-length*.483,.19,0,.03*length,.12+.03*Math.sin(time*21),.28)
  for(const x of [-length*.34,length*.34])box(ink,x,.01,0,.24,.16,.66)
  coyote(frame(box,Math.min(.4,length*.08)),time)
 }else{
  const cars=Math.max(1,Math.round(length/2.5)), spacing=length/cars
  for(let i=0;i<cars;i++){
   const p=frame(box,-length/2+(i+.5)*spacing,spacing)
   p(0x283638,0,.11,0,.95,.18,.74)
   for(const x of [-.3,.3])p(ink,x,.025,0,.14,.18,.80)
   p(0x414c48,0,.29,0,.97,.61,.77)
   p(0xdbad58,0,.47,0,.975,.06,.78)
   p(0x303d3f,0,.90,0,.98,.12,.80)
   for(const x of [-.32,-.10,.12,.34])p(0x75918b,x,.62,0,.15,.20,.78)
   if(i===cars-1){
    p(0x6b8c90,.485,.59,0,.012,.22,.59)
    for(const z of [-.22,.22])p(0xffdeb0,.486,.36,z,.02,.095,.12)
   }
  }
 }
 return true
}

// Crocodile jaws begin exactly 0.65 tiles behind the forward end.
export function landPlatform(box:Box, kind:'carpet'|'crocodile'|'log'|'lily',length:number,time:number,theme=2,snapping=false){
 const end=length/2
 if(kind==='carpet'){
  box(0x77385e,0,-.055,0,length,.105,.76)
  box(0xd99948,0,.050,0,length-.12,.006,.66)
  box(0x993c60,0,.056,0,length-.22,.006,.55)
  for(let i=0,n=Math.max(1,Math.round(length));i<n;i++){
   const x=(i+.5)*length/n-end
   box(0xf7ba5e,x,.062,0,.34,.007,.15)
   box(0xf7ba5e,x,.062,0,.16,.007,.31)
   box(0x44877e,x,.070,0,.13,.007,.13)
  }
  for(const side of [-1,1])for(const z of [-.28,-.14,0,.14,.28])
   box(0xf1ba58,side*(end-.04),.054,z,.08,.035,.055)
 }else if(kind==='crocodile'){
  const head=end-.65,body=length-.65
  box(0x516a42,-.325,-.14,0,body,.19,.67)
  const ridges=Math.max(1,Math.floor(body*3))
  for(let i=0;i<ridges;i++)for(const z of [-.20,.20])
   box(0x788249,-end+(i+.5)*body/ridges,.05,z,.13,.036,.10)
  for(const x of [-end+body*.22,head-.12])for(const z of [-.34,.34])
   box(0x465b3c,x,-.115,z,.23,.07,.14)
  box(0x72804b,head+.18,-.13,0,.36,.23,.55)
  box(0x667842,head+.44,-.095,0,.42,.09,.36)
  const jaw=snapping?.16*Math.abs(Math.sin(time*15)):.025+.024*Math.sin(time*4)
  box(0x839151,head+.44,jaw,0,.42,.086,.37)
  for(const side of [-1,1]){
   box(0xa8a04f,head+.26,.105,side*.17,.14,.08,.10)
   box(ink,head+.30,.12,side*.215,.055,.052,.014)
   for(const x of [.38,.49,.59])box(ivory,head+x,jaw-.03,side*.174,.034,.044,.023)
  }
 }else if(kind==='lily'){
  const count=Math.max(1,Math.round(length)),cell=length/count
  const leaf=[0x54bd89,0x65c95a,0x517e50,0x85ae96][theme]
  const underside=[0x268e76,0x329854,0x406d47,0x597e70][theme]
  for(let i=0;i<count;i++){
   const x=(i+.5)*cell-end
   box(underside,x,-.12,0,cell,.17,.53)
   box(leaf,x,.031,0,cell*.76,.02,.73)
   box(theme===2?0x779553:0x9ad681,x-.08,.051,0,.035,.005,.54)
   if(i===0){
    box(0xdba0ad,x-.12,.054,.15,.17,.035,.10)
    box(0xe5bec3,x-.12,.054,.15,.09,.038,.17)
    box(0xf0cd73,x-.12,.092,.15,.055,.03,.055)
   }
  }
 }else{
  box(0x855536,0,-.15,0,length,.20,.70)
  for(let x=-end+.25;x<end-.1;x+=.48)box(0x654730,x,.050,.14*Math.sin(x*9),.18,.006,.08)
  for(const side of [-1,1])box(0xc89b68,side*(end-.008),-.132,0,.016,.15,.58)
 }
}
