import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
import {tmpdir} from 'node:os'
process.env.RANK_DB=':memory:'
const server=await preview({preview:{port:5199,host:'127.0.0.1',strictPort:true}})
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']})
try{
 async function open(){
  const p=await browser.newPage({viewport:{width:1152,height:720},hasTouch:true})
  p.on('pageerror',e=>console.error(e))
  await p.goto(process.env.URL||'http://127.0.0.1:5199')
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
 await click('spin');await p.locator('.reveal').waitFor()
 assert.equal(await p.evaluate(()=>localStorage.getItem('runner-coins')),'0')
 await shot('unlock');await click('equip');await click('pause');await click('leave')
 await click('collection');await click('filter1')
 await click('pick0');await shot('detail');await click('wear')
 await p.evaluate(()=>localStorage.setItem('runner-progress0','30'))
 await click('filter0');await click('claim0');await click('close')
 assert.equal(await p.evaluate(()=>localStorage.getItem('runner-round0')),'1')
 await click('solo');await shot('classic');await click('start')
 await p.touchscreen.tap(150,400)
 await p.waitForFunction(()=>document.querySelector('#score')?.textContent==='1')
 await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight')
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
  await q.locator('#labels').filter({hasText:'Runner Test'}).waitFor()
  await p.locator('.result').waitFor()
  console.log('Shared daily leaderboard and multiplayer passed')
 }
}finally{await browser.close();await server.close()}



