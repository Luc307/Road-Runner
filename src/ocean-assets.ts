type Box = (color:number, x:number, y:number, z:number, width:number, height:number, depth:number)=>void

const ink=0x203841, foam=0xe6f4df, fin=0x477786, teal=0x4998a4

/** The player faces local +Z, all traffic faces local +X. */
export function shark(box:Box){
 box(fin,0,.19,-.02,.37,.31,.59)
 box(0x779ba8,0,.26,.23,.38,.2,.29)
 box(foam,0,.16,.23,.35,.1,.32)
 box(0x83a6af,0,.28,.40,.29,.12,.17)
 box(ink,0,.235,.391,.23,.028,.11)
 box(foam,0,.21,.4,.21,.028,.095)
 for(const side of [-1,1]){
  box(ink,side*.19,.35,.26,.03,.063,.065)
  for(const z of [.11,.055]) box(0x334f5c,side*.19,.26,z,.016,.095,.019)
  box(fin,side*.235,.18,-.045,.16,.063,.2)
  box(fin,side*.325,.18,-.11,.08,.05,.11)
 }
 box(fin,0,.49,-.045,.075,.105,.17)
 box(fin,0,.59,-.085,.06,.085,.085)
 box(0x678e99,0,.25,-.345,.19,.15,.23)
 box(fin,0,.22,-.46,.085,.23,.15)
 box(fin,0,.435,-.51,.075,.12,.085)
 box(fin,0,.155,-.49,.075,.075,.09)
}

export function oceanProp(box:Box, x:number, variant:number, detail:number){
 const lean=detail%2?1:-1
 if(variant<3){
  const blades=variant===0?2:3
  for(let i=0;i<blades;i++){
   const offset=x+(i-(blades-1)/2)*.2
   const h=.25+(detail+i*3)%7*.07
   const green=[0x239473,0x347958,0x52ad76][i]
   box(green,offset,0,.045*i,.1,h,.13)
   box(green,offset+lean*.045,h-.04,.045*i,.19,.08,.13)
   box(green,offset+lean*.09,h+.04,.045*i,.1,.13,.12)
  }
 }else if(variant<6){
  const c=[0xeb795e,0xb580bb,0xf5a474][variant-3]
  box(0x728a76,x,0,0,.53,.12,.43)
  box(c,x,.1,0,.13,.52,.16)
  for(const side of [-1,1]){
   const h=side<0?.29:.37
   box(c,x+side*.145,h,0,.22,.11,.14)
   box(c,x+side*.22,h+.065,0,.09,.18,.12)
  }
  box(0xffc19b,x,.61,0,.11,.075,.13)
 }else if(variant<8){
  box(0x6a958e,x,0,0,.73,.19,.61)
  box(0x94b6a2,x-.08,.19,-.04,.47,.12,.39)
  if(variant===7){
   box(0xf08559,x-.07,.31,-.04,.27,.055,.087)
   box(0xf08559,x-.07,.31,-.04,.087,.055,.25)
   box(0xffab79,x-.07,.365,-.04,.075,.03,.07)
  }
 }else{
  for(let i=0;i<3;i++){
   const dx=x+(i-1)*.19, z=i%2*.13, h=.25+(detail+i)%4*.095
   box(0xd59d4e,dx,0,z,.19,h,.19)
   box(0xf6c783,dx,h,z,.21,.049,.21)
   box(0x835d4d,dx,h+.049,z,.109,.009,.109)
  }
 }
}

/** Scale longitudinal coordinates to the lane's collider. */
function along(box:Box,length:number):Box{
 return (color,x,y,z,width,height,depth)=>box(color,x*length,y,z,width*length,height,depth)
}

