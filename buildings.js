import * as T from 'three'
import { canvasMap, paint } from './materials.js'
import { finish, glazing as glassFinish } from './finishes.js'
import { Door } from './doors.js'
import { conditioner } from './fixtures.js'
import { dormitoryFloors, dormStairWidth } from './mingzhi.js'
import { laboratories } from './laboratory.js'
import { classrooms } from './classroom.js'
import { southBlock } from './southBlock.js'
import { officeHall } from './office.js'
import { washRoom, diningRoom, stairs, stairStart, stairEnd, hallStairs, hallFlight, railBelowWall } from './dining.js'
import { courtyardTiles, restroom } from './restrooms.js'
import { southeastRestrooms } from './southeastRestrooms.js'
import { hipRoof } from './roofs.js'
import { blocks, centre, exterior, passageEdges, westShift } from './facades.js'
import { corridorWidth, sequence } from './structure.js'

const white=0xf3f1e9, graphite=0x45535a
const west=-Math.PI/2

// The two brick buildings across the track retain their original modular elevations.
function glazing(g,p,x,y,z,w,h,count,shade) {
  const m=g.m
  g.box(p,m.enamel,x,y+h/2,z,w+.17,.088,.22,white)
  g.box(p,m.enamel,x,y-h/2,z,w+.17,.107,.28,white)
  for(const side of [-1,1])g.box(p,m.enamel,x+side*(w/2+.042),y,z,.084,h,.208,white)
  for(let i=1;i<count;i++)g.box(p,m.trim,x-w/2+i*w/count,y,z-.042,.052,h,.09,white)
  g.box(p,m.trim,x,y+h*.193,z-.042,w,.056,.09,white)
  g.face(p,m.pane,x,y,z-.112,w,h,shade)
}

function doorway(g,b,x,w,finish,tint,wide,height) {
  const m=g.m
  const lintel=height-2.58, y=height-lintel/2
  const p=g.part(b,'wall',x,y,0,w,lintel,.31)
  g.box(p,finish,x,y,0,w,lintel,.3,tint)
  const gap=wide?2.77:2.21, side=(w-gap)/2
  const doors=new Door(g,x,-.06,gap-.1,'楼门')
  for(const s of [-1,1]) {
    const dx=x+s*(gap+side)/2
    const jamb=g.part(b,'wall',dx,1.32,0,side,2.56,.34)
    g.box(jamb,finish,dx,1.32,0,side,2.56,.32,tint)
    g.box(jamb,m.chrome,x+s*gap*.5,1.34,.07,.105,2.56,.27,white)
    const leaf=doors.leaf(s),r=doors.half
    g.box(leaf,m.pane,x+s*r/2,1.29,-.06,r-.04,2.39,.04,0x94bdca)
    for(const k of [.031,r-.031])g.box(leaf,m.metal,x+s*k,1.32,-.06,.062,2.45,.09,white)
    for(const y of [.19,1.1,2.51])g.box(leaf,m.metal,x+s*r/2,y,-.06,r,.071,.08,white)
    g.box(leaf,m.chrome,x+s*.12,1.16,.028,.035,.63,.041,white)
  }
  g.box(p,m.metal,x,2.586,0,gap,.086,.28,white)
  if(!wide) {
    g.box(p,m.clear,x,2.94,.91,w+.27,.067,1.75,0xb7d2dc)
    for(const off of [-(w/2-.01),-.8,.8,w/2-.01]) {
      g.box(p,m.metal,x+off,2.91,.88,.072,.1,1.88,graphite)
      g.rod(p,m.metal,[x+off,3.27,.14],[x+off,2.93,1.66],.021,0x807d79)
    }
    g.box(p,m.metal,x,2.91,1.81,w+.27,.109,.078,graphite)
  }
  return p
}

function brickBay(g,b,side,i,j,count,height,bay) {
  const m=g.m, x=(i-(count-1)/2)*bay, y=j*height
  const finish=m.brick,tint=0xcfa092
  if(!j&&!side&&i===Math.floor((count-1)/2))return doorway(g,b,x,bay,finish,tint,false,height)
  const p=g.part(b,'wall',x,y+height/2,0,bay,height,.32,j)
  const end=side%2===1
  const w=end?1.14:1.51,h=1.69,cy=height*.573,edge=(bay-w)/2
  if(end&&i!==3) {
    g.box(p,finish,x,y+height/2,0,bay,height,.32,tint)
  } else {
    g.box(p,finish,x,y+(cy-h/2)/2,0,bay,cy-h/2,.32,tint)
    g.box(p,finish,x,y+(height+cy+h/2)/2,0,bay,height-cy-h/2,.32,tint)
    for(const s of [-1,1])g.box(p,finish,x+s*(bay-edge)/2,y+cy,0,edge,h,.32,tint)
    const r=g.site.random()
    glazing(g,p,x,y+cy,.185,w,h,2,r<.2?0x9db9ce:r<.7?0x739bc0:0xb7cee2)
    if(r>.71){
      const size=w*(r>.924?.97:.32)
      g.box(p,m.trim,x+(i%2?-1:1)*(w-size)*.48,y+cy,-.133,size,h*.973,.035,0x6285a6)
    }
    if(!end&&i%3===0){
      conditioner(g,p,x+.51,y+cy-h/2-.374,.16)
      g.rod(p,m.trim,[x+.66,y+cy-h/2-.44,.38],[x+1.39,y+cy-h/2-.67,.176],.025,0x555150)
    }
  }
  if(j>0&&!end){
    g.box(p,finish,x,y+.092,.207,bay,.149,.174,0x825648)
    g.box(p,m.trim,x,y+.157,.217,bay,.032,.179,0xc0a485)
  }
  if(!j)g.box(p,m.concrete,x,.18,.132,bay,.29,.12,0xb7aea2)
  if(i%5===0&&i>0){
    g.rod(p,m.enamel,[x-bay/2+.08,y,.276],[x-bay/2+.08,y+height,.276],.067,0xddd8cb)
    g.box(p,m.metal,x-bay/2+.08,y+1.11,.267,.158,.049,.177,0xa5a299)
  }
  return p
}

function roofDetails(g,b,p,x,y,z,i,k,nx,nz,level,bay) {
  const m=g.m
  if(k===1 && i%4===2){
    const unit=g.part(b,'roof',x,y+.613,z,1.41,1.09,1.28,level)
    g.box(unit,m.concrete,x,y+.19,z,1.48,.212,1.36,0xb7b3ad)
    g.box(unit,m.panel,x,y+.671,z,1.19,.75,1.07,0xb6b9b8)
    g.box(unit,m.metal,x,y+1.12,z,1.43,.164,1.23,0x898c86)
    for(const s of [-1,1])for(let j=0;j<4;j++)g.box(unit,m.trim,x,y+.464+j*.145,z+s*.546,1.08,.064,.076,graphite)
  }
  if(k===1)for(const off of [-.071,.071]){
    g.box(p,m.metal,x,y+.244,z+1.063+off,bay,.114,.108,0x9d9f9c)
    g.box(p,m.plain,x,y+.155,z+1.063,.131,.137,.381,graphite)
  }
  if(k===nz-1 && i>1 && i<nx-2) {
    g.box(p,m.metal,x,y+1.119,z-1.27,bay,.055,.064,graphite)
    g.box(p,m.metal,x,y+.752,z-1.27,bay,.038,.048,graphite)
    for(const dx of [-1.8,0])g.box(p,m.metal,x+dx,y+.599,z-1.27,.052,1.04,.05,graphite)
  }
  if(nx>8 && nz>3 && i===Math.floor(nx*.613) && k===nz-2){
    const hut=g.part(b,'wall',x,y+1.43,z,3.38,2.7,2.87,level)
    g.box(hut,m.stucco,x,y+1.41,z,3.36,2.66,2.87,0xdad2be)
    g.box(hut,m.concrete,x,y+2.84,z,3.83,.238,3.12,0xaaa296)
    g.box(hut,m.panel,x-.55,y+1.213,z+1.46,1.36,2.21,.082,0x727b7e)
    g.box(hut,m.enamel,x+.864,y+1.68,z+1.451,.826,.59,.049,white)
    g.box(hut,m.pane,x+.864,y+1.68,z+1.487,.736,.51,.022)
  }
}

