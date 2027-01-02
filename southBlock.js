import { corridorWidth } from './structure.js'
import { dormStairWidth } from './mingzhi.js'
import { bedroomDoor, doorframe, drinkingWater, southBedroom } from './dormitory.js'
import { squatToilet } from './standAmenities.js'
import { Door } from './doors.js'
import { southHall, southPanel } from './southHall.js'

const white=0xf2f2ec,baseboard=0x363537

// Two independently enclosed cubicles with their own doors off the bed aisle.
function bathrooms(room,b,half,depth){
  const g=room.offset(.43,-depth+1.565,-Math.PI/2),m=g.m
  const pitch=1.42,length=half-.43,h=2.46,gap=.92
  g.detail=room.detail
  for(const x of [-pitch,0,pitch]){
    const p=g.part(b,'wall',x,.18+h/2,-length/2,.085,h,length)
    g.box(p,m.tiles,x,.18+h/2,-length/2,.085,h,length,white)
    g.box(p,m.enamel,x,h+.18,-length/2,.092,.04,length,0xb6c0c1)
  }
  for(const s of [-1,1]){
    const f=g.offset(s*pitch/2,0),trim=0x96acac
    f.detail=g.detail
    for(const k of [-1,1]){
      const x=k*(pitch+gap)/4,w=(pitch-gap)/2
      const p=f.part(b,'wall',x,.18+h/2,0,w,h,.085)
      f.box(p,m.enamel,x,.18+h/2,0,w,h,.085,white)
      f.box(p,m.enamel,k*gap/2,1.26,0,.043,2.16,.105,trim)
    }
    const head=f.part(b,'wall',0,2.49,0,gap,.30,.095)
    f.box(head,m.panel,0,2.49,0,gap,.30,.095,white)
    f.box(head,m.enamel,0,2.34,0,gap,.046,.105,trim)
    f.box(head,m.enamel,0,2.49,.055,.56,.185,.02,0x336763)
    f.label(head,'卫生间 '+(s<0?2:1),0,2.49,.068,.472,.122,white)
    const door=new Door(f,0,0,gap-.052,'卫生间门'),leaf=door.leaf(s)
    f.box(leaf,m.panel,0,1.29,0,.866,2.046,.047,0xd5e3de)
    for(const k of [-1,1]){
      f.box(leaf,m.enamel,k*.413,1.29,0,.04,2.045,.052,trim)
      f.box(leaf,m.enamel,0,1.29+k*.994,0,.86,.056,.054,trim)
    }
    for(let j=0;j<7;j++)f.box(leaf,m.trim,0,.44+j*.036,.026,.495,.018,.012,0x819494)
    f.rod(leaf,m.chrome,[-s*.345,1.18,-.087],[-s*.345,1.18,.087],.028)
    const back=f.offset(0,-length+.015)
    back.detail=g.detail
    squatToilet(back,b,0)
  }
}

function roomFront(g,b,span,code){
  const m=g.m,h=b.plan.h,finish=southPanel(m)
  for(const s of [-1,1]){
    const w=(span-1.16)/2,x=s*(.58+w/2)
    const p=g.part(b,'wall',x,h/2,0,w,h,.12)
    g.box(p,m.lining,x,h/2,0,w,h,.12)
    g.face(p,finish,x,h/2,.062,w,h)
    g.box(p,m.panel,x,.242,.074,w,.124,.026,baseboard)
  }
  const head=g.part(b,'wall',0,(h+2.49)/2,0,1.16,h-2.49,.12)
  g.box(head,m.lining,0,(h+2.49)/2,0,1.16,h-2.49,.12)
  g.face(head,finish,0,(h+2.49)/2,.062,1.16,h-2.49)
  g.box(head,m.enamel,0,2.72,.085,.63,.265,.04,0x21505a)
  g.label(head,code,0,2.72,.108,.412,.192,white)
  doorframe(g,head,0,0,1.146,false)
  bedroomDoor(g,'寝室门',1,code)
}

export function southBlock(g,b){
  const {w,d,n,h}=b.plan,bay=w/8,offset=(corridorWidth+.12)/2,depth=d/2-offset-.18
  for(let level=0;level<n;level++){
    const floor=g.offset(0,0)
    floor.level=level
    floor.base.setPosition(g.x,level*h,g.z)
    southHall(floor,b)
    // Enclose the narrower Mingzhi stair within the original classroom bay.
    const west=floor.offset(-1.5*bay,-offset),side=(bay-dormStairWidth)/2+.02
    for(const s of [-1,1]){
      const x=s*(dormStairWidth+side)/2,z=-depth/2+.02
      const wall=west.part(b,'wall',x,h/2,z,side,h,depth+.04)
      west.box(wall,g.m.lining,x,h/2,z,side,h,depth+.04)
      west.box(wall,g.m.panel,x,.242,.05,side,.124,.022,baseboard)
      if(!level)west.box(wall,g.m.tiles,s*(dormStairWidth/2-.004),1.483,.95-depth,.01,2.6,1.9,white)
    }
    west.box(null,g.m.lit,0,h-.038,-.57,.86,.07,.29)
    if(level===n-1)west.box(null,g.m.lit,0,h-.038,-depth+1,.86,.07,.29)
    if(level<2)continue
    let number=100*(level+1)
    for(const s of [-1,1]){
      for(let i=1;i<8;i++){
        const x=(i-4)*bay,z=s*(offset+depth/2)
        const p=floor.part(b,'wall',x,h/2,z,.12,h,depth+.12)
        floor.box(p,g.m.lining,x,h/2,z,.12,h,depth+.12)
        floor.box(p,g.m.trim,x,.24,z,.135,.12,depth,baseboard)
      }
      for(let i=0;i<8;i++){
        if(s<0&&(i===2||i===5))continue
        const f=floor.offset((i-3.5)*bay,s*offset,s<0?0:Math.PI)
        roomFront(f,b,bay,String(++number))
        const half=bay/2-(i===0||i===7?.19:.07)
        southBedroom(f,b,depth,half)
        bathrooms(f,b,half,depth)
      }
    }
    drinkingWater(floor.offset(w/2-.18,0,-Math.PI/2),b)
  }
}
