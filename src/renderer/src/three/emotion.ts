import { createContext } from 'react'
import type { Emotion } from '../../../shared/crown'
import type { ModelInstance } from './assets'

export const Mood = createContext<Emotion>('Confident')
const poses: Record<Emotion, [number,number,number,number]> = {
  Neutral: [0,0,.005,.1], Determined: [.045,-.02,.008,.3], Hurt: [-.14,.14,.02,.8],
  Happy: [-.05,.09,.025,.4], Confident: [-.09,-.04,.01,.18],
  Excited: [-.1,.08,.024,.49], Nervous: [.06,.04,.012,.28],
  Surprised: [-.16,0,.04,1], Frustrated: [.12,-.13,.01,.5],
  Angry: [.1,0,.015,.9], Disappointed: [.21,.08,0,0],
  Exhausted: [.18,0,.025,0], Victorious: [-.12,-.06,.025,.65]
}

export function express(actor: ModelInstance, mood: Emotion, time: number, combat = false) {
  const [pitch,tilt,bounce,lift] = poses[mood]
  const wave = Math.sin(time*(mood === 'Excited' ? 9 : 3))
  const head = actor.source.getObjectByName('Portrait')
  if (head) {
    head.rotation.set(pitch + wave*.018, Math.sin(time*(mood==='Nervous'?9:1.4))*.085, tilt)
  }
  if (head && actor.root.userData.expression !== mood) {
    actor.root.userData.expression = mood
    const liftBrow = ['Excited','Nervous','Surprised'].includes(mood) ? .007 : ['Angry','Frustrated'].includes(mood) ? -.005 : 0
    const smile = ['Happy','Excited','Victorious'].includes(mood) ? .006 : mood === 'Disappointed' ? -.005 : 0
    for (const bone of head.children) {
      if (!/Eyebrow|Lip_Corner/.test(bone.name)) continue
      bone.userData.baseY ??= bone.position.y
      bone.position.y = bone.userData.baseY + (bone.name.includes('Lip') ? smile : liftBrow)
    }
  }
  if (combat) return
  actor.root.position.y = bounce*(wave+1)
  for (const side of ['LeftSleeve','RightSleeve']) {
    const arm = actor.source.getObjectByName(side)
    if (arm) arm.rotation.x = -lift + wave*.055
  }
}