// The west bay covers the window below 314. Above it the kitchen starts at 316.
const kitchenGrid={nx:4,nz:4}

// Use the measured span for each axis. The slab grid and facade bays are independent.
function interior(g,building,{id,w,d,n,h}) {
  const m=g.m, nx=id==='Cw'?kitchenGrid.nx:id==='N1'?22:10,nz=id==='O'?2:id==='Cw'?kitchenGrid.nz:id==='brick'?4:5
  const bay=w/nx, step=d/nz, teach=id==='B'||id==='D'
  const south=id==='A'||id==='B', sign=south?1:-1, school=id==='A'||teach
  const stairBays=building.openings?.find(r=>r.floor===1&&r.face===(south?'S':'N'))?.slots.filter(q=>q.kind==='door'||q.kind==='narrow')||[]
  const holes=new Map(),edges=Array.from({length:nx+1},(_,i)=>-w/2+i*bay)
  function opening(x,width,z1,z2,firstFlight=0){
    const i=Math.floor((x+w/2)/bay)
    edges[i]=x-width/2
    edges[i+1]=x+width/2
    holes.set(i,[Math.min(z1,z2),Math.max(z1,z2),firstFlight])
  }
  for(const slot of stairBays){
    const x=sign*slot.x
    if(id==='C'){
      hallStairs(g.offset(x,-d/2),building,h)
      const from=hallFlight.start-d/2
      opening(x,hallFlight.width,from,from+hallFlight.run)
    }else if(school){
      // D's west stair mirrors A across the entrance facade. The east stair starts above the office.
      const east=id==='D'&&slot.kind==='narrow'
      const width=east?w/8-.12:id==='B'?4.05:dormStairWidth, z=sign*(d/2-7.88)
      const hand=south?Math.sign(x):1
      const firstFlight=east?1:0, front=z+sign*stairStart
      const rear=east?-d/2+.18:id==='B'?z+sign*stairEnd:sign*d/2
      opening(x,width,front,rear,firstFlight)
      for(let j=firstFlight;j<n-1;j++){
        const f=g.offset(x,z,south?0:Math.PI)
        if(east){
          const scale=(front-rear)/(stairEnd-stairStart)
          f.base.scale(new T.Vector3(1,1,scale))
          f.base.setPosition(f.x,j*h,g.z+front+stairStart*scale)
        }else f.base.setPosition(f.x,j*h,f.z)
        f.level=j
        stairs(f,building,h,width,hand,east)
      }
    }
  }
  if(id==='O'){
    // The central north window is the stair axis on all three levels.
    const {x,width,stairFront}=officeHall(g,building)
    const rear=-d/2+.25, scale=(stairFront-rear)/(stairEnd-stairStart)
    opening(x,width,stairFront,rear)
    for(let j=0;j<n-1;j++){
      const f=g.offset(x,stairFront+stairStart*scale,Math.PI)
      f.base.scale(new T.Vector3(1,1,scale))
      f.base.setPosition(f.x,g.base.elements[13]+j*h,f.z)
      f.level=j
      stairs(f,building,h,width-.23)
    }
  }
  for(let j=0;j<=n;j++){
    const hallStair=id==='C'&&j>=2&&j<n
    if(hallStair){
      // First run is beside the lower stair, return run is directly above it.
      const {width}=hallFlight, landing=-corridorWidth/2-.10
      for(const slot of stairBays){
        const hand=Math.sign(slot.x), x=-slot.x+hand*width/2
        const f=g.offset(x,landing+stairStart,Math.PI)
        f.level=j-1
        f.base.setPosition(f.x,f.level*h,f.z)
        stairs(f,building,h,dormStairWidth,hand)
        opening(x,dormStairWidth,landing,landing+stairStart-stairEnd)
      }
    }
    const y=j*h+.09,roof=j===n,cut=!roof&&j>0&&(school||id==='O'||j===1||hallStair)
    for(let i=0;i<nx;i++){
      const x=cut?(edges[i]+edges[i+1])/2:(i-(nx-1)/2)*bay
      const tile=cut?edges[i+1]-edges[i]:bay
      const hole=cut&&holes.get(i)
      for(let k=0;k<nz;k++){
        const setback=id==='Cw'&&(i===0||k===nz-1)
        if(setback&&j>1)continue
        let lo=-d/2+k*step,hi=lo+step
        const clipped=hole&&j>hole[2]&&hi>hole[0]&&lo<hole[1]
        if(clipped){
          if(lo<hole[0])hi=hole[0]
          else lo=hole[1]
          if(hi-lo<.001)continue
        }
        const z=(lo+hi)/2,length=hi-lo
        const lowRoof=setback&&j===1
        const p=g.part(building,roof||lowRoof?'roof':'slab',x,y,z,tile,.18,length,j)
        const lit=id==='O'&&j>0 || (j===1||j===2)&&id==='Cw' || (id==='C'||school)&&j>=1
        // Carry the washroom ceiling under the upper storey's setback.
        if(id==='Cw'&&(j===1||roof))g.box(p,m.ceiling,x,y-.098,z,tile,.016,length)
        if(lowRoof||roof&&id==='Cw'){
          g.box(p,m.concrete,x,y,z,tile,.18,length,0xaba9a2)
          const first=roof?1:0,side=i===first?-1:i===nx-1?1:0
          const rise=roof?.34:.19, top=y-.09+rise
          if(side){
            const edge=x+side*(tile/2+.13)
            g.box(p,m.stucco,edge,top-rise/2,z,.26,rise,length,0xffdcaa)
            g.box(p,m.panel,edge,top+.025,z,.34,.05,length,0x9a978d)
          }
          if(k===nz-1-first){
            const end=z+length/2+.13
            g.box(p,m.stucco,x+side*.13,top-rise/2,end,tile+Math.abs(side)*.26,rise,.26,0xffdcaa)
            g.box(p,m.panel,x+side*.15,top+.025,end+.02,tile+Math.abs(side)*.3,.05,.3,0x9a978d)
          }
          if(roof)continue
        }else if(roof){
          g.box(p,lit?m.ceiling:m.concrete,x,y,z,tile,.18,length,lit?white:0x989794)
          if(!lit)g.box(p,m.ceiling,x,y-.092,z,tile,.004,length)
        }else{
          g.box(p,m.floorTile,x,y,z,tile,.18,length)
          if(clipped||id==='A'||id==='C'&&j>=3&&j<=5)continue
        }
        if(roof){
          if(n===6||id==='N1'){
            hipRoof(g,p,x,y+.18,z,i,k,nx,nz,bay,step,id==='D'?0x827164:0x687889)
          }else{
            for(const s of [-1,1]){
              if(k===(s>0?nz-1:0)){
                g.box(p,m.stucco,x,y+.239,s*d/2,bay,.38,.32,0xab6050)
                g.box(p,m.panel,x,y+.45,s*d/2,bay+.01,.065,.41,0x868689)
              }
              if(i===(s>0?nx-1:0))g.box(p,m.panel,s*w/2,y+.258,z,.32,.41,step,0x898880)
            }
            if(id==='brick')roofDetails(g,building,p,x,y,z,i,k,nx,nz,j,bay)
          }
          continue
        }
        if(j>1&&id==='brick' && i%3===2 && i<nx-1 && k!==Math.floor(nz/2)){
          const wall=g.part(building,'wall',x+bay/2,y+h/2,z,.15,h,step,j)
          g.box(wall,m.trim,x+bay/2,y+h/2,z,.15,h,step,0xd8d3c3)
        }
        if(lit){
          if(teach||id==='O'||id==='C'&&j===6||id==='Cw'&&j===1&&i===nx-1&&k<2)continue
          const count=id==='C'&&j<3?2:1
          for(let k=0;k<count;k++){
            const a=x+(k-(count-1)/2)*1.72
            g.box(p,m.trim,a,y-.142,z,.156,.105,1.56,0xd0d1cc)
            g.box(p,m.lit,a,y-.203,z,.118,.029,1.5)
          }
        }else if(j&&k!==1)g.box(p,m.enamel,x,y-.113,z,.17,.045,1.49,0xe4ece7)
      }
    }
  }
  // Use the actual slab cuts for the sixth-floor corridor and stair enclosures.
  if(id==='C')return Array.from(holes,([i,[back]])=>({left:edges[i],right:edges[i+1],back})).sort((a,b)=>a.left-b.left)
}

