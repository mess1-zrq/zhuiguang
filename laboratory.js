import * as T from 'three'
import { Door } from './doors.js'
import { corridorWidth } from './structure.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { canvasMap, paint } from './materials.js'

// C6: three labs south, computer room behind the middle pair of north windows.
// The school photos establish the equipment. Dimensions and desk counts are inferred.
const white=0xf4f5ed, ink=0x22252a, teal=0x157b78, edge=0x009c96, level=5
const soft=new RoundedBoxGeometry(1,1,1,1,.17)
const disk=new T.CircleGeometry(1,20)
const up=new T.Euler(-Math.PI/2,0,0)

function practicalBench(g,b,x,z){
  const m=g.m, p=g.part(b,'fixture',x,.65,z,.73,.94,2.48,level)
  g.shade(p,x,.193,z,1.27,2.98)
  g.box(p,m.enamel,x,.63,z,.64,.85,2.414,white)
  g.box(p,m.panel,x,.227,z,.624,.052,2.415,ink)
  g.box(p,m.panel,x,1.052,z,.723,.035,2.476,ink)
  for(const s of [-1,1]){
    // A real opening in the countertop surrounds the dropped black basin.
    g.box(p,m.enamel,x,1.087,z+s*.729,.716,.05,.962,0xe0ece6)
    g.box(p,m.enamel,x+s*.273,1.087,z,.17,.05,.499,white)
    g.box(p,m.enamel,x+s*.364,1.088,z,.024,.052,2.48,edge)
    g.box(p,m.enamel,x,1.088,z+s*1.228,.72,.052,.036,edge)
    g.box(p,m.enamel,x+s*.327,.64,z,.022,.806,.558,teal)
    g.ball(p,m.chrome,x+s*.354,.68,z-.205,.019,white)
    for(const k of [-1,1]){
      g.rod(p,m.enamel,[x+s*.324,.218,z+k*.298],[x+s*.324,1.055,z+k*.298],.02,white)
      g.rod(p,m.panel,[x+s*.302,.18,z+k*1.176],[x+s*.302,.256,z+k*1.176],.017,ink)
    }
    const a=z+s*.628
    g.box(p,m.enamel,x+.01,1.128,a,.242,.031,.327,white)
    g.rod(p,m.chrome,[x+.082,1.144,a],[x+.082,1.761,a],.006,white)
    g.rod(p,m.enamel,[x-.027,1.144,a],[x-.027,1.246,a],.036,white)
    g.rod(p,m.enamel,[x-.027,1.246,a],[x-.027,1.278,a],.021,0xd73129)
  }
  g.box(p,m.plain,x,1.076,z,.38,.012,.499,0x121d1f)
  for(const k of [-1,1]){
    g.box(p,m.plain,x+.18*k,1.097,z,.02,.042,.504,ink)
    g.box(p,m.plain,x,1.097,z+.244*k,.369,.042,.015,ink)
  }
  g.rod(p,m.enamel,[x-.263,1.11,z],[x-.263,1.593,z],.017,white)
  const pt=i=>[x-.158-.105*Math.cos(i*Math.PI/10),1.594+.105*Math.sin(i*Math.PI/10),z]
  for(let i=0;i<10;i++)g.rod(p,m.enamel,pt(i),pt(i+1),.016,white)
  g.rod(p,m.enamel,pt(10),[x-.053,1.491,z],.016,white)
  for(const s of [-1,1]){
    g.rod(p,m.enamel,[x-.263,1.284,z],[x-.263,1.284,z+s*.113],.017,white)
    g.rod(p,m.enamel,[x-.263,1.28,z+s*.092],[x-.263,1.354,z+s*.092],.019,0x64437f)
  }
  for(const y of [1.125,1.228])g.box(p,m.enamel,x+.108,y,z+.997,.138,.014,.304,white)
  for(const s of [-1,1])g.box(p,m.enamel,x+.108,1.176,z+.997+s*.145,.125,.118,.015,white)
  for(let j=-3;j<=3;j++)g.rod(p,m.trim,[x+.109,1.236,z+.997+j*.038],[x+.109,1.24,z+.997+j*.038],.012,0x627874)
}

