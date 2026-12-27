import { readFileSync } from 'node:fs'
import { expect,it } from 'vitest'
import { Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { instantiate } from '../src/renderer/src/three/assets'
import { motion, strikeExtension } from '../src/renderer/src/three/motion'

// Exercise the shipped skeletons in Node without a browser image decoder.
async function rig(name:string) {
  const file=readFileSync('src/renderer/public/assets/'+name+'.glb')
  const end=20+file.readUInt32LE(12)
  const data=JSON.parse(file.subarray(20,end).toString())
  data.materials=data.materials.map(({name}:{name:string})=>({name}))
  delete data.images
  delete data.textures
  const json=JSON.stringify(data)
  const padded=Buffer.from(json+' '.repeat((4-Buffer.byteLength(json)%4)%4))
  const buffer=Buffer.concat([file.subarray(0,20),padded,file.subarray(end)])
  buffer.writeUInt32LE(buffer.length,8)
  buffer.writeUInt32LE(padded.length,12)
  const asset=await new GLTFLoader().parseAsync(Uint8Array.from(buffer).buffer,'')
  return instantiate(asset,1.85)
}

for(const name of ['snow','rain']) it(name+' keeps both palms connected across poses',async()=>{
  const actor=await rig(name)
  const pose=motion(actor)
  const position=(key:string)=>actor.source.getObjectByName(key)!.getWorldPosition(new Vector3())
  for(const side of ['L','R']){
    const wrist='DEF-'+(name==='snow'?'Wrist':'Hand')+side
    const index='DEF-'+(name==='snow'?'Finger_Index1':'Index2')+side
    const gap=()=>position(wrist).distanceTo(position(index))
    pose(0,0)
    const length=gap(), idle=position(wrist)
    expect(length).toBeLessThan(.16)
    pose(0,0,0,true,true)
    expect(position(wrist).y).toBeGreaterThan(idle.y+.25)
    expect(gap()).toBeCloseTo(length,5)
    for(let i=0;i<=10;i++){
      pose(i,.65,0,true,false,i/10,1-i/10)
      expect(gap()).toBeCloseTo(length,5)
    }
    pose(0,0)
    expect(position(wrist).distanceTo(idle)).toBeLessThan(.00001)
  }
  actor.dispose()
},30000)

it('extends the striking limb only during the attack',()=>{
  expect(strikeExtension(-.5)).toBe(0)
  expect(strikeExtension(.08)).toBeCloseTo(1)
  expect(strikeExtension(.12)).toBeCloseTo(1)
  expect(strikeExtension(.26)).toBe(0)
  expect(strikeExtension(10)).toBe(0)
})