function brickBuilding(g,name,h){
  const nx=10,nz=4,stories=3,bay=3.6
  const building=g.site.building(name)
  const sides=[]
  for(let side=0;side<4;side++) {
    const count=side%2?nz:nx
    const frame=g.offset(0,0,side*Math.PI/2).offset(0,(side%2?nx:nz)*bay/2)
    const levels=[]
    for(let j=0;j<stories;j++) {
      const row=[]
      for(let i=0;i<count;i++)row.push(brickBay(frame,building,side,i,j,count,h,bay))
      levels.push(row)
    }
    sides.push(levels)
  }
  interior(g,building,{id:'brick',w:nx*bay,d:nz*bay,n:stories,h})
  const m=g.m,n=nx,front=g.offset(0,nz*bay/2)
  const owner=(k,j=0)=>sides[0][j][k]
  const left=g.offset(n*bay/2,0,-west)
  for (let i=0;i<4;i++){
    left.letter(sides[1][i>1?1:2][1],'立德树人'[i],-2.25,9.23-i*1.79,.256,1.15,white)
    left.letter(sides[1][i>1?1:2][1],'为国育才'[i],.31,9.23-i*1.79,.256,1.15,white)
  }
  for(const s of [-1,1])front.box(owner(s<0?0:n-1,2),m.stucco,s*(bay*n/2-.23),8.65,.33,.51,3.72,.49,0x753a33)
  if(g.x>-110)for(const [i,ch] of Array.from('追光中学').entries()){
    const x=(i-1.5)*4.5
    const p=owner(Math.floor(x/bay+n/2),2)
    front.letter(p,ch,x,h*3+1.65,.16,1.89,0xb42d20,.14)
    for(const s of [-1,1])front.rod(p,m.metal,[x+s*.6,h*3,-1.54],[x+s*.6,h*3+2.1,0],.043,graphite)
  }
}

// Facing west from the yard, the laundry is the smaller bay on the left (south).
const laundryWidth=5.30, serviceCream=0xeadcb2

function serviceEntrance(g,b,w,boiler=false) {
  const m=g.m, top=.138+b.plan.h-.192, half=1.10, head=2.59
  const edge=0xe8e9e6, frame=0xe6ebee
  const wall=(x,width,lo,hi)=>{
    const mid=(lo+hi)/2
    const p=g.part(b,'wall',x,mid,-.09,width,hi-lo,.18)
    g.box(p,m.enamel,x,mid,-.09,width,hi-lo,.18,serviceCream)
    g.box(p,m.roomPaint,x,mid,-.186,width,hi-lo,.012)
    for(let u=-w/2+.265;u<w/2;u+=.53)if(Math.abs(u-x)<width/2-.003)
      g.box(p,m.panel,u,mid,.002,.009,hi-lo,.006,0xcabf9f)
    return p
  }
  const header=wall(0,w,head,top)
  const swing=boiler?new Door(g,0,-.036,2.12,'锅炉房玻璃门','outward'):null
  const glass=boiler?glassFinish(paint({color:0xa0c4d9,metalness:.15,roughness:.10,transparent:true,
    opacity:.14,depthWrite:false,side:T.DoubleSide},false)):m.pane
  const sill=g.part(b,'slab',0,.151,-.09,half*2,.038,.18)
  g.box(sill,m.brushed,0,.151,-.09,half*2,.038,.18,0xc3c4bc)
  g.box(header,m.enamel,0,head,-.038,half*2+.12,.085,.175,frame)
  for(const s of [-1,1]){
    wall(s*(w/2+half)/2,w/2-half,.138,head)
    g.box(header,m.enamel,s*half,1.359,-.037,.084,2.41,.176,frame)
    // The laundry stays open. The boiler room starts closed with two transparent leaves.
    const leaf=boiler?g.offset(s*1.06,-.036,s>0?Math.PI:0):g.offset(s*half,.054,-Math.PI/2)
    const door=boiler?swing.leaf(s):leaf.part(b,'fixture',.53,1.363,0,1.06,2.344,.072)
    leaf.face(door,glass,.53,1.493,0,.944,2.027)
    for(const u of [.04,1.02])leaf.box(door,m.enamel,u,1.363,0,.08,2.344,.072,frame)
    leaf.box(door,m.enamel,.53,.333,0,.94,.284,.065,edge)
    for(const y of [.49,2.21,2.494])leaf.box(door,m.enamel,.53,y,0,.94,.08,.072,frame)
    for(const t of [-1,1]){
      leaf.rod(door,m.chrome,[.916,.913,t*.108],[.916,1.53,t*.108],.022,graphite)
      for(const y of [.958,1.485])leaf.rod(door,m.chrome,[.916,y,0],[.916,y,t*.108],.021,graphite)
    }
    for(const y of [.51,1.36,2.257])leaf.rod(door,m.brushed,[.009,y-.075,0],[.009,y+.075,0],.039,graphite)
  }
  if(boiler)return
  for(const [i,c] of [...'追光高中智能化洗衣房'].entries()){
    const x=(i-4.5)*.488
    g.label(header,c,x+.012,2.984,.009,.508,.496,0x8d8066)
    g.label(header,c,x,3.002,.038,.508,.496,0x202127)
  }
}

