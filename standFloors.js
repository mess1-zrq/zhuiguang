import * as T from 'three'
import { stairs, stairStart, stairEnd } from './dining.js'
import { bedroomDoor, doorframe, drinkingWater, standBedroom } from './dormitory.js'
import { standOffice, standWashroom } from './standAmenities.js'

// Coordinates follow S-04. X runs north from the south end of the stand.
// Z zero is the inner face of the east door wall. The glazed corridor is +Z.
const h=3.49, end=119.16, hall=1.96, partition=.146
const trim=0x747675, wood=0x723c2d, white=0xf8f5eb

function deck(g,b,a,z,w,d){
  const m=g.m,x=a+w/2, mid=z+d/2
  const slab=g.part(b,'slab',x,.101,mid,w,.158,d)
  const nx=Math.ceil(w/4.2), nz=Math.ceil(d/4.2)
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const u=a+(i+.5)*w/nx, v=z+(j+.5)*d/nz
    g.box(slab,m.floorTile,u,.101,v,w/nx,.158,d/nz)
    g.box(slab,m.ceiling,u,h-.02,v,w/nx,.04,d/nz)
    if(w>1&&d>1){
      g.box(slab,m.enamel,u,h-.068,v,.62,.055,.32,white)
      g.box(slab,m.lit,u,h-.101,v,.56,.017,.269)
    }
  }
}

function wall(g,b,x,z,w,d){
  const p=g.part(b,'wall',x,h/2,z,w,h,d)
  g.box(p,g.m.lining,x,h/2,z,w,h,d)
  g.box(p,g.m.panel,x,.245,z,w+.01,.13,d+.01,trim)
  return p
}

function roomFront(g,b,width,x,name,no){
  const m=g.m
  for(const [left,right,side] of [[-width/2,x-.58,-1],[x+.58,width/2,1]]){
    const u=(left+right)/2, w=right-left
    const p=wall(g,b,u,.073,w,partition)
    // Cover half the shared partition, leaving the jamb at its original position.
    const centre=u+side*.03, span=w+.06
    g.box(p,m.wainscot,centre,.834,.154,span,1.306,.02)
    g.box(p,m.enamel,centre,1.496,.161,span,.028,.027,0xc6bfb4)
    g.box(p,m.panel,centre,.227,.164,span,.094,.028,trim)
  }
  const f=g.offset(x,.073)
  const top=f.part(b,'wall',0,2.99,0,1.16,1,partition)
  f.box(top,m.lining,0,3.238,0,1.16,.504,partition)
  doorframe(f,top,0,0,1.146,false)
  f.box(top,m.enamel,0,2.759,0,1.162,.486,.137,wood)
  for(const s of [-1,1]){
    f.box(top,m.pane,0,2.76,s*.073,1.041,.39,.022,0x738388)
    f.box(top,m.enamel,0,2.76,s*.096,.036,.413,.024,white)
  }
  const floor=(g.level+1)*100
  if(name==='寝室'){
    bedroomDoor(f,'寝室门',1,String(floor+2*no-1))
    f.box(top,m.enamel,1.94,2.21,.09,.219,1.17,.042,white)
    for(const [j,c] of [...'保持安静'].entries())f.label(top,c,1.94,2.536-j*.22,.114,.123,.131,0x435b60)
  }else{
    bedroomDoor(f,name+'门')
    const tag=name==='公共卫浴'?name:String(floor+no)
    f.box(top,m.panel,.991,2.14,.104,.618,.247,.049,name==='公共卫浴'?0x245978:0x225953)
    f.label(top,tag,.991,2.14,.131,tag.length===4?.54:.407,.166,white)
  }
}

