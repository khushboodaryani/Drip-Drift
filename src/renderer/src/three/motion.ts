import { CubicInterpolant, MathUtils, Group, Object3D, Vector3 } from 'three'
import type { ModelInstance } from './assets'

// Normalized extension with a contact plateau at 80–120 ms.
const attackCurve = new CubicInterpolant(
  new Float32Array([0,.032,.08,.12,.19,.26]),
  new Float32Array([0,.09,1,1,.32,0]),1
)
export const strikeExtension = (elapsed:number) =>
  MathUtils.clamp(attackCurve.evaluate(elapsed)[0],0,1)

// Insert a pivot in rig space, keeping the original skin bind matrices intact.
function joint(parent:Object3D, bone:Object3D, siblings:Object3D[] = []) {
  const pivot = new Group()
  parent.add(pivot)
  pivot.position.copy(bone.position)
  for (const child of [bone,...siblings]) pivot.attach(child)
  return pivot
}

export function motion(actor:ModelInstance) {
  const rain = actor.source.getObjectByName('RIG-rain')
  const rig = rain || actor.source.getObjectByName('RIG-Snow')!
  const limbs = [1,-1].map(side=>{
    const suffix = side===1?'L':'R'
    const bone = (part:string)=>rig.getObjectByName('DEF-'+part+suffix)!
    const arm = rig.getObjectByName(side===1?'LeftSleeve':'RightSleeve')!
    const forearm = bone(rain?'Forearm1':'Forearm_1')
    const elbow = joint(forearm.parent!,forearm,rain?[bone('Hand')]:[])
    const hip = joint(rig,bone(rain?'Thigh1':'Thigh_1'))
    const shin = bone(rain?'Shin1':'Knee_1')
    if (rain) {
      for (const part of [...rig.children]) {
        if(part.name.endsWith(suffix) && /Shin|Toe|Foot|Thigh/.test(part.name)) hip.attach(part)
      }
    }
    const knee = joint(shin.parent!,shin,rain?hip.children.filter(p=>/Foot|Toe|Shin_Bot/.test(p.name)):[])
    // Convert the sleeve's hinge axis once while the model is in its bind pose.
    const hinge = new Vector3(0,1,0)
    if(!rain) {
      const relative = elbow.parent!.getWorldQuaternion(arm.quaternion.clone()).invert()
      relative.multiply(arm.getWorldQuaternion(arm.quaternion.clone()))
      hinge.applyQuaternion(relative)
    }
    const fingers: {bone:Object3D; axis:Vector3; angle:number}[]=[]
    const wrist=bone(rain?'Hand':'Wrist')
    wrist.traverse(part=>{
      const name=part.name
      if(!/^DEF-(Finger_)?(Index|Middle|Ring|Pinky|Little|Thumb)\d[LR]$/.test(name))return
      if(rain && name.endsWith('1'+suffix))return
      const local=part.getWorldQuaternion(arm.quaternion.clone()).invert()
      local.multiply(arm.getWorldQuaternion(arm.quaternion.clone()))
      const axis=new Vector3(0,0,-side).applyQuaternion(local)
      fingers.push({bone:part,axis,angle:name.includes('Thumb')?.38:1.15})
    })
    const rest=fingers.map(f=>f.bone.quaternion.clone())
    return {side,arm,elbow,hip,knee,hinge,fingers,rest}
  })
  return (stride:number,weight:number,seat=0,combat=false,guard=false,punch=0,kick=0)=>{
    for(const {side,arm,elbow,hip,knee,hinge,fingers,rest} of limbs) {
      fingers.forEach(({bone,axis,angle},i)=>{
        bone.quaternion.copy(rest[i])
        bone.rotateOnAxis(axis,angle*(combat?1:.18))
      })
      const swing = side*Math.sin(stride)*weight
      const hit = side===1?punch:0
      const foot = side===1?kick:0
      hip.rotation.x = -.43*swing - seat*1.5 - foot*1.52 - (combat?side*.23+.18:0)
      knee.rotation.x = .58*Math.max(0,side*Math.cos(stride))*weight + seat*1.5 + (combat?.35*(1-foot):0)
      arm.rotation.x = combat ? -(guard?.83:.53)-hit*1.02 : -.12+.31*swing-.42*seat
      const bend = combat ? (guard ? 1.86 : 1.72)*(1-hit) : .18+.24*weight
      elbow.quaternion.setFromAxisAngle(hinge,-side*bend)
    }
  }
}