// The upright vessel is visible through the closed doors. Finishes are illustrative.
function boilerRoom(g,b,w) {
  const m=g.m, floor=g.part(b,'slab',-.09,.152,-3.77,w-.18,.036,7.18)
  g.box(floor,m.floorTile,-.09,.152,-3.77,w-.18,.036,7.18)
  g.box(floor,m.ceiling,-.09,3.36,-3.77,w-.18,.054,7.18)
  g.box(floor,m.roomPaint,-.09,1.75,-7.34,w-.18,3.2,.032)
  for(const s of [-1,1]){
    g.box(floor,m.roomPaint,s*(w/2-.106)-.09,1.75,-3.77,.032,3.2,7.18)
    g.box(floor,m.lit,s*1.94,3.29,-3.77,.24,.045,2.41)
  }
  const q=g.offset(-.19,-3.76), tank=q.part(b,'fixture',0,1.58,0,2.32,2.82,2.32)
  const body=new T.CylinderGeometry(1,1,1,48)
  const steel=finish(paint({metalness:.48,roughness:.32,emissive:0x2a3034}),'steel')
  const ring=(y,r,h,color)=>q.put(tank,body,steel,0,y,0,r,h,r,color)
  ring(.294,1.15,.248,0x37464d)
  ring(1.562,1.054,2.30,0xb7c5c9)
  const dome=new T.SphereGeometry(1,40,14,0,Math.PI*2,0,Math.PI/2)
  q.put(tank,dome,steel,0,2.703,0,1.05,.272,1.05,0xb7c5c9)
  for(const y of [.445,1.08,2.112,2.693])ring(y,1.073,.055,0x667981)
  ring(3.145,.177,.41,0x637078)
  ring(2.981,.271,.095,0x455960)
  q.box(tank,m.panel,-.237,1.465,1.051,.512,.342,.156,0x395267)
  q.box(tank,m.enamel,-.237,1.49,1.137,.367,.151,.026,0xe7ece4)
  q.label(tank,'立式锅炉',-.237,1.49,1.154,.326,.093,0x20384a)
  q.rod(tank,m.brushed,[-.23,1.915,1.03],[-.23,1.915,1.145],.126,0x35464b)
  q.rod(tank,m.enamel,[-.23,1.915,1.147],[-.23,1.915,1.155],.096,white)
  q.rod(tank,m.panel,[-.23,1.915,1.16],[-.176,1.973,1.16],.009,0xad3d28)
  for(const s of [-1,1]){
    const color=s<0?0x427d95:0xad5140
    q.rod(tank,m.enamel,[s*1.297,.19,.18],[s*1.297,2.42,.18],.067,color)
    q.rod(tank,m.enamel,[s*1.297,2.42,.18],[s*.95,2.42,.18],.067,color)
    q.ball(tank,m.enamel,s*1.297,2.42,.18,.077,color)
  }
}

// The long sides face north and south. The short ends have fixed panels.
function distributionBox(g) {
  const m=g.m, shell=0x42b9b2, trim=0x328889, steel=0x303e4a
  g.box(null,m.concrete,0,.024,0,7.16,.048,6.14,0xd3d3cd)
  const scale=new T.Vector3().setScalar(1.06)
  g.base.scale(scale)
  const p=g.part(g.site.building('北院 · 配电箱'),'fixture',0,1.6,0,6.4,3.2,2.82)
  g.shade(p,0,.052,0,7.55,3.58)
  g.box(p,m.concrete,0,.345,0,6.4,.60,2.82,0x4e525a)
  g.box(p,m.panel,0,.654,0,6.41,.025,2.83,0x858d91)
  g.box(p,m.panel,0,.72,0,6.04,.112,2.46,steel)
  g.box(p,m.panel,0,1.91,0,6.12,2.28,2.48,trim)
  g.box(p,m.panel,0,3.059,0,6.26,.046,2.61,steel)
  g.box(p,m.enamel,0,3.128,0,6.38,.101,2.73,0x40586b)
  g.box(p,m.panel,0,3.184,0,6.38,.016,2.73,0x637989)

  const warning=paint({map:canvasMap(256,224,c=>{
    const triangle=new Path2D('M128 13L243 211H13Z')
    c.fillStyle='#ffdc21'
    c.fill(triangle)
    c.strokeStyle=c.fillStyle='#171e20'
    c.lineWidth=10
    c.lineJoin='round'
    c.stroke(triangle)
    c.fill(new Path2D('M134 61H159L128 117L164 108L110 188L125 135L92 144Z'))
  }),alphaTest:.5},false)
  for(const s of [-1,1]){
    const face=g.offset(0,0,s===1?0:Math.PI)
    face.base.scale(scale)
    for(const x of [-2,0,2]){
      face.box(p,m.panel,x,.395,1.413,.42,.09,.012,0x1b272c)
      face.box(p,m.metal,x,.435,1.428,.44,.022,.041,steel)
    }
    for(let i=0;i<6;i++){
      const x=i-2.5, dir=i%2?-1:1, latch=x+dir*.417
      face.box(p,m.enamel,x,1.901,1.251,.989,2.222,.045,shell)
      for(const y of [1.043,1.915,2.784])face.box(p,m.panel,x-dir*.477,y,1.281,.033,.094,.025,steel)
      face.box(p,m.brushed,latch,1.838,1.278,.089,.184,.011,white)
      face.box(p,m.panel,latch,1.838,1.286,.062,.15,.008,steel)
      face.box(p,m.brushed,latch,1.849,1.295,.029,.124,.023,white)
      face.face(p,warning,x-dir*.164,2.638,1.277,.208,.182)
    }
    for(const z of [-.603,.603])g.box(p,m.enamel,s*3.066,1.901,z,.034,2.195,1.154,shell)
  }
}

// West is open to the yard. Keep the south wall separate from the trimmed blue roof.
function wasteYard(site) {
  const g=site.at(11.60,-96.95), b=site.building('北院 · 露天垃圾场'), m=g.m
  const floor=g.part(b,'slab',0,.028,0,9,.056,7.30)
  g.box(floor,m.concrete,0,.028,0,9,.056,7.30,0xb4aea2)
  for(const [x,z,w,d] of [[0,-3.55,9,.20],[0,3.55,9,.20],[4.4,0,.20,6.9]]){
    const wall=g.part(b,'wall',x,.626,z,w,1.14,d)
    g.box(wall,m.stucco,x,.59,z,w,1.07,d,0xbcb5a5)
    g.box(wall,m.concrete,x,.174,z,w+.019,.238,d+.019,0x7f807a)
    g.box(wall,m.concrete,x,1.157,z,w+.05,.08,d+.05,0xd1cec1)
  }
  // A few tied bags and cardboard boxes show the use of the open enclosure.
  for(const [x,z,r] of [[3.76,2.63,.43],[3.72,1.75,.39],[3.1,2.1,.36],[2.77,2.76,.38],[3.76,.92,.32]]){
    const p=g.part(b,'fixture',x,.056+r,z,r*2,r*2,r*2)
    g.ball(p,m.plain,x,.056+r,z,r,0x343e41)
    g.rod(p,m.plain,[x,.056+1.89*r,z],[x+.04,.056+2.19*r,z],.073,0x262e32)
  }
  for(const [x,z,w,h] of [[3.44,-2.54,1.10,.76],[2.27,-2.48,.94,.52],[3.44,-1.55,.79,.61]]){
    const p=g.part(b,'fixture',x,.056+h/2,z,w,h,.82)
    g.box(p,m.plain,x,.056+h/2,z,w,h,.82,0xb38d61)
    g.box(p,m.panel,x,.056+h/2,z,.082,h+.008,.83,0xe1c69c)
  }
}

