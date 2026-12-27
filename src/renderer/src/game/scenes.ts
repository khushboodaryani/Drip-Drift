import { raceEmotion, rivals } from '../../../shared/crown'
import { steer, type Controls } from './controls'
import Phaser from 'phaser'
import { cars, type Result, type Save } from '../../../shared/model'
import { sound } from '../audio'

export type GameOptions = { challenger?: number; arena?: Awaited<ReturnType<typeof import('../three/Arena').arena>>; road?: Awaited<ReturnType<typeof import("../three/Road").road>>; save: Save; finish(result: Result): void; controls: Controls; ready(): void }
abstract class ArcadeScene extends Phaser.Scene {
  protected options: GameOptions
  protected ink!: Phaser.GameObjects.Graphics
  protected hud!: Phaser.GameObjects.Text
  protected ended = false
  protected elapsed = 0
  constructor(key: string, options: GameOptions) { super(key); this.options = options }
  create() {
    this.ink = this.add.graphics()
    this.hud = this.add.text(40, 28, '', { fontFamily: 'Arial', fontSize: '22px', color: '#f4e8cf', lineSpacing: 10 }).setDepth(20)
    this.options.ready()
  }
  protected end(result: Result) { if (!this.ended) { this.ended = true; this.options.finish(result) } }
}

