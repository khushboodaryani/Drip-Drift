import { useEffect, useRef, useState } from 'react'
import { sound } from './audio'

export function PhotoCall({close, react}: {close():void; react(expression:number):void}) {
  const marker = useRef<HTMLDivElement>(null)
  const [round,setRound] = useState({shots:0,score:0,streak:0,message:'Catch the light inside the gold zone'})
  const [best,setBest] = useState(()=>Number(localStorage.getItem('drip-photo-best'))||0)
  const finished = round.shots === 5
  const target = [50,28,64,40,70][round.shots] ?? 50
  function shoot() {
    if (!marker.current || finished) return
    const track = marker.current.parentElement!.getBoundingClientRect()
    const position = 100*(marker.current.getBoundingClientRect().left-track.left)/track.width
    const distance = Math.abs(position-target)
    const streak = distance<=11 ? round.streak+1 : 0
    const points = streak ? (distance<=4 ? 100 : 50) + 10*(streak-1) : 0
    const score = round.score+points
    sound.play(points ? 'coin' : 'click')
    react(points ? 3 : 1)
    setRound({shots:round.shots+1,score,streak,message:points ? (distance<=4?'Cover shot':'In focus')+' +'+points : 'Missed the light'})
    if (round.shots===4 && score>best) {
      setBest(score)
      localStorage.setItem('drip-photo-best',String(score))
    }
  }
  useEffect(()=>{
    const keyboard = (event:KeyboardEvent)=>{
      if(event.code==='Escape') close()
      if(event.code==='Space' && !finished) {
        event.preventDefault()
        if(!event.repeat) shoot()
      }
    }
    window.addEventListener('keydown',keyboard)
    return ()=>window.removeEventListener('keydown',keyboard)
  })
  return <div className="photo-call">
    <div className="eyebrow">PHOTO CALL · {round.shots}/5 · {round.score} PTS · {round.streak} STREAK</div>
    <strong aria-live="polite">{finished ? 'Shoot complete · Best '+best : round.message}</strong>
    {!finished && <div className="exposure"><span style={{left:target+'%'}}/><div key={round.shots} ref={marker} style={{animationDuration:1.45-round.shots*.16+'s'}}/></div>}
    <button className="primary" onClick={finished ? ()=>{react(0);setRound({shots:0,score:0,streak:0,message:'Catch the light inside the gold zone'})} : shoot}>{finished?'Shoot again':'Snap · Space'}</button>
    <button onClick={close}>Close · Esc</button>
  </div>
}