// Video 08, 20.80 s. Only the photographed window bay is fitted out.
function laundry(g,b) {
  const m=g.m,{d,h}=b.plan, w=laundryWidth, depth=b.plan.w, wallHeight=h-.192
  const east=g.offset(depth/2,(d-w)/2,Math.PI/2)
  const shell=(x,z,width,depth)=>{
    const p=east.part(b,'wall',x,.138+wallHeight/2,z,width,wallHeight,depth)
    east.box(p,m.enamel,x,.138+wallHeight/2,z,width,wallHeight,depth,serviceCream)
    return p
  }
  const service=d-w
  shell(d/2,-(depth+7.36)/2,service,depth-7.36)
  shell(d-w/2-.09,-3.77,.18,7.18)
  const north=east.offset(d/2,0)
  serviceEntrance(north,b,service,true)
  boilerRoom(north,b,service)
  const back=shell(0,-(depth+7.36)/2,w,depth-7.36)
  for(const s of [-1,1])shell(s*(w/2-.09),-3.77,.18,7.18)
  serviceEntrance(east,b,w)
  const f=east.offset(0,-7.36)
  const slab=f.part(b,'slab',0,.15,3.59,w-.36,.04,7.18)
  f.box(slab,m.floorTile,0,.15,3.59,w-.36,.04,7.18)
  const ceiling=.138+wallHeight-.045, lining=ceiling-.14, mid=.14+lining/2
  f.box(slab,m.ceiling,0,ceiling,3.59,w-.36,.058,7.18)
  for(const s of [-1,1]){
    f.box(slab,m.roomPaint,s*(w/2-.193),mid,3.59,.023,lining,7.18)
    f.box(slab,m.lit,s*1.18,ceiling-.065,3.592,1.47,.049,.194)
  }
  f.box(back,m.roomPaint,0,mid,.012,w-.36,lining,.024)
  f.box(back,m.tiles,0,.584,.033,w-.36,.817,.031,0xe3dfd6)
  const bright=paint({color:0xfaf8e9,emissive:0xe8ece6,roughness:.34},false)
  f.box(back,bright,0,1.906,.049,1.91,1.824,.026)
  for(const y of [.997,2.328,2.818])f.box(back,m.enamel,0,y,.106,2.01,.058,.083,white)
  for(const u of [-.955,-.472,0,.472,.955])f.box(back,m.enamel,u,1.906,.102,.042,1.86,.087,white)
  f.box(back,m.trim,0,.965,.114,2.105,.059,.219,white)
  const sheet=canvasMap(512,512,(ctx,width,height)=>{
    const shade=ctx.createLinearGradient(0,0,width,height*.19)
    for(const [stop,color] of [[0,'#959597'],[.26,'#f8f5ef'],[.48,'#dfdeda'],[.91,'#a9a8a5'],[1,'#c8c5bd']])shade.addColorStop(stop,color)
    ctx.fillStyle=shade
    ctx.fillRect(0,0,width,height)
    for(let i=0;i<height;i+=3){
      ctx.fillStyle=i%2?'#ffffff12':'#0c0c0c0b'
      ctx.fillRect(0,i,width,1)
    }
  })
  const steel=finish(paint({map:sheet,metalness:.46,roughness:.27,emissive:0x706e68,emissiveMap:sheet}),'steel')
  const holes=canvasMap(768,192,(c,w,h)=>{
    c.fillStyle='#ccc9c1'
    c.fillRect(0,0,w,h)
    c.fillStyle='#302e2c'
    for(let i=0;i<18;i++)for(let j=0;j<76;j++){
      c.beginPath()
      c.arc((j+.25+(i%2)*.5)*w/76,(i+.5)*h/18,2.4,0,Math.PI*2)
      c.fill()
    }
  })
  const drum=finish(paint({map:holes,side:T.DoubleSide,metalness:.51,roughness:.29,emissive:0x736657,emissiveMap:holes}),'steel')
  const ring=new T.TorusGeometry(.463,.025,10,64)
  const disc=new T.CircleGeometry(.441,64)
  const tube=new T.CylinderGeometry(.431,.431,.726,64,1,true)
  const black=0x212326,silver=0xe1e1db
  // The dryer is on the left when entering from the east. Its depth is estimated.
  for(const type of ['low','high','dryer']){
    const dryer=type==='dryer', high=type==='high'
    const top=high?2.582:2.217, y=high?1.233:1.069, rear=dryer?1.074:1.4035
    const scale=.88
    const q=dryer?f.offset(-2.401+rear*scale,5.62,Math.PI/2):f.offset(high?1.304:-1.304,1.723)
    // Keep the smaller dryer against the same wall, anchored at the finished floor.
    if(dryer)q.base.scale(new T.Vector3(scale,scale,scale)).setPosition(q.x,.17*(1-scale),q.z)
    q.detail={name:'N4 · 滚筒设备',range:24}
    const machine=q.part(b,'fixture',0,(top+.17)/2,(.055-rear)/2,1.843,top-.17,rear+.055)
    q.box(machine,steel,0,(top+.17)/2,-(rear+.7425)/2,1.84,top-.17,rear-.7425)
    for(const dir of [-1,1])q.box(machine,steel,dir*.903,(top+.17)/2,-.381,.036,top-.17,.763)
    q.box(machine,steel,0,top-.213,-.38,1.84,.426,.779)
    q.box(machine,steel,0,.279,-.38,1.84,.218,.779)
    // The opening is cut out of the sheet so the perforated drum has real depth.
    const face=new T.Shape()
    face.moveTo(-.9,.388);face.lineTo(.9,.388);face.lineTo(.9,top-.426);face.lineTo(-.9,top-.426)
    face.closePath()
    const hole=new T.Path()
    hole.absarc(0,y,.432,0,Math.PI*2,true)
    face.holes.push(hole)
    const panel=new T.ShapeGeometry(face,32)
    const {position,uv}=panel.attributes
    for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i)/1.8+.5,position.getY(i)/top)
    q.put(machine,panel,steel,0,0,.001,1,1,1)
    q.put(machine,tube,drum,0,y,-.35,1,1,1,silver,new T.Euler(Math.PI/2,0,0))
    q.put(machine,disc,steel,0,y,-.712,1,1,1,0xc0bfb9)
    q.put(machine,ring,m.brushed,0,y,-.673,.887,.887,.85,silver)
    for(let j=0;j<3;j++){
      const angle=j*Math.PI*2/3
      q.box(machine,steel,.403*Math.sin(angle),y-.403*Math.cos(angle),-.335,.076,.057,.626,silver,angle)
    }
    q.put(machine,ring,m.enamel,0,y,.037,1.057,1.057,2.11,black)
    q.put(machine,ring,m.chrome,0,y,.094,.991,.991,1.41,silver)
    q.put(machine,ring,steel,0,y,.065,1.15,1.15,1,silver)
    if(!high)q.put(machine,disc,m.pane,0,y,.059,.989,.989,1,0x5a5a59)
    q.box(machine,m.enamel,.519,y,.063,.171,.697,.137,black)
    q.box(machine,m.brushed,-.524,y,.106,.201,.086,.146,silver)
    q.rod(machine,m.chrome,[-.653,y-.098,.194],[-.653,y+.098,.194],.024,silver)
    for(const x of [-.851,.851])for(const v of [.295,y,top-.087])q.ball(machine,m.chrome,x,v,.014,.016,silver)
    const x=high?.536:-.4
    q.box(machine,m.brushed,x,top-.207,.011,.525,.273,.017,silver)
    q.box(machine,m.panel,x,top-.207,.023,.495,.244,.032,black)
    q.box(machine,m.plain,x-.053,top-.159,.045,.311,.068,.025,0x181c23)
    q.label(machine,'00:00',x-.053,top-.159,.063,.17,.049,0xf35347)
    for(let i=0;i<8;i++)q.ball(machine,m.enamel,x-.188+i*.054,top-.256,.051,.017,i<2?0x6ac1a0:0xc3c6b9)
    q.label(machine,dryer?'滚筒烘干机':'全自动洗衣机',-x,top-.214,.021,.458,.084,0x374769)
    if(dryer){
      q.box(machine,m.panel,0,1.727,.018,1.48,.107,.033,graphite)
      for(let i=0;i<20;i++)q.box(machine,m.brushed,-.684+i*.072,1.727,.041,.018,.101,.019,silver)
      for(let i=0;i<3;i++)q.ball(machine,m.enamel,.13+i*.043,top-.21,.026,.014,0xe58042)
    }else{
      q.box(machine,m.roomPaint,-.676,y+.461,.015,.249,.367,.022)
      for(let j=0;j<8;j++)q.box(machine,m.panel,-.676,y+.58-j*.031,.031,.201,.008,.005,j===0?0xb84437:0x6f7777)
    }
    q.box(machine,m.enamel,0,.386,.018,1.766,.012,.024,black)
    q.box(machine,m.enamel,0,.183,-rear*.46,1.661,.033,rear*.873,black)
    q.shade(machine,0,.173,-rear*.47,2.423,rear+.58)
  }
}

