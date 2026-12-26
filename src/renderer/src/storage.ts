import { freshSave, validSave, type Save } from '../../shared/model'

declare global {
  interface Window { desktop?: { load(): Promise<Save>; save(data: Save): Promise<void>; fullscreen(enabled: boolean): Promise<void> } }
}
export async function loadSave() {
  const data = window.desktop ? await window.desktop.load() : JSON.parse(localStorage.getItem('drip-drift') || 'null')
  return validSave(data) ? data : freshSave()
}
export async function saveProgress(data: Save) {
  if (window.desktop) await window.desktop.save(data)
  else localStorage.setItem('drip-drift', JSON.stringify(data))
}
