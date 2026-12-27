import Phaser from 'phaser'
import * as T from 'three'
import type { Save } from '../../../shared/model'
import { dressCharacter, instantiate, loadModel } from '../three/assets'
import { motion } from '../three/motion'
import { express } from '../three/emotion'
import { sound } from '../audio'

export const stops = [
  ['Dressing room',102,476],['Beauty studio',257,525],['Luxury garage',1180,520],
  ['Battleground',1040,605],['The Midnight Crown',473,482],['Trophy collection',1080,465],
  ['Night run',809,611],['Change character',355,611],['Sit down',858,465]
] as const
export async function prepare(save:Save) {
  const asset = await loadModel(save.look.avatar?'rain.glb':'snow.glb')
  return (host:HTMLDivElement,enter:(i:number)=>void,near:(i:number)=>void)=>{
    const actor = instantiate(asset,1.85)
    dressCharacter(actor,save.look)
    const pose = motion(actor)
    const high = save.settings.quality==='high'
    const renderer = new T.WebGLRenderer({alpha:true,antialias:high})
    renderer.setSize(high?440:260,high?880:520,false)
    const canvas = renderer.domElement
    canvas.className = 'walker'
    host.append(canvas)
    const stage = new T.Scene()
    const camera = new T.OrthographicCamera(-.55,.55,1.98,-.22,.1,15)
    camera.position.z = 5
    const key = new T.DirectionalLight(0xffe6d6,3.8)
    key.position.set(-3,5,4)
    const rim = new T.DirectionalLight(0xffb761,3)
    rim.position.set(3,2,-2)
    stage.add(actor.root,key,rim,new T.HemisphereLight(0xfff5f2,0xe0d6ff,2.1))
    let x=640,y=570,angle=0,stride=0,seat=0,weight=0,clock=0,closest=-1
    let goal:{x:number;y:number;stop:number}|undefined
    let sitting=false,paused=false,disposed=false
    const keys = new Set<string>()
    function go(i:number) {
      if(paused) return
      sitting=false
      goal={x:stops[i][1],y:stops[i][2],stop:i}
    }
    function interact(i:number){
      if(i===8) sitting=!sitting
      else if(i>=0){paused=true;enter(i)}
    }
    function keyboard(e:KeyboardEvent){
      if(e.type==='keyup'){keys.delete(e.code);return}
      if(paused||e.ctrlKey||e.metaKey||e.altKey||e.repeat) return
      if(e.code==='KeyE') interact(closest)
      if(e.code.startsWith('Arrow')) e.preventDefault()
      keys.add(e.code)
    }
    function blur(){keys.clear();goal=undefined}
    class Room extends Phaser.Scene {
      ink!:Phaser.GameObjects.Graphics
      create(){
        this.ink=this.add.graphics()
        this.input.on('pointerdown',(p:Phaser.Input.Pointer)=>{
          if(paused)return
          const i=stops.findIndex(([,sx,sy])=>Math.hypot(p.x-sx,p.y-sy)<42)
          if(i>=0) return go(i)
          sitting=false
          goal={x:Phaser.Math.Clamp(p.x,92,1188),y:Phaser.Math.Clamp(p.y,465,615),stop:-1}
        })
      }
      update(_:number,delta:number){
        if(paused||disposed||document.hidden)return
        const dt=Math.min(.05,delta/1000)
        clock+=dt
        const down=(a:string,b:string)=>Number(keys.has(a)||keys.has(b))
        let dx=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')
        let dy=down('KeyS','ArrowDown')-down('KeyW','ArrowUp')
        const speed=down('ShiftLeft','ShiftRight')?385:226
        if(dx||dy){goal=undefined;sitting=false}
        else if(goal){
          dx=goal.x-x;dy=(goal.y-y)*2
          if(Math.hypot(dx,dy)<=speed*dt){
            x=goal.x;y=goal.y
            const i=goal.stop
            goal=undefined;dx=dy=0
            interact(i)
          }
        }
        seat=T.MathUtils.damp(seat,Number(sitting),8,dt)
        const length=Math.hypot(dx,dy)||1
        const ox=x,oy=y
        if(seat<.1){
          x=Phaser.Math.Clamp(x+speed*dt*dx/length,92,1188)
          y=Phaser.Math.Clamp(y+speed*dt*dy/length*.5,465,615)
        }
        const distance=Math.hypot(x-ox,(y-oy)*2)
        const size=324+(y-465)*.96
        const before=Math.floor(stride/Math.PI)
        stride+=distance*8.4/size
        if(Math.floor(stride/Math.PI)!==before) sound.step()
        weight=T.MathUtils.damp(weight,distance?1:0,14,dt)
        const facing=distance?Math.atan2(dx,dy):Math.sin(clock*.67)*.18
        angle+=Math.atan2(Math.sin(facing-angle),Math.cos(facing-angle))*(1-Math.exp(-12*dt))
        const i=stops.findIndex(([,sx,sy])=>Math.hypot(x-sx,(y-sy)*1.45)<77)
        if(i!==closest){closest=i;near(i)}
        express(actor,sitting?'Happy':distance?'Determined':i>=0?'Confident':'Neutral',clock)
        pose(stride,weight,seat)
        actor.root.rotation.y=angle
        actor.root.position.y=-seat*.42-.04*weight*Math.sin(stride)**2
        canvas.style.height=size/7.2+'%'
        canvas.style.left=x/12.8+'%'
        canvas.style.top=y/7.2+'%'
        const g=this.ink.clear()
        for(let j=1;j<=6;j++)g.fillStyle(0x140916,.105).fillEllipse(x,y,size*j*.065,6+j*5)
        stops.forEach(([,sx,sy],index)=>{
          const active=index===i||goal?.stop===index
          g.lineStyle(active?3:2,0xffdf98,active?1:.65).strokeEllipse(sx,sy,active?72:40,active?23:13)
          g.fillStyle(0xffefbe,1).fillCircle(sx,sy-13+3*Math.sin(clock*3+index),4)
        })
        if(high)for(let j=1;j<35;j++){
          const glow=.25+.22*Math.sin(clock*2+j)
          g.fillStyle(0xffde9f,glow).fillCircle((j*137+clock*5)%1280,(j*117-clock*3%400+400)%400,1.6)
        }
        renderer.render(stage,camera)
      }
    }
    const game=new Phaser.Game({type:Phaser.CANVAS,width:1280,height:720,parent:host,transparent:true,
      audio:{noAudio:true},input:{keyboard:false},scene:Room,fps:{target:high?60:30,forceSetTimeOut:!high}})
    window.addEventListener('keydown',keyboard)
    window.addEventListener('keyup',keyboard)
    window.addEventListener('blur',blur)
    return {go,pause(value:boolean){paused=value;if(value)blur()},interact(){interact(closest)},dispose(){
      disposed=true
      window.removeEventListener('keydown',keyboard)
      window.removeEventListener('keyup',keyboard)
      window.removeEventListener('blur',blur)
      game.destroy(true)
      actor.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove()
    }}
  }
}
