import { motion, strikeExtension } from './motion'
import { Mood, express } from './emotion'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { assetUrl, dressCharacter, instantiate, loadEnvironment, loadModel, paintVehicle, type ModelInstance } from './assets'
import type { Look } from '../../../shared/model'
import './presentation.css'

export const GraphicsQuality = createContext<'high' | 'low'>('high')
type Props = { kind: 'car' | 'character' | 'hero'; look?: Look; color?: string; variant?: number; rims?:number; className?: string; interactive?: boolean; beauty?:boolean }

export default function Studio({ kind, look, color = '#b52f45', variant = 0, rims=0, className = '', interactive = false, beauty=false }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const active = useRef<ModelInstance[]>([])
  const props = useRef({ look, color, variant, rims })
  props.current = { look, color, variant, rims }
  const feeling = useContext(Mood)
  const mood = useRef(feeling)
  mood.current = feeling
  const quality = useContext(GraphicsQuality)
  const [status, setStatus] = useState('Loading authored 3D assets…')
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [closeup, setCloseup] = useState(beauty)
  useEffect(()=>setCloseup(beauty),[beauty])
  const inspect=useRef<(side:number)=>void>(()=>{})
  const [stance,setStance]=useState(false)
  const training=useRef(false)
  training.current=stance && !closeup
  const cameraMode = useRef(false)
  cameraMode.current = closeup
  useEffect(() => {
    let disposed = false
    let renderer: THREE.WebGLRenderer | undefined
    let controls: OrbitControls | undefined
    let observer: ResizeObserver | undefined
    let environment: THREE.WebGLRenderTarget | undefined
    let floor: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial | THREE.ShadowMaterial> | undefined
    const ownedTextures: THREE.Texture[] = []
    const instances: ModelInstance[] = []
    setStatus('Loading authored 3D assets…')
    setFailed(false)
    async function build() {
      const files = kind === 'car' ? ['concept-car.glb'] : kind === 'hero' ? ['snow.glb', 'rain.glb', 'concept-car.glb'] : [look?.avatar === 1 ? 'rain.glb' : 'snow.glb']
      const [assets, lighting, floorColor, floorNormal] = await Promise.all([
        Promise.all(files.map(loadModel)), loadEnvironment('studio'),
        new THREE.TextureLoader().loadAsync(assetUrl('marble_01-color.jpg')),
        new THREE.TextureLoader().loadAsync(assetUrl('marble_01-normal.jpg'))
      ])
      ownedTextures.push(floorColor, floorNormal)
      if (disposed || !host.current) { ownedTextures.forEach(texture => texture.dispose()); return }
      renderer = new THREE.WebGLRenderer({ antialias: quality === 'high', alpha: true, powerPreference: quality === 'high' ? 'high-performance' : 'low-power' })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality === 'high' ? 2 : 1))
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 0.87
      renderer.shadowMap.enabled = true
      renderer.shadowMap.type = THREE.PCFSoftShadowMap
      renderer.setClearColor(0x090912, 0)
      renderer.domElement.setAttribute('aria-label', kind === 'car' ? 'Interactive detailed 3D concept car' : 'Rigged 3D character presentation')
      host.current.appendChild(renderer.domElement)
      const scene = new THREE.Scene()
      const generator = new THREE.PMREMGenerator(renderer)
      environment = generator.fromEquirectangular(lighting)
      generator.dispose()
      scene.environment = environment.texture
      scene.environmentIntensity = kind === 'character' ? 0.7 : 0.45
      const camera = new THREE.PerspectiveCamera(kind === 'car' ? 35 : 31, 1, 0.05, 100)
      camera.position.set(kind === 'car' ? 5.8 : kind === 'hero' ? 0 : 0.35, kind === 'car' ? 1.95 : 1.35, kind === 'car' ? 4.1 : kind === 'hero' ? 5.1 : 4.6)
      const target = new THREE.Vector3(0, kind === 'car' ? 0.65 : .89, 0)
      camera.lookAt(target)
      controls = new OrbitControls(camera, renderer.domElement)
      controls.target.copy(target)
      inspect.current=(side)=>{
        if(!controls)return
        controls.autoRotate=false
        camera.position.set(.01,1.52,side*7)
        controls.update()
      }
      controls.enabled = interactive
      controls.enablePan = false
      controls.enableDamping = true
      controls.minDistance = kind === 'car' ? 4 : 1.2
      controls.maxDistance = kind === 'car' ? 13 : 6
      controls.minPolarAngle = Math.PI * 0.25
      controls.maxPolarAngle = Math.PI * 0.51
      controls.autoRotate = kind === 'car' && !matchMedia('(prefers-reduced-motion: reduce)').matches
      controls.addEventListener('start',()=>{ if(controls) controls.autoRotate=false })
      let dirty = true
      controls.addEventListener('change', () => { dirty = true })
      controls.autoRotateSpeed = 0.35
      const key = new THREE.DirectionalLight('#fff1e5', kind === 'character' ? 3.4 : 2.3)
      key.position.set(3, 6, 5)
      key.castShadow = true
      key.shadow.mapSize.setScalar(quality === 'high' ? 1024 : 512)
      Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.1, far: 30 })
      key.shadow.normalBias = 0.025
      key.shadow.bias = -0.0001
      scene.add(key)
      const rim = new THREE.DirectionalLight('#ed74b9', 2.8)
      rim.position.set(-4, 3, -4)
      scene.add(rim, new THREE.HemisphereLight('#d6e7ff', '#251722', 1.1))
      const fill = new THREE.DirectionalLight('#95c7ff', 1.5)
      fill.position.set(-4, 2, 4)
      scene.add(fill)
      floorColor.colorSpace = THREE.SRGBColorSpace
      for (const texture of ownedTextures) { texture.wrapS = texture.wrapT = THREE.RepeatWrapping; texture.repeat.set(5, 5); texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()) }
      floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ map: floorColor, normalMap: floorNormal, color: '#35333e', roughness: 0.27, metalness: 0.28, transparent: true, opacity: kind === 'hero' ? 0.25 : 0.5 }))
      floor.rotation.x = -Math.PI / 2
      floor.position.y = -0.015
      floor.receiveShadow = true
      if(kind==='car'){
        floor.material.dispose()
        floor.material=new THREE.ShadowMaterial({opacity:.54})
      }
      scene.add(floor)
      assets.forEach((asset, index) => {
        const vehicle = files[index] === 'concept-car.glb'
        const instance = instantiate(asset, vehicle ? 1.4 : 1.85)
        instance.root.userData.vehicle = vehicle
        instance.root.userData.avatar = files[index] === 'rain.glb' ? 1 : 0
        if (vehicle) {
          paintVehicle(instance, props.current.color, props.current.variant,props.current.rims)
          instance.root.rotation.y = kind === 'hero' ? -1.12 : 0
          if (kind === 'hero') instance.root.position.set(0, 0, -2.8)
        } else {
          if (props.current.look) dressCharacter(instance, { ...props.current.look, avatar: instance.root.userData.avatar })
          instance.root.rotation.y = kind === 'hero' ? 0.1 : -0.1
          if (kind === 'hero') instance.root.position.set(index === 0 ? -.54 : .49, 0, .7)
        }
        instances.push(instance)
        scene.add(instance.root)
      })
      active.current = instances
      const resize = () => {
        if (!host.current || !renderer) return
        const { width, height } = host.current.getBoundingClientRect()
        if (!width || !height) return
        dirty = true
        renderer.setSize(width, height, false)
        camera.aspect = width / height
        camera.updateProjectionMatrix()
      }
      observer = new ResizeObserver(resize)
      observer.observe(host.current)
      resize()
      const runway = host.current.closest('.fashion-screen')
      const walk=kind==="character"?motion(instances[0]):undefined
      let walkStart = 0
      let lastDraw = 0
      let previous = performance.now()
      let zoomTime=0
      let previousCloseup = false
      renderer.setAnimationLoop(now => {
        const delta = Math.min((now - previous) / 1000, 0.05)
        previous = now
        if (document.hidden || disposed) return
        if (!dirty && now - lastDraw < 1000 / (quality === 'high' ? 30 : 20)) return
        for (const instance of instances) {
          if (instance.root.userData.vehicle) {
            for (const material of instance.materials) {
              if (material.name === 'Headlight') material.emissiveIntensity = 2.6 + .55*Math.sin(now*.002)
            }
            continue
          }
          const sway = Math.sin(now*.001 + instance.root.userData.avatar)
          instance.root.rotation.y = (kind === 'hero' ? .1 : -.1) + sway*.095
          if(training.current && walk){
            const phase=now*.001%3
            const jab=strikeExtension((phase-.65)*.65)
            const kick=strikeExtension((phase-1.6)*.55)
            walk(0,0,0,true,phase<.5||phase>2.35,jab,kick)
            instance.root.rotation.y+=.55+.15*jab-.22*kick
          } else if (runway?.classList.contains('revealing')) {
            walkStart ||= now
            const progress = Math.min(1,(now-walkStart)/1800)
            instance.root.position.z = -.9+Math.min(progress/.73,1)*1.12
            walk?.(progress*16,Math.min(1,(1-progress)*5))
            instance.root.rotation.y += .7*Math.sin(Math.max(0,progress-.73)*12)
          } else if(walk) {
            walk(0,0)
          }
          express(instance,training.current?'Determined':mood.current,now/1000,training.current||!!runway)
        }
        if (cameraMode.current !== previousCloseup && kind === 'character') {
          previousCloseup = cameraMode.current
          zoomTime=now+550
        }
        if(now<zoomTime){
          controls!.target.lerp(new THREE.Vector3(0,previousCloseup?1.63:.89,0),.31)
          camera.position.lerp(new THREE.Vector3(.12,previousCloseup?1.65:1.35,previousCloseup?1.28:4.6),.31)
        }
        instances.forEach(instance => instance.mixer.update(delta))
        controls!.update(delta)
        if (kind !== 'car' || dirty || previous - lastDraw > 500) {
          renderer!.render(scene, camera)
          lastDraw = previous
          dirty = false
        }
      })
      setStatus('')
    }
    void build().catch(error => {
      if (disposed) return
      console.error('3D presentation failed', error)
      setFailed(true)
      setStatus('3D assets could not load. No substitute artwork is shown.')
    })
    return () => {
      disposed = true
      active.current = []
      observer?.disconnect()
      controls?.dispose()
      renderer?.setAnimationLoop(null)
      instances.forEach(instance => instance.dispose())
      floor?.geometry.dispose()
      floor?.material.dispose()
      ownedTextures.forEach(texture => texture.dispose())
      environment?.dispose()
      renderer?.dispose()
      renderer?.forceContextLoss()
      renderer?.domElement.remove()
    }
  }, [kind, look?.avatar, quality, interactive, attempt])
  useEffect(() => {
    for (const model of active.current) {
      if (model.root.userData.vehicle) paintVehicle(model, color, variant, rims)
      else if (look) dressCharacter(model, { ...look, avatar: model.root.userData.avatar })
    }
  }, [look, color, variant, rims])
  return <div className={`studio-view studio-${kind} ${className}`} data-renderer="three" data-asset-state={failed ? 'error' : status ? 'loading' : 'ready'}>
    <div className="studio-canvas" ref={host}/>
    {status && <div className="asset-status" role="status"><span className={failed ? '' : 'asset-spinner'}/><span>{status}</span>{failed && interactive && <button onClick={() => setAttempt(value => value + 1)}>Retry loading</button>}</div>}
    {!status && interactive && <div className="studio-controls"><span>DRAG TO ROTATE · SCROLL TO ZOOM</span>{kind==='car' && <><button onClick={()=>inspect.current(1)}>Front</button><button onClick={()=>inspect.current(-1)}>Rear</button></>}{kind==='character' && !closeup && <button aria-pressed={stance} onClick={()=>setStance(v=>!v)}>{stance?'Relax':'Combat preview'}</button>}{kind === 'character' && <button onClick={() => setCloseup(value => !value)}>{closeup ? 'Full look' : 'Face detail'} ↗</button>}</div>}
  </div>
}
