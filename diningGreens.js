import * as T from 'three'
import { paint } from './materials.js'
import { sequence } from './structure.js'

const oil=paint({vertexColors:true,side:T.DoubleSide,roughness:.265,envMapIntensity:.82},false)
const {sin,cos,PI}=Math

function stirFry(){
  const rand=sequence(6419),points=[],colors=[],faces=[]
  const green=[0x508827,0x719d28,0x428536,0x72ac37,0x316f20,0x95bd41]
  const mound=(x,z)=>.022+.026*(1-(x/.27)**2)*(1-(z/.148)**2)
    +.004*sin(x*54+z*57)+.003*cos(97*z-35*x)

  // Gather the food against the inside of the rounded steel pan.
  function vertex(x,y,z,color){
    const u=x-T.MathUtils.clamp(x,-.242,.242),v=z-T.MathUtils.clamp(z,-.12,.12)
    const r=Math.hypot(u,v)
    if(r>.027){
      x-=u*(1-.027/r)
      z-=v*(1-.027/r)
    }
    points.push(x,Math.max(0,y),z)
    colors.push(color.r,color.g,color.b)
  }
  function surface(rows,cols,draw,closed=false){
    const start=points.length/3
    for(let i=0;i<=rows;i++)for(let j=0;j<cols;j++){
      draw(i/rows,j)
      if(i===0||(!closed&&j===cols-1))continue
      const a=start+(i-1)*cols+j,b=j===cols-1?a+1-cols:a+1
      faces.push(a,b,a+cols,b,b+cols,a+cols)
    }
    if(closed)for(let j=1;j<cols-1;j++){
      const end=start+rows*cols
      faces.push(start,start+j,start+j+1,end,end+j+1,end+j)
    }
  }

  // A darker layer of chopped greens fills the gaps beneath the individual leaves.
  surface(36,21,(t,j)=>{
    const edge=!t||t===1||!j||j===20
    const x=(t-.5)*.538+(edge?0:(rand()-.5)*.012)
    const z=(j-10)*.0147+(edge?0:(rand()-.5)*.012)
    vertex(x,edge?0:mound(x,z)-rand()*.007,z,new T.Color(0x507b1b).multiplyScalar(.43+rand()*.4))
  })

  // Four-millimetre cells support the upper pieces and record the shadowed folds.
  const height=new Float32Array(144*80)
  const cell=i=>Math.round((points[i]+.284)*250)+144*Math.round((points[i+2]+.158)*250)
  for(let i=0;i<points.length;i+=3)height[cell(i)]=points[i+1]
  for(let i=0;i<266;i++){
    const start=points.length
    const leaf=i<145,stem=i>=145&&i<225,pepper=i>=225&&i<252
    const x=(rand()-.5)*.52,z=(rand()-.5)*.278,angle=2*PI*rand()
    const dx=cos(angle),dz=sin(angle),phase=rand()*2*PI
    const length=(.68+.56*rand())*(leaf?.082:stem?.05:pepper?.04:.016)
    const bend=(rand()-.5)*length*(pepper?.49:leaf?.35:.16)
    const radius=(.72+.53*rand())*(leaf?.022:stem?.007:pepper?.0034:.005)
    const lift=.009+rand()*.018,flex=leaf?1:stem?.47:pepper?.62:.1
    const tint=new T.Color(leaf?green[Math.floor(rand()*green.length)]:
      stem?0xb5d958:pepper?rand()<.5?0xfa5021:0xf28b1f:0xffe7a2)
    const rib=new T.Color(leaf?0xc5de60:0xf0efaa)
    surface(leaf?8:5,leaf?9:6,(t,j)=>{
      const arch=sin(PI*t),along=length*(t-.5),color=tint.clone()
      let side=bend*arch,h=lift*(1-flex+flex*arch)-.004
      if(leaf){
        // A raised midrib widens into the cut stalk. The two edges curl independently.
        const u=[-1,-.69,-.3,-.09,0,.09,.3,.69,1][j]
        const width=.15+.85*sin(PI*t**1.45)**.65
        const curl=sin(phase+5*t+u*2.4)
        side+=radius*u*width*(.89+.19*rand())
        h+=width*(.009*curl*u+.004*sin(t*17+phase)*u*u)+.002*(1-Math.abs(u))
        const vein=Math.max(0,1-Math.abs(u)*9)
        h+=vein*.002
        color.lerp(rib,(1-t)**3+.48*vein*t*(1-t)*3)
        color.multiplyScalar(.82+.24*rand()+.13*curl)
      }else{
        // Flattened, bent stalks, short red pepper slivers and a few garlic slices.
        const a=j*PI/3+phase*.36+t*.64
        const r=radius*(stem?1.2-.45*t:pepper?.65+.4*arch:.34+.76*arch)
        side+=r*sin(a)
        h+=r*cos(a)*.65
        if(stem)color.lerp(rib,.79*(1-t))
        color.multiplyScalar(.83+.21*cos(a)+.13*rand())
      }
      const px=x+dx*along-dz*side,pz=z+dz*along+dx*side
      vertex(px,mound(px,pz)+h,pz,color)
    },!leaf)
    let drop=Infinity
    for(let j=start;j<points.length;j+=3){
      const below=Math.max(height[cell(j)],mound(points[j],points[j+2])-.005)
      drop=Math.min(drop,points[j+1]-below)
    }
    for(let j=start;j<points.length;j+=3){
      const k=cell(j)
      points[j+1]-=Math.max(0,drop)
      height[k]=Math.max(height[k],points[j+1])
    }
  }

  // Bake soft shading into folds and under overlapping greens.
  for(let i=0;i<points.length;i+=3){
    const k=cell(i)
    let shade=0
    for(const offset of [-288,-145,-143,-2,0,2,143,145,288])
      shade+=Math.min(.052,Math.max(0,height[k+offset]-points[i+1])*4)
    for(let j=0;j<3;j++)colors[i+j]*=1-shade
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  geo.name='greensPortion'
  return geo
}

let greens
export function greensPortion(g,p,z,rand){
  greens??=stirFry()
  g.put(p,greens,oil,0,1.002,z,1,1,1,0xffffff,new T.Euler(0,rand()<.5?0:PI,0))
}
