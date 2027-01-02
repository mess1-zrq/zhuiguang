import * as T from 'three'
import { paint } from './materials.js'
import { sequence } from './structure.js'

// Cooked grains overlap in several layers. Their relief also drives the bump map.
function grains(rand){
  const w=1536,h=840,data=new Uint8Array(w*h*4)
  for(let i=0;i<data.length;i+=4){
    data[i]=186;data[i+1]=174;data[i+2]=152;data[i+3]=255
  }
  for(let n=0;n<13500;n++){
    const x=w*rand(),y=h*rand(),a=rand()*Math.PI,c=Math.cos(a),s=Math.sin(a)
    const length=7+rand()*4,width=3+rand()*1.8,base=192+rand()*17
    for(let v=Math.max(0,Math.floor(y)-11);v<=y+11&&v<h;v++){
      for(let u=Math.max(0,Math.floor(x)-11);u<=x+11&&u<w;u++){
        const l=((u-x)*c+(v-y)*s)/length,r=((v-y)*c-(u-x)*s)/width
        const d=1-l*l-r*r
        if(d<0)continue
        const tone=base+43*Math.sqrt(d)-7*r,i=(v*w+u)*4
        data[i]=tone;data[i+1]=tone-3;data[i+2]=tone-11
      }
    }
  }
  const map=new T.DataTexture(data,w,h)
  map.colorSpace=T.SRGBColorSpace
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.anisotropy=4
  map.needsUpdate=true
  return map
}

function rice(){
  const rand=sequence(419),map=grains(rand)
  const material=paint({map,bumpMap:map,bumpScale:.0019,roughness:.48,vertexColors:true,
    emissive:0xb59a77,emissiveMap:map,emissiveIntensity:.63},false)
  const surface=new T.PlaneGeometry(.536,.293,110,60).rotateX(-Math.PI/2)
  const positions=Array.from(surface.attributes.position.array),uv=Array.from(surface.attributes.uv.array)
  const indices=Array.from(surface.index.array),colors=[]
  for(let i=0;i<positions.length;i+=3){
    const x=positions[i],z=positions[i+2]
    const dx=Math.abs(x)-.241,dz=Math.abs(z)-.1195
    if(dx>0&&dz>0){
      const k=Math.max(dx,dz)/Math.hypot(dx,dz)-1
      positions[i]+=Math.sign(x)*k*dx
      positions[i+2]+=Math.sign(z)*k*dz
    }
    const edge=Math.min(.027-dx,.027-dz)
    const swell=1-Math.exp(-Math.max(0,edge)*24)
    const furrow=Math.sin(49*x+9*z+Math.sin(32*z))*.009+Math.sin(61*z-27*x)*.005
    positions[i+1]=edge<.0001?0:.015+swell*(.055+furrow+.009*Math.cos(19*x+13*z))+.005*rand()
    const light=.69+.28*swell+.04*rand()
    colors.push(light,light,light)
  }

  // Anchor scattered individual grains in the actual triangles, including on the slopes.
  const triangles=indices.length/3
  for(let n=0;n<960;n++){
    const i=3*Math.floor(rand()*triangles)
    const center=k=>(positions[3*indices[i]+k]+positions[3*indices[i+1]+k]+positions[3*indices[i+2]+k])/3
    const x=center(0),y=center(1),z=center(2)
    if(Math.abs(x)>.254||Math.abs(z)>.132)continue
    const angle=rand()*Math.PI,c=Math.cos(angle),s=Math.sin(angle)
    const length=.0027+.0011*rand(),radius=.0012+.00045*rand(),tilt=(rand()-.5)*.0017
    const first=positions.length/3
    function vertex(t,r,h){
      positions.push(x+t*length*c-r*radius*s,y+.00045+t*tilt+h*radius,z+t*length*s+r*radius*c)
      uv.push(.5,.5)
      const light=.92+.12*h
      colors.push(light,light,light)
    }
    vertex(-1,0,0);vertex(1,0,0)
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3
      for(const t of [-.49,.49])vertex(t,.9*Math.cos(a),.9*Math.sin(a))
      const l=first+2+j*2,r=first+2+(j+1)%6*2
      indices.push(first,l,r,l,l+1,r+1,l,r+1,r,l+1,first+1,r+1)
    }
  }
  const geometry=new T.BufferGeometry()
  for(const [name,array,size] of [['position',positions,3],['color',colors,3],['uv',uv,2]])
    geometry.setAttribute(name,new T.Float32BufferAttribute(array,size))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return {geometry,material}
}

let kit
export function ricePortion(g,p,z,rand){
  kit??=rice()
  const yaw=rand()<.5?0:Math.PI
  g.put(p,kit.geometry,kit.material,0,1.002,z,1,.96+.08*rand(),1,0xffffff,new T.Euler(0,yaw,0))
}
