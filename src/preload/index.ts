import { contextBridge, ipcRenderer } from 'electron'
import type { Save } from '../shared/model'

contextBridge.exposeInMainWorld('desktop', {
  load: (): Promise<Save> => ipcRenderer.invoke('progress:load'),
  save: (data: Save): Promise<void> => ipcRenderer.invoke('progress:save', data),
  fullscreen: (enabled: boolean): Promise<void> => ipcRenderer.invoke('window:fullscreen', enabled)
})