function computers(g,b,width,depth){
  const w=width-.15,d=depth-.105
  const m=g.m, floor=g.part(b,'finish',0,.186,0,w,.012,d,level)
  g.box(floor,m.floorTile,0,.186,0,w,.012,d)
  const keys=paint({map:canvasMap(364,124,c=>{
    c.fillStyle='#070b0c';c.fillRect(0,0,364,124)
    for(let row=0;row<6;row++)for(let j=0;j<18;j++){
      const x=3+j*20,y=3+row*20
      c.fillStyle='#333539';c.fillRect(x,y,17,16)
      c.fillStyle='#bac1c5';c.fillRect(x+3,y+3,4,2)
    }
    c.fillStyle='#333539';c.fillRect(67,103,109,16)
  })})
  const bank=g.offset(-.236,0)
  bank.detail=g.detail
  g=bank
  let num=0
  for(const z of [-1.742,1.742]){
    const p=g.part(b,'fixture',0,.578,z,4.806,.776,1.431,level)
    g.shade(p,0,.198,z,5.48,2.139)
    g.box(p,m.enamel,0,.949,z,4.805,.053,1.433,0xf1eee1)
    g.box(p,m.enamel,0,.552,z,4.8,.689,.043,0xc0c5c9)
    for(let i=0;i<6;i++)g.box(p,m.lining,(i-2.5)*.951,.563,z,.045,.744,1.412,0xd0d6d9)
    for(const s of [-1,1]){
      const face=new T.Euler(-Math.PI/2,0,s<0?Math.PI:0)
      for(let i=-2;i<=2;i++){
        const x=.951*i, a=z+s*.204, side=x+s*.372
        g.rod(p,m.panel,[x,.978,a],[x,.993,a],.119,ink)
        g.box(p,m.panel,x,1.091,a,.067,.204,.058,ink)
        g.box(p,m.trim,x,1.301,a,.502,.31,.057,ink)
        g.box(p,m.enamel,x,1.302,a+s*.03,.476,.267,.009,0x10171f)
        g.box(p,m.trim,x,1.312,a-s*.03,.115,.041,.008,0x6c7376)
        for(let j=-2;j<=2;j++)g.box(p,m.trim,x,1.393+j*.009,a-s*.029,.36,.004,.005,0x43444a)
        g.box(p,m.panel,side,1.011,a,.167,.077,.19,ink)
        g.box(p,m.trim,x,.994,z+.474*s,.439,.031,.156,ink)
        g.face(p,keys,x,1.011,z+.474*s,.426,.148,white,face)
        g.box(p,m.plain,side,.979,z+.487*s,.219,.006,.216,0x29272a)
        g.put(p,soft,m.enamel,side,1.004,z+.489*s,.073,.048,.113,ink)
        g.rod(p,m.trim,[side,.992,z+.449*s],[side+.035,.983,z+.279*s],.003,ink)
        const chair=g.part(b,'fixture',x,.421,z+s*.932,.367,.469,.336,level)
        g.put(chair,soft,m.enamel,x,.645,z+s*.932,.367,.05,.336,0x325084)
        for(const a of [-1,1])for(const t of [-1,1])
          g.box(chair,m.metal,x+a*.145,.412,z+s*.932+t*.124,.025,.437,.025,0xa4abb1)
        const u=x-.364*s, v=z+.621*s
        g.put(p,disk,m.trim,u,.979,v,.069,.069,1,0x2285b6,up)
        const label=String(++num)
        for(let k=0;k<label.length;k++)g.face(p,m.label(label[k]),u+s*(k-(label.length-1)/2)*.043,
          .981,v,.065,.091,white,face)
      }
    }
  }
}


// All room frames face the corridor (+Z). Place the jambs in the wall opening
// and leave a continuous walking strip past the ends of the workstations.
function classroomDoor(g,b,shell,width,depth,name){
  const m=g.m, door=width/2-1.02, z=depth/2, finish=m.doorWood
  for(const s of [-1,1]){
    const jamb=door+s*.62, edge=s*width/2, x=(jamb+edge)/2,w=Math.abs(edge-jamb)
    const p=g.part(b,'wall',x,1.88,z,w,3.44,.152,level)
    g.box(p,m.lining,x,1.88,z,w,3.44,.152)
    g.box(p,m.wainscot,x,.81,z+.087,w,1.231,.026)
    g.box(p,m.panel,x,.238,z-.087,w,.121,.026,0x817c72)
    g.box(p,finish,jamb,1.36,z,.084,2.43,.218,0x71392e)
  }
  g.box(shell,m.lining,door,3.051,z,1.24,1.1,.152)
  g.box(shell,finish,door,2.539,z,1.326,.096,.217,0x71392e)
  g.box(shell,m.enamel,door,2.985,z+.1,1.02,.353,.062,white)
  g.label(shell,name,door,2.984,z+.137,.814,.219,0x175b4c)
  const leaf=new Door(g,door,z,1.14,name+'门').leaf()
  for(const s of [-1,1]){
    g.box(leaf,finish,door+.37*s,1.35,z,.383,2.318,.061,0x79362a)
    g.box(leaf,finish,door,1.35+s*.806,z,.365,.714,.061,0x79362a)
    g.box(leaf,m.brushed,door-.393,1.164,z+s*.063,.16,.038,.083,white)
  }
  g.box(leaf,m.pane,door,1.35,z,.37,.912,.029,0x9cbcc7)
}

