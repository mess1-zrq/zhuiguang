import * as T from 'three'
import { canvasMap, paint } from './materials.js'
import { sequence } from './structure.js'
import { forecourtEnd, onPaving } from './grounds.js'

// The tactile strip and red pavers stop at the concrete drive.
function sidewalk(g,left,right,treeX,rand){
  const m=g.m, width=right-left, cols=Math.round(width/.34)
  const f=onPaving(g,0,104.75), depth=5.5*Math.hypot(1,.05)
  const map=canvasMap(cols*32,512,(c,w,h)=>{
    c.fillStyle='#69514b'
    c.fillRect(0,0,w,h)
    for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=32){
      const light=43+rand()*12
      c.fillStyle='hsl(6,26%,'+light+'%)'
      c.fillRect(x+1,y+1,31,31)
      c.fillStyle='#f4ceb633'
      c.fillRect(x+1,y+1,31,1)
    }
  })
  f.face(null,paint({map,roughness:.94},false),(left+right)/2,.006,0,width,depth,0xffffff,new T.Euler(-Math.PI/2,0,0))
  const pitch=width/cols
  for(let i=0;i<cols;i++){
    const x=left+(i+.5)*pitch
    f.box(null,m.trim,x,.009,-.172,pitch-.005,.007,.68,0xc5a15a)
    for(let k=-3;k<=3;k++)f.box(null,m.trim,x,.016,-.172+k*.088,pitch-.034,.009,.041,0xdfbc6b)
  }
  const pit=onPaving(g,treeX,106.2)
  pit.face(null,m.concrete,0,.014,0,1.39,1.39,0x74634f,new T.Euler(-Math.PI/2,0,0))
  for(const s of [-1,1]){
    pit.box(null,m.concrete,s*.72,.037,0,.084,.074,1.51,0xbeb4a4)
    pit.box(null,m.concrete,0,.037,s*.72,1.36,.074,.084,0xbeb4a4)
  }
}

// Bare trees and whitewashed street trunks with a single red band.
function planeTree(g,bark,rand,x,z,size,street=false){
  const t=onPaving(g,x,z).offset(0,0)
  const r=.155*size
  if(street){
    t.rod(null,g.m.plain,[0,0,0],[0,1.38,0],r,0xe2dfcf)
    t.rod(null,g.m.plain,[0,1.18,0],[0,1.28,0],r+.003,0xa43728)
  }
  const top=[(rand()-.5)*.72,2.35*size,.09]
  t.rod(null,bark,[0,street?1.38:-.14,0],top,r,0x91857c)
  function fork(a,angle,len,radius){
    const span=len*(.35+rand()*.53)
    const b=[a[0]+span*Math.cos(angle),a[1]+len*(.7+rand()*.44),a[2]+span*Math.sin(angle)]
    t.rod(null,bark,a,b,radius,0x736458)
    if(radius>.014)for(const s of [-1,1])fork(b,angle+s*(rand()+.26),len*.72,radius*.53)
  }
  for(let j=0;j<6;j++)fork(top,j*2.4+rand(),size*(1.1+rand()*.93),r*.45)
}

function winterVerge(g,rand){
  const brush=canvasMap(512,512,c=>{
    for(let i=0;i<74;i++){
      const x=70+rand()*372,y=32+rand()*340,lean=(rand()-.5)*135
      c.strokeStyle=i%2?'#8a765e':'#705f50'
      c.lineWidth=1+rand()*2
      c.beginPath()
      c.moveTo(x,512)
      c.quadraticCurveTo(x-lean*.23,y+100,x+lean,y)
      c.lineTo(x+lean+(rand()-.5)*55,y-22)
      c.stroke()
    }
  })
  const sticks=paint({map:brush,alphaTest:.36,side:T.DoubleSide,roughness:.95},false)
  const leaf=new T.BufferGeometry()
  leaf.setAttribute('position',new T.Float32BufferAttribute([
    0,0,-.5, -.38,.19,-.08, 0,.04,.5, .41,.12,0, 0,0,-.1
  ],3))
  leaf.setIndex([0,1,4,1,2,4,2,3,4,3,0,4])
  leaf.computeVertexNormals()
  const colors=[0xaa7343,0xc19962,0x735033,0xc4aa81]
  const f=onPaving(g,0,98.3)
  f.detail={name:'东南角落叶',range:26}
  for(const [left,right] of [[11.65,25.245],[30.505,44.5]]){
    const start=Math.max(left,forecourtEnd)
    f.face(null,g.m.concrete,(start+right)/2,-.034,0,right-start,7.4,0x85765b,new T.Euler(-Math.PI/2,0,0))
    for(let i=0;i<540;i++){
      const x=left+.1+rand()*(right-left-.2), z=(rand()-.5)*7.25
      const size=.075+rand()*.11
      const angle=rand()*6.28
      if(x>=start)f.put(null,leaf,g.m.trim,x,-.03,z,size,size,size,colors[i%4],new T.Euler(0,angle,0))
      if(i%8||x<34.5&&x>18)continue
      const h=.27+rand()*(x>34.5?1.35:.38)
      const turn=rand()*6.28
      if(x>=start)f.face(null,sticks,x,h/2-.055,z,1.32,h,0xffffff,new T.Euler(0,turn,0))
    }
  }
}

export function southeastStreet(site){
  const g=site.at(),m=g.m,rand=sequence(51294)
  const bark=paint({map:m.textures.bark,roughness:.98})
  for(const [a,b,x] of [[11.65,25.245,18.2],[30.505,44.5,36.8]]){
    sidewalk(g,a,b,x,rand)
    planeTree(g,bark,rand,x,106.2,1.2,true)
  }
  for(const [x,z,size] of [[14.3,97,.81],[23.1,98.4,.87],[32.4,96.6,.84],[36.8,99,.68],[41.7,96.9,1.14]])
    planeTree(g,bark,rand,x,z,size)
  winterVerge(g,rand)
  const lamp=onPaving(g,24.2,103).offset(0,0)
  lamp.rod(null,m.enamel,[0,0,0],[0,2.6,0],.093,0xe5e3d9)
  lamp.rod(null,m.enamel,[0,2.57,0],[0,7.4,0],.069,0xe5e3d9)
  lamp.rod(null,m.enamel,[0,7.25,0],[0,7.78,1.7],.046,0xe5e3d9)
  lamp.box(null,m.enamel,0,7.78,1.84,.34,.126,.79,0xbbbdba)
  lamp.box(null,m.lit,0,7.71,1.84,.28,.024,.69)
}
