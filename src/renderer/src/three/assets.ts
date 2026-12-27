import * as THREE from 'three'
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js'
import { outfits, type Look } from '../../../shared/model'

export const assetUrl = (name: string) => `${import.meta.env.BASE_URL}assets/${name}`
const models = new Map<string, Promise<GLTF>>()
const environments = new Map<string, Promise<THREE.DataTexture>>()

export function loadModel(name: string) {
  let pending = models.get(name)
  if (!pending) {
    pending = new GLTFLoader().loadAsync(assetUrl(name)).catch(error => { models.delete(name); throw error })
    models.set(name, pending)
  }
  return pending
}

export function loadEnvironment(name: 'studio' | 'city') {
  let pending = environments.get(name)
  if (!pending) {
    pending = new RGBELoader().loadAsync(assetUrl(`${name}.hdr`)).then(texture => {
      texture.mapping = THREE.EquirectangularReflectionMapping
      return texture
    }).catch(error => { environments.delete(name); throw error })
    environments.set(name, pending)
  }
  return pending
}

export type ModelInstance = {
  root: THREE.Group
  source: THREE.Object3D
  mixer: THREE.AnimationMixer
  materials: THREE.MeshStandardMaterial[]
  dispose(): void
}

// Small repeating twill height field shared across all fabric materials.
const cloth = new THREE.DataTexture(Uint8Array.from({length:64},(_,i)=>{
  const x=i%8, y=i>>3
  return Math.round(128+74*Math.sin((x+y)*Math.PI/2)+40*Math.cos((x-y)*Math.PI))
}),8,8,THREE.RedFormat)
cloth.wrapS=cloth.wrapT=THREE.RepeatWrapping
cloth.repeat.set(86,86)
cloth.generateMipmaps=true
cloth.magFilter=THREE.LinearFilter
cloth.minFilter=THREE.LinearMipmapLinearFilter
cloth.needsUpdate=true

export function instantiate(asset: GLTF, height?: number): ModelInstance {
  const source = clone(asset.scene)
  const materials: THREE.MeshStandardMaterial[] = []
  const unique = new Map<THREE.Material, THREE.Material>()
  source.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return
    object.castShadow = true
    object.receiveShadow = true
    const copy = (original: THREE.Material) => {
      if (!unique.has(original)) {
        const material = original.clone()
        unique.set(original, material)
        if (material instanceof THREE.MeshStandardMaterial) materials.push(material)
      }
      return unique.get(original)!
    }
    object.material = Array.isArray(object.material) ? object.material.map(copy) : copy(object.material)
  })
  const root = new THREE.Group()
  root.add(source)
  root.updateMatrixWorld(true)
  const bounds = new THREE.Box3().setFromObject(source)
  const size = bounds.getSize(new THREE.Vector3())
  if (height && size.y > 0) source.scale.multiplyScalar(height / size.y)
  root.updateMatrixWorld(true)
  bounds.setFromObject(source)
  const center = bounds.getCenter(new THREE.Vector3())
  source.position.sub(new THREE.Vector3(center.x, bounds.min.y, center.z))
  const rig = source.getObjectByName('RIG-Snow') || source.getObjectByName('RIG-rain')
  if (rig) {
    const rain = rig.name === 'RIG-rain'
    // Snow exports the finger roots alongside the arm. Parent them to the
    // moving wrist before lowering the shoulders from the authored T pose.
    if (!rain) for (const side of ['L','R']) {
      const wrist = rig.getObjectByName('DEF-Wrist'+side)!
      for (const bone of [...rig.children]) {
        if (bone.name.startsWith('DEF-Finger_') && bone.name.endsWith(side)) wrist.attach(bone)
      }
    }
    const head = new THREE.Group()
    head.name = 'Portrait'
    head.position.y = rain ? 1.32 : 1.44
    rig.add(head)
    for (const bone of [...rig.children]) {
      if (bone instanceof THREE.Bone && bone.position.y > head.position.y && Math.abs(bone.position.x)<.2) head.attach(bone)
    }
    for (const side of [-1,1]) {
      const arm = new THREE.Group()
      arm.position.set(side*(rain ? .115 : .19), rain ? 1.25 : 1.36, 0)
      arm.name = side > 0 ? 'LeftSleeve' : 'RightSleeve'
      rig.add(arm)
      for (const bone of [...rig.children]) {
        if (!(bone instanceof THREE.Bone)) continue
        if (side*bone.position.x > Math.abs(arm.position.x)-.012 && Math.abs(bone.position.y-arm.position.y)<.145 && !/Shoulder|Hair|Scarf|Ear/.test(bone.name)) arm.attach(bone)
      }
      if(side>0){
        const mount = new THREE.Group()
        mount.name = 'WatchMount'
        mount.position.set(rain?.506:.68,rain?1.23:1.35,.05)
        rig.add(mount)
        rig.getObjectByName(rain?'DEF-HandL':'DEF-WristL')!.attach(mount)
      }
      arm.rotation.z = -side*(rain ? 1.28 : 1.32)
      arm.rotation.x = -.11
    }
    source.traverse(part => {
      if (part instanceof THREE.SkinnedMesh) {
        part.frustumCulled = false
        part.material.vertexColors = false
        const surface = part.material as THREE.MeshStandardMaterial
        if(surface.map) surface.map.anisotropy=4
        if(/skin|body/.test(surface.name)) surface.roughness=.58
        if(/hair/.test(surface.name)) surface.roughness=.37
        if(/\.eyes|eye_?dot/.test(surface.name)) {
          surface.roughness=.16
          surface.envMapIntensity=1.4
        }
        if(/shirt|\.top|jeans|pants|scarf/.test(surface.name)){
          surface.roughness=.84
          if(part.geometry.attributes.uv) {
            surface.bumpMap=cloth
            surface.bumpScale=.0006
          }
        }
      }
    })
  }
  const mixer = new THREE.AnimationMixer(source)
  const idle = asset.animations.find(clip => /idle/i.test(clip.name)) || asset.animations[0]
  if (idle) mixer.clipAction(idle).play()
  return { root, source, mixer, materials, dispose() {
    mixer.stopAllAction()
    mixer.uncacheRoot(source)
    unique.forEach(material => material.dispose())
    source.traverse(object => { if (object instanceof THREE.SkinnedMesh) object.skeleton.dispose() })
    root.removeFromParent()
  } }
}