export function laboratories(g,b,stairWells){
  const m=g.m, {w,d,h}=b.plan, half=w/2-.182, inner=(corridorWidth+.152)/2, depth=d/2-.187-inner
  g.base.setPosition(g.x,h*level,g.z)
  // Split in the wall between adjacent windows. North facade numbers run east to west.
  function between(face,j){
    const a=b.openings.find(row=>row.floor===6&&row.face===face).slots
    return (a[j-1].x+a[j].x)*(face==='N'?-.5:.5)
  }
  const mid=(d/2-.187+inner)/2
  const north=[between('N',6),between('N',4)]
  const south=[-half,between('S',3),between('S',7),half]
  const [west,east]=stairWells
  for(const [lo,hi] of [[-half,west.left],[west.right,north[0]],[north[1],east.left],[east.right,half]]){
    const x=(lo+hi)/2, p=g.part(b,'wall',x,1.872,-inner,hi-lo,3.457,.15,level)
    g.box(p,m.lining,x,1.872,-inner,hi-lo,3.457,.15)
    g.box(p,m.wainscot,x,.8,-inner+.084,hi-lo,1.237,.023)
  }
  for(const {left,right,back} of stairWells){
    const length=-inner-back, z=back+length/2
    for(const x of [left,right]){
      const p=g.part(b,'wall',x,h/2,z,.12,h,length,level)
      g.box(p,m.lining,x,h/2,z,.12,h,length)
    }
    g.box(null,m.lit,(left+right)/2,h-.038,z,.86,.07,.29)
  }
  for(const s of [-1,1]){
    const bounds=s<0?north:south
    for(const x of s<0?north:south.slice(1,-1)){
      const p=g.part(b,'wall',x,1.861,s*mid,.148,3.48,depth,level)
      g.box(p,m.lining,x,1.861,s*mid,.148,3.48,depth)
      g.box(p,m.panel,x,.248,s*mid,.169,.142,depth,0x88837d)
    }
    for(let j=1;j<bounds.length;j++){
      const center=(bounds[j-1]+bounds[j])/2, width=bounds[j]-bounds[j-1]
      const f=g.offset(center,s*mid,s>0?Math.PI:0)
      f.detail={name:'C6',range:32}
      const shell=f.part(b,'ceiling',0,3.523,0,width,.115,depth,level)
      classroomDoor(f,b,shell,width,depth,s<0?'微机室':'实验室')
      const lamps=2*Math.round(width/6.13)
      for(let i=0;i<lamps;i++)for(const z of [-2.04,0,2.04]){
        const x=width*((i+.5)/lamps-.5)
        f.box(shell,m.enamel,x,3.54,z,1.268,.103,.135,white)
        for(const k of [-1,1])f.box(shell,m.lit,x,3.479,z+k*.038,1.204,.036,.044)
      }
      f.box(shell,m.lining,0,3.431,0,.289,.333,depth)
      f.box(shell,m.panel,0,.276,-depth/2+.027,width-.12,.18,.038,0xb2aa9f)
      if(s<0){
        computers(f,b,width,depth)
        continue
      }
      const rows=Math.floor((width-2.5)/2.19)
      for(let i=0;i<rows;i++)for(const z of [-1.746,1.746])
        practicalBench(f,b,(i-(rows-1)/2)*2.19,z)
      // The south rooms are rotated by pi, so local +X is their west wall.
      const front=f.offset(width/2-.108,0,-Math.PI/2)
      front.box(shell,m.enamel,0,1.884,0,3.925,1.472,.068,0xb3b8b7)
      front.box(shell,m.board,0,1.881,.049,3.836,1.377,.048)
      front.box(shell,m.brushed,0,1.187,.087,3.923,.04,.154,white)
      for(const k of [-1,1])front.face(shell,m.posters[k+7],k*2.632,1.981,.024,.719,1.212)
    }
  }
  for(let k=-5;k<=5;k++)g.box(null,m.lit,3*k,3.515,0,1.08,.049,.147)
}
