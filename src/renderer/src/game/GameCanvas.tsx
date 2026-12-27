import { Portrait } from '../Lounge'
import { sound } from '../audio'
import { useEffect, useRef, useState } from 'react'
import { Controls } from './controls'
import type { Mode, Result, Save } from '../../../shared/model'

export default function GameCanvas({ mode, save, finish, leave, challenger }: { mode: Exclude<Mode, 'fashion'>; save: Save; finish(result: Result): void; challenger?: number; leave(): void }) {
  const host = useRef<HTMLDivElement>(null)
  const game = useRef<import('phaser').Game | null>(null)
  const [paused, setPaused] = useState(false)
  const [error, setError] = useState('')
  const controls = useRef(new Controls()).current
  const stopped = useRef(false)
  const [loading, setLoading] = useState(true)
  function pause() {
    sound.stop()
    controls.reset()
    stopped.current = true
    game.current?.scene.pause(mode)
    setPaused(true)
  }
  function resume() {
    controls.reset()
    stopped.current = false
    game.current?.scene.resume(mode)
    setPaused(false)
    host.current?.focus()
  }
  useEffect(() => {
    let disposed = false
    let arena: Awaited<ReturnType<typeof import('../three/Arena').arena>> | undefined
    let road: Awaited<ReturnType<typeof import('../three/Road').road>> | undefined
    function keyboard(event: KeyboardEvent) {
      if (event.type === 'keydown' && (event.metaKey || event.ctrlKey || event.altKey || event.repeat)) return
      if (event.code === 'Escape' && event.type === 'keydown') {
        if (stopped.current) resume()
        else pause()
        return
      }
      if (stopped.current) return
      if (event.code === 'Space' || event.code.startsWith('Arrow')) event.preventDefault()
      controls.key(event.code, event.type === 'keydown', performance.now())
    }
    window.addEventListener('keydown', keyboard)
    window.addEventListener('keyup', keyboard)
    Promise.all([import('phaser'), import('./scenes')]).then(async ([{ default: Phaser }, { RaceScene, FightScene }]) => {
      if (disposed || !host.current) return
      if (mode === 'race') {
        road = await (await import('../three/Road')).road(save)
        if (disposed || !host.current) return road.dispose()
        for (const layer of [road.canvas, road.overlay]) {
          layer.className = 'race-layer'
          host.current.before(layer)
        }
      } else {
        arena = await (await import('../three/Arena')).arena(save, challenger)
        if (disposed || !host.current) return arena.dispose()
        arena.canvas.className = 'race-layer'
        host.current.before(arena.canvas)
      }
      const options = { challenger, save, finish, controls, road, arena, ready() { if (!disposed) { setLoading(false); if (stopped.current) pause() } } }
      game.current = new Phaser.Game({ type: Phaser.CANVAS, transparent: true, input: { keyboard: false }, parent: host.current, width: 1280, height: 720,
        backgroundColor: '#11131e', scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
        render: { antialias: save.settings.quality === 'high' }, audio: { noAudio: true },
        scene: mode === 'race' ? new RaceScene(options) : new FightScene(options)
      })
    }).catch(reason => { if (!disposed) { setLoading(false); setError(String(reason)) } })
    window.addEventListener('blur', pause)
    const visibility = () => { if (document.hidden) pause() }
    document.addEventListener('visibilitychange', visibility)
    return () => { disposed = true; sound.stop(); window.removeEventListener('keydown', keyboard); window.removeEventListener('keyup', keyboard); controls.reset(); arena?.dispose(); road?.dispose(); game.current?.destroy(true); game.current = null; window.removeEventListener('blur', pause); document.removeEventListener('visibilitychange', visibility) }
  }, [])
  return <div className="game-wrap"><div ref={host} className="game-host" tabIndex={-1}/>
    {mode==='fight' && !loading && <div className="duel-icons"><Portrait avatar={save.look.avatar} expression={2}/><Portrait avatar={1-save.look.avatar} expression={2}/></div>}
    {loading && !paused && <div className="asset-status" role="status">Loading {mode === "race" ? "Night Run" : "Rooftop Rival"}…</div>}
    <button className="game-pause" onClick={pause}>Ⅱ Pause</button>
    {!loading && !paused && !error && <div className="touch-pad">
      {Object.entries({KeyA:'◀',KeyD:'▶',...(mode==='fight'?
        {KeyJ:'Punch',KeyK:'Kick',KeyL:'Guard',ShiftLeft:'Dodge',Space:'Special'}:
        {KeyS:'Brake',KeyW:'Gas',Space:'Nitro'})}).map(([code,label])=>
        <button key={code} onPointerDown={e=>{
          e.preventDefault()
          e.currentTarget.setPointerCapture(e.pointerId)
          controls.key(code,true,performance.now())
        }} onLostPointerCapture={()=>controls.key(code,false,performance.now())}>{label}</button>)}
    </div>}
    <div className="game-help">{mode === 'race' ? 'A / D or ← / →  STEER     W  ACCELERATE     S  BRAKE     SPACE  NITRO' : 'A / D or ← / →  MOVE     J  PUNCH     K  KICK     L  BLOCK     SHIFT  DODGE     SPACE  SPECIAL'}</div>
    {error && <div className="overlay"><div className="modal"><h2>Engine unavailable</h2><p>{error}</p><button onClick={leave}>Return home</button></div></div>}
    {paused && <div className="overlay"><div className="modal"><p className="eyebrow">TAKE A BREATH</p><h2>On your time.</h2><p>Your round is paused. Returning home forfeits this round’s reward.</p><button className="primary" onClick={resume}>Resume round →</button><button className="text-button" onClick={leave}>Return to main menu</button></div></div>}
  </div>
}
