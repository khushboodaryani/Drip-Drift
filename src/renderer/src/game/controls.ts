const bindings: Record<string,string> = {
  KeyA:'left', ArrowLeft:'left', KeyD:'right', ArrowRight:'right',
  KeyW:'accelerate', ArrowUp:'accelerate', KeyS:'brake', ArrowDown:'brake',
  KeyJ:'punch', KeyK:'kick', KeyL:'block', Space:'space',
  ShiftLeft:'dodge', ShiftRight:'dodge'
}

export class Controls {
  private held = new Set<string>()
  private pending = new Map<string,number>()
  private direction = 0
  private changed = 0
  private area = 0
  private sampled = 0

  private accumulate(now: number) {
    this.area += this.direction * (now - this.changed)
    this.changed = now
  }

  key(code: string, down: boolean, now: number) {
    const action = bindings[code]
    if (!action || this.held.has(code) === down) return
    this.accumulate(now)
    if (down) {
      this.held.add(code)
      if (['kick','punch','space','dodge'].includes(action)) {
        this.pending.set(action === 'dodge' ? 'dodge' : 'attack', now + 135)
        if (action !== 'dodge') this.attack = action
      }
    } else this.held.delete(code)
    this.direction = Number(this.down('right')) - Number(this.down('left'))
  }

  private attack = ''
  down(action: string) {
    for (const code of this.held) if (bindings[code] === action) return true
    return false
  }

  take(kind: 'attack' | 'dodge', now: number) {
    const deadline = this.pending.get(kind)
    this.pending.delete(kind)
    return deadline && now <= deadline ? (kind === 'attack' ? this.attack : kind) : ''
  }

  movement(now: number) {
    this.accumulate(now)
    const duration = now - this.sampled
    const value = duration > 0 && duration <= 100 ? this.area / duration : this.direction
    this.area = 0
    this.sampled = now
    return value
  }

  reset() {
    this.held.clear()
    this.pending.clear()
    this.direction = this.area = this.changed = this.sampled = 0
  }
}

export function steer(position: number, input: number, dt: number, handling: number) {
  const next = position + input * dt * handling / 40
  if (input || dt <= 0) return Math.max(-1.18, Math.min(1.18, next))
  const lane = Math.round(next)
  return Math.abs(next - lane) < .12 ? lane + (next - lane) * Math.exp(-14 * dt) : next
}
