import { bedroomDoor, doorframe, drinkingWater, fireCabinet, mingzhiRoom, washDepth } from './dormitory.js'
import { corridorWidth } from './structure.js'

// A-01 / A-02. Both rows run west to east. Only the south row has stair bays.
const south=[0,3.45,6.90,10.26,13.53,16.80,20.07,23.34,26.70,30.15,33.60]
const north=Array.from({length:11},(_,i)=>i*3.36)
// C has the same two rows reversed. Its stair axes meet the inner rails of the dining hall.
export const dormStairWidth=3.24
const hallNorth=[0,3.82,8.115,11.355,14.39,17.425,20.46,23.495,26.735,30.82,34.60]
const hallSouth=[0,3.36,6.72,10.08,13.44,16.80,20.16,23.70,27.25,30.85,34.60]
const white=0xfffdf8,skirt=0x706d68

function entrance(g,b,width,code){
  // Carry the finishes to the centre of the 12 cm partition between rooms.
  const m=g.m,h=b.plan.h,span=width/2-.58,w=span-.06
  for(const side of [-1,1]){
    const x=side*(.58+w/2)
    const p=g.part(b,'wall',x,h/2,0,w,h,.12)
    g.box(p,m.lining,x,h/2,0,w,h,.12)
    const u=side*(.58+span/2)
    g.box(p,m.wainscot,u,.843,.069,span,1.32,.023)
    g.box(p,m.enamel,u,1.513,.08,span,.029,.025,0xd7d0c1)
    g.box(p,m.panel,u,.243,.078,span,.126,.032,skirt)
  }
  const head=g.part(b,'wall',0,(h+2.49)/2,0,1.16,h-2.49,.12)
  g.box(head,m.lining,0,(h+2.89)/2,0,1.16,h-2.89,.12)
  g.box(head,m.pane,0,2.69,0,1.10,.38,.044,0x80919b)
  for(const s of [-1,1])g.box(head,m.enamel,s*.553,2.69,0,.062,.38,.17,0x723c2d)
  g.box(head,m.enamel,0,2.884,0,1.17,.06,.17,0x723c2d)
  doorframe(g,head,0,0,1.146,false)
  bedroomDoor(g,'寝室门',1,code)
}

export function dormitoryFloors(g,b){
  const {w,d,n,h}=b.plan,m=g.m,hall=b.plan.id==='C'
  const rows=hall?[hallNorth,hallSouth]:[north,south]
  const top=hall?n-2:n-1
  const axis=hall?0:-.05, offset=(corridorWidth+.12)/2
  for(let level=hall?2:0;level<=top;level++){
    const floor=g.offset(-w/2,0)
    floor.level=level
    floor.base.setPosition(floor.x,level*h,floor.z)
    for(const grid of rows){
      const isNorth=grid===rows[0],sign=isNorth?-1:1, stairRow=grid===(hall?hallNorth:south)
      const z=axis+sign*offset,depth=d/2-Math.abs(z)-.18
      // North 04 and 07 widen at the balcony to clear the stair windows.
      const washOffset=i=>grid===hallNorth?(i===3?-.68:i===7?.68:0):0
      for(let i=1;i<grid.length-1;i++){
        const x=grid[i]
        const dx=washOffset(i)
        const length=dx?depth-washDepth:depth, mid=z+sign*length/2
        const p=floor.part(b,'wall',x,h/2,mid,.12,h,length+.12)
        floor.box(p,m.lining,x,h/2,mid,.12,h,length+.12)
        // Keep bedroom skirting on the bedroom side, clear of the stairwell.
        const side=stairRow?(i===2||i===7?-1:i===3||i===8?1:0):0
        floor.box(p,m.panel,x+side*.01,.245,mid,side?.116:.136,.13,length,skirt)
        let back=p
        if(dx){
          const end=z-length
          back=floor.part(b,'wall',x+dx,h/2,end-washDepth/2,.12,h,washDepth)
          floor.box(back,m.lining,x+dx,h/2,end-washDepth/2,.12,h,washDepth)
          const corner=floor.part(b,'wall',x+dx/2,h/2,end,Math.abs(dx),h,.12)
          floor.box(corner,m.lining,x+dx/2,h/2,end,Math.abs(dx),h,.12)
          floor.box(corner,m.tiles,x+dx/2,1.48,end-.068,Math.abs(dx),2.60,.022,white)
        }
        floor.box(back,m.tiles,x+dx,1.483,z+sign*(depth-washDepth/2),.137,2.60,washDepth,white)
      }
      let number=(level+1)*100+(isNorth?1:2)
      for(let j=0;j<10;j++){
        const span=grid[j+1]-grid[j],mid=grid[j]+span/2
        if(stairRow&&(j===2||j===7)){
          floor.box(null,m.lit,mid,h-.038,z+sign*(hall?.10:.57),.86,.07,.29)
          if(level===top)floor.box(null,m.lit,mid,h-.038,sign*7.48,.86,.07,.29)
          continue
        }
        const f=floor.offset(mid,z,isNorth?0:Math.PI)
        entrance(f,b,span,String(number))
        number+=2
        // The two gable walls are thicker than the partitions.
        const edge=j===0?1:j===9?-1:0
        const narrow=grid===hallNorth&&j>=3&&j<=6
        mingzhiRoom(edge?f.offset(-sign*edge*.06,0):f,b,span-(edge?.24:.12),depth,narrow,washOffset(j)||washOffset(j+1))
      }
    }
    for(let i=0;i<13;i++)for(const z of [-.60,-.05,.50]){
      const x=(i+.5)*w/13
      floor.rod(null,m.enamel,[x,h-.01,z],[x,h-.046,z],.117,white)
      floor.rod(null,m.lit,[x,h-.046,z],[x,h-.052,z],.092,white)
    }
    drinkingWater(floor.offset(w-.18,-.05,-Math.PI/2),b)
    if(!level||hall)fireCabinet(floor.offset(w-2.95,axis+offset-.10,Math.PI),null)
  }
}
