import * as T from 'three'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

// Plan of the moulded edge and its recessed pencil tray. The pupil is on +X.
function rounded(x,w,d,r){
  const shape=new T.Shape()
  const u=w/2-r,v=d/2-r
  for(const [i,s,t] of [[0,1,1],[1,-1,1],[2,-1,-1],[3,1,-1]])
    shape.absarc(x+s*u,t*v,r,i*Math.PI/2,(i+1)*Math.PI/2)
  return shape
}

export function adjustableDesk(){
  const parts=[], ivory=0xdeddd5, steel=0xbdbdb7, rubber=0x414346, wire=0x9d9d96
  function add(geo,x,y,z,color){
    const part=geo.index?geo.toNonIndexed():geo
    const rgb=new T.Color(color),count=part.attributes.position.count
    const colors=new Float32Array(count*3)
    for(let i=0;i<count;i++)rgb.toArray(colors,i*3)
    part.setAttribute('color',new T.BufferAttribute(colors,3))
    parts.push(part.translate(x,y,z))
  }
  const box=(x,y,z,w,h,d,color)=>add(new T.BoxGeometry(w,h,d),x,y,z,color)

  const rim=rounded(0,.409,.55,.016)
  rim.holes.push(rounded(-.176,.026,.19,.012))
  const edge=new T.ExtrudeGeometry(rim,{depth:.017,curveSegments:2,
    bevelSegments:1,bevelSize:.004,bevelThickness:.004})
  add(edge.rotateX(-Math.PI/2),0,.962,0,0x66686a)
  const laminate=rounded(0,.401,.542,.013)
  laminate.holes.push(rounded(-.176,.037,.201,.018))
  add(new T.ShapeGeometry(laminate,2).rotateX(-Math.PI/2),0,.985,0,0xffefbf)
  box(-.176,.967,0,.034,.018,.199,0x929493)

  // Open pressed-steel book compartment. Its bottom supports books at y=.760.
  box(-.004,.754,0,.361,.012,.474,0xb5b4ac)
  box(-.178,.856,0,.013,.204,.478,0xa1a09b)
  box(.182,.754,0,.011,.012,.48,ivory)
  const post=new T.Shape()
  post.moveTo(-.021,.573);post.lineTo(.021,.573);post.lineTo(.021,.751);post.lineTo(-.021,.751)
  for(const y of [.63,.68])post.holes.push(new T.Path().absarc(0,y,.0055,0,2*Math.PI))
  const upright=new T.ExtrudeGeometry(post,{depth:.026,curveSegments:3,
    bevelThickness:.001,bevelSize:.001,bevelSegments:1})
  for(const s of [-1,1]){
    const side=new T.BoxGeometry(.369,.21,.009,12,1,1)
    const pos=side.attributes.position
    for(let i=0;i<pos.count;i++){
      const k=Math.round((pos.getX(i)/.369+.5)*12)
      if(k%4===1||k%4===2)pos.setZ(i,pos.getZ(i)+s*.006)
    }
    side.computeVertexNormals()
    add(side,0,.853,s*.24,ivory)
    box(.18,.855,s*.239,.012,.204,.014,ivory)
    box(0,.947,s*.251,.342,.014,.011,steel)

    // Sliding uprights, collar, exposed adjustment holes and two fixing bolts.
    const z=s*.232
    add(upright.clone(),0,0,z-.013,ivory)
    box(0,.401,z,.052,.362,.038,0xd5d4cb)
    box(0,.58,z,.055,.014,.042,0x777672)
    for(const y of [.5,.553]){
      add(new T.CircleGeometry(.012,10).rotateY(s<0?Math.PI:0),0,y,s*.2516,rubber)
      add(new T.CylinderGeometry(.008,.008,.006,6).rotateX(Math.PI/2),0,y,s*.254,0x85837d)
    }
    box(0,.21,z,.377,.038,.038,0xd2d2ca)
    for(const t of [-1,1])box(t*.177,.206,z,.046,.052,.048,rubber)
  }

  // A shallow wire rack in front of the shins, attached to the lower crossbar.
  box(0,.289,0,.03,.029,.44,steel)
  const strand=new T.CylinderGeometry(1,1,1,4,1,true)
  for(const x of [-.163,-.011]){
    for(const y of [.31,.44])add(strand.clone().scale(.003,.423,.003).rotateX(Math.PI/2),x,y,0,wire)
    for(let i=-3;i<=3;i++)add(strand.clone().scale(.002,.13,.002),x,.375,i*.069,wire)
  }
  strand.rotateZ(Math.PI/2)
  for(let i=-5;i<=5;i++)add(strand.clone().scale(.157,.002,.002),-.087,.306,i*.0414,wire)
  for(const s of [-1,1])for(const y of [.31,.44])
    add(strand.clone().scale(.158,.003,.003),-.087,y,s*.21,wire)

  const desk=mergeVertices(mergeGeometries(parts))
  desk.name='adjustableDesk'
  return desk
}