type RoadItem = { rival?: string; lane: number; depth: number; coin: boolean; passed: boolean; color: number }
export class RaceScene extends ArcadeScene {
  private lateral = 0
  private speed = 0
  private nitro = 100
  private nitroReady = true
  private score = 0
  private combo = 1
  private countdown = 2.4
  private tokens = 0
  private misses = 0
  private hits = 0
  private finishRace(won: boolean) {
    sound.stop()
    this.speed = 0
    this.end({mode:'race',hits:this.hits,score:Math.floor(this.score),won,detail:
      Math.round(this.distance*500/3.6) + ' m · ' + this.tokens + ' tokens · ' + this.misses + ' near misses · ' + this.hits + ' collisions'})
  }
  private lastHit = -10
  private invincible = 0
  private spawn = 0
  private nextRival = 6
  private distance = 0
  private steerSmooth = 0
  private callout = ''
  private calloutTimer = 0
  private calloutText!: Phaser.GameObjects.Text
  private items: RoadItem[] = []
  private boostWasOn = false
  constructor(options: GameOptions) { super('race', options) }
  create() {
    super.create()
    this.calloutText = this.add.text(640, 120, '', { fontFamily: 'Arial', fontSize: '20px', fontStyle: 'bold', color: '#f3d8b6' }).setOrigin(0.5).setDepth(20)
  }
  private flashCallout(text: string, color = '#f3d8b6') {
    this.callout = text
    this.calloutTimer = 0.95
    this.calloutText.setColor(color).setText(text).setAlpha(1)
  }
  update(_time: number, delta: number) {
    if (this.ended) return
    const dt = Math.min(delta, 50) / 1000
    if (this.countdown > 0) {
      this.countdown -= dt
      this.calloutText.setFontSize(48).setText(this.countdown <= 0 ? 'GO!' : String(Math.ceil(this.countdown/.8)))
      this.options.road!.render([],0,0,0,0,false,0,0,'Confident')
      if (this.countdown <= 0) {
        this.calloutText.setFontSize(24)
        this.flashCallout('GO!')
        sound.play('engine')
      }
      return
    }
    this.elapsed += dt
    const input = this.options.controls
    const accelerating = input.down('accelerate')
    const braking = input.down('brake')
    if (this.nitro <= 1) this.nitroReady = false
    else if (this.nitro >= 18) this.nitroReady = true
    const boosting = input.down('space') && this.nitroReady && this.nitro > 1 && !braking
    const car = cars[this.options.save.car]
    const target = braking ? 85 : boosting ? 330 : accelerating ? car.speed * 2.8 : 170
    this.speed += (target - this.speed) * dt * (car.acceleration / 60)
    this.nitro = Phaser.Math.Clamp(this.nitro + (boosting ? -35 : 14) * dt, 0, 100)
    if (boosting && !this.boostWasOn) sound.play('nitro')
    this.boostWasOn = boosting
    const rawSteering = input.movement(performance.now())
    this.steerSmooth += (rawSteering - this.steerSmooth) * Math.min(1, dt * 16)
    const agility = braking ? 1.45 : boosting ? 1.18 : 1.32
    this.lateral = steer(this.lateral, rawSteering, dt, car.handling * agility)
    this.invincible = Math.max(0, this.invincible - dt)
    this.distance += this.speed * dt / 500
    this.score += dt * this.speed / 12
    this.spawn -= dt
    if (this.spawn <= 0) {
      const blocked = new Set(this.items.filter(item => !item.coin && item.depth < 0.28).map(item => item.lane))
      const coin = Math.random() < 0.4
      const openLanes = [-1, 0, 1].filter(lane => !blocked.has(lane))
      const lanePool = coin ? (openLanes.length ? openLanes : [-1, 0, 1]) : (openLanes.length > 1 ? openLanes : openLanes.length === 1 && blocked.size < 2 ? openLanes : [])
      if (lanePool.length) {
        const lane = Phaser.Utils.Array.GetRandom(lanePool)
        const opponent = !coin && this.elapsed>=this.nextRival ? rivals[this.options.challenger ?? Math.floor(this.elapsed/12)%2] : undefined
        if (opponent) this.nextRival = this.elapsed + 12
        const color = opponent ? (opponent.outfit === 3 ? 0x9959c9 : 0xe44631) : Phaser.Utils.Array.GetRandom([0x445a72, 0x91604b, 0x677265])
        this.items.push({lane,depth:.03,coin,passed:false,color,rival:opponent?.name})
      }
      this.spawn = Math.max(0.4, 1 - this.elapsed / 100)
    }
    for (const item of this.items) {
      item.depth += dt * this.speed / 560
      if (item.depth >= 0.83 && !item.passed) {
        item.passed = true
        const gap = Math.abs(this.lateral - item.lane)
        if (item.coin && gap < 0.34) {
          this.tokens++
          const bonus = 80 * this.combo
          this.score += bonus
          this.flashCallout(`+${bonus} TOKEN`, '#ffdb75')
          sound.play('coin')
        }
        if (!item.coin && gap < 0.31 && !this.invincible) {
          this.lastHit = this.elapsed; this.hits++; this.combo = 1; this.speed *= 0.45; this.invincible = 1.1
          sound.noise(230,.75)
          if (this.hits === 3) return this.finishRace(false)
          if (this.hits === 2) sound.play('lose')
          this.flashCallout(this.hits === 2 ? 'LAST LIFE · STAY COOL' : 'OUCH! · WATCH THE GAP', '#ff6b81')
          this.cameras.main.shake(180, 0.009); this.cameras.main.flash(100, 140, 30, 45); sound.play('hit')
        } else if (!item.coin && gap < 0.58 && gap >= 0.31) {
          this.combo = Math.min(5, this.combo + 1)
          this.misses++
          const perfect = gap < .38
          const bonus = (perfect ? 160 : 120) * this.combo + (item.rival ? 100 : 0)
          this.score += bonus
          this.flashCallout(`${item.rival ? item.rival+" OUTRUN" : perfect ? "PERFECT DODGE" : "NEAR MISS"} ×${this.combo}  +${bonus}`, '#b39cd9')
          sound.play('coin')
        }
      }
    }
    if (this.calloutTimer > 0) {
      this.calloutTimer = Math.max(0, this.calloutTimer - dt)
      this.calloutText.setAlpha(Math.min(1, this.calloutTimer * 2))
      if (this.calloutTimer === 0 && this.callout) { this.callout = ''; this.calloutText.setText('') }
    }
    this.items = this.items.filter(item => item.depth < 1.2)
    sound.drive(this.speed,Math.abs(rawSteering)>.7 && this.speed>160)
    const mood = raceEmotion(this.hits,this.elapsed-this.lastHit)
    this.options.road!.render(this.items,this.lateral,this.distance,this.speed,this.steerSmooth,boosting,this.elapsed,this.invincible,mood)
    this.drawMeters()

    const rival = this.options.challenger
    this.hud.setText(`${rival === undefined ? 'NIGHT RUN' : '02 / MIDNIGHT RACE · ' + rivals[rival].name}  /  ${Math.max(0, Math.ceil(55 - this.elapsed))}s\n${Math.floor(this.score).toLocaleString()} PTS   ×${this.combo}\n${"♥ ".repeat(3-this.hits)}${"♡ ".repeat(this.hits)} · ${mood.toUpperCase()}`)
    if (this.elapsed >= 55) this.finishRace(true)
  }
  private drawMeters() {
    const ink = this.ink.clear()
    ink.fillStyle(0x080c16, 0.8).fillRoundedRect(970, 550, 260, 120, 12)
    ink.fillStyle(0x554959).fillRect(995, 640, 210, 5)
    ink.fillStyle(this.nitroReady ? 0xa995da : 0x6f627d).fillRect(995, 640, 210 * this.nitro / 100, 5)
    if (!this.data.get('speedText')) this.data.set('speedText', this.add.text(995, 570, '', { fontFamily: 'Arial', fontSize: '22px', color: '#eee5d4' }).setDepth(20))
    ;(this.data.get('speedText') as Phaser.GameObjects.Text).setText(`${Math.floor(this.speed)} KM/H\nNITRO ${Math.floor(this.nitro)}%${this.nitroReady ? '' : ' · RECHARGING'}`)
  }
}

