import { expect, test } from 'vitest'
import { nextStage, raceEmotion, resultEmotion } from '../src/shared/crown'
import { freshSave, reward, validSave, type Result } from '../src/shared/model'

const finish = (mode: Result['mode'], won = true) => ({mode,won,score:90,detail:''})

test('three ordered wins are required and losing keeps the retry stage', () => {
  expect(nextStage('fashion',finish('fight'))).toBe('fashion')
  expect(nextStage('fashion',finish('fashion'))).toBe('race')
  expect(nextStage('race',finish('race',false))).toBe('race')
  expect(nextStage('race',finish('race'))).toBe('fight')
  expect(nextStage('fight',finish('fight',false))).toBe('fight')
  expect(nextStage('fight',finish('fight'))).toBe('crowned')
})

test('old saves remain valid and only champions can equip gold', () => {
  const save = freshSave()
  expect(validSave(save)).toBe(true)
  expect(validSave({...save,paint:5})).toBe(false)
  const standalone = reward(save,finish('fight'))
  const champion = reward(save,finish('fight'),true)
  expect(standalone.save.crowns).toBeUndefined()
  expect(champion.coins - standalone.coins).toBe(250)
  expect(champion.xp - standalone.xp).toBe(100)
  expect(validSave(JSON.parse(JSON.stringify({...champion.save,paint:5})))).toBe(true)
  expect(reward(champion.save,finish('fight'),true).save.crowns).toBe(2)
})

test('collision reactions give way to last-life nerves and result poses', () => {
  expect(raceEmotion(2,0)).toBe('Surprised')
  expect(raceEmotion(2,1)).toBe('Nervous')
  expect(raceEmotion(3,1)).toBe('Frustrated')
  expect(resultEmotion(finish('race'))).toBe('Excited')
  expect(resultEmotion(finish('fight'))).toBe('Victorious')
  expect(resultEmotion(finish('fashion',false))).toBe('Disappointed')
})