// Frames 73 and 76: the west elevation starts at the red wall, facing the track.
// Local +X runs south towards the stand. Keep the first bay open on both sides.
function libraryDoor(g,b,p,x) {
  const m=g.m, black=0x22272a, w=1.44, steel=0xd4d1c5
  const door=new Door(g,x,0,w,'图书室门')
  const glass=paint({color:0x25313a,transparent:true,opacity:.62,roughness:.08,metalness:.19,side:T.DoubleSide,depthWrite:false},false)
  g.box(p,m.enamel,x,2.369,0,w+.148,.082,.226,0xe3d8b6)
  for(const s of [-1,1]){
    const leaf=door.leaf(s), u=x+s*w/4
    g.box(p,m.enamel,x+s*(w/2+.036),1.21,0,.072,2.26,.226,0xe3d8b6)
    g.box(leaf,m.panel,u,.65,0,w/2-.033,1.104,.061,black)
    for(let i=-5;i<=5;i++)g.box(leaf,m.trim,u+i*.048,.65,.034,.009,.92,.008,0x191e21)
    g.face(leaf,glass,u,1.727,0,w/2-.11,1.062)
    for(const dx of [.038,w/2-.038])g.box(leaf,m.enamel,x+s*dx,1.211,0,.073,2.23,.09,black)
    for(const y of [.15,1.204,2.268])g.box(leaf,m.enamel,u,y,0,w/2-.012,.108,.094,black)
    if(s<0)for(const side of [-1,1]){
      g.rod(leaf,m.brushed,[x+s*.084,1.169,side*.045],[x+s*.084,1.169,side*.101],.035,steel)
      g.rod(leaf,m.brushed,[x+s*.084,1.169,side*.102],[x+s*.211,1.169,side*.102],.014,steel)
    }
  }
}

function libraryNotice(g,p) {
  const motto='读一流的书　做一流的人'
  g.label(p,motto,2.302,2.688,.017,4.008,.368,0x201f1a,'bold 90px KaiTi,STKaiti,serif')
  const map=g.m.textures['library-board']
  g.box(p,g.m.enamel,3.235,1.775,.017,2.445,1.299,.038,0xbeb8a5)
  g.face(p,paint({map,roughness:.45,emissiveMap:map,emissive:0x929092},false),3.235,1.775,.038,2.417,1.274)
}

function libraryStairs(g,b,upper,wallBottom,wallDepth,end) {
  const {w,d,h}=b.plan,m=g.m
  const start=4.59,run=end-start,mid=(start+end)/2, count=18
  const z=-1.148, width=1.616, rise=(h-.086)/count, step=run/count
  const steel=0xe2e1dc, pitch=Math.atan2(h-.086,run), span=Math.hypot(run,h-.086)
  const stair=g.part(b,'fixture',mid,h/2,z,run,h,width)
  g.box(stair,m.plain,start-.265,.097,z,.53,.022,width-.12,0xe44433)
  g.box(stair,m.lining,mid,h/2-.064,z,span,.16,width,white,pitch)
  for(let i=0;i<count;i++){
    const x=start+step*(i+.5), y=.086+(i+1)*rise
    g.box(stair,m.concrete,x,y-.126,z,step,.187,width,0x767470)
    g.box(stair,m.floorTile,x-.014,y-.019,z,step+.028,.038,width+.01)
    g.box(stair,m.trim,x-step/2,y+.001,z,.022,.003,width-.04,0x474647)
  }
  const rail=z+width/2
  const side=g.part(b,'fixture',mid,h/2,rail,run+.075,h,.074)
  g.box(side,m.enamel,mid,h/2-.029,rail,span,.192,.094,white,pitch)
  for(let i=0;i<=count*2;i++){
    const x=start+step*i/2, y=.086+rise*i/2
    railBelowWall(g,side,m.brushed,[x,y,rail],[x,y+1,rail],i%8?.012:.03,steel,wallBottom)
  }
  for(const dy of [.205,.896,1.012])
    railBelowWall(g,side,m.brushed,[start,.086+dy,rail],[end,h+dy,rail],dy>1?.042:.016,steel,wallBottom)
  g.rod(side,m.brushed,[start,.111,rail],[start,1.097,rail],.038,steel)
  g.ball(side,m.brushed,start,1.098,rail,.043,steel)

  // Leave an opening in the slab above the flight, including headroom at its foot.
  function slab(x1,x2,z1,z2){
    const x=(x1+x2)/2,z=(z1+z2)/2
    const p=g.part(b,'slab',x,h-.094,z,x2-x1,.188,z2-z1,1)
    g.box(p,m.floorTile,x,h-.09,z,x2-x1,.196,z2-z1)
  }
  slab(.22,d-.22,-w+.26,-2)
  slab(.22,start,-2,-.21)
  slab(end,d-.22,-2,-.21)
  for(const [a,c,len,yaw] of [[mid,-2,run,0],[start,-1-wallDepth/2,2-wallDepth,Math.PI/2]]){
    const r=g.offset(a,c,yaw),p=r.part(b,'fixture',0,h+.515,0,len,1.03,.063,1)
    for(const y of [.16,1.02])r.rod(p,m.brushed,[-len/2,h+y,0],[len/2,h+y,0],.029,steel)
    for(let u=yaw?c:-len/2;u<=len/2;u+=.15){
      if(u>=-len/2)r.rod(p,m.brushed,[u,h,0],[u,h+1.02,0],.016,steel)
    }
  }
  g.box(upper,m.ceiling,d/2,h*2-.058,-w/2,d-.44,.116,w-.44)
}

