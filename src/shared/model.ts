export const outfits = [
  { name: 'After Hours', color: '#272939', accent: '#dabd86', price: 0, tags: ['Luxury Night', 'Midnight Rebel'] },
  { name: 'Crimson Atelier', color: '#942d43', accent: '#f3d8b6', price: 160, tags: ['Red Carpet', 'Luxury Night'] },
  { name: 'Track Society', color: '#e3e1d7', accent: '#d04748', price: 180, tags: ['Racing Icon', 'Street Style'] },
  { name: 'Violet District', color: '#68518b', accent: '#c6e2db', price: 220, tags: ['Street Style', 'Midnight Rebel'] }
]
export const hairstyles = ['Sculpted', 'Swept back', 'Soft waves', 'High rise']
export const skins = ['#c68c69', '#e6b99b', '#8c5944', '#583b32']
export const paints = ['#b52f45', '#202735', '#e1ddd2', '#6e548f', '#234f54', '#e8b960']
export const themes = ['Luxury Night', 'Street Style', 'Red Carpet', 'Racing Icon', 'Midnight Rebel']
export const cars = [
  { name: 'Crimson GT', subtitle: 'A beautiful kind of danger.', price: 0, speed: 88, acceleration: 96, handling: 82, color: paints[0] },
  { name: 'Phantom X', subtitle: 'Own the silence.', price: 650, speed: 91, acceleration: 86, handling: 96, color: paints[1] },
  { name: 'Aurora RS', subtitle: 'Tomorrow, after dark.', price: 1000, speed: 99, acceleration: 88, handling: 85, color: paints[2] }
]
export type Mode = 'race' | 'fight' | 'fashion'
export type Result = { mode: Mode; score: number; won: boolean; hits?: number; health?: number; knockout?: boolean; detail: string }
export type Look = { denim?: number; avatar: number; outfit: number; hair: number; skin: number; accessory: number; styling: number; shoes: number; jacket: boolean }
export type Save = {
  rims?: number; missions?: string[]; favorite?: Look
  crowns?: number; version: 1; coins: number; xp: number; look: Look; car: number; paint: number;
  owned: string[]; records: Record<Mode, number>; rounds: number; wins: number; daily: string;
  settings: { sound: number; music: number; quality: 'high' | 'low'; fullscreen: boolean }
}
export const freshSave = (): Save => ({
  version: 1, coins: 400, xp: 0,
  look: { avatar: 0, outfit: 0, hair: 0, skin: 0, accessory: 0, styling: 0, shoes: 0, jacket: true },
  car: 0, paint: 0, owned: ['outfit:0', 'hair:0', 'car:0'],
  records: { race: 0, fight: 0, fashion: 0 }, rounds: 0, wins: 0, daily: '',
  settings: { sound: 0.5, music: 0.3, quality: 'high', fullscreen: false }
})
const integer = (value: unknown, max = 1e9): value is number => Number.isInteger(value) && Number(value) >= 0 && Number(value) <= max
export function validSave(value: unknown): value is Save {
  if (!value || typeof value !== 'object') return false
  const data = value as Save
  if(data.favorite!==undefined && (!data.favorite || !validSave({...data,look:data.favorite,favorite:undefined}))) return false
  if(data.missions!==undefined && (!Array.isArray(data.missions)||data.missions.length>contracts.length||!data.missions.every(id=>contracts.some(c=>c.name===id)))) return false
  return data.version === 1 && integer(data.coins) && integer(data.xp) && integer(data.rounds) && integer(data.wins)
    && integer(data.car, 2) && integer(data.crowns ?? 0) && integer(data.paint, data.crowns ? 5 : 4) && !!data.look
    && integer(data.rims??0,2) && integer(data.look.denim??0,2) && integer(data.look.avatar, 1) && integer(data.look.outfit, 3) && integer(data.look.hair, 3)
    && integer(data.look.skin, 3) && integer(data.look.accessory, 3) && integer(data.look.styling, 2)
    && integer(data.look.shoes, 2) && typeof data.look.jacket === 'boolean'
    && Array.isArray(data.owned) && data.owned.length <= 32 && data.owned.every(item => /^(outfit:[0-3]|hair:[0-3]|car:[0-2]|accessory:[1-3])$/.test(item))
    && data.owned.includes(`car:${data.car}`) && data.owned.includes(`outfit:${data.look.outfit}`)
    && data.owned.includes(`hair:${data.look.hair}`) && (data.look.accessory === 0 || data.owned.includes(`accessory:${data.look.accessory}`))
    && !!data.records && ['race', 'fight', 'fashion'].every(key => integer(data.records[key as Mode]))
    && typeof data.daily === 'string' && data.daily.length <= 10 && !!data.settings
    && ['sound', 'music'].every(key => typeof data.settings[key as 'sound'] === 'number' && data.settings[key as 'sound'] >= 0 && data.settings[key as 'sound'] <= 1)
    && ['high', 'low'].includes(data.settings.quality) && typeof data.settings.fullscreen === 'boolean'
}
export function fashionScore(look: Look, theme: string) {
  const compatibility = outfits[look.outfit].tags.includes(theme) ? 40 : 16
  const color = look.shoes === (look.outfit % 3) ? 25 : 15
  const combination = look.jacket === (theme !== 'Red Carpet') ? 20 : 12
  const accessory = (look.accessory ? 10 : 0) + (look.styling ? 5 : 0)
  return { compatibility, color, combination, accessory, total: compatibility + color + combination + accessory }
}
export function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
export function reward(save: Save, result: Result, showdown = false, today = localDate()) {
  const dailyBonus = save.daily !== today ? 150 : 0
  const baseCoins = 50
  const performanceCoins = Math.min(100, Math.floor(result.score / (result.mode === 'fashion' ? 1 : 15)))
  const winBonus = result.won ? 50 : 0
  const showdownBonus = showdown ? 250 : 0
  const coins = baseCoins + performanceCoins + winBonus + showdownBonus + dailyBonus
  const xp = (result.won ? 120 : 70) + Math.min(30, Math.floor(result.score / (result.mode === 'fashion' ? 4 : 100))) + (showdown ? 100 : 0)
  return {
    coins, xp, dailyBonus,
    breakdown: { baseCoins, performanceCoins, winBonus, showdownBonus, dailyBonus },
    save: {
      ...save, ...(showdown && result.mode === 'fight' && result.won ? { crowns: (save.crowns ?? 0) + 1 } : {}), coins: save.coins + coins, xp: save.xp + xp, rounds: save.rounds + 1,
      wins: save.wins + Number(result.won), daily: today,
      records: { ...save.records, [result.mode]: Math.max(save.records[result.mode], result.score) }
    }
  }
}
export function purchase(save: Save, key: string, price: number): Save {
  if (save.owned.includes(key) || save.coins < price || price < 0) return save
  return { ...save, coins: save.coins - price, owned: [...save.owned, key] }
}

