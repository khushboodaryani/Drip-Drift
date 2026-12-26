import type { Look } from '../../shared/model'
import Studio from './three/Studio'
import { assetUrl } from './three/assets'

export function Car({ color = '#b52f45', variant = 0, className = '' }: { color?: string; variant?: number; className?: string }) {
  return <Studio kind="car" color={color} variant={variant} className={`car-art ${className}`} interactive={!className.includes('hero')}/>
}

export function Character({ look, interactive = false }: { look: Look; interactive?: boolean }) {
  return <Studio kind="character" look={look} className="character" interactive={interactive}/>
}

export function City() {
  return <div className="city photographic-city" aria-hidden="true" style={{backgroundImage: 'url(' + assetUrl('city.jpg') + ')'}}/>
}
