import { expect, test } from 'vitest'
import { Controls, steer } from '../src/renderer/src/game/controls'

test('short presses survive between frames and opposing keys cancel', () => {
  const input = new Controls()
  input.movement(100)
  input.key('KeyD',true,105)
  input.key('KeyD',false,115)
  expect(input.movement(120)).toBe(.5)
  input.key('ArrowLeft',true,120)
  input.key('KeyD',true,120)
  expect(input.movement(140)).toBe(0)
})

test('combat uses the most recent strike once and expires stale actions', () => {
  const input = new Controls()
  input.key('KeyJ',true,100)
  input.key('KeyK',true,120)
  expect(input.take('attack',200)).toBe('kick')
  expect(input.take('attack',201)).toBe('')
  input.key('ShiftLeft',true,220)
  expect(input.take('dodge',356)).toBe('')
})

test('pause clears held movement and attacks', () => {
  const input = new Controls()
  input.key('ArrowUp',true,100)
  input.key('Space',true,101)
  input.reset()
  expect(input.down('accelerate')).toBe(false)
  expect(input.take('attack',104)).toBe('')
})

test('lane assist settles nearby releases and leaves deliberate offsets alone', () => {
  expect(steer(.94,0,.02,88)).toBeGreaterThan(.94)
  expect(steer(.62,0,.02,88)).toBe(.62)
  expect(steer(1.17,1,.05,88)).toBe(1.18)
  expect(steer(0,1,.02,88)).toBeCloseTo(.044)
})
