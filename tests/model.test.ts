import { describe, expect, it } from 'vitest'
import { fashionScore, freshSave, localDate, purchase, reward, validSave } from '../src/shared/model'

describe('progress and purchases', () => {
  it('accepts a fresh save and rejects malformed or unowned selections', () => {
    expect(validSave(freshSave())).toBe(true)
    expect(validSave(null)).toBe(false)
    expect(validSave({ ...freshSave(), coins: -1 })).toBe(false)
    expect(validSave({ ...freshSave(), car: 2 })).toBe(false)
    expect(validSave({ ...freshSave(), look: { ...freshSave().look, hair: 99 } })).toBe(false)
    expect(validSave({ ...freshSave(), settings: { ...freshSave().settings, sound: NaN } })).toBe(false)
    expect(validSave({ ...freshSave(), owned: ['unexpected'] })).toBe(false)
  })
  it('charges once for an affordable permanent item', () => {
    const initial = freshSave()
    const bought = purchase(initial, 'outfit:1', 160)
    expect(bought.coins).toBe(240)
    expect(bought.owned).toContain('outfit:1')
    expect(purchase(bought, 'outfit:1', 160)).toBe(bought)
    expect(purchase(initial, 'car:2', 1000)).toBe(initial)
    expect(initial.coins).toBe(400)
  })
  it('awards the daily bonus exactly once per local date', () => {
    const result = { mode: 'race' as const, score: 3000, won: true, detail: '' }
    const first = reward(freshSave(), result, false, '2026-12-25')
    const second = reward(first.save, result, false, '2026-12-25')
    const tomorrow = reward(second.save, result, false, '2026-12-26')
    expect(first.dailyBonus).toBe(150)
    expect(second.dailyBonus).toBe(0)
    expect(tomorrow.dailyBonus).toBe(150)
    expect(first.coins).toBe(350)
    expect(second.save.records.race).toBe(3000)
    expect(second.save.rounds).toBe(2)
    expect(validSave(second.save)).toBe(true)
  })
  it('preserves personal best and grants explicit win and showdown bonuses', () => {
    const initial = { ...freshSave(), daily: '2026-12-25', records: { race: 5000, fight: 0, fashion: 0 } }
    const loss = { mode: 'race' as const, score: 1500, won: false, detail: '' }
    const win = { mode: 'race' as const, score: 1500, won: true, detail: '' }
    const lostReward = reward(initial, loss, false, initial.daily)
    const wonReward = reward(initial, win, false, initial.daily)
    expect(lostReward.save.records.race).toBe(5000)
    expect(wonReward.coins - lostReward.coins).toBe(50)
    expect(wonReward.breakdown.winBonus).toBe(50)
    expect(reward(initial, loss, true, initial.daily).coins - lostReward.coins).toBe(250)
  })
  it('uses a local calendar date', () => {
    expect(localDate(new Date(2026, 0, 2, 23, 59))).toBe('2026-01-02')
  })
})

describe('fashion judging', () => {
  it('is deterministic and rewards theme, coordination and accessories', () => {
    const look = { ...freshSave().look, accessory: 2, styling: 1 }
    const matched = fashionScore(look, 'Luxury Night')
    expect(matched.total).toBe(100)
    expect(fashionScore(look, 'Luxury Night')).toEqual(matched)
    expect(fashionScore(look, 'Racing Icon').compatibility).toBe(16)
    expect(fashionScore({ ...look, shoes: 2 }, 'Luxury Night').total).toBe(90)
  })
  it('prefers an unlayered Red Carpet look and treats both avatars equally', () => {
    const look = { ...freshSave().look, outfit: 1, shoes: 1, jacket: false, accessory: 1, styling: 2 }
    expect(fashionScore(look, 'Red Carpet').total).toBe(100)
    expect(fashionScore({ ...look, avatar: 1 }, 'Red Carpet')).toEqual(fashionScore(look, 'Red Carpet'))
  })
})
