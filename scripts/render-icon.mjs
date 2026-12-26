import { _electron as electron } from '@playwright/test'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const application = await electron.launch({ args: ['tests/electron-launch.cjs'] })
try {
  const page = await application.firstWindow()
  await application.evaluate(({ BrowserWindow }) => {
    const window = BrowserWindow.getAllWindows()[0]
    window.setIgnoreMouseEvents(true)
    window.showInactive()
  })
  const svg = readFileSync('src/renderer/public/icon.svg', 'utf8')
  const png = await page.evaluate(svg => new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = 1024
      canvas.height = 1024
      canvas.getContext('2d').drawImage(image, 0, 0, 1024, 1024)
      resolve(canvas.toDataURL('image/png').split(',')[1])
    }
    image.onerror = () => reject(new Error('SVG icon could not be decoded'))
    image.src = `data:image/svg+xml;base64,${btoa(svg)}`
  }), svg)
  mkdirSync('build', { recursive: true })
  writeFileSync('build/icon.png', Buffer.from(png, 'base64'))
  console.log('Rendered build/icon.png')
} finally { await application.close() }