function stairwell(g,b,center){
  const m=g.m, z=-3.30
  if(g.level<2){
    // Keep the same 20-step return stair on both flights. Its landing must
    // fit behind the recessed third-floor wall, clear of the east corridor.
    const scale=-z/(stairEnd-stairStart)
    const f=g.offset(center,stairStart*scale,Math.PI)
    f.base.scale(new T.Vector3(1,1,scale))
    // Facing west from the corridor, the south (left) flight goes up.
    stairs(f,b,h,3.86,-1)
  }else{
    g.box(null,m.ceiling,center,h-.02,z/2,3.88,.04,-z)
  }
  if(g.level===0){
    // Run the dispenser along the right wall, with the taps facing the stairs.
    const x=center+.965
    const floor=g.part(b,'slab',x,.101,-1.11,1.93,.158,2.22)
    g.box(floor,m.floorTile,x,.101,-1.11,1.93,.158,2.22)
    drinkingWater(g.offset(center+1.93,-1,-Math.PI/2),b)
  }
  if(g.level!==2)wall(g,b,center,z-.06,3.88,.12)
  const cap=g.part(b,'wall',center,3.124,.073,3.88,.732,partition)
  g.box(cap,m.lining,center,3.124,.073,3.88,.732,partition)
  g.box(cap,m.lit,center,2.746,.076,.87,.024,.12)
}

export function standFloors(base,b,depth,start,entryZ){
  const site=base.site, south=base.z+59.7
  const origin=site.at(base.x+depth-.482-hall-partition,south,Math.PI/2)
  const A=28.85, B=south-entryZ, bath=2*10.425
  b.plan={id:'S',n:3,h,x:base.x+depth/2,z:base.z,w:depth,d:119.4}
  site.standHall={center:new T.Vector3((start+end)/2,.185,partition+hall/2).applyMatrix4(origin.base),
    width:hall,length:end-start,building:b}
  for(const [level,roomDepth] of [7.962,5.117,3.312].entries()){
    const g=origin.offset(0,0)
    g.level=level
    g.base.setPosition(g.x,level*h,g.z)
    deck(g,b,start,0,end-start,hall+partition)
    if(level)wall(g,b,start-.06,(hall+partition-roomDepth)/2,.12,hall+partition+roomDepth)
    const boundaries=new Set([start,end,A-2,A+2,B-2,B+2])
    let no=0
    function row(left,pitch,count,name='寝室'){
      for(let i=0;i<count;i++){
        const a=left+i*pitch, mid=a+pitch/2, width=pitch-.12
        const f=g.offset(mid,0)
        boundaries.add(a)
        deck(g,b,a,-roomDepth,pitch,roomDepth)
        roomFront(f,b,width,level===2&&name==='寝室'?.777-pitch/2:0,name,++no)
        if(name==='公共卫浴')standWashroom(f,b,width)
        else if(name==='教研室')standOffice(f,b)
        else standBedroom(f,b,width,no%2?-1:1)
      }
      boundaries.add(left+pitch*count)
    }
    // Keep unallocated lengths as undivided recesses, without extra doors.
    function recess(a,c){
      deck(g,b,a,-roomDepth,c-a,roomDepth)
      if(c-a<1)wall(g,b,(a+c)/2,partition/2,c-a,partition)
    }
    if(level===0){
      const mid=(A+B-9*6.3)/2
      row(start,6.3,3)
      recess(start+18.9,A-2)
      recess(A+2,mid)
      row(mid,6.3,9)
      recess(mid+56.7,B-2)
      recess(B+2,end-25.2)
      row(end-25.2,6.3,4)
    }else{
      // Both washrooms are immediately north of their stair. Each occupies
      // the length of two upstairs dorms. Only the second floor has offices.
      const middle=A+2+bath, north=B+2+bath
      row(A+2,bath,1,'公共卫浴')
      row(B+2,bath,1,'公共卫浴')
      no=0
      if(level===1){
        row(start,(A-2-start)/4,4,'教研室')
        row(middle,(B-2-middle)/7,7,'教研室')
        row(north,4.93,1,'教研室')
        recess(north+4.93,end)
      }else{
        const pitch=bath/2
        recess(start,A-2-pitch)
        row(A-2-pitch,pitch,1)
        row(middle,pitch,3)
        recess(middle+3*pitch,B-2)
        recess(north,end)
      }
    }
    for(const x of boundaries)wall(g,b,x,(partition-roomDepth)/2,.12,roomDepth+partition)
    // A continuous inner lining closes the gap beneath the terrace parapet.
    wall(g,b,(start+end)/2,-roomDepth-.032,end-start,.064)
    for(const x of [A,B])stairwell(g,b,x)
  }
}
