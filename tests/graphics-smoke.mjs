import { _electron as electron } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

await mkdir('artifacts', { recursive: true })
const application = await electron.launch({ args: ['tests/electron-launch.cjs'], timeout: 60000 })
try {
  const page = await application.firstWindow()
  const capture = async path => writeFile(path, await application.evaluate(async ({ BrowserWindow }) => (await BrowserWindow.getAllWindows()[0].webContents.capturePage()).toPNG()))
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  if (process.env.FIGHT_ONLY) {
    await page.locator('.penthouse').waitFor({timeout:90000})
    await page.evaluate(async () => {
      await Promise.all(['.suite','.host .illustration'].map(selector=>{
        const image = new Image()
        image.src = getComputedStyle(document.querySelector(selector)).backgroundImage.slice(5,-2)
        return image.decode()
      }))
      await Promise.all(document.getAnimations().filter(entry=>entry.animationName==='enter').map(entry=>entry.finished))
    })
    await page.waitForTimeout(500)
    await capture('artifacts/lounge-3d.png')
    await page.getByRole('button',{name:/Battleground/}).dispatchEvent('click')
    await page.locator('.game-host canvas').waitFor({timeout:90000})
    await page.keyboard.down('l')
    await page.waitForTimeout(1500)
    await capture('artifacts/arena.png')
    await page.keyboard.up('l')
  } else {
  if (!process.env.RACE_ONLY) {
  if (!process.env.CHAR_ONLY) {
  await page.getByRole('button', { name: 'Garage', exact: true }).dispatchEvent('click')
  const car = page.locator('.garage [data-renderer="three"]')
  await car.locator('[role="status"]').waitFor({ state: 'hidden', timeout: 90000 })
  assert.equal(await car.getAttribute('data-asset-state'), 'ready')
  assert.equal(await car.locator('canvas').count(), 1)
  await page.waitForTimeout(1200)
  await capture('artifacts/garage-3d.png')
  const bounds = await car.boundingBox()
  await page.mouse.move(bounds.x + bounds.width * 0.5, bounds.y + bounds.height * 0.5)
  await page.mouse.down()
  await page.mouse.move(bounds.x + bounds.width * 0.7, bounds.y + bounds.height * 0.5, { steps: 2 })
  await page.mouse.up()
  await page.getByRole('button', { name: 'Paint 4', exact: true }).dispatchEvent('click')
  await capture('artifacts/garage-3d-orbit.png')
  }
  if (process.env.DRIP_TEST_CHARACTERS === '1') {
    await page.getByRole('button',{name:'The lounge',exact:true}).dispatchEvent('click')
    await page.getByRole('button',{name:/Photo Call/}).click()
    await page.keyboard.press('Space')
    await page.getByText(/PHOTO CALL · 1\/5/).waitFor()
    for(let i=0;i<4;i++) await page.getByRole('button',{name:/Snap/}).click()
    await page.getByText(/Shoot complete/).waitFor()
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Wardrobe', exact: true }).dispatchEvent('click')
    await page.locator('.fashion-plate .illustration').waitFor()
    await page.keyboard.press('ArrowRight')
    await page.getByText(/Preview only/).waitFor()
    await page.keyboard.press('Escape')
    await page.locator('.preview-caption').getByText(/Equipped/).waitFor()
    await page.getByRole('button',{name:/3D fitting/}).click()
    const character = page.locator('.boutique-preview [data-renderer="three"]')
    await character.locator('[role="status"]').waitFor({ state: 'hidden', timeout: 90000 })
    assert.equal(await character.getAttribute('data-asset-state'), 'ready')
    await page.waitForTimeout(1800)
    await capture('artifacts/character-3d.png')
    await page.getByRole('button', { name: /Face detail/ }).dispatchEvent('click')
    await page.waitForTimeout(500)
    await capture('artifacts/character-face-3d.png')
    await page.getByRole('button', { name: /Change character/ }).dispatchEvent('click')
    await page.locator('.character-option').nth(1).dispatchEvent('click')
    await page.getByRole('button', { name: /Find your signature/ }).dispatchEvent('click')
    await page.getByRole('button',{name:/3D fitting/}).click()
    await page.locator('.boutique-preview [data-asset-state="ready"]').waitFor({ timeout: 90000 })
    await page.waitForTimeout(1800)
    await capture('artifacts/character-female-3d.png')
  }
  await page.getByRole('button', { name: 'Garage', exact: true }).dispatchEvent('click')
  await page.getByRole('button', {name:/Take it to the streets/}).dispatchEvent('click')
  } else await page.getByRole('button',{name:/Own the night/}).dispatchEvent('click')
  await page.locator('.game-host canvas, .modal').first().waitFor({timeout:90000})
  if(await page.locator('.modal').count()) throw Error(await page.locator('.modal').innerText() + errors.join(' '))
  await page.keyboard.down('w')
  await page.waitForTimeout(5500)
  await capture('artifacts/chase.png')
  await page.keyboard.up('w')
  }
  assert.deepEqual(errors, [])
  console.log('3D scene checks passed; screenshots saved in artifacts/')
} finally {
  await application.close()
}
