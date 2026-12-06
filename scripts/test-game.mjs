import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
import {tmpdir} from 'node:os'
process.env.RANK_DB=':memory:'
const server=await preview({preview:{port:0,host:'127.0.0.1',strictPort:true}})
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']})
try{
 async function open(){
  const p=await browser.newPage({viewport:{width:1152,height:720},hasTouch:true})
  p.on('pageerror',e=>console.error(e))
  await p.goto(process.env.URL||server.resolvedUrls.local[0])
  await p.locator('.logo').waitFor()
  return p
 }
 const p=await open()
 const click=(k,b=p)=>b.locator('[data-id="'+k+'"]').filter({visible:true}).last().click()
 const shot=async n=>{await p.waitForTimeout(300);await p.screenshot({path:tmpdir()+'/'+n+'.png'})}
 await shot('desk')
 await p.setViewportSize({width:390,height:844})
 await shot('phone')
 await click('rename')
 await p.locator('input').fill('Runner Test')
 await click('save')
 await click('shop');await shot('store')
 for(const i of [0,1]){await click('gift'+i);await click('close')}
 await click('spin');await click('close')
 await p.evaluate(()=>localStorage.setItem('runner-coins','100'))
 await click('spin')
 const centeredRunner=await p.locator('.track').evaluate(async track=>{
  const [roll]=track.getAnimations()
  await roll.finished
  const reel=track.parentElement.getBoundingClientRect()
  const middle=reel.x+reel.width/2
  const winner=[...track.children].find(card=>{
   const box=card.getBoundingClientRect()
   return Math.abs(box.x+box.width/2-middle)<1
  })
  return winner?.querySelector('b').textContent
 })
 await p.locator('.reveal').waitFor()
 assert.equal(centeredRunner,await p.locator('.reveal .foil b').textContent(),'The reel stops with the revealed runner centered')
 assert.equal(await p.evaluate(()=>localStorage.getItem('runner-coins')),'0')
 await shot('unlock');await click('wear');await p.locator('.shop').waitFor()
 await click('filter1')
 await click('pick0');await shot('detail');await click('wear')
 await p.evaluate(()=>localStorage.setItem('runner-progress0','30'))
 await click('filter0');await click('claim0');await click('close')
 assert.equal(await p.evaluate(()=>localStorage.getItem('runner-round0')),'1')
 await click('solo');await shot('classic');await click('start')
 await p.keyboard.down('ArrowLeft')
 await p.keyboard.down('ArrowUp')
 await p.keyboard.down('ArrowUp')
 await p.keyboard.up('ArrowLeft')
 await p.waitForTimeout(500)
 assert.equal(await p.locator('#score').textContent(),'0','Held and repeated keydown only charge the jump')
 await p.keyboard.up('ArrowUp')
 await p.evaluate(()=>{
  for(let i=0;i<5;i++)for(const type of ['keydown','keyup'])
   window.dispatchEvent(new KeyboardEvent(type,{code:'ArrowUp',key:'ArrowUp'}))
 })
 await p.waitForFunction(()=>document.querySelector('#score')?.textContent==='1')
 await p.waitForTimeout(350)
 assert.equal(await p.locator('#score').textContent(),'1','Rapid releases cannot replay after landing')
 await click('pause');await click('leave')
 await click('solo');await click('start')
 await p.mouse.move(150,400)
 await p.mouse.down()
 await p.waitForTimeout(350)
 assert.equal(await p.locator('#score').textContent(),'0','Mouse press only charges the jump')
 await p.mouse.up()
 await p.waitForFunction(()=>document.querySelector('#score')?.textContent==='1')
 await click('pause');await click('leave')
 await click('solo');await click('start')
 const touch=await p.context().newCDPSession(p)
 const finger=[{x:150,y:400}]
 await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:finger})
 await touch.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]})
 await p.waitForTimeout(200)
 assert.equal(await p.locator('#score').textContent(),'0','Canceled touch never jumps')
 await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:finger})
 await p.waitForTimeout(250)
 assert.equal(await p.locator('#score').textContent(),'0','Touch press only charges the jump')
 await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await p.waitForFunction(()=>document.querySelector('#score')?.textContent==='1')
 await p.keyboard.press('ArrowRight')
 await p.waitForTimeout(180)
 await p.keyboard.press('ArrowRight')
 await p.waitForFunction(()=>document.querySelector('#count')?.textContent.trim()==='21')
 await click('pause');await click('close')
 await p.keyboard.press('w')
 await p.locator('.result').waitFor()
 assert.match(await p.locator('dialog').innerText(),/Splat|Splash|Snatched/)
 assert.equal(await p.evaluate(()=>Object.keys(localStorage).some(k=>k.includes('runs')&&localStorage[k]==='1')),true)
 await click('leave')
 console.log('Solo, wallet and unlock passed')
 if(!process.env.URL){
  await click('daily');await click('start')
  await p.waitForFunction(()=>document.querySelector('#cue')?.textContent==='GO!')
  await p.keyboard.press('w')
  await p.locator('.result').waitFor()
  await click('leave')
  await p.locator('.mine').filter({hasText:'Runner Test'}).waitFor()
  const q=await open()
  await click('solo',q);await click('daily',q)
  await q.locator('.board').filter({hasText:'Runner Test'}).waitFor()
  for(const b of [p,q])await click('special',b)
  await shot('arena')
  for(const b of [p,q])await click('start',b)
  await p.locator('#wait').filter({hasText:'2 / 3'}).waitFor()
  await p.waitForFunction(()=>document.querySelector('#cue')?.textContent==='GO!')
  await p.keyboard.down('ArrowLeft')
  await p.waitForTimeout(380)
  assert.equal(await p.locator('#score').textContent(),'0','Online Vault Rush waits for release')
  await p.keyboard.up('ArrowLeft')
  await p.waitForFunction(()=>document.querySelector('#score')?.textContent==='1')
  await p.keyboard.press('ArrowLeft')
  await p.waitForFunction(()=>document.querySelector('#score')?.textContent==='2')
  await q.locator('#labels').filter({hasText:'Runner Test'}).waitFor()
  await p.locator('.result').waitFor()
  console.log('Shared daily leaderboard and multiplayer passed')
 }
}finally{await browser.close();await server.close()}



