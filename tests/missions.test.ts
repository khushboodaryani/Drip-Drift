import { it, expect } from 'vitest'
import { freshSave, settle, validSave } from '../src/shared/model'
it('pays once per objective and preserves older profiles',()=>{
  const profile=freshSave()
  const run={mode:'race' as const,won:true,score:810,hits:0,detail:''}
  const first=settle(profile,run,false)
  expect(first.completed).toEqual(['Perfect Escape'])
  expect(settle(first.save,run,false).completed).toEqual([])
  expect(settle(profile,{...run,hits:1},false).completed).toEqual([])
  expect(validSave({...first.save,favorite:profile.look})).toBe(true)
  expect(validSave({...first.save,favorite:{...profile.look,outfit:2}})).toBe(false)
})
it('requires a win and keeps crown objectives distinct from practice',()=>{
  const fight={mode:'fight' as const,score:500,won:true,health:12,knockout:true,detail:''}
  expect(settle(freshSave(),fight,true).completed).toEqual(['Midnight Rival','The Comeback','Triple Threat'])
  expect(settle(freshSave(),{...fight,won:false},false).completed).toEqual([])
})
