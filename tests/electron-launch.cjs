const { app } = require('electron')
const { mkdtempSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join } = require('node:path')

app.setPath('userData', process.env.DRIP_TEST_PROFILE || mkdtempSync(join(tmpdir(), 'drip-test-')))
app.on('browser-window-created', (_event, window) => {
  window.webContents.setBackgroundThrottling(false)
  window.setFocusable(false)
  window.setIgnoreMouseEvents(true)
})
import('../out/main/index.js')
