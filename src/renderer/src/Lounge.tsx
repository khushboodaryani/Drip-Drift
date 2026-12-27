import { PhotoCall } from './PhotoCall'
import { useEffect, useRef, useState } from 'react'
import { assetUrl } from './three/assets'
import { sound } from './audio'
import './lounge.css'
import type { Save } from '../../shared/model'
import type { prepare } from './game/Penthouse'

export function Illustration({ avatar, outfit }: { avatar:number; outfit:number }) {
  if (avatar !== outfit || outfit > 1) return <div className="illustration" style={{backgroundImage:'url('+assetUrl('collections.png')+')',backgroundSize:'400% 200%',backgroundPosition:outfit*100/3+'% '+avatar*100+'%'}}/>
  return <div aria-label={avatar?'Nova':'Kai'} className="illustration" style={{backgroundImage:'url('+assetUrl('cast.png')+')',backgroundPosition:avatar?'right center':'left center'}}/>
}

export function Portrait({avatar, expression}:{avatar:number;expression:number}) {
  return <div className="portrait" style={{backgroundImage:'url('+assetUrl('faces.png')+')',backgroundPosition:expression*100/3+'% '+avatar*100+'%'}}/>
}


export function Lounge({save,actions}:{save:Save;actions:(()=>void)[]}) {
  const [shooting,setShooting]=useState(false)
  const [reaction,setReaction]=useState({expression:0,frame:0})
  const [near,setNear]=useState(-1)
  const [map,setMap]=useState(false)
  const [names,setNames]=useState<string[]>([])
  const [error,setError]=useState(false)
  const host=useRef<HTMLDivElement>(null)
  const room=useRef<ReturnType<Awaited<ReturnType<typeof prepare>>>|undefined>(undefined)
  const routes=useRef(actions)
  routes.current=actions
  useEffect(()=>{
    let active=true
    void import('./game/Penthouse').then(async ({prepare,stops})=>{
      const mount=await prepare(save)
      if(!active||!host.current)return
      room.current=mount(host.current,i=>routes.current[i](),setNear)
      setNames(stops.map(([label])=>label))
    }).catch(err=>{console.error(err);if(active)setError(true)})
    return ()=>{active=false;room.current?.dispose();room.current=undefined}
  },[save])
  useEffect(()=>room.current?.pause(shooting||map),[shooting,map,names])
  return <section className={'penthouse screen-enter'+(shooting?' shooting':'')}>
    <div className="suite" style={{backgroundImage:'url('+assetUrl('penthouse.png')+')'}}/>
    <div className="sparkle"/>
    <div ref={host} className="floor"/>
    {shooting ? <>
      <div className="photo-reaction" key={reaction.frame}><Portrait avatar={save.look.avatar} expression={reaction.expression}/></div>
      <PhotoCall close={()=>{setShooting(false);setReaction({expression:0,frame:0})}} react={expression=>setReaction(previous=>({expression,frame:previous.frame+1}))}/>
    </> : <>
      {map && <div className="directory">{names.map((name,i)=><button key={name} onClick={()=>{setMap(false);room.current?.pause(false);room.current?.go(i)}}>{name}</button>)}</div>}
      <div className="concierge">
        <button onClick={()=>setMap(!map)} disabled={!names.length}>{map?'Close':'⌖ Room map'}</button>
        {near>=0 ? <button className="gold" onClick={()=>room.current?.interact()}>E · {near===8?'Sit / Stand':names[near]}</button> :
        <span>{error?'Room unavailable · Use menu':names.length?'WASD · Shift to run · Tap a ring':'Entering Lumière…'}</span>}
        <button onClick={()=>setShooting(true)}>◎ Photo Call</button>
        <button className="primary" onClick={()=>actions[6]()}>Own the night ↗</button>
      </div>
    </>}
  </section>
}