export const contracts: {name:string; goal:string; mode:Mode; test:(r:Result,crown:boolean)=>boolean}[] = [
  {name:'Perfect Escape',goal:'Finish a race with all three lives',mode:'race',test:r=>r.hits===0},
  {name:'Dressed to Impress',goal:'Earn at least 90 style points',mode:'fashion',test:r=>r.score>=90},
  {name:'Midnight Rival',goal:'Knock out your rival before time runs out',mode:'fight',test:r=>!!r.knockout},
  {name:'Untouchable',goal:'Win with at least 90 health',mode:'fight',test:r=>(r.health??0)>=90},
  {name:'The Comeback',goal:'Win with 24 health or less',mode:'fight',test:r=>(r.health??100)<=24},
  {name:'Triple Threat',goal:'Win all three Midnight Crown stages',mode:'fight',test:(_,crown)=>crown}
]

export function settle(save:Save,result:Result,crown:boolean) {
  const earned=reward(save,result,crown)
  const completed=contracts.filter(c=>result.won && c.mode===result.mode && !save.missions?.includes(c.name) && c.test(result,crown)).map(c=>c.name)
  const bonus=completed.length*75
  return {...earned,completed,coins:earned.coins+bonus,save:{...earned.save,coins:earned.save.coins+bonus,missions:[...(save.missions??[]),...completed]}}
}
