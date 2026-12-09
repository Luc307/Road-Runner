import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {preview} from 'vite'

process.env.RANK_DB=':memory:'
const server=await preview({
 build:{outDir:'release/crazygames'},
 preview:{port:0,host:'127.0.0.1',strictPort:true}
})
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']})
try{
 const sdkURL='https://sdk.crazygames.com/crazygames-sdk-v3.js'
 const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true})
 const errors=[]
 page.on('pageerror',error=>errors.push(error))
 await page.addInitScript(()=>{
  const createGain=AudioContext.prototype.createGain
  AudioContext.prototype.createGain=function(){
   const gain=createGain.call(this)
   window.runnerGain??=gain
   return gain
  }
 })
 await page.route(sdkURL,route=>route.fulfill({contentType:'text/javascript',body:`
  const data = JSON.parse(sessionStorage.getItem('cloud') || '{"runner-id":"cloud-profile","runner-coins":"23"}')
  const events = []
  window.CrazyGames = {SDK:{
   init: async () => {},
   environment: 'crazygames',
   data: {
    getItem: key => data[key] ?? null,
    setItem: (key, value) => { data[key] = value; sessionStorage.setItem('cloud', JSON.stringify(data)) }
   },
   game: {
    settings: {muteAudio: true},
    addSettingsChangeListener: listener => { window.setPortalMute = muteAudio => listener({muteAudio}) },
    gameplayStart: () => events.push('start'),
    gameplayStop: () => events.push('stop')
   }
  }}
  window.sdkEvents = events
 `}))
 const select=id=>page.locator(`[data-id="${id}"]:visible`).last()
 await page.goto(server.resolvedUrls.local[0])
 await select('start').waitFor()
 assert.equal(await page.locator('nav button').count(),3)
 assert.equal(await select('audio').isDisabled(),true)
 assert.match(await page.locator('button.wallet').textContent(),/23/)
 for(const [width,height] of [[320,568],[844,390],[768,1024],[1152,720]]){
  await page.setViewportSize({width,height})
  const play=await select('start').boundingBox()
  assert.ok(play&&play.x>=0&&play.y>=0&&play.x+play.width<=width&&play.y+play.height<=height)
  assert.match(await select('start').evaluate(button=>getComputedStyle(button).fontFamily),/Pixelify Sans/)
 }
 await page.setViewportSize({width:390,height:844})
 await page.evaluate(()=>window.setPortalMute(false))
 await page.touchscreen.tap(150,400)
 await page.waitForFunction(()=>document.querySelector('#score')?.textContent==='1')
 assert.equal(await page.evaluate(()=>window.runnerGain.gain.value),1)
 await page.evaluate(()=>window.setPortalMute(true))
 assert.equal(await page.evaluate(()=>window.runnerGain.gain.value),0)
 await select('pause').tap()
 assert.equal(await select('audio').isDisabled(),true)
 await select('close').tap()
 await select('pause').tap()
 await select('leave').tap()
 assert.deepEqual(await page.evaluate(()=>window.sdkEvents),['start','stop','start','stop'])
 await select('shop').tap()
 await select('gift0').tap()
 await select('close').tap()
 assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('cloud'))['runner-coins']),'58')
 await page.reload()
 await select('start').waitFor()
 assert.match(await page.locator('button.wallet').textContent(),/58/)
 await select('multi').tap()
 await select('start').tap()
 await page.locator('#cue').waitFor()

 const fallback=await browser.newPage()
 fallback.on('pageerror',error=>errors.push(error))
 await fallback.route(sdkURL,route=>route.abort())
 await fallback.addInitScript(()=>localStorage.setItem('runner-coins','7'))
 await fallback.goto(server.resolvedUrls.local[0])
 await fallback.locator('button.wallet').waitFor()
 assert.match(await fallback.locator('button.wallet').textContent(),/7/)
 assert.deepEqual(errors,[])
 console.log('CrazyGames build passed progress, mute, gameplay events, touch, layouts, bot match and SDK fallback')
}finally{
 await browser.close()
 await server.close()
}
