import type { Mode, Result } from './model'

export const rivals = [
  { name: 'Velvet', style: 'The perfectionist', outfit: 3, intro: 'I iron my lap times. Try to keep up.', race: 'Nice seams. Now thread the traffic.', fight: 'A clean run. Shame about your guard.', loss: 'Even couture needs a second fitting.', win: 'Fine. The crown matches your shoes.' },
  { name: 'Blaze', style: 'The daredevil', outfit: 1, intro: 'Last one to the roof buys breakfast.', race: 'That look is fire. Let’s see the exhaust.', fight: 'You beat the traffic. I hit harder.', loss: 'Again? My coffee’s still hot.', win: 'Breakfast on me. Don’t order the gold pancakes.' }
]

export type Emotion = 'Neutral' | 'Determined' | 'Hurt' | 'Happy' | 'Confident' | 'Excited' | 'Nervous' | 'Surprised' | 'Frustrated' | 'Angry' | 'Disappointed' | 'Exhausted' | 'Victorious'
export function raceEmotion(hits: number, sinceHit: number): Emotion {
  if (hits && sinceHit < .65) return 'Surprised'
  if (hits >= 3) return 'Frustrated'
  if (hits === 2) return 'Nervous'
  return hits ? sinceHit < 2 ? 'Frustrated' : 'Determined' : 'Confident'
}

export function resultEmotion(result: Result): Emotion {
  if (!result.won) return 'Disappointed'
  return result.mode === 'fight' ? 'Victorious' : result.mode === 'race' ? 'Excited' : 'Happy'
}

export function nextStage(stage: Mode, result: Result): Mode | 'crowned' {
  if (!result.won || stage !== result.mode) return stage
  return stage === 'fashion' ? 'race' : stage === 'race' ? 'fight' : 'crowned'
}