export class FightScene extends ArcadeScene {
  private player = 400
  private rival = 870
  private health = 100
  private enemyHealth = 100
  private cooldown = 0
  private special = 100
  private dodge = 0
  private dodgeCooldown = 0
  private attack = 0
  private kick = false
  private pendingStrike: 'punch'|'kick'|'special'|null=null
  private combo = 0
  private score = 0
  private phase = 0
  private exchanges = 0
  private aiTimer = 1.5
  private impact = 0
  private freeze = 0
  private status!: Phaser.GameObjects.Text
  constructor(options: GameOptions) { super('fight', options) }
  create() { super.create(); this.status = this.add.text(640, 145, 'CLOSE THE DISTANCE', { fontFamily: 'Arial', fontSize: '20px', color: '#d9b987' }).setOrigin(0.5) }
  update(_time: number, delta: number) {
    if (this.ended) return
    const dt = Math.min(delta, 50) / 1000
    if (this.freeze > 0) { this.freeze -= dt; return }
    this.elapsed += dt; this.cooldown -= dt; this.dodge -= dt; this.dodgeCooldown -= dt; this.attack -= dt; this.impact -= dt
    this.special = Math.min(100, this.special + dt * 7)
    const input = this.options.controls
    const now = performance.now()
    const block = this.attack<=0 && input.down('block')
    const direction = Math.sign(this.rival - this.player) || 1
    const movement = input.movement(now)
    this.player = Phaser.Math.Clamp(this.player + movement * dt * (block ? 90 : 260), 90, 1190)
    if (this.attack<=0 && this.dodgeCooldown <= 0 && input.take("dodge", now)) { this.dodge = 0.32; this.dodgeCooldown = 0.85; this.player = Phaser.Math.Clamp(this.player + (Math.sign(movement) || -direction) * 105, 90, 1190) }
    if (Math.abs(this.player-this.rival)<82) this.player=Phaser.Math.Clamp(this.rival-direction*82,90,1190)
    if (this.cooldown <= 0 && !block && this.dodge <= 0) {
      const action = input.take('attack', now)
      const special = action === 'space' && this.special >= 100
      const kick = action === 'kick'
      const punch = action === 'punch'
      if (special || kick || punch) {
        this.pendingStrike=special?'special':kick?'kick':'punch'
        this.attack = 0.26; this.kick = kick; this.cooldown = special ? 0.85 : kick ? 0.55 : 0.31
        if (special) this.special = 0
      }
    }
    if (this.pendingStrike && this.attack<=.18) {
        const special=this.pendingStrike==='special'
        const kick=this.pendingStrike==='kick'
        this.pendingStrike=null
        const reach = special ? 230 : kick ? 175 : 130
        if (this.phase===3 && !special && Math.abs(this.player-this.rival)<reach) {
          sound.noise(420,.09)
          this.combo=0
        } else if (this.phase!==4 && Math.abs(this.player - this.rival) < reach) {
          const damage = special ? 23 : kick ? 10 : 6
          this.enemyHealth = Math.max(0, this.enemyHealth - damage); this.combo++; this.score += damage * 12 + this.combo * 15
          this.impact = 0.2; this.freeze = 0.055; this.rival = Phaser.Math.Clamp(this.rival + direction * 23, 90, 1190)
          this.cameras.main.shake(80, special ? 0.009 : 0.003); sound.play('hit')
        } else this.combo = 0
    }
    this.aiTimer -= dt
    const gap = Math.abs(this.rival - this.player)
    if (this.phase === 0 && gap > 105) this.rival += Math.sign(this.player - this.rival) * 145 * dt
    const hard=this.options.challenger===1
    if (this.phase===4) this.rival=Phaser.Math.Clamp(this.rival+direction*330*dt,90,1190)
    if (this.aiTimer <= 0) {
      if (this.phase === 0 && gap<=155) {
        this.exchanges++
        if(this.combo>=2 && this.exchanges%2===0){this.phase=3;this.aiTimer=.48}
        else if(this.exchanges%4===0 && gap<135){this.phase=4;this.aiTimer=.25}
        else {this.phase=1;this.aiTimer=hard?.49:.65}
      } else if(this.phase===0) this.aiTimer=.08
      else if(this.phase===3 || this.phase===4){this.phase=0;this.aiTimer=.17}
      else if (this.phase === 1) {
        this.phase = 2; this.aiTimer = 0.3
        if (gap < 175 && this.dodge <= 0) {
          this.health = Math.max(0, this.health - (block ? 2 : 12)); this.combo = 0
          this.cameras.main.shake(110, block ? 0.002 : 0.006); if(block) sound.noise(420,.09); else sound.play('hit')
        }
      } else { this.phase = 0; this.aiTimer = hard?.74:1.1 }
    }
    this.drawArena(block)
    const rival = this.options.challenger
    this.hud.setText(`${rival === undefined ? 'ROOFTOP RIVAL' : '03 / SHOWDOWN · ' + rivals[rival].name}  /  ${Math.max(0, Math.ceil(40 - this.elapsed))}s\n${this.score} PTS  ·  ${this.combo} HIT COMBO`)
    this.status.setText(this.phase===3?'GUARD · BREAK WITH SPACE':this.phase===4?'EVADING':this.phase === 1 ? 'RIVAL WINDUP — BLOCK OR DODGE' : this.phase === 2 ? 'COUNTER NOW' : gap > 175 ? 'CLOSE THE DISTANCE' : this.health<=24?'LOW HEALTH · WATCH THE WINDUP':'FIND YOUR OPENING')
    if (this.health <= 0 || this.enemyHealth <= 0 || this.elapsed >= 40) {
      const won = this.enemyHealth <= 0 || (this.health > 0 && this.health > this.enemyHealth)
      this.end({ mode: 'fight', health:this.health, knockout:this.enemyHealth===0, score: this.score + (won ? 500 : 0), won, detail: won ? 'Rooftop claimed. Rival defeated.' : 'Rival held the rooftop. Learn the windup and counter.' })
    }
  }
  private drawArena(block: boolean) {
    const ink = this.ink
    ink.clear()
    this.options.arena!.render(this.player,this.rival,this.attack,this.kick,block,this.dodge,this.phase,this.elapsed,this.health,this.enemyHealth)
    ink.fillStyle(0x111521).fillRect(40, 105, 400, 10).fillRect(840, 105, 400, 10)
    ink.fillStyle(0xd7bc89).fillRect(40, 105, this.health * 4, 10)
    ink.fillStyle(0xb84a63).fillRect(1240 - this.enemyHealth * 4, 105, this.enemyHealth * 4, 10)
    if (this.impact > 0) {
      ink.lineStyle(3, 0xf1d19c, this.impact * 5)
      for (let index = 0; index < 9; index++) { const angle = index * Math.PI * 2 / 9; ink.lineBetween(this.rival + Math.cos(angle) * 25, 410 + Math.sin(angle) * 25, this.rival + Math.cos(angle) * 65, 410 + Math.sin(angle) * 65) }
    }
    ink.fillStyle(0x141523).fillRoundedRect(40, 640, 240, 22, 5)
    ink.fillStyle(0x9a83c3).fillRoundedRect(40, 640, this.special * 2.4, 22, 5)
  }
}
