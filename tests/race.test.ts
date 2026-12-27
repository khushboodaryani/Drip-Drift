import { expect, test, vi } from 'vitest'
import { RaceScene, type GameOptions } from '../src/renderer/src/game/scenes'
import { Controls } from '../src/renderer/src/game/controls'
import { freshSave } from '../src/shared/model'

vi.mock('phaser',()=>({default:{Scene:class {},Math:{Clamp:(value:number,min:number,max:number)=>Math.max(min,Math.min(value,max))}}}))
vi.mock('../src/renderer/src/audio',()=>({sound:{play:vi.fn(),noise:vi.fn(),drive:vi.fn(),stop:vi.fn()}}))

test('three distinct hits stop the race before another token or tick can score',()=>{
  const finish = vi.fn()
  const options = {finish,controls:new Controls(),save:freshSave(),road:{render:vi.fn()}} as unknown as GameOptions
  const race = new RaceScene(options)
  const label = {setColor(){return this},setText(){return this},setAlpha(){return this}}
  Object.assign(race,{countdown:0,spawn:100,calloutText:label,hud:label,drawMeters:vi.fn(),cameras:{main:{shake:vi.fn(),flash:vi.fn()}}})
  function hit() {
    Object.assign(race,{items:[{depth:.83,lane:0,coin:false,passed:false},{depth:.83,lane:0,coin:true,passed:false}]})
    race.update(0,50)
  }
  hit()
  hit()
  expect(race).toMatchObject({hits:1})
  for(let index=0;index<23;index++) race.update(0,50)
  hit()
  expect(race).toMatchObject({hits:2})
  expect(finish).not.toHaveBeenCalled()
  for(let index=0;index<23;index++) race.update(0,50)
  hit()
  expect(race).toMatchObject({hits:3,speed:0,tokens:3,ended:true})
  const snapshot = {score:race['score'],elapsed:race['elapsed'],distance:race['distance']}
  race.update(0,50)
  expect(race).toMatchObject(snapshot)
  expect(finish).toHaveBeenCalledTimes(1)
  expect(finish).toHaveBeenCalledWith(expect.objectContaining({won:false}))
  expect(new RaceScene(options)).toMatchObject({hits:0,speed:0,tokens:0,elapsed:0,score:0,ended:false})
})
