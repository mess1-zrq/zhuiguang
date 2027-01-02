import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Moulded shell seen on the third and fourth floors. The pupil faces -X.
export function classroomChair(){
  const parts=[], steel=0xb7b8b3, shell=0xe6e5df
  function add(geo,color=steel){
    if(geo.index)geo=geo.toNonIndexed()
    const tint=new T.Color(color), count=geo.attributes.position.count
    const rgb=new Float32Array(3*count)
    for(let i=0;i<count;i++)tint.toArray(rgb,3*i)
    geo.setAttribute('color',new T.BufferAttribute(rgb,3))
    parts.push(geo)
  }
  function box(x,y,z,w,h,d,color){
    add(new T.BoxGeometry(w,h,d).translate(x,y,z),color)
  }

  // The handhold and paired vents pass all the way through the curved back.
  const outline=new T.Shape()
  outline.moveTo(-.151,.748)
  outline.quadraticCurveTo(0,.756,.151,.748)
  outline.quadraticCurveTo(.169,.748,.17,.771)
  outline.lineTo(.192,1.061)
  outline.quadraticCurveTo(.194,1.098,.156,1.105)
  outline.quadraticCurveTo(0,1.134,-.156,1.105)
  outline.quadraticCurveTo(-.194,1.098,-.192,1.061)
  outline.lineTo(-.17,.771)
  outline.quadraticCurveTo(-.169,.748,-.151,.748)
  const grip=new T.Path()
  grip.absellipse(0,1.052,.051,.028,0,2*Math.PI)
  outline.holes.push(grip)
  for(let i=0;i<4;i++)for(const s of [-1,1]){
    const y=1.052-i*.076, start=(i===0?.061:.014)*s, end=(.15-i*.003)*s
    const slot=new T.Path()
    slot.moveTo(start,y-.004);slot.lineTo(end,y-.004)
    slot.lineTo(end,y+.004);slot.lineTo(start,y+.004);slot.closePath()
    outline.holes.push(slot)
  }
  const back=new T.ExtrudeGeometry(outline,{
    depth:.009,curveSegments:5,bevelSegments:1,bevelThickness:.0018,bevelSize:.0014
  }).rotateY(Math.PI/2)
  const {position,normal}=back.attributes
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    position.setX(i,.154+x+.118*(y-.74)-.58*z*z)
    const nx=normal.getX(i)
    normal.setXYZ(i,nx,normal.getY(i)-.118*nx,normal.getZ(i)+1.16*z*nx)
  }
  back.normalizeNormals()
  add(back,shell)
  add(new RoundedBoxGeometry(.351,.033,.388,1,.016).translate(.001,.604,0),shell)

  // Telescopic uprights, rubber end caps and the curved back supports.
  for(const s of [-1,1]){
    const z=.147*s
    box(0,.203,z,.327,.033,.031)
    for(const t of [-1,1])box(t*.153,.202,z,.046,.044,.039,0x2c2e2e)
    box(0,.357,z,.039,.306,.032)
    box(0,.509,z,.043,.012,.036,0x65676a)
    box(0,.548,z,.031,.08,.026)
    box(0,.581,z,.302,.024,.026)
    for(const y of [.42,.48]){
      add(new T.CylinderGeometry(.007,.007,.036,6).rotateX(Math.PI/2).translate(0,y,z),0x555757)
    }
    const curve=new T.CatmullRomCurve3([
      [.092,.581],[.164,.594],[.184,.64],[.148,.708],[.148,.779]
    ].map(([x,y])=>new T.Vector3(x,y,z)))
    add(new T.TubeGeometry(curve,7,.012,6))
  }
  box(0,.308,0,.024,.028,.293)
  const geo=mergeGeometries(parts)
  geo.name='classroomChair'
  return geo
}