// Local +X points north (right when looking at the east entrance), +Z into the alley.
function libraryFront(g,b,upper,lo,hi,clear) {
  const {d,w,h}=b.plan,m=g.m, top=h*2, yellow=0xffe6a1
  function wall(x,y,z,width,height,depth){
    const p=g.part(b,'wall',x,y,z,width,height,depth,y>h?1:0)
    g.box(p,m.lining,x,y,z,width,height,depth,yellow)
    return p
  }
  // The library and the open field passage have independent entrances.
  for(const x of [lo-.12,hi+.12])wall(x,h/2,-w/2,.24,h,w-.005)
  wall((hi+d-.24)/2,h/2,-.142,d-hi-.24,h,.28)
  wall((lo+hi)/2,(h+clear)/2,-.14,hi-lo,h-clear,.28)
  g.box(upper,m.ceiling,(lo+hi)/2,h-.229,-w/2,hi-lo,.092,w-.56)
  for(const z of [-w/4,-3*w/4]){
    g.box(upper,m.panel,(lo+hi)/2,h-.315,z,.286,.08,1.26,0x86827a)
    g.box(upper,m.lit,(lo+hi)/2,h-.366,z,.226,.022,1.19)
  }
  const cx=1.23,partition=lo-.24
  wall((.24+.51)/2,h/2,-2.10,.51-.24,h,.22)
  wall((1.95+partition)/2,h/2,-2.10,partition-1.95,h,.22)
  const lintel=wall(cx,(h+2.33)/2,-2.10,1.44,h-2.33,.22)
  libraryDoor(g.offset(0,-2.10),b,lintel,cx)
  libraryNotice(g.offset(0,-1.99),lintel)
  const tileWidth=partition-.234, tileCenter=.228+tileWidth/2
  g.box(lintel,m.floorTile,tileCenter,.087,-(w+1.72)/2,tileWidth,.008,w-2.32)
  g.box(lintel,m.floorTile,tileCenter,.087,-1.01,tileWidth,.008,2.02)
  for(const x of [1.28,4.47,partition-1])g.box(lintel,m.lit,x,h-.22,-(w+2)/2,1.29,.066,.236)
  g.box(lintel,m.ceiling,2.415,3.046,-.997,4.35,.104,2.005,white)
  for(const x of [.98,3.15]){
    g.rod(lintel,m.enamel,[x,2.966,-1],[x,2.994,-1],.18,0xaaa9a5)
    g.rod(lintel,m.lit,[x,2.94,-1],[x,2.966,-1],.164)
  }
  // A glimpse of the pale shelving visible through the glazed double doors.
  const books=sequence(1618), palette=[0xd2dbd8,0xbc6746,0xe0bb62,0x668d97,0xf4efdf,0x48567f]
  for(const shelf of [g.offset(4.28,.5-w),g.offset(partition-.27,-(w+2)/2,-Math.PI/2)]){
    const p=shelf.part(b,'fixture',0,1.15,0,2.12,2.13,.34)
    for(const x of [-1.046,0,1.046])shelf.box(p,m.wood,x,1.15,0,.034,2.13,.34)
    shelf.box(p,m.wood,0,1.15,-.16,2.1,2.13,.026)
    for(let i=0;i<=6;i++){
      const y=.137+i*.342
      shelf.box(p,m.wood,0,y,0,2.12,.028,.345)
      if(i===6)break
      for(let j=-19;j<=19;j++)if(j){
        const ht=.267+.04*books()
        shelf.box(p,m.plain,j*.052,y+.014+ht/2,.024,.05,ht,.238,palette[Math.floor(books()*palette.length)])
        shelf.box(p,m.trim,j*.052,y+.071,.145,.041,.026,.006,white)
      }
    }
  }
  // The east elevation has a low continuous fascia and white-framed upper windows.
  const fasciaY=3.35, fasciaHeight=.718, wallDepth=.232
  libraryStairs(g,b,upper,fasciaY-fasciaHeight/2,wallDepth,partition-.02)
  const front=wall(d/2,(top+h)/2,-wallDepth/2,d-.48,h,wallDepth)
  g.box(front,m.lining,lo/2,fasciaY,-.09,lo,fasciaHeight,.31,0xffe19d)
  const title='追光高中智慧校园图书室'
  for(const [i,c] of [...title].entries()){
    const x=(i+.5)*lo/title.length
    g.label(front,c,x+.016,3.33,.068,.548,.578,0x9e855b)
    g.label(front,c,x,3.35,.096,.548,.578,0x19191b)
  }
  const inside=g.offset(0,-.232,Math.PI)
  for(const x of [2.03,6.89,(lo+hi)/2]){
    g.box(front,m.plain,x,5.43,.019,1.51,1.7,.018,0x708694)
    glazing(inside,front,-x,5.43,.14,1.49,1.68,2,0xbed7e7)
    glazing(g,front,x,5.43,.147,1.49,1.68,2,0xb8cad4)
    g.box(front,m.concrete,x,4.52,.084,1.774,.054,.278,0xefe1bf)
  }
  for(const y of [3.98,5.04,6.10,7.16])g.box(front,m.trim,d/2,y,.003,d,.012,.008,0xc79d67)
  for(const x of [4.58,lo])g.box(front,m.enamel,x,(top+h)/2,.008,.024,h,.024,0xf9ddaa)
}

