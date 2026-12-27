import { _electron as electron } from '@playwright/test'
import assert from 'node:assert/strict'

for (const name of ['Velvet','Blaze']) {
  const app = await electron.launch({args:['tests/electron-launch.cjs'], timeout:90000})
  try {
    const page = await app.firstWindow()
    page.setDefaultTimeout(90000)
    const errors = []
    page.on('pageerror',error=>errors.push(error.message))
    const press = pattern => page.getByRole('button',{name:pattern}).dispatchEvent('click')
    await page.getByRole('button',{name:/Room map/}).click()
    await press(/The Midnight Crown/)
    await press(new RegExp(name))
    await press(/Walk the runway/)
    await page.locator('.results .gold').filter({hasText:name}).waitFor()
    await press(/Next · The Midnight Race/)
    await page.locator('.game-host canvas').first().waitFor()
    await page.keyboard.down('ArrowUp')
    await page.keyboard.press('Escape')
    await page.getByText('Resume round',{exact:false}).waitFor()
    await page.keyboard.up('ArrowUp')
    await page.keyboard.press('Escape')
    await page.locator('.modal').waitFor({state:'hidden'})
    await page.keyboard.press('ArrowRight')
    await page.waitForTimeout(500)
    assert.deepEqual(errors,[])
    console.log(name,'passed style, race entry and keyboard pause/resume')
  } finally { await app.close() }
}
