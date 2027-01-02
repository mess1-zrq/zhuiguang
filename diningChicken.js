import * as T from 'three'
import { canvasMap, paint } from './materials.js'
import { sequence } from './structure.js'

// The clip opens on glazed drumsticks. Sweep the joint, tendon and thick end
// separately along the bone, varying the skin folds around each section.
function drumstick(seed){
  const profile=[0,7,10,11,9,8,9,10,12,15,19,22,25,27,28,27,25,22,17,11,0]
  const pos=[],colors=[],uv=[],index=[],sides=18
  for(let i=0;i<profile.length;i++){
    const t=i/(profile.length-1)
    for(let j=0;j<=sides;j++){
      const a=j*2*Math.PI/sides
      const fold=Math.sin(3*a+4*t+seed)+.52*Math.cos(6*a+11*t)+.31*Math.sin(9*a-14*t)
      const r=profile[i]*.001*(1+.092*fold+.09*Math.sin(t*7+seed))
      const x=.111*(t-.5)+.0024*Math.sin(a*2+t*6)*Math.sin(t*Math.PI)
      pos.push(x,r*Math.cos(a)*.9+.005*Math.sin(t*4),r*Math.sin(a)+.004*Math.cos(t*5+seed))
      const tone=i<2?0xffdfa2:i<5?0xb56632:i<9?0xd48643:0xffad5a
      const c=new T.Color(tone).multiplyScalar((1+.22*fold)*(.75+.37*Math.cos(a)))
      colors.push(c.r,c.g,c.b)
      uv.push(t,j/sides)
      if(i&&j){
        const k=i*(sides+1)+j
        index.push(k-sides-2,k-sides-1,k,k-sides-2,k,k-1)
      }
    }
  }
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  mesh.setIndex(index)
  mesh.computeVertexNormals()
  return mesh
}

const cuts=[drumstick(1),drumstick(3.8),drumstick(5.7)]
function drawSkin(c,w,h){
  const rand=sequence(817)
  c.fillStyle='#ffe0c5'
  c.fillRect(0,0,w,h)
  for(let i=0;i<5700;i++){
    const k=rand()
    c.fillStyle=k<.33?'#6d260b50':k<.72?'#fffbdf96':'#a44a173d'
    c.beginPath()
    c.ellipse(rand()*w,rand()*h,.4+rand()**4*10,.45+rand()*1.8,rand()-.5,0,Math.PI*2)
    c.fill()
  }
}

let glaze
export function chickenPortion(g,p,z,rand){
  if(!glaze){
    const skin=canvasMap(256,256,drawSkin)
    glaze=paint({map:skin,bumpMap:skin,bumpScale:.0006,roughness:.22,
      vertexColors:true,envMapIntensity:2.15},false)
  }
  // A darker layer fills the gaps under the top pieces.
  for(let layer=0;layer<2;layer++){
    const rows=layer?5:6,cols=layer?7:9
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const u=(i+.12+rand()*.76)/cols-.5,v=(j+.12+rand()*.76)/rows-.5
      const y=1.022+layer*.026+(.48-u*u-v*v)*.054+rand()*.012
      const a=rand()*Math.PI*2
      const size=.83+rand()*.26
      const dx=.26-size*(.029+.028*Math.abs(Math.cos(a)))
      const dz=.144-size*(.029+.028*Math.abs(Math.sin(a)))
      const x=T.MathUtils.clamp(u*.505,-dx,dx),b=T.MathUtils.clamp(v*.274,-dz,dz)
      const tint=layer?(rand()<.4?0xffd9ac:0xffffff):0xd29764
      const rot=new T.Euler(rand()-.5,a,(rand()-.5)*.78,'YZX')
      g.put(p,cuts[(i+2*j)%3],glaze,x,y,z+b,size*(layer?1:.73),size,size,tint,rot)
    }
  }
}