function northEntry(g,b) {
  const {w,d,h}=b.plan, m=g.m, face=g.offset(-w/2,-d/2,west)
  const yellow=0xf1ca8f, base=0xb98e66, edge=0x6f665b, top=h*2
  const door=d-10.52, opening=4.34, left=door-opening/2, right=door+opening/2, clear=3.10
  const floor=g.part(b,'slab',0,.043,0,w,.086,d)
  g.box(floor,m.paving,0,.043,0,w,.086,d,0xd7d0c4)
  face.box(floor,m.concrete,door,.043,.349,opening+.12,.086,.702,0xbdb7ad)
  const upper=g.part(b,'wall',-w/2+.14,(top+h)/2,0,.28,h,d,1)
  g.box(upper,m.stucco,-w/2+.14,(top+h)/2,0,.28,h,d,yellow)
  g.box(upper,m.panel,0,top+.04,0,w+.12,.08,d+.12,edge)
  for(let x=-w/2+.24;x<w/2;x+=.51)g.box(upper,m.metal,x,top+.094,0,.033,.036,d,edge)

  for(const x of [.12,d-.12]){
    const p=face.part(b,'wall',x,h/2,-w/2,.24,h,w)
    face.box(p,m.stucco,x,h/2,-w/2,.24,h,w,yellow)
    const cap=face.part(b,'wall',x,(top+h)/2,-w/2-.14,.24,h,w-.28,1)
    face.box(cap,m.stucco,x,(top+h)/2,-w/2-.14,.24,h,w-.28,yellow)
    const inner=x<1?.25:d-.25
    face.box(p,m.lining,inner,1.75,-w/2,.02,3.33,w-.46)
    face.box(p,m.panel,inner,.17,-w/2,.045,.17,w-.46,edge)
  }
  const windows=[door+3.96,door+8.51]
  function bay(depth,start,end,openings){
    function wall(lo,hi,bottom=0,cap=h){
      const x=(lo+hi)/2, width=hi-lo, height=cap-bottom, y=bottom+height/2
      const p=face.part(b,'wall',x,y,depth,width,height,.28)
      face.box(p,m.stucco,x,y,depth,width,height,.28,yellow)
      if(!bottom)face.box(p,m.panel,x,.194,depth,width,.291,.327,base)
      for(const u of [1.02,2.13,3.25])if(u>bottom&&u<cap)face.box(p,m.trim,x,u,depth,width,.014,.286,0xbe965f)
      return p
    }
    wall(.24,start)
    const p=wall(start,end,clear)
    for(const x of [start,end])face.box(p,m.panel,x,1.575,depth,.062,3.05,.354,edge)
    face.box(p,m.panel,(start+end)/2,clear,depth,end-start+.06,.066,.354,edge)
    let cursor=end
    for(const x of openings){
      wall(cursor,x-.809)
      wall(x-.809,x+.809,0,1.18)
      wall(x-.809,x+.809,2.79)
      cursor=x+.809
    }
    wall(cursor,d-.24)
  }
  bay(-.14,left,right,windows)
  libraryFront(g.offset(w/2,d/2,Math.PI/2),b,upper,d-right,d-left,clear)
  const inside=face.offset(0,-.28,Math.PI)
  for(const x of [door,...windows])glazing(inside,upper,-x,5.54,.14,1.53,1.55,2,0xc7d5dd)
  for(const y of [4.36,5.47,6.58])face.box(upper,m.trim,d/2,y,.003,d,.014,.008,0xbe965f)
  for(const x of [door,...windows])for(const y of [1.98,5.54]){
    if(x===door&&y<h)continue
    if(y>h)face.box(upper,m.plain,x,y,.012,1.53,1.56,.02,0x617583)
    else {
      for(const sign of [-1,1]){
        face.box(upper,m.enamel,x+sign*.78,y,-.118,.067,1.61,.337,white)
        face.box(upper,m.enamel,x,y+sign*.786,-.118,1.61,.076,.337,white)
      }
    }
    glazing(face,upper,x,y,y>h?.155:.02,1.53,1.55,2,0xafc1d0)
    face.box(upper,m.concrete,x,y-.856,.055,1.81,.053,.267,0xe2d9c7)
  }
  // Black flashing, short projecting hood and the two separate outdoor units.
  const dark=0x302f30
  face.box(upper,m.metal,door,3.22,.454,opening+.54,.136,.976,dark)
  face.box(upper,m.panel,door,3.19,.945,opening+.581,.175,.054,0x22252a)
  for(const side of [-1,1]){
    const x=door+side*.866
    const brace=door+side*(opening/2+.128)
    face.rod(upper,m.metal,[brace,2.711,.034],[brace,3.163,.749],.027,dark)
    conditioner(face,upper,x,3.741,.037)
    face.rod(upper,m.enamel,[x+.455,3.649,.279],[x+.536,3.649,.053],.023,white)
    face.rod(upper,m.enamel,[x+.536,3.649,.053],[x+.536,4.235,.053],.023,white)
  }
  // Frame 72 supplies the lettering style. Only use legible lines from the photo.
  for(const [i,c] of [...'跑操要求'].entries())face.label(upper,c,door+2.75,5.32-i*.795,.045,.438,.45,0x412c29)
  const map=canvasMap(640,1392,c=>{
    c.textBaseline='top'
    c.font='bold 54px "Microsoft YaHei",sans-serif'
    const lines=[
      '上操，必须准点守时！','站立，必须笔直挺拔！','动作，必须干净利落！',
      '步伐，必须协调一致！','口号，必须震天动地。','',
      '操前要求','昂起头颅，双臂举起，','大声朗读。','',
      '跑时队列要求','小步伐，快节奏，','同肩一条线。','抬头挺胸，精力集中。'
    ]
    for(const [i,line] of lines.entries()){
      c.fillStyle=[0,6,10].includes(i)?'#b02e1b':'#382923'
      c.fillText(line,0,i*98,625)
    }
  })
  face.face(upper,paint({map,alphaTest:.36,roughness:.79},false),door+6.036,4.25,.031,1.71,4.15)
}

function outbuildings(site) {
  // Keep the field opening fixed and align the library entrance with the stand's glass.
  const fieldEdge=centre.x+westShift+33.2
  const width=passageEdges.west-fieldEdge, depth=13.78
  const entry=site.at(fieldEdge+width/2,centre.z-58.9-depth/2)
  const extension=site.building('看台北端 · 操场东北入口')
  extension.plan={id:'N8',x:entry.x,z:entry.z,w:width,d:depth,h:3.65,n:2}
  northEntry(entry,extension)
  wasteYard(site)
  distributionBox(site.at(34.38,-72.47))
  const tile=courtyardTiles()
  const yard=site.at(21.725,-83.90)
  yard.box(null,site.m.paving,0,.001,0,18.85,.026,16.10,0xb3a098)
  for(const [id,name,east,north,w,d,h,roof] of [
    ['N4','洗衣房与锅炉房',54.5,81.625,10.6,13.55,3.45,0x739ab7],
    ['N5','北院男厕',73.1,94.8,18.5,7.7,3.55],
    ['N6','北院女厕',82.725,82.9,8.15,16.1,3.55]
  ]){
    const g=site.at(centre.x+east,centre.z-north),m=g.m
    const plinth=.138
    const b=site.building(name)
    b.plan={id,w,d,x:g.x,z:g.z,h,n:1}
    if(id==='N5'||id==='N6'){
      restroom(g,b,tile)
      continue
    }
    const p=g.part(b,'roof',0,plinth+h-.096,0,w,.192,d)
    g.box(p,m.concrete,0,plinth/2,0,w,plinth,d,0x958e82)
    laundry(g,b)
    g.box(p,m.panel,0,plinth+h-.096,0,w+.092,.192,d+.072,roof)
    const eave=plinth+h, service=d-laundryWidth
    for(let z=-d/2+.1;z<d/2;z+=.217)g.box(p,m.panel,0,eave+.016,z,w+.14,.036,.053,roof)
    // A continuous light eave and matching panels run across both rooms.
    const facade=g.offset(w/2,0,Math.PI/2)
    facade.box(p,m.panel,0,eave-.074,.173,d+.124,.113,.402,0xcfc8ab)
    for(let x=-d/2;x<d/2;x+=.195)facade.box(p,m.panel,x,eave+.015,.193,.052,.046,.394,0xd8d0b9)
    const side=facade.offset(laundryWidth/2,0)
    side.box(p,m.trim,-service/2,eave/2,.022,.08,eave-.4,.044,0xd3c59f)
    side.rod(p,m.enamel,[-service/2,2.975,.104],[service/2,2.975,.104],.038,0xc7ae72)
    for(let x=-service/2+.45;x<service/2;x+=2.58)side.box(p,m.metal,x,2.975,.069,.052,.123,.126,0x827e70)
    conditioner(side,p,service/2-.74,2.42,.025)
  }
}

export function buildings(site) {
  for(const block of blocks){
    const {id,x,z,w,d,h}=block
    const g=site.at(x,z),b=site.building(block.name)
    b.plan=block
    if(id==='O'){
      // Two low steps above the paving, including the .18 m slab.
      const base=g.part(b,'slab',0,.06,0,w,.12,d)
      g.box(base,g.m.concrete,0,.061,0,w+.32,.122,d+.32,0xa29b8a)
      g.base.setPosition(x,.12,z)
    }
    let upper
    if(id==='Cw'){
      const west=w/kitchenGrid.nx,south=d/kitchenGrid.nz
      upper={...block,w:w-west,d:d-south,frame:g.offset(west/2,-south/2)}
    }
    exterior(g,b,block,upper)
    const stairWells=interior(g,b,block)
    if(id==='B'||id==='D')classrooms(g,b)
    if(id==='D')southBlock(g,b)
    if(id==='Cw')washRoom(g,b)
    if(id==='A'||id==='C')dormitoryFloors(g,b)
    if(id==='C'){
      diningRoom(g,b,10,d,h,w/10)
      laboratories(g.offset(0,0),b,stairWells)
    }
  }
  outbuildings(site)
  southeastRestrooms(site)
  site.random=sequence(750079049)
  brickBuilding(site.at(-114.5+westShift,17.1),'场边红楼',3.54)
  brickBuilding(site.at(-103+westShift,-41,Math.PI/2),'场边配楼',3.36)
}
