import { motion, strikeExtension } from './motion'
import { rivals } from '../../../shared/crown'
import { express } from './emotion'
import * as THREE from 'three'
import type { Save } from '../../../shared/model'
import { assetUrl, dressCharacter, instantiate, loadEnvironment, loadModel } from './assets'

export async function arena(save: Save, challenger = 0) {
  const [snow,rain,city,roof] = await Promise.all([
    loadModel('snow.glb'),loadModel('rain.glb'),loadEnvironment('city'),
    new THREE.TextureLoader().loadAsync(assetUrl('roof.png'))
  ])
  const high = save.settings.quality === 'high'
  const renderer = new THREE.WebGLRenderer({antialias:high})
  const width=high?Math.min(1920,Math.max(1280,window.innerWidth*window.devicePixelRatio)):960
  renderer.setSize(width,Math.round(width*9/16),false)
  renderer.shadowMap.enabled = high
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  const scene = new THREE.Scene()
  scene.environment = city
  scene.background = roof
  scene.backgroundRotation.y = Math.PI/2
  scene.backgroundIntensity = 1
  scene.environmentIntensity = .32
  const camera = new THREE.PerspectiveCamera(32,16/9,.1,100)
  camera.position.set(0,1.4,7.86)
  roof.colorSpace = THREE.SRGBColorSpace
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(24,12),new THREE.ShadowMaterial({opacity:.62}))
  deck.rotation.x = -Math.PI/2
  deck.receiveShadow = true
  scene.add(deck)
  const key = new THREE.DirectionalLight(0xffe8de,2.5)
  key.position.set(2,6,4)
  key.castShadow = high
  key.shadow.normalBias = .025
  const rim = new THREE.DirectionalLight(0xf24099,3)
  rim.position.set(-2,2,-4)
  const warning = new THREE.PointLight(0xff1647,0,3)
  scene.add(key,rim,warning,new THREE.HemisphereLight(0xe9efff,0x554476,1))
  const fighters = (save.look.avatar ? [rain,snow] : [snow,rain]).map((asset,index)=>{
    const actor = instantiate(asset,1.85)
    dressCharacter(actor,index?{...save.look,outfit:rivals[challenger].outfit,accessory:0,hair:challenger+1,jacket:true}:save.look)
    scene.add(actor.root)
    return {actor,pose:motion(actor),lastX:index?870:400,stride:0,weight:0}
  })
  let previousTime=0,phaseTime=0,lastPhase=0
  const previousHealth = [100,100]
  const hurtUntil = [0,0]
  return {canvas:renderer.domElement,
    render(player:number,rival:number,attack:number,kick:boolean,block:boolean,dodge:number,phase:number,time:number,health:number,enemyHealth:number){
      const facing = Math.sign(rival-player)||1
      const dt=Math.min(.05,time-previousTime)
      previousTime=time
      if(lastPhase!==phase){phaseTime=time;lastPhase=phase}
      fighters.forEach((fighter,index)=>{
        const {actor,pose}=fighter
        const x=index?rival:player
        const distance=Math.abs(x-fighter.lastX)
        fighter.lastX=x
        fighter.weight=THREE.MathUtils.damp(fighter.weight,distance>0?1:0,14,dt)
        fighter.stride+=distance*.031
        const current = index ? enemyHealth : health
        if (current < previousHealth[index]) hurtUntil[index] = time+.23
        previousHealth[index] = current
        const hurt = time < hurtUntil[index]
        const tired = (index ? enemyHealth : health) <= 24
        const mood = hurt ? "Hurt" : tired ? 'Exhausted' : index && phase === 1 ? 'Angry' : index && challenger === 1 ? 'Excited' : 'Confident'
        express(actor,mood,time,true)
        const direction = index?-facing:facing
        actor.root.position.x = ((index?rival:player)-640)/160
        actor.root.rotation.y = direction*1.23
        const strike=index ? phase===2?strikeExtension(time-phaseTime+.08):0 : strikeExtension(.26-attack)
        const guard=index?phase===3:block && attack<=0
        const evasive=index?phase===4:dodge>0
        const lean=hurt?-.24:evasive?.39:index&&phase===1?-.14:.06+strike*.16
        actor.root.rotation.order='YXZ'
        actor.root.rotation.x=lean
        actor.root.position.y=-.045-(evasive?.12:0)
        pose(fighter.stride,fighter.weight,0,true,guard,index||!kick?strike:0,!index&&kick?strike:0)
      })
      warning.position.set((rival-640)/160,1.45,.65)
      warning.intensity = phase===1?4:0
      rim.intensity = 2.6 + Math.sin(time*1.6)*.5
      renderer.render(scene,camera)
    },
    dispose(){
      fighters.forEach(({actor})=>actor.dispose())
      for(const resource of [roof,deck.material,deck.geometry,key.shadow,renderer]) resource.dispose()
      renderer.domElement.remove()
    }
  }
}
