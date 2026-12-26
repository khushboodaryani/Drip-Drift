class SoundEffects {
  private context?: AudioContext
  volume = 0.5
  play(kind: 'click' | 'coin' | 'hit' | 'engine' | 'nitro' | 'win' | 'lose') {
    if (!this.volume) return
    this.context ??= new AudioContext()
    const context = this.context
    void context.resume()
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.connect(gain).connect(context.destination)
    const duration = kind === 'engine' ? 0.7 : kind === 'nitro' ? 0.45 : 0.13
    oscillator.type = ['hit', 'engine', 'nitro'].includes(kind) ? 'sawtooth' : 'sine'
    const frequency = { click: 380, coin: 1100, hit: 95, engine: 42, nitro: 130, win: 750, lose: 180 }[kind]
    oscillator.frequency.setValueAtTime(frequency, context.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(frequency * (kind === 'hit' || kind === 'lose' ? 0.35 : 1.7), context.currentTime + duration)
    gain.gain.setValueAtTime(this.volume * 0.055, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration)
    oscillator.start()
    oscillator.stop(context.currentTime + duration)
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect() }
  }
}
export const sound = new SoundEffects()
