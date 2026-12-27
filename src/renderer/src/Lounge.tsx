import { PhotoCall } from './PhotoCall'
import { useEffect, useRef, useState } from 'react'
import { assetUrl, loadModel } from './three/assets'
import { sound } from './audio'
import './lounge.css'

export function Illustration({ avatar, outfit }: { avatar:number; outfit:number }) {
  if (avatar !== outfit || outfit > 1) return <div className="illustration" style={{backgroundImage:'url('+assetUrl('collections.png')+')',backgroundSize:'400% 200%',backgroundPosition:outfit*100/3+'% '+avatar*100+'%'}}/>
  return <div aria-label={avatar?'Nova':'Kai'} className="illustration" style={{backgroundImage:'url('+assetUrl('cast.png')+')',backgroundPosition:avatar?'right center':'left center'}}/>
}

export function Portrait({avatar, expression}:{avatar:number;expression:number}) {
  return <div className="portrait" style={{backgroundImage:'url('+assetUrl('faces.png')+')',backgroundPosition:expression*100/3+'% '+avatar*100+'%'}}/>
}

const destinations = [
  ['Dressing room',12,35],['Beauty studio',23,58],['Luxury garage',89,54],
  ['Battleground',75,68],['The Midnight Crown',32,25],['Trophy collection',79,24]
] as const

export function Lounge({avatar,outfit,actions}:{avatar:number; outfit:number; actions:(()=>void)[]}) {
  const [shooting,setShooting] = useState(false)
  const [reaction,setReaction] = useState({expression:0,frame:0})
  const [focus,setFocus] = useState<number>()
  const [destination,setDestination] = useState<number>()
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(()=>()=>clearTimeout(timer.current),[])
  const target = destination === undefined ? undefined : destinations[destination]
  function travel(index:number) {
    if (destination !== undefined) return
    setDestination(index)
    sound.play('click')
    if (index===2 || index===3) {
      const background = new Image()
      background.src = assetUrl(index===2?'salon.png':'roof.png')
    }
    if (index===2 || index===6) void loadModel('concept-car.glb').catch(()=>{})
    timer.current = setTimeout(actions[index],matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 410)
  }
  return <section onPointerMove={event=>{
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--pan',((event.clientX-rect.left)/rect.width-.5)*18+'px')
  }} className={'penthouse screen-enter'+(destination!==undefined?' leaving':'')+(shooting?' shooting':'')}>
    <div className="suite" style={{backgroundImage:'url('+assetUrl('penthouse.png')+')',transformOrigin:target?target[1]+'% '+target[2]+'%':'center'}}/>
    <div className="sparkle"/>
    <button disabled={shooting} className="host" aria-label="Choose character" onClick={()=>travel(7)} style={{left:target?50+(target[1]-50)*.23+'%':focus!==undefined?50+(destinations[focus][1]-50)*.09+'%':'50%'}}>
      <Illustration avatar={avatar} outfit={outfit}/>
    </button>
    {!shooting && destinations.map(([name,left,top],index)=><button key={name} className="destination" onPointerEnter={()=>setFocus(index)} onPointerLeave={()=>setFocus(undefined)} style={{left:'clamp(100px, '+left+'%, calc(100% - 100px))',top:top+'%'}} onClick={()=>travel(index)}>
      <b>{index===4?'♛':'◇'}</b> {name}
    </button>)}
    {shooting ? <>
      <div className="photo-reaction" key={reaction.frame}><Portrait avatar={avatar} expression={reaction.expression}/></div>
      <PhotoCall close={()=>{setShooting(false);setReaction({expression:0,frame:0})}} react={expression=>setReaction(previous=>({expression,frame:previous.frame+1}))}/>
    </> : <div className="concierge"><span className="eyebrow">LUMIÈRE · PENTHOUSE 01</span><button className="start-shoot" onClick={()=>setShooting(true)}>◎ Photo Call</button><button onClick={()=>travel(7)}>Change character ↗</button><button className="primary" onClick={()=>travel(6)}>Own the night ↗</button></div>}
  </section>
}
