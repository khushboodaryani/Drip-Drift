import type { Look } from '../../shared/model'
import Studio from './three/Studio'
import { assetUrl } from './three/assets'

export function Car({ color = '#b52f45', variant = 0, rims=0, className = '' }: { color?: string; variant?: number; rims?:number; className?: string }) {
  return <Studio kind="car" rims={rims} color={color} variant={variant} className={`car-art ${className}`} interactive={!className.includes('hero')}/>
}

export function Character({ look, interactive = false, beauty=false }: { look: Look; interactive?: boolean; beauty?:boolean }) {
  return <Studio kind="character" beauty={beauty} look={look} className="character" interactive={interactive}/>
}

export function City() {
  return <div className="city photographic-city" aria-hidden="true" style={{backgroundImage: 'url(' + assetUrl('city.jpg') + ')'}}/>
}