export function paintVehicle(model: ModelInstance, color: string, variant: number, rims=0) {
  for (const material of model.materials) {
    if (/^Rim/.test(material.name)) material.color.set(['#d7dce0','#343442','#deae58'][rims])
    if (/^Paint 1/.test(material.name)) {
      material.color.set(color)
      material.metalness = variant === 2 ? 0.65 : 0.9
      material.roughness = variant === 1 ? 0.28 : 0.21
      if (material instanceof THREE.MeshPhysicalMaterial) { material.clearcoat = 1; material.clearcoatRoughness = 0.09 }
    }
    if (/Headlight/.test(material.name)) { material.emissive.set('#c6e6ff'); material.emissiveIntensity = 3 }
    if (/Brakelight/.test(material.name)) { material.emissive.set('#ff173b'); material.emissiveIntensity = 2 }
  }
}

export function dressCharacter(model: ModelInstance, look: Look) {
  const outfit = outfits[look.outfit]
  for (const material of model.materials) {
    const label = material.name
    if (/jeans|pants/.test(label)) material.color.set(['#ffffff','#423947','#b67493'][look.denim??0])
    if (/shirt|\.top/.test(label)) material.color.set(look.jacket ? outfit.color : outfit.accent)
    if (/scarf|laces|metal/.test(label)) material.color.set(outfit.accent)
    if (/skin|body/.test(label)) material.color.set(['#ffddc6','#ffffff','#c6937d','#885e52'][look.skin])
    if (/shoe/.test(label)) material.color.set(['#eee7da','#ac274e','#232032'][look.shoes])
    if (/hair/.test(label)) material.color.set(['#eee4df','#b99076','#d995ad','#ffcf82'][look.hair])
    if (/brow|lash/.test(label)) material.color.set(['#462d29','#311918','#180d14'][look.styling])
  }
  const rig = model.source.getObjectByName('RIG-Snow') || model.source.getObjectByName('RIG-rain')
  model.root.userData.accessory = look.accessory
  if (rig && (look.accessory === 1 || look.accessory === 3)) {
    const frames = look.accessory === 1
    const file = frames ? 'round_spectacles' : 'digital_wrist_watch'
    const rain = rig.name === 'RIG-rain'
    void loadModel(file + '/model.gltf').then(asset => {
      if (model.root.userData.accessory !== look.accessory || rig.getObjectByName(file)) return
      const item = asset.scene.clone()
      item.name = file
      item.scale.setScalar(frames ? 1.4 : 1.12)
      if(frames) item.position.set(0,rain?.153:.18,.157)
      rig.getObjectByName(frames?'Portrait':'WatchMount')!.add(item)
    }).catch(error => console.error('Accessory unavailable',error))
  }
  model.source.traverse(node=>{
    if (node.name === 'round_spectacles') node.visible = look.accessory === 1
    if (node.name === 'digital_wrist_watch') node.visible = look.accessory === 3
    if (/hair_ponytail|hairband/.test(node.name)) node.visible = look.hair !== 1
    if (/hair_strand/.test(node.name)) node.visible = look.hair !== 3
    if (/GEO-rain-scarf/.test(node.name)) node.visible = look.jacket || look.accessory === 2
  })
}
