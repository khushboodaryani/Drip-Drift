import { _electron as electron } from '@playwright/test'
import assert from 'node:assert/strict'

const app=await electron.launch({args:['tests/electron-launch.cjs'],timeout:90000})
try {
  const page=await app.firstWindow()
  page.setDefaultTimeout(90000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const session=await page.context().newCDPSession(page)
  const samples=[]
  for(let i=0;i<4;i++){
    await page.waitForFunction(()=>document.querySelector('.walker')?.style.left)
    assert.equal(await page.locator('.floor canvas').count(),2)
    await session.send('HeapProfiler.collectGarbage')
    const {usedSize}=await session.send('Runtime.getHeapUsage')
    samples.push(Math.round(usedSize/1048576*10)/10)
    const floor=await page.locator('.floor').boundingBox()
    await page.mouse.click(floor.x+floor.width*.62,floor.y+floor.height*.75)
    await page.waitForFunction(()=>parseFloat(document.querySelector('.walker').style.left)>54)
    await page.getByRole('button',{name:'Settings'}).click()
    await page.locator('.settings').waitFor()
    assert.equal(await page.locator('.floor canvas').count(),0)
    await page.getByRole('button',{name:'The lounge',exact:true}).click()
  }
  console.log('Room JS heap MiB after collection', samples)
  assert.deepEqual(errors,[])
} finally {await app.close()}
