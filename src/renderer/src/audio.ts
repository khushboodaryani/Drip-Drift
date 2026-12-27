class SoundEffects {
  private context?: AudioContext
  private motor?: { tone: OscillatorNode; gain: GainNode }
  drive(speed: number, skid: boolean) {
    if (!this.volume || !speed) return this.stop()
    this.context ??= new AudioContext()
    const context = this.context
    if (!this.motor) {
      const tone = context.createOscillator()
      const gain = context.createGain()
      tone.type = 'triangle'
      gain.gain.value = 0
      tone.connect(gain).connect(context.destination)
      tone.start()
      this.motor = {tone,gain}
    }
    this.motor.tone.frequency.setTargetAtTime(42 + speed*.28 + speed%65,context.currentTime,.055)
    this.motor.gain.gain.setTargetAtTime(this.volume*.09,context.currentTime,.08)
    if (skid && context.currentTime > this.nextSkid) {
      this.noise(1550,.26)
      this.nextSkid = context.currentTime + .42
    }
  }
  private nextSkid = 0
  stop() {
    if (!this.motor || !this.context) return
    this.motor.gain.gain.setTargetAtTime(0,this.context.currentTime,.025)
    this.motor.tone.stop(this.context.currentTime+.12)
    this.motor = undefined
  }
  step() { this.noise(185,.055) }
  noise(frequency:number,duration:number) {
    if (!this.volume) return
    this.context ??= new AudioContext()
    const context = this.context
    const buffer = context.createBuffer(1,Math.floor(context.sampleRate*duration),context.sampleRate)
    const data = buffer.getChannelData(0)
    for (let index=0;index<data.length;index++) data[index]=(Math.random()*2-1)*(1-index/data.length)**2
    const source = context.createBufferSource()
    source.buffer = buffer
    const filter = context.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = frequency
    filter.Q.value = frequency>1000 ? 10 : .7
    const gain = context.createGain()
    gain.gain.value = this.volume*.65
    source.connect(filter).connect(gain).connect(context.destination)
    source.start()
  }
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