export function oceanTraffic(box:Box, variant:number, length:number, time:number){
 const b=along(box,length), kick=Math.sin(time*7)*.055
 switch(variant%4){
  case 0: // Research submarine with pressure hull, portholes and screw.
   b(0xefaa39,0,.18,0,.72,.38,.61)
   b(0xf3be4e,.39,.23,0,.18,.28,.48)
   b(0x52727a,-.405,.28,0,.115,.11,.22)
   b(0xb78a5a,-.472,.17+kick,0,.055,.28,.1)
   b(0xe49d35,-.06,.55,0,.34,.12,.35)
   b(ink,.015,.67,0,.043,.15,.07)
   b(ink,.04,.78,0,.09,.045,.075)
   for(const side of [-1,1]) for(const x of [-.22,0,.22]){
    b(ink,x,.30,side*.308,.104,.155,.026)
    b(0x9de7de,x,.325,side*.327,.074,.107,.022)
   }
   break
  case 1: // Diver swimming horizontally, tank above the shoulders.
   b(0x2d6872,0,.23,0,.39,.19,.26)
   b(0xf0af45,-.055,.42,0,.34,.12,.19)
   b(ink,.25,.24,0,.21,.215,.235)
   b(0x75dfd4,.34,.30,0,.09,.101,.26)
   for(const side of [-1,1]){
    b(ink,-.265,.23+side*kick,side*.073,.20,.075,.1)
    b(0xf1ad39,-.423,.22+side*kick,side*.083,.15,.047,.145)
    b(0xe3aa7a,.326,.208,side*.152,.33,.06,.075)
   }
   break
  default:{
   const clown=variant%4===2, body=clown?0xfa8041:0x4879b3
   b(body,.09,.19,0,.6,.33,.3)
   b(body,.40,.245,0,.2,.19,.2)
   b(clown?foam:0xf2cc51,-.175,.191,0,.073,.325,.31)
   b(clown?foam:0x306495,.15,.188,0,.095,.335,.315)
   b(body,-.28,.24,0,.2,.19,.14)
   b(clown?0xd45c37:0xf2cc51,-.43,.17,0,.14,.31,.085)
   b(body,-.03,.51,0,.2,.065,.09)
   for(const side of [-1,1])b(ink,.32,.382,side*.15,.051,.056,.026)
  }
 }
}

export function blueWhale(box:Box,length:number,time:number){
 const b=along(box,length), beat=Math.sin(time*4)*.06, back=0x457f9c, belly=0xafcdd1
 b(back,.08,.12,0,.52,.53,.83)
 b(0x558da4,.345,.19,0,.23,.42,.76)
 b(0x6799ab,.469,.245,0,.062,.28,.63)
 b(belly,.27,.095,0,.40,.12,.73)
 for(const side of [-1,1]){
  b(ink,.321,.40,side*.385,.021,.065,.026)
  b(0x477991,.025,.17,side*.447,.11,.096,.16)
  b(0x477991,-.043,.15,side*.515,.045,.065,.10)
  b(0x698c96,.377,.249,side*.378,.146,.028,.028)
 }
 b(back,-.228,.18,0,.155,.40,.57)
 b(back,-.346,.21+beat*.4,0,.106,.27,.37)
 b(back,-.427,.25+beat,0,.085,.17,.19)
 for(const side of [-1,1]){
  b(back,-.445,.27+beat,side*.18,.075,.11,.30)
  b(back,-.473,.27+beat,side*.355,.054,.084,.16)
 }
 b(0x578ba2,-.137,.65,0,.044,.095,.09)
 b(ink,.22,.651,0,.024,.009,.087)
}

export function oceanPlatform(box:Box,variant:number,length:number){
 const b=along(box,length)
 if(variant%2===0){
  b(0x527f81,0,-.15,0,1,.15,.68)
  b(0x94b3a5,0,0,0,.94,.045,.73)
  b(0xabc8ad,-.12,.046,-.06,.45,.012,.37)
 }else{
  b(0x286a69,0,-.145,0,.97,.14,.62)
  b(0x498f75,0,-.006,0,1,.06,.65)
  b(0x67a784,0,-.006,0,.82,.055,.78)
  b(0x98bc84,0,.056,0,.86,.009,.042)
  for(const side of [-1,1])for(const x of [-.24,0,.24])
   b(0x82b386,x,.052,side*.13,.09,.012,.20)
 }
}

/** A shoal darts away from an approaching whale. */
export function oceanWarning(box:Box,x:number,time:number){
 for(let i=0;i<3;i++){
  const dx=x+(i-1)*.25+Math.sin(time*6+i)*.055
  const z=(i%2-.5)*.24
  box(0xffd26b,dx,.065,z,.16,.08,.07)
  box(0xf2a849,dx-.11,.059,z,.064,.095,.045)
 }
}
