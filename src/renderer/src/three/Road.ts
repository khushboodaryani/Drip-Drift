import type { Emotion } from '../../../shared/crown'
import * as THREE from 'three'
import { paints, type Save } from '../../../shared/model'
import { assetUrl, loadEnvironment, loadModel, instantiate, paintVehicle } from './assets'

type Item = { rival?:string; lane: number; depth: number; coin: boolean; passed: boolean; color: number }

export async function road(save: Save) {
  const high = save.settings.quality === 'high'
  const [car, city, facade, faces, asphalt, normal] = await Promise.all([
    loadModel('concept-car.glb'), loadEnvironment('city'), loadModel('modular_urban_apartments_facade/model.gltf'),
    new THREE.ImageLoader().loadAsync(assetUrl('faces.png')),
    ...(['color', 'normal'] as const).map(channel => new THREE.TextureLoader().loadAsync(assetUrl('asphalt_02-' + channel + '.jpg')))
  ] as const)
  const renderer = new THREE.WebGLRenderer({ antialias: high })
  renderer.setSize(high ? 1280 : 960, high ? 720 : 540, false)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.shadowMap.enabled = high
  const scene = new THREE.Scene()
  scene.environment = scene.background = city
  scene.backgroundRotation.y = Math.PI / 2
  scene.backgroundIntensity = .34
  scene.environmentIntensity = .28
  scene.fog = new THREE.FogExp2(0x362549, 0.018)
  const camera = new THREE.PerspectiveCamera(54, 16 / 9, 0.1, 160)
  const key = new THREE.DirectionalLight(0xbedaff, 2)
  key.position.set(3, 8, -4)
  key.castShadow = high
  key.shadow.normalBias = 0.035
  key.shadow.mapSize.set(1024,1024)
  scene.add(key, new THREE.HemisphereLight(0xa4baff, 0xff6699, 1.1))
  const glow = new THREE.PointLight(0x60bfff, 0, 6)
  scene.add(glow)
  asphalt.colorSpace = THREE.SRGBColorSpace
  for (const texture of [asphalt, normal]) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(4, 24)
    texture.anisotropy = 4
  }
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(20,120), new THREE.MeshStandardMaterial({map:asphalt, normalMap:normal, color:0x777184,roughness:0.47}))
  ground.rotation.x = -Math.PI / 2
  ground.position.z = -50
  ground.receiveShadow = true
  scene.add(ground)
  const street = new THREE.Group()
  scene.add(street)
  const lines = new THREE.BufferGeometry()
  const points: number[] = []
  for (const lane of [-9,-3,3,9]) for (let start = -110; start < 10; start += 6) points.push(lane,.025,start,lane,.025,start+3)
  lines.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
  const paint = new THREE.LineBasicMaterial({color:0xffdfc4})
  street.add(new THREE.LineSegments(lines,paint))
  const windows = new THREE.Group()
  for (const name of ['wall_window_centered_large_01','window_centered_large_01','cornice_standard_standard_01','wall_pier_standard_01']) windows.add(facade.scene.getObjectByName(name)!.clone())
  const blocks: THREE.InstancedMesh[] = []
  windows.traverse(part => {
    if (!(part instanceof THREE.Mesh)) return
    const block = new THREE.InstancedMesh(part.geometry,part.material,240)
    const pose = new THREE.Object3D()
    let count = 0
    for (const side of [-1,1]) for(let row=0;row<6;row++) for(let column=0;column<20;column++){
      pose.rotation.y = -side*Math.PI/2
      pose.position.set(side*9.8,row*4,9-column*6)
      pose.scale.set(2,4/3,1)
      pose.updateMatrix()
      block.setMatrixAt(count++,pose.matrix)
    }
    street.add(block)
    blocks.push(block)
  })
  for(const side of [-1,1]) for(let index=0;index<2;index++){
    const lamp = new THREE.PointLight(side<0?0xff2388:0x308aff,110,14)
    lamp.position.set(side*8,2,4-index*15)
    street.add(lamp)
  }
  function raceVehicle() {
    const vehicle = instantiate(car,1.32)
    vehicle.source.traverse(part => {
      if (part instanceof THREE.Mesh && /^(Interior|Engine)/.test(part.name)) {
        part.layers.disable(0)
        part.castShadow = false
      }
    })
    for (const material of vehicle.materials) {
      if (material instanceof THREE.MeshPhysicalMaterial && material.transmission > 0) {
        material.transmission = 0
        material.color.set('#152338')
        material.metalness = .65
        material.roughness = .17
      }
    }
    return vehicle
  }
  const driver = raceVehicle()
  let lastTime = 0
  let yaw = 0
  let roll = 0
  paintVehicle(driver, paints[save.paint],save.car,save.rims)
  scene.add(driver.root)
  const traffic = new Map<number,ReturnType<typeof instantiate>[]>()
  const overlay = document.createElement('canvas')
  overlay.width = 1280
  overlay.height = 720
  const effects = overlay.getContext('2d')!
  const tile = faces.width / 4
  const screen = (lane:number,height:number,depth:number) => {
    const point = new THREE.Vector3(lane,height,depth).project(camera)
    return [(point.x+1)*640,(1-point.y)*360]
  }
  return {canvas:renderer.domElement, overlay,
    render(items:Item[], lateral:number, distance:number, speed:number, steering:number, boost:boolean, time:number, hit:number, mood:Emotion){
      const center = lateral*6
      driver.root.position.x = center
      const dt = Math.max(0.001, time - lastTime)
      lastTime = time
      yaw = THREE.MathUtils.damp(yaw, steering * .14, 18, dt)
      roll = THREE.MathUtils.damp(roll, steering * .05, 14, dt)
      driver.root.rotation.y = Math.PI - yaw
      driver.root.rotation.z = roll
      driver.root.visible = !hit || !!(Math.floor(time*14)%2)
      camera.position.set(center*.72,4.05,9)
      camera.lookAt(center*.84,1,-6)
      camera.fov = THREE.MathUtils.damp(camera.fov,52+speed*.021+(boost?5:0),6,dt)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      street.position.z = distance*60%6
      asphalt.offset.y = normal.offset.y = distance*12%1
      glow.position.set(center,.55,2.5)
      glow.intensity = boost?32:0
      effects.clearRect(0,0,1280,720)
      const column = mood === 'Confident' ? 0 : mood === 'Surprised' ? 1 : 2
      {
        const radius = mood === 'Surprised' ? 53 : 44
        effects.save()
        effects.beginPath()
        effects.arc(87,200,radius,0,2*Math.PI)
        effects.strokeStyle = mood === 'Confident' ? '#e8c08c' : '#ff658b'
        effects.lineWidth = 5
        effects.stroke()
        effects.clip()
        effects.drawImage(faces,column*tile,save.look.avatar*faces.height/2,tile,faces.height/2,87-radius,200-radius,radius*2,radius*2)
        effects.restore()
      }
      if (mood === 'Nervous') {
        for (let index=0;index<8;index++) {
          const age = (time*1.5+index/8)%1
          const [left,top] = screen(center+.72+age*.48,.85+age,1.8+age*2)
          const size = 12+age*48
          const plume = effects.createRadialGradient(left,top,0,left,top,size)
          plume.addColorStop(0,'rgba(206,194,202,'+(.42*(1-age))+')')
          plume.addColorStop(1,'transparent')
          effects.fillStyle = plume
          effects.fillRect(left-size,top-size,size*2,size*2)
        }
      }
      traffic.forEach(pool=>pool.forEach(vehicle=>vehicle.root.visible=false))
      for(const item of items){
        const depth = (item.depth-.83)*60
        if(depth>6) continue
        if(item.coin){
          if(item.passed) continue
          const [left,top] = screen(item.lane*6,1.25,depth)
          effects.font = 'bold '+(560/(8-depth))+'px Georgia'
          effects.fillStyle = '#ffdb75'
          effects.textAlign = 'center'
          effects.fillText('◈',left,top)
          continue
        }
        if (item.rival && !item.passed) {
          const [left,top] = screen(item.lane*6,1.95,depth)
          effects.fillStyle='#ffe7ac'
          effects.textAlign='center'
          effects.font='bold 17px Arial'
          effects.fillText(item.rival.toUpperCase()+'  ▾',left,top)
        }
        const pool = traffic.get(item.color) || []
        let vehicle = pool.find(entry=>!entry.root.visible)
        if(!vehicle){
          vehicle = raceVehicle()
          paintVehicle(vehicle,'#'+item.color.toString(16),0)
          vehicle.root.rotation.y=Math.PI
          pool.push(vehicle)
          traffic.set(item.color,pool)
          scene.add(vehicle.root)
        }
        vehicle.root.visible=true
        vehicle.root.position.set(item.lane*6,0,depth)
      }
      if(boost || (steering && speed>120)) for(const side of [-1,1]){
        const [left,top] = screen(center+side*.92,.32,2.25)
        const radius = boost?65:86+14*Math.sin(time*20)
        const mist = effects.createRadialGradient(left,top,0,left,top,radius)
        mist.addColorStop(0,boost?'#aaffff':'#dfdcff66')
        mist.addColorStop(.4,boost?'#127aff99':'#ccddee33')
        mist.addColorStop(1,'transparent')
        effects.fillStyle=mist
        effects.fillRect(left-radius,top-radius,2*radius,2*radius)
      }
      if(hit>.92) camera.position.x += Math.sin(time*140)*.09
      renderer.render(scene,camera)
    },
    dispose(){
      driver.dispose()
      traffic.forEach(pool=>pool.forEach(vehicle=>vehicle.dispose()))
      blocks.forEach(block=>block.dispose())
      for(const resource of [lines,paint,ground.geometry,ground.material,asphalt,normal,key.shadow,renderer]) resource.dispose()
      renderer.domElement.remove()
      overlay.remove()
    }
  }
}
