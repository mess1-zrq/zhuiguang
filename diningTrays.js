import * as T from 'three'
import { paint } from './materials.js'
import { sequence } from './structure.js'

// One stamping for all the nested rims. Only the exposed tray needs its wells.
function tray(top){
  const pos=[], normals=[], colors=[], indices=[]
  // Sweep the sheet around four rounded corners, from the outside to the inside.
  // Each section gives the inset, height, normal angle and light in the fold.
  function sweep(x,z,w,d,r,steps,profile){
    let prev
    for(const [inset,y,angle,light] of profile){
      const ring=[], slope=angle*Math.PI/180
      for(let k=0;k<4;k++)for(let j=0;j<=steps;j++){
        const a=(k+j/steps)*Math.PI/2, u=Math.cos(a), v=Math.sin(a)
        const cx=x+(k===0||k===3?1:-1)*(w/2-r), cz=z+(k<2?1:-1)*(d/2-r)
        ring.push(pos.length/3)
        pos.push(cx+(r-inset)*u,y,cz+(r-inset)*v)
        normals.push(Math.cos(slope)*u,Math.sin(slope),Math.cos(slope)*v)
        colors.push(light,light,light*.98)
      }
      if(prev)for(let i=0;i<ring.length;i++){
        const j=(i+1)%ring.length
        indices.push(prev[i],ring[i],prev[j],prev[j],ring[i],ring[j])
      }
      prev=ring
    }
    return prev
  }
  const rim=sweep(0,0,.4,.51,.049,3,[
    [.041,0,-54,.19],[.034,.004,-24,.30],[.021,.03,-23,.14],
    [.016,.033,-79,.12],[.004,.033,-90,.32],[.0007,.0346,-36,.83],
    [0,.037,5,.95],[.002,.0397,62,1],[.004,.04,105,1],
    [.008,.038,118,.87],[top?.012:.018,.037,90,top?.86:.21]
  ])
  if(top){
    const holes=[]
    for(const s of [-1,1])for(const t of [-1,1]){
      const split=s*.038, d=.23-t*split
      const mouth=pos.length/3
      const bottom=sweep(s*.0925,split+t*(d/2+.005),.174,d,.039,5,[
        [0,.037,90,.86],[.005,.036,117,.93],[.009,.032,151,.79],
        [.018,.01,156,.52],[.022,.005,125,.55],[.028,.003,90,.71]
      ])
      holes.push(bottom.map((_,i)=>mouth+i))
      for(let i=2;i<bottom.length;i++)indices.push(bottom[0],bottom[i],bottom[i-1])
    }
    const xy=ring=>ring.map(i=>new T.Vector2(pos[i*3],pos[i*3+2]))
    const deck=rim.concat(...holes)
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(xy(rim),holes.map(xy)))
      indices.push(deck[a],deck[c],deck[b])
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices)
  return geo
}

const nested=tray(false), exposed=tray(true)
const steel=paint({metalness:.83,roughness:.21,envMapIntensity:1.25,vertexColors:true})
export function trayStacks(g,p,x,count){
  const rand=sequence(Math.round(x*1000))
  for(let i=0;i<count;i++){
    const dx=(rand()-.5)*.005, dz=(rand()-.5)*.007
    const y=.975+.0159*i+(i&&i<count-1?(rand()-.5)*.003:0)
    g.put(p,i===count-1?exposed:nested,steel,x+dx,y,-.741+dz,1,1,1,
      0xffffff,new T.Euler(0,(rand()-.5)*.036,0))
  }
}
