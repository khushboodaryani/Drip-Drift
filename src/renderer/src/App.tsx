import { assetUrl } from './three/assets'
import { rivals, nextStage, resultEmotion, type Emotion } from '../../shared/crown'
import { Mood } from './three/emotion'
import { Lounge, Portrait, Illustration } from './Lounge'
import { GraphicsQuality } from './three/Studio'
import { useEffect, useRef, useState } from 'react'
import { cars, fashionScore, freshSave, hairstyles, localDate, outfits, paints, purchase, contracts, settle, skins, themes, type Look, type Mode, type Result, type Save } from '../../shared/model'
import { Car, Character, City } from './Art'
import { sound } from './audio'
import { loadSave, saveProgress } from './storage'
import GameCanvas from './game/GameCanvas'

type Screen = 'home' | 'character' | 'wardrobe' | 'garage' | 'fashion' | 'race' | 'fight' | 'results' | 'achievements' | 'settings'
type Award = ReturnType<typeof settle> & { result: Result; levelUp: boolean }
const categories = ['Outfits', 'Hair', 'Accessories', 'Beauty', 'Details']

export default function App() {
  const [save, setSave] = useState<Save>(freshSave)
  const saveRef = useRef(save)
  const [ready, setReady] = useState(false)
  const [screen, setScreen] = useState<Screen>('home')
  const [notice, setNotice] = useState('')
  const [category, setCategory] = useState('Outfits')
  const [preview, setPreview] = useState<Look | null>(null)
  const [carPreview, setCarPreview] = useState(0)
  const [theme, setTheme] = useState(themes[0])
  const [award, setAward] = useState<Award | null>(null)
  const [stage, setStage] = useState<Mode | 'crowned' | null>(null)
  const [challenger, setChallenger] = useState(0)
  const [mood, setMood] = useState<Emotion>('Neutral')
  const rival = rivals[challenger]
  const showdown = stage !== null
  const [splash, setSplash] = useState(true)
  const [reveal, setReveal] = useState(false)
  const fashionTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const saveQueue = useRef(Promise.resolve())
  useEffect(() => {
    let active = true
    loadSave().then(data => { if (active) { setSave(data); saveRef.current = data; setCarPreview(data.car); sound.volume = data.settings.sound; void window.desktop?.fullscreen(data.settings.fullscreen) } })
      .catch(() => { if (active) setNotice('Your save could not be read. A new session is available.') })
      .finally(() => { if (active) setReady(true) })
    const artwork = ['penthouse.png','cast.png','collections.png','faces.png'].map(file=>{
      const picture = new Image()
      picture.src = assetUrl(file)
      return picture.decode()
    })
    const timer = setTimeout(() => setSplash(false), 3500)
    void Promise.allSettled([...artwork,new Promise(resolve=>setTimeout(resolve,900))]).then(()=>{
      if(active) setSplash(false)
    })
    return () => { active = false; clearTimeout(timer); clearTimeout(fashionTimer.current) }
  }, [])
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(''), 4500); return () => clearTimeout(timer) }, [notice])
  useEffect(() => { if (screen !== 'fashion') { clearTimeout(fashionTimer.current); setReveal(false) } }, [screen])
  function commit(next: Save) {
    saveRef.current = next; setSave(next); sound.volume = next.settings.sound
    saveQueue.current = saveQueue.current.then(() => saveProgress(next)).catch(() => setNotice('Unable to save progress. Check disk space and permissions.'))
  }
  function navigate(next: Screen) { if (next === 'fashion') setMood('Confident'); if(next === 'wardrobe') setMood('Neutral'); if (next === 'home' || next === 'settings' || next === 'achievements' || next === 'garage') setStage(null); sound.play('click'); setPreview(null); setScreen(next) }
  function changeLook(patch: Partial<Look>) { setMood("Confident"); commit({ ...saveRef.current, look: { ...saveRef.current.look, ...patch } }); setPreview(null) }
  function finish(result: Result) {
    const previous = saveRef.current
    const next = stage && stage !== 'crowned' ? nextStage(stage, result) : null
    setStage(next)
    setMood(resultEmotion(result))
    const earned = settle(previous, result, next === 'crowned')
    commit(earned.save)
    setAward({ ...earned, result, levelUp: Math.floor(earned.save.xp / 300) > Math.floor(previous.xp / 300) })
    sound.play(result.won ? 'win' : 'lose'); setScreen('results'); setReveal(false)
  }
  function start(mode: Mode, isShowdown = false) { setStage(isShowdown ? 'fashion' : null); setMood('Confident'); navigate(mode); if (mode === 'race') sound.play('engine') }
  function buy(kind: 'outfit' | 'hair' | 'accessory', index: number, price: number) {
    const key = `${kind}:${index}`
    const current = saveRef.current
    if (!current.owned.includes(key) && current.coins < price) { setNotice('A little more coin. Play a round to earn rewards.'); return }
    setMood(current.owned.includes(key) ? 'Happy' : 'Excited')
    if(kind === 'outfit') setNotice(outfits[index].name + ' · Equipped')
    const next = purchase(current, key, price)
    commit({ ...next, look: { ...next.look, [kind]: index } }); setPreview(null); sound.play('coin')
  }
  const currentLook = preview || save.look
  const [fitting, setFitting] = useState(true)
  useEffect(() => {
    if (screen !== 'wardrobe') {
      setFitting(true)
      setCategory('Outfits')
    }
    if (screen !== 'wardrobe' || mood === 'Neutral') return
    const timeout = setTimeout(() => setMood('Neutral'), 950)
    return () => clearTimeout(timeout)
  }, [screen, mood])
  function tryLook(index: number) {
    setPreview(index === save.look.outfit ? null : {...save.look, outfit:index})
    sound.play('click')
  }
  function cycle(direction: number) {
    tryLook((currentLook.outfit + direction + outfits.length) % outfits.length)
  }
  useEffect(() => {
    if (screen !== 'wardrobe' || category !== 'Outfits') return
    function browse(event: KeyboardEvent) {
      if (event.altKey || event.metaKey || event.ctrlKey || event.repeat) return
      if (event.key === 'ArrowLeft') cycle(-1)
      if (event.key === 'ArrowRight') cycle(1)
      if (event.key === 'Escape') setPreview(null)
    }
    window.addEventListener('keydown',browse)
    return () => window.removeEventListener('keydown',browse)
  }, [screen, category, currentLook, save.look])
  const level = 1 + Math.floor(save.xp / 300)
  const fashion = fashionScore(save.look, theme)
  const isGame = screen === 'race' || screen === 'fight'
  const navItems: [Screen, string][] = [['home', 'The lounge'], ['wardrobe', 'Wardrobe'], ['garage', 'Garage'], ['fashion', 'Runway'], ['achievements', 'Your legacy']]
  if (!ready || splash) return <main className="splash"><div className="monogram">D<span> / </span>D</div><p>DRIP & DRIFT</p><div className="loading-line"/><small>STYLE. SPEED. STRENGTH.</small></main>
  return <GraphicsQuality.Provider value={save.settings.quality}><Mood.Provider value={mood}><main className={screen==="home"?"app exploring":"app"}>
    {!isGame && <><City/><div className="grain"/><header className="topbar"><button aria-label="The lounge" className="wordmark" onClick={() => navigate('home')}>D<span>/</span>D<span className="wordmark-caption">DRIP & DRIFT</span></button><details className="travel-menu" key={screen}><summary>☰ Travel</summary><nav aria-label="Main navigation">{navItems.filter(([target])=>target!=='home').map(([target, label]) => <button key={target} className={screen === target ? 'active' : ''} onClick={() => { if (stage !== 'fashion') setStage(null); navigate(target) }}>{label}</button>)}</nav></details><div className="wallet">{save.crowns ? <span className="gold" title="Midnight Crowns">♛ {save.crowns}</span> : null}<span className="coin-icon">◈</span>{save.coins.toLocaleString()}<span className="level">LVL {String(level).padStart(2, '0')}</span><button className="settings-icon" aria-label="Settings" onClick={() => navigate('settings')}>⚙</button></div></header></>}
    {screen === 'home' && <Lounge save={save} actions={[
      () => { setCategory('Outfits'); navigate('wardrobe') },
      () => { setCategory('Beauty'); setFitting(true); navigate('wardrobe') },
      () => navigate('garage'), () => start('fight'), () => start('fashion',true),
      () => navigate('achievements'), () => start('race'), () => navigate('character')
    ]}/>}
    {screen === 'character' && <section className="content screen-enter"><div className="section-heading"><p className="eyebrow">YOUR NIGHT. YOUR IDENTITY.</p><h2>Meet your alter ego.</h2><p>Same potential. Different presence. Every activity belongs to both.</p></div><div className="character-selection">{['Kai', 'Nova'].map((name, index) => <button key={name} className={`character-option ${save.look.avatar === index ? 'selected' : ''}`} onClick={() => changeLook({ avatar: index })}><Character look={{...save.look,avatar:index}}/><div><span className="eyebrow">{index === 0 ? 'EFFORTLESS EDGE' : 'FEARLESS ENERGY'}</span><h3>{name}</h3><span>{save.look.avatar === index ? 'SELECTED' : 'CHOOSE CHARACTER'} →</span></div></button>)}</div><button className="primary" onClick={() => navigate('wardrobe')}>Find your signature style →</button></section>}
    {screen === 'wardrobe' && <section className="split-screen screen-enter"><div className="boutique-preview atelier">
      <div className="atelier-room" style={{backgroundImage:'url('+assetUrl('penthouse.png')+')'}}/>
      <div className="mirror"/>
      <button className="view-switch" aria-pressed={fitting} onClick={()=>setFitting(!fitting)}>{fitting ? '← Collection view · Concept art' : '3D fitting · Hair & details ↗'}</button>
      {fitting ? <Character look={currentLook} beauty={category==="Beauty"||category==="Hair"} interactive/> : <div key={currentLook.avatar+'-'+currentLook.outfit} className="fashion-plate">
        <Illustration avatar={currentLook.avatar} outfit={currentLook.outfit}/>
      </div>}
      {category==='Outfits' && <><button className="cycle back" aria-label="Previous outfit" onClick={()=>cycle(-1)}>‹</button><button className="cycle forward" aria-label="Next outfit" onClick={()=>cycle(1)}>›</button></>}
      <div className="preview-caption"><h3>{save.look.avatar ? 'Nova' : 'Kai'}</h3><span>{outfits[currentLook.outfit].name} · {preview ? 'Preview only' : 'Equipped'}</span><button className="text-button" onClick={() => navigate('character')}>Change character ↗</button></div></div><div className="selection-panel"><p className="eyebrow">PRIVATE ATELIER · LOOKBOOK INSPIRATION</p><h2>{outfits[currentLook.outfit].name}</h2><div className="tabs">{categories.map(name => <button key={name} className={category === name ? 'active' : ''} onClick={() => { setCategory(name); setPreview(null); setFitting(true) }}>{name}</button>)}</div>
      {category !== 'Outfits' && !fitting && <button className="text-button" onClick={()=>setFitting(true)}>See individual changes in the 3D fitting room ↗</button>}
      {category === 'Outfits' && <div className="item-grid rack">{outfits.map((item, index) => <div className={`shop-item ${save.look.outfit === index ? 'selected' : ''}`} key={item.name}><button className="item-preview" aria-pressed={currentLook.outfit === index} onClick={() => tryLook(index)}><span className="collection-sample" title="Concept artwork · Select to see the fitted colors"><Illustration avatar={save.look.avatar} outfit={index}/></span><strong>{item.name}</strong><small>{item.tags.join(' / ')}</small></button><button className="item-equip" onClick={() => buy('outfit', index, item.price)}>{save.look.outfit === index ? 'Equipped ✓' : save.owned.includes(`outfit:${index}`) ? 'Equip →' : `Unlock · ${item.price} ◈`}</button></div>)}</div>}
      {category === 'Hair' && <div className="option-list">{hairstyles.map((name, index) => <button key={name} className={save.look.hair === index ? 'selected' : ''} onClick={() => buy('hair', index, index * 80)}><span>0{index + 1} / {name}</span><span>{save.look.hair === index ? 'Equipped ✓' : save.owned.includes(`hair:${index}`) ? 'Equip' : `${index * 80} ◈`}</span></button>)}</div>}
      {category === 'Accessories' && <div className="option-list">{['No accessory', 'Atelier frames', 'Champagne chain', 'Midnight timepiece'].map((name, index) => <button key={name} className={save.look.accessory === index ? 'selected' : ''} onClick={() => index ? buy('accessory', index, 100 + index * 30) : changeLook({ accessory: 0 })}><span>{name}</span><span>{save.look.accessory === index ? 'Equipped ✓' : !index || save.owned.includes(`accessory:${index}`) ? 'Equip' : `${100 + index * 30} ◈`}</span></button>)}</div>}
      {category === 'Beauty' && <div className="details-controls"><label>Skin tone</label><div className="swatches">{skins.map((color, index) => <button key={color} aria-label={`Skin tone ${index + 1}`} className={save.look.skin === index ? 'selected' : ''} style={{ background: color }} onClick={() => changeLook({ skin: index })}/>)}</div><label>Facial styling</label><div className="segmented">{['Natural', 'Defined', 'Statement'].map((name, index) => <button key={name} className={save.look.styling === index ? 'selected' : ''} onClick={() => changeLook({ styling: index })}>{name}</button>)}</div></div>}{category==='Details' && <div className="details-controls"><label>Denim</label><div className="segmented">{['Classic','Ink','Rose'].map((name,denim)=><button key={name} className={(save.look.denim??0)===denim?'selected':''} onClick={()=>changeLook({denim})}>{name}</button>)}</div><label>Sneakers</label><div className="segmented">{['Ivory', 'Crimson', 'Obsidian'].map((name, index) => <button key={name} className={save.look.shoes === index ? 'selected' : ''} onClick={() => changeLook({ shoes: index })}>{name}</button>)}</div><button className="text-button" onClick={() => changeLook({ jacket: !save.look.jacket })}>Jacket: {save.look.jacket ? 'On' : 'Off'} · Toggle</button></div>}
      <p className="quiet-note"><button disabled={!!preview} onClick={()=>{commit({...save,favorite:{...save.look}});setNotice('Favorite saved')}}>☆ Save equipped look</button>　{save.favorite && <button onClick={()=>changeLook(save.favorite!)}>★ Wear favorite</button>}</p><button className="text-button" onClick={() => navigate('fashion')}>Take this look to the runway ↗</button></div></section>}
    {screen === 'garage' && <section className="garage screen-enter" style={{background:'linear-gradient(180deg,#100b14a8,transparent 40%,#100b14ee 78%),url('+assetUrl('salon.png')+') center/cover'}}> <div className="section-heading"><p className="eyebrow">THE PRIVATE COLLECTION / 0{carPreview + 1}</p><h2>{cars[carPreview].name}<span className="title-dot">.</span></h2><p>{cars[carPreview].subtitle}</p></div><div className="garage-car"><div className="showroom-ring"/><Car rims={save.rims} color={carPreview === save.car ? paints[save.paint] : cars[carPreview].color} variant={carPreview}/></div><div className="garage-bottom"><div className="garage-selector">{cars.map((car, index) => <button className={index === carPreview ? 'selected' : ''} key={car.name} onClick={() => { setCarPreview(index); sound.play('engine') }}><span>0{index + 1}</span><strong>{car.name}</strong><small>{save.owned.includes(`car:${index}`) ? 'IN YOUR COLLECTION' : `${car.price} ◈`}</small></button>)}</div><div className="car-specs">{(['speed', 'acceleration', 'handling'] as const).map(stat => <div key={stat}><span>{stat}</span><span>{cars[carPreview][stat]}</span><div className="stat-track"><i style={{ width: `${cars[carPreview][stat]}%` }}/></div></div>)}</div><div className="garage-actions"><button className="text-button" onClick={()=>{commit({...save,rims:((save.rims??0)+1)%3});sound.play('click')}}>Wheels · {['Silver','Graphite','Gold'][save.rims??0]} ↻</button><div className="swatches">{paints.slice(0,save.crowns ? 6 : 5).map((color, index) => <button key={color} aria-label={index === 5 ? 'Crown gold' : `Paint ${index + 1}`} style={{ background: color }} className={save.paint === index ? 'selected' : ''} onClick={() => { if (save.car !== carPreview) setNotice('Select this car first to change its paint.'); else commit({ ...save, paint: index }) }}/>)}</div><button className="primary" onClick={() => { const car = cars[carPreview]; if (!save.owned.includes(`car:${carPreview}`) && save.coins < car.price) { setNotice('Play more rounds to add this car to your collection.'); return } const next = purchase(save, `car:${carPreview}`, car.price); commit({ ...next, car: carPreview, paint: carPreview }); sound.play('engine'); setNotice(`${car.name} selected. Ready for the night.`) }}>{save.car === carPreview ? 'Selected ✓' : save.owned.includes(`car:${carPreview}`) ? 'Select car →' : `Unlock · ${cars[carPreview].price} ◈`}</button><button className="text-button" onClick={() => start('race')}>Take it to the streets ↗</button></div></div></section>}
    {screen === 'fashion' && <section className={`split-screen fashion-screen screen-enter ${reveal ? 'revealing' : ''}`}><div className="boutique-preview runway-preview"><div className="runway-lights"/><Character look={save.look}/><div className="preview-caption"><span className="eyebrow">{showdown ? 'THE MIDNIGHT CROWN · 01 / 03' : 'THE NIGHT IS YOUR RUNWAY'}</span><h3>{outfits[save.look.outfit].name}</h3></div></div><div className="selection-panel">{showdown && <div className="challenge"><strong>♛ The Midnight Crown</strong>
      <p>Welcome to Lumière. Score 70 on the runway, finish with a life left and win the rooftop duel. Pick your rival.</p>
      <div className="segmented">{rivals.map((person,index)=><button key={person.name} disabled={reveal} aria-pressed={index===challenger} className={index===challenger?'selected':''} onClick={()=>{setChallenger(index); sound.play('click')}}>{person.name} · {person.style}</button>)}</div>
      <p>{rival.name} · “{rival.intro}”</p></div>}<p className="eyebrow">THE STYLE CHALLENGE</p><h2>Dress the part.<br/>Own the moment.</h2><label className="field-label" htmlFor="theme">Tonight’s brief</label><select id="theme" value={theme} onChange={event => setTheme(event.target.value)} disabled={reveal}>{themes.map(name => <option key={name}>{name}</option>)}</select><div className="score-rules"><p>THE JUDGES’ SCORECARD <span>MAX. 100</span></p>{[['Theme compatibility', fashion.compatibility, 40], ['Color coordination', fashion.color, 25], ['Clothing combination', fashion.combination, 20], ['Accessories & styling', fashion.accessory, 15]].map(([name, score, maximum]) => <div key={name}><span>{name}</span><strong>{score} <small>/ {maximum}</small></strong></div>)}</div><p className="quiet-note">{outfits[save.look.outfit].tags.includes(theme) ? 'Your outfit fits the brief.' : 'Try an outfit tagged ' + theme + '.'} Pair it with {['Ivory','Crimson','Obsidian'][save.look.outfit%3]} sneakers and {theme==='Red Carpet'?'leave the jacket off':'layer a jacket'}.</p><div className="fashion-actions"><button className="primary" disabled={reveal} onClick={() => { setReveal(true); sound.play('click'); fashionTimer.current = setTimeout(() => finish({ mode: 'fashion', score: fashion.total, won: fashion.total >= 70, detail: `${theme} · ${fashion.total}/100 · ${fashion.total >= 70 ? 'A signature entrance.' : 'Try a closer theme match.'}` }), 1800) }}>{reveal ? 'Your moment…' : 'Walk the runway ↗'}</button><button className="text-button" disabled={reveal} onClick={() => { setCategory('Outfits'); navigate('wardrobe') }}>Refine your look →</button></div></div></section>}
    {isGame && <GameCanvas key={screen} mode={screen} challenger={showdown ? challenger : undefined} save={save} finish={finish} leave={() => { setStage(null); navigate('home') }}/>}
    {screen === 'results' && award && <section className={'results screen-enter'+(!award.result.won?' game-over':'')}>
      <div className="celebration"><Portrait avatar={save.look.avatar} expression={award.result.won?3:2}/><span>{mood}</span></div>
      {showdown && <div className="gold">{rival.name} · “{!award.result.won ? rival.loss : stage==='race' ? rival.race : stage==='fight' ? rival.fight : rival.win}”</div>}<p className="eyebrow">{award.levelUp ? `LEVEL UP — WELCOME TO LEVEL ${level}` : 'ANOTHER CHAPTER IN YOUR LEGACY'}</p><h2>{award.result.mode==='race' && !award.result.won ? 'Game Over' : stage === 'crowned' ? '♛ Midnight Crown' : award.result.won ? 'Night. Claimed.' : 'A lesson in style.'}</h2><p>{award.result.detail}</p>{award.completed.length>0 && <p className="gold screen-enter">★ {award.completed.join(' · ')} · +{award.completed.length*75} ◈ included</p>}<div className="result-score">{award.result.score.toLocaleString()}<span>{award.result.mode === 'fashion' ? '/ 100 STYLE POINTS' : 'POINTS'}</span></div><div className="reward-row"><div><span>COINS EARNED</span><strong>+{award.coins} ◈</strong></div><div><span>REPUTATION XP</span><strong>+{award.xp} XP</strong></div><div><span>PERSONAL BEST</span><strong>{save.records[award.result.mode].toLocaleString()}</strong></div></div><p className="quiet-note">Base +{award.breakdown.baseCoins} ◈ · Performance +{award.breakdown.performanceCoins} ◈{award.breakdown.winBonus > 0 ? ` · Victory +${award.breakdown.winBonus} ◈` : ''}{award.breakdown.dailyBonus > 0 ? ` · Daily +${award.breakdown.dailyBonus} ◈` : ''}{award.breakdown.showdownBonus > 0 ? ` · Showdown +${award.breakdown.showdownBonus} ◈` : ''}</p>{stage === 'crowned' && <p className="gold">+100 reputation XP · Crown title and gold paint unlocked in your garage</p>}<div className="result-actions">{stage && stage !== 'crowned' ? <button className="primary" onClick={() => navigate(stage)}>{award.result.won ? 'Next' : 'Retry'} · {stage==='race'?'The Midnight Race':stage==='fight'?'The Rival Showdown':'The Style Challenge'} →</button> : <button className="primary" onClick={() => stage === 'crowned' ? start('fashion', true) : start(award.result.mode)}>{award.result.won ? "One more round" : "Retry"} ↗</button>}{!showdown && award.result.mode === 'race' && <button className="secondary" onClick={() => start('fight')}>Challenge the rival →</button>}<button className="text-button" onClick={() => { setStage(null); navigate('home') }}>Return to the lounge</button></div></section>}
    {screen === 'achievements' && <section className="content screen-enter"><div className="section-heading"><p className="eyebrow">BUILT, NEVER BOUGHT</p><h2>Your legacy.</h2><p>Level {level} · {save.xp} total XP · {save.rounds} rounds played</p></div><div className="xp-track"><i style={{ width: `${save.xp % 300 / 3}%` }}/></div><p className="quiet-note">{300 - save.xp % 300} XP to level {level + 1}</p><h3>Night missions · {save.missions?.length??0}/{contracts.length}</h3>
    {contracts.map(c=><p key={c.name} className={save.missions?.includes(c.name)?'gold':''}>{save.missions?.includes(c.name)?'★':'◇'} {c.name} · {c.goal} · {save.missions?.includes(c.name)?'Complete':'+75 ◈'}</p>)}<div className="badge-grid">{[['First Light', 'Complete your first round', save.rounds >= 1], ['Night Regular', 'Complete 10 rounds', save.rounds >= 10], ['Rooftop Royalty', 'Win a rooftop duel', save.records.fight >= 1700], ['Style Icon', 'Earn 90 fashion points', save.records.fashion >= 90], ['Fast Company', 'Earn 3,000 racing points', save.records.race >= 3000], ['The Collector', 'Own all three cars', cars.every((_, index) => save.owned.includes(`car:${index}`))]].map(([name, description, unlocked]) => <div className={`badge ${unlocked ? 'earned' : ''}`} key={String(name)}><div className="badge-symbol">{unlocked ? '✧' : '◇'}</div><h3>{name}</h3><p>{description}</p><span>{unlocked ? 'ACHIEVED' : 'IN PROGRESS'}</span></div>)}</div></section>}
    {screen === 'settings' && <section className="settings content screen-enter"><p className="eyebrow">MAKE YOURSELF AT HOME</p><h2>Your rules.</h2><div className="settings-grid"><div><h3>Sound & display</h3><label>Sound effects <span>{Math.round(save.settings.sound * 100)}%</span><input aria-label="Sound effects volume" type="range" min="0" max="1" step="0.05" value={save.settings.sound} onChange={event => commit({ ...save, settings: { ...save.settings, sound: Number(event.target.value) } })} onPointerUp={() => sound.play('coin')}/></label><label>Music <span>Production soundtrack pending</span><input aria-label="Music volume, soundtrack not installed" disabled type="range" min="0" max="1" step="0.05" value={save.settings.music} readOnly/></label><label>Graphics quality<select value={save.settings.quality} onChange={event => commit({ ...save, settings: { ...save.settings, quality: event.target.value as 'high' | 'low' } })}><option value="high">High · full skyline detail</option><option value="low">Low · reduced skyline detail</option></select></label><button className="secondary" onClick={async () => { const enabled = !save.settings.fullscreen; try { if (window.desktop) await window.desktop.fullscreen(enabled); else if (enabled) await document.documentElement.requestFullscreen(); else if (document.fullscreenElement) await document.exitFullscreen(); commit({ ...save, settings: { ...save.settings, fullscreen: enabled } }) } catch { setNotice('Fullscreen is unavailable in this environment.') } }}>{save.settings.fullscreen ? 'Switch to windowed' : 'Go fullscreen'} ↗</button></div><div className="control-guide"><h3>Learn the night</h3><h4>Night Run</h4><p>A / D or ← / → · Steer<br/>W / ↑ · Accelerate · S / ↓ · Brake<br/>Space · Nitro · Esc · Pause / resume</p><h4>Rooftop Rival</h4><p>A / D or ← / → · Move · J · Punch · K · Kick<br/>L · Block · Shift · Dodge<br/>Space · Special · Esc · Pause / resume</p><p className="quiet-note">Move close to land attacks. The rival flashes before striking. Dodge or block, then counter. Special recharges over time.</p><p className="quiet-note">Progress saves after rewards and purchases. Gameplay pauses when the window loses focus.</p></div></div></section>}
    {notice && <div role="status" className="toast">{notice}</div>}
  </main></Mood.Provider></GraphicsQuality.Provider>
}
