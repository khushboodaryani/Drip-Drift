import { app, BrowserWindow, ipcMain, session } from 'electron'
import { join } from 'node:path'
import Store from 'electron-store'
import { freshSave, validSave, type Save } from '../shared/model'

const store = new Store<{ progress: Save }>({ defaults: { progress: freshSave() } })
let window: BrowserWindow | null = null
function createWindow() {
  window = new BrowserWindow({ width: 1280, height: 720, minWidth: 960, minHeight: 600,
    title: 'Drip & Drift', backgroundColor: '#101018', autoHideMenuBar: true,
    webPreferences: { preload: join(__dirname, '../preload/index.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false }
  })
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  window.webContents.on('will-navigate', event => event.preventDefault())
  if (!app.isPackaged && process.env.ELECTRON_RENDERER_URL) void window.loadURL(process.env.ELECTRON_RENDERER_URL)
  else void window.loadFile(join(__dirname, '../renderer/index.html'))
  window.on('closed', () => { window = null })
}
app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false))
  session.defaultSession.setPermissionCheckHandler(() => false)
  const authorized = (event: Electron.IpcMainInvokeEvent) => window && event.sender === window.webContents && event.senderFrame === window.webContents.mainFrame
  ipcMain.handle('progress:load', event => {
    if (!authorized(event)) throw new Error('Unauthorized sender')
    const data = store.get('progress')
    return validSave(data) ? data : freshSave()
  })
  ipcMain.handle('progress:save', (event, data: unknown) => {
    if (!authorized(event) || !validSave(data)) throw new Error('Invalid progress')
    store.set('progress', data)
  })
  ipcMain.handle('window:fullscreen', (event, enabled: unknown) => {
    if (!authorized(event) || typeof enabled !== 'boolean') throw new Error('Invalid request')
    window?.setFullScreen(enabled)
  })
  createWindow()
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow() })
})
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
