import { chromium } from '@playwright/test'
import { preview } from 'vite'
import assert from 'node:assert/strict'
const live = process.env.LIVE === 'true'
const server = live ? null : await preview({ build:{outDir:'.'}, preview:{ host:'127.0.0.1',port:4173,strictPort:true } })
const base = live ? 'https://apkit.danielpro.dev/' : 'http://127.0.0.1:4173/'
const browser = await chromium.launch({channel:'msedge'})
const page = await browser.newPage({ viewport:{width:1440,height:900}, locale:'pt-PT' })
page.setDefaultTimeout(14000)
const film = page.locator('#apkit-film')
const centre = () => page.locator('#demonstracao').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
const wait = fn => page.waitForFunction(fn)
const errors = []
page.on('pageerror',e=>errors.push(e.name))
page.on('response',r=>{if(r.request().resourceType()==='media')console.log('media',new URL(r.url()).hostname,r.status(),r.headers()['content-type'])})
page.on('requestfailed', r=>{if(r.resourceType()==='media')console.log('request',new URL(r.url()).hostname,r.failure()?.errorText)})
page.on('console',m=>{if(m.text().includes('Content Security Policy')) console.log('CSP',m.text().split('?')[0].slice(0,190))})
async function shot(name){
  await page.screenshot({path:'preview-'+name+'.jpg',type:'jpeg',quality:82})
}
try {
  if(live) {
    for(let i=0;i<32;i++){
      const r=await page.request.get(base,{timeout:15000}).catch(()=>null)
      if(r?.ok() && (await r.text()).includes('/apkit-tour.js')) { console.log('Published HTML OK',r.status()); break }
      await new Promise(done=>setTimeout(done,9000))
    }
  }
  await page.goto(base,{waitUntil:'domcontentloaded'})
  const releases='https://github.com/danielcodemoz/apkit-site/releases/download/setup-v0.2.9/APKit-0.2.9-'
  async function checkLinks(){
    assert.equal(await page.locator('#setup-link').getAttribute('href'),releases+'Setup-x64.exe')
    assert.equal(await page.locator('#download-link').getAttribute('href'),releases+'Windows-x64.zip')
    const data=await (await page.request.get(base+'downloads.json')).json()
    assert.equal(data.status,'available')
    assert.equal(data.url,releases+'Windows-x64.zip')
  }
  await checkLinks()
  await page.evaluate(()=>document.fonts.ready)
  await shot('intro')
  assert.equal(await page.locator('.tour-chapters button').count(),5)
  await page.locator('.tour-jump').click()
  await centre()
  await wait(()=>{const v=document.querySelector('#apkit-film');return !v.paused && v.currentTime>.2 && v.videoWidth===1280})
  assert(await film.evaluate(v=>v.loop&&v.muted&&v.playsInline&&v.currentSrc.endsWith('apkit-pt.mp4')&&v.duration>25.9&&v.duration<27))
  await page.locator('.tour-play').click()
  await wait(()=>document.querySelector('#apkit-film').paused)
  await page.locator('.tour-controls input').evaluate(el=>{el.value='175';el.dispatchEvent(new Event('input'))})
  await wait(()=>{const v=document.querySelector('#apkit-film');return v.paused&&v.currentTime>4.4&&!v.seeking})
  await centre()
  await shot('desktop')
  await page.locator('.tour-full').click()
  await wait(()=>!!document.fullscreenElement)
  await page.locator('.tour-full').click()
  await wait(()=>!document.fullscreenElement)
  for(const step of await page.locator('.tour-chapters button').all()){
    await step.click()
    await wait(()=>{const v=document.querySelector('#apkit-film');return !v.paused&&!v.seeking})
    assert.equal(await step.getAttribute('aria-current'),'true')
  }
  await film.evaluate(v=>v.playbackRate=5)
  await wait(()=>document.querySelector('#apkit-film').currentTime>24)
  await wait(()=>document.querySelector('#apkit-film').currentTime<2)
  await film.evaluate(v=>v.playbackRate=1)
  console.log('PT autoplay, pause, seek, fullscreen, chapters and real loop OK')
  await page.evaluate(()=>window.scrollTo({top:document.body.scrollHeight,behavior:'instant'}))
  await wait(()=>document.querySelector('#apkit-film').paused)
  await page.locator('#lang:visible').first().click()
  await page.locator('#theme:visible').first().click()
  await centre()
  await wait(()=>{const v=document.querySelector('#apkit-film');return !v.paused&&v.currentTime>.1&&v.currentSrc.endsWith('apkit-en.mp4')&&v.videoWidth>0})
  for(const width of [1366,1024,961,768,320,390]){
    await page.setViewportSize({width,height:844})
    await centre()
    const ok=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('.tour-player,.tour-controls,.tour-chapters button,.tour-jump')].every(el=>el.getBoundingClientRect().right<=innerWidth+1&&el.scrollWidth<=el.clientWidth+1))
    assert(ok,'overflow at width '+width)
  }
  await page.locator('.tour-chapters button').nth(2).click()
  await page.waitForTimeout(1200)
  await centre()
  await shot('mobile')
  await page.locator('.tour-full').click()
  await wait(()=>!!document.fullscreenElement)
  await page.locator('.tour-full').click()
  await wait(()=>!document.fullscreenElement)
  console.log('Mobile fullscreen OK')
  console.log('EN video, visibility and responsive layout OK')
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.reload({waitUntil:'domcontentloaded'})
  await centre()
  await page.waitForTimeout(500)
  assert(await film.evaluate(v=>v.paused&&!v.hasAttribute('src')))
  await page.locator('.tour-play').click()
  await wait(()=>document.querySelector('#apkit-film').currentTime>.2)
  await page.goto(base+'#demonstracao',{waitUntil:'domcontentloaded'})
  await page.reload({waitUntil:'domcontentloaded'})
  await wait(()=>document.querySelector('#apkit-film').getBoundingClientRect().top<innerHeight)
  await checkLinks()
  await page.locator('#theme-preview-btn').click()
  await page.locator('#lightbox').waitFor({state:'visible'})
  await page.locator('#close-lightbox').click()
  console.log('PT and EN installer, ZIP, metadata and lightbox OK')
  assert.deepEqual(errors,[])
  console.log('Reduced motion and manual playback OK')
} catch(e) {
  console.log('Video state',await film.evaluate(v=>[v.error?.code,v.readyState,v.paused,v.currentTime,v.videoWidth,v.closest('section').hidden]).catch(()=>null),errors)
  await shot('failed')
  throw e
} finally { await browser.close();await server?.close() }
