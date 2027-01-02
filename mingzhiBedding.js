import * as T from 'three'
import { canvasMap, fabric } from './materials.js'

// One repeat spans two checks. The woven blue bands meet at a white square.
function cotton(){
  const map=canvasMap(1024,1024,c=>{
    for(const [i,color] of ['#545d98','#d3efe5','#e0d4dc','#a5a8cd'].entries()){
      c.fillStyle=color
      c.fillRect(i%2*256,Math.floor(i/2)*256,256,256)
    }
    for(let i=0;i<2;i++){
      c.fillStyle='#f7f7ff';c.fillRect(252,0,8,512)
      c.fillStyle='#313d74';c.fillRect(0,0,5,512)
      c.fillStyle='#707ca8';c.fillRect(5,0,24,512)
      c.fillStyle='#f4f3ff';c.fillRect(29,0,3,512)
      c.transform(0,1,1,0,0,0)
    }
    c.fillStyle='#f4edf0';c.fillRect(4,4,24,24)
    c.drawImage(c.canvas,0,0,512,512,512,0,512,512)
    c.drawImage(c.canvas,0,0,1024,512,0,512,1024,512)
    for(let i=0;i<2;i++){
      c.fillStyle='#354777';c.fillRect(276,222,67,20)
      c.fillStyle='#b9c3de'
      for(let j=282;j<339;j+=5)c.fillRect(j,226,2,12)
      c.translate(1024,512);c.rotate(Math.PI/2)
    }
    c.resetTransform()
    for(let i=0;i<1024;i+=3){
      c.fillStyle='#17255224';c.fillRect(i,0,1,1024)
      c.fillStyle='#ffffff21';c.fillRect(0,i,1024,1)
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  return fabric({map,emissiveMap:map,emissive:0x484548,vertexColors:true})
}

// Sweep rounded rectangular sections up each layer. Drawing the ends inward
// at the middle leaves the tucked, shadowed fold visible from the aisle.
function bedding(){
  const xyz=[],normals=[],uv=[],colors=[],tri=[]
  function layer(w,h,d,y,z,r,quilt=false){
    const n=12, base=xyz.length/3
    const rows=quilt?[-1,-.92,-.68,-.18,0,.18,.68,.92,1]:[-1,-.73,0,.73,1]
    for(const [j,t] of rows.entries()){
      const a=Math.abs(t),edge=Math.max(0,(a-.68)/.32)
      const inset=r*(1-Math.sqrt(Math.max(0,1-edge*edge)))
      const tuck=quilt?Math.max(0,1-a/.27):0
      const dx=w/2-inset-.033*tuck, dz=d/2-inset
      const cr=r*(1-.55*edge)
      for(let i=0;i<n;i++){
        const angle=Math.floor(i/3)*Math.PI/2+i%3*Math.PI/4
        const sx=i<3||i>=9?1:-1, sz=i<6?1:-1
        const nx=Math.cos(angle), nz=Math.sin(angle)
        const x=sx*(dx-cr)+cr*nx, v=sz*(dz-cr)+cr*nz
        const fall=(1-t)*h/2
        xyz.push(x,y+t*h/2,z+v)
        // Unwrap from the top over the side rolls at constant check size.
        uv.push(.34+(x+fall*nx)/.62,.43+(v+fall*nz)/.62)
        const slope=Math.sign(t)*(edge-2.2*tuck*nx*nx)
        const side=Math.sqrt(1-edge*edge)
        normals.push(nx*side,slope,nz*side)
        const shade=(.94+.06*t)*(1-.45*edge*(t<0))*(1-.96*tuck*Math.abs(nx))
        colors.push(shade,shade,shade)
        if(j){
          const l=base+j*n+i,b=base+j*n+(i+1)%n
          tri.push(l-n,l,b,b,b-n,l-n)
        }
      }
    }
    const top=base+n*(rows.length-1)
    for(let i=1;i<n-1;i++)tri.push(base,base+i,base+i+1,top,top+i+1,top+i)
  }
  layer(.866,.103,1.884,.1025,0,.019)
  layer(.644,.134,.336,.219,-.751,.06)
  layer(.732,.133,.498,.220,.64,.033,true)
  layer(.726,.131,.494,.352,.646,.032,true)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(tri)
  g.normalizeNormals()
  return g
}

const set=bedding(),reverse=new T.Euler(0,Math.PI,0)
export function mingzhiBedding(g,p,x,y,z,end){
  g.m.mingzhiCotton??=cotton()
  g.put(p,set,g.m.mingzhiCotton,x,y,z,1,1,1,0xffffff,end<0?reverse:undefined)
}
