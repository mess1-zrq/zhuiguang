import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { Door } from './doors.js'
import { canvasMap, paint } from './materials.js'
import { sequence } from './structure.js'
import { chickenPortion } from './diningChicken.js'
import { ricePortion } from './diningRice.js'
import { greensPortion } from './diningGreens.js'
import { trayStacks } from './diningTrays.js'
import { diningSteel } from './diningSteel.js'
import { finish } from './finishes.js'

// Measure each flight from the actual door centre, including asymmetric jambs.
export const stairStart=1.48
const tread=.28, turn=stairStart+10*tread
export const stairEnd=turn+1.37
const white=0xf3f2e9, steel=0xdadeda, dark=0x283439, red=0xc6322c

export function diningEntrance(g,p,x,no) {
  const m=g.m, name=m.label('无 声 餐 厅','bold 85px KaiTi,serif')
  g.box(p,m.metal,x,3.04,.179,2.96,.758,.079,steel)
  g.box(p,m.panel,x,3.04,.223,2.83,.656,.025,0x729495)
  name.emissive.setHex(0x761011)
  g.face(p,name,x,3.103,.242,2.02,.496,0xec2826)
  for(const s of [-1,1])for(let i=0;i<3;i++)
    g.box(p,m.pane,x+s*(1.07-i*.084),1.329,-.086-i*.018,.104,2.262,.01,0xd8e5df)
  g.put(p,new T.CircleGeometry(.088,24),m.enamel,x,2.794,.25,1,1,1,white)
  g.label(p,String(no),x,2.793,.256,.133,.174,red)
  // Video 08 shows the number again above the glass on the dining-room side.
  const inside=g.offset(x,-.164,Math.PI)
  inside.box(p,m.enamel,0,2.681,0,2.42,.239,.046,0xddd4bf)
  inside.put(p,new T.CircleGeometry(.105,32),m.enamel,0,2.681,.027,1,1,1,white)
  inside.label(p,String(no),0,2.681,.033,.148,.186,red)
  g.box(p,m.enamel,x,2.596,.195,.45,.205,.081,white)
  g.label(p,no===1?'入口':'出口',x,2.593,.241,.341,.19,red)
  g.box(p,m.clear,x,3.51,.911,3.37,.044,1.61,0xc5d6da)
  for(const dx of [-1.62,-.54,.54,1.62]){
    g.box(p,m.metal,x+dx,3.46,.88,.071,.087,1.72,dark)
    g.box(p,m.metal,x+dx,3.46,.195,.082,.204,.098,dark)
  }
  for(const s of [-1,1])g.box(p,m.trim,x+s*1.26,1.39,.203,.088,2.425,.079,dark)
}

// Only enclose the first-flight half. Keep the other half clear up to the corridor.
function stairStore(g,b,clear,w,hand){
  const m=g.m, front=stairEnd-.07, doorX=hand*.276, mid=(turn+stairEnd)/2
  function wall(x,z,width,depth,height){
    const y=.18+height/2
    const p=g.part(b,'wall',x,y,z,width,height,depth)
    g.box(p,m.lining,x,y,z,width,height,depth)
    g.box(p,m.panel,x,.243,z,width+.004,.126,depth+.004,0x747371)
    return p
  }
  wall(0,turn+.03,w-.18,.06,clear)
  for(const s of [-1,1]){
    wall(s*(w/2-.045),mid,.09,stairEnd-turn,clear)
    const jamb=doorX+s*.49, edge=s*(w/2-.09)
    const p=wall((jamb+edge)/2,front,Math.abs(jamb-edge),.14,clear)
    g.box(p,m.panel,doorX+s*.46,1.18,front,.06,2,.156,white)
  }
  // A hinge on the aisle side keeps the open leaf clear of the storage shelves.
  const door=new Door(g.offset(doorX,front,Math.PI),0,0,.86,'储物门','outward')
  door.open=b.plan.id==='B'
  const leaf=door.leaf(-hand)
  g.box(leaf,m.enamel,doorX,1.18,front,.851,1.98,.053,0xffffff)
  for(let i=0;i<5;i++)g.box(leaf,m.trim,doorX,.443+i*.054,front+.035,.56,.022,.023,0xdce0e2)
  for(const s of [-1,1])g.box(leaf,m.brushed,doorX-hand*.32,1.043,front+s*.058,.135,.04,.066,steel)
  const head=g.part(b,'wall',doorX,1.18+clear/2,front,.98,clear-2,.15)
  g.box(head,m.panel,doorX,1.18+clear/2,front,.98,clear-2,.15,white)

  const rack=g.offset(-hand*(w/2-.37),mid-.04,hand*Math.PI/2)
  const p=rack.part(b,'fixture',0,1.16,0,1.1,1.96,.5)
  for(const s of [-1,1])for(const z of [-.228,.228])
    rack.box(p,m.metal,s*.528,1.16,z,.035,1.96,.035,0x4b6267)
  for(let i=0;i<4;i++){
    const y=.28+i*.58
    rack.box(p,m.panel,0,y,0,1.1,.035,.5,0x7d969d)
    for(const s of [-1,1]){
      rack.box(p,m.enamel,s*.191,y+.22,0,.353,.4,.464,(i+s+1)%3?0xb99368:0x71909b)
      rack.box(p,m.trim,s*.191,y+.28,.234,.158,.065,.006,white)
    }
  }
}

// The two inner rails turn back on themselves at the landings.
const handrailBend=new T.TorusGeometry(.065,.032,10,20,Math.PI)
const barBend=new T.TorusGeometry(.065,.012,8,16,Math.PI)
const stairSteel=finish(paint({metalness:.81,roughness:.2,envMapIntensity:1.42,emissive:0x454c53}),'steel')
function schoolRail(g,p,s,hand,h,rise,steps,last,w){
  const x=hand*s*.065, start=s<0?0:h, m=stairSteel, run=turn-stairStart
  const pipe=(a,b,r)=>g.rod(p,m,a,b,r,steel)
  for(const y of [1.19,1.035,.434]){
    const grip=y===1.19, r=grip?.032:.012
    pipe([x,start+y,stairStart],[x,rise+y,turn],r)
    g.ball(p,m,x,start+y,stairStart,r,steel)
    g.ball(p,m,x,rise+y,turn,r,steel)
    if(s<0)g.put(p,grip?handrailBend:barBend,m,0,rise+y,turn,1,1,1,steel,new T.Euler(Math.PI/2,0,0))
    if(s>0){
      if(last)pipe([x,h+y,stairStart],[-hand*w,h+y,stairStart],r)
      else g.put(p,grip?handrailBend:barBend,m,0,h+y,stairStart,1,1,1,steel,new T.Euler(-Math.PI/2,0,0))
    }
  }
  for(let i=0;i<=20;i++){
    const t=.018+.964*i/20,z=stairStart+t*run,y=start+(rise-start)*t
    if(i%10)pipe([x,y+.434,z],[x,y+1.035,z],.011)
    else{
      const foot=.18+h*(s<0?Math.floor(t*steps)+1:20-Math.floor(t*steps))/20
      pipe([x,foot,z],[x,y+1.19,z],.021)
      pipe([x,foot,z],[x,foot+.025,z],.042)
    }
  }
}

// A continuous sloped soffit below the stepped profile, open to the flight below.
const stairProfiles=new Map()
function stairProfile(s,steps,h){
  const key=h+'/'+(s*steps)
  if(!stairProfiles.has(key)){
    const path=new T.Shape(),run=turn-stairStart, start=s<0?0:h
    path.moveTo(0,start-.1)
    for(let i=0;i<steps;i++){
      const y=h*(s<0?i+1:20-i)/20-.044
      path.lineTo(-run*i/steps,y)
      path.lineTo(-run*(i+1)/steps,y)
    }
    path.lineTo(-run,start-s*h*steps/20-.1)
    path.closePath()
    stairProfiles.set(key,new T.ExtrudeGeometry(path,{depth:1,bevelEnabled:false}))
  }
  return stairProfiles.get(key)
}

// The top of a sloped rail meets the wall before its lower bars do.
export function railBelowWall(g,p,material,a,b,r,color,wallY){
  if(a[1]>=wallY)return
  if(b[1]>wallY){
    const t=(wallY-a[1])/(b[1]-a[1])
    b=[a[0]+t*(b[0]-a[0]),wallY,a[2]+t*(b[2]-a[2])]
  }
  g.rod(p,material,a,b,r,color)
}

// The dining hall and the first flight of the south building's east stair have oak stringers.
function hallReturn(g,b,landing,hand,w,h){
  const m=g.m, rise=h/2, mid=(stairStart+stairEnd)/2, length=stairEnd-stairStart
  const enclosed=b.plan.id==='D'
  m.hallOak??=finish(paint({roughness:.34,emissive:0x655741,map:canvasMap(768,96,(c,width)=>{
    c.fillStyle='#f2d9b0';c.fillRect(0,0,width,96)
    for(let i=0;i<96;i++){
      c.fillStyle=i%3?'#8f5c3012':'#ffffee26'
      c.fillRect(i*143%width-width/2,i,width*.86,1)
    }
  })}),'wood')
  for(const s of [-1,1]){
    const x=hand*s*(w-.047), start=s<0?0:h, run=turn-stairStart
    const y=(start+rise)/2, z=(turn+stairStart)/2
    const p=g.part(b,'fixture',x,h/2,mid,.094,h,length)
    // Vertical end cuts meet the landing without exposing the ends of the treads.
    const beam=new T.BoxGeometry(1,1,1), pos=beam.attributes.position
    for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)*.435+pos.getZ(i)*(rise-start))
    beam.computeVertexNormals()
    for(const a of [x,hand*s*.045]){
      g.put(p,beam,m.hallOak,a,y+.16,z,.108,1,run,white)
      if(enclosed&&a===x)continue
      railBelowWall(g,p,m.metal,[a,rise+.377,turn],[a,start+.377,stairStart],.022,dark,a===x?h:Infinity)
    }
    g.box(p,m.hallOak,x,rise+.16,(turn+stairEnd)/2,.108,.435,stairEnd-turn,white)
    if(enclosed)continue
    g.rod(p,m.metal,[x,rise+.377,turn],[x,rise+.377,stairEnd],.022,dark)
    for(const offset of [1.19,1.035,.434]){
      const r=offset===1.19?.032:.012
      railBelowWall(g,p,stairSteel,[x,rise+offset,turn],[x,start+offset,stairStart],r,steel,h)
      g.rod(p,stairSteel,[x,rise+offset,turn],[x,rise+offset,stairEnd-.032],r,steel)
      g.ball(p,stairSteel,x,rise+offset,turn,r,steel)
    }
    for(let i=0;i<=30;i++){
      const u=stairStart+length*i/30, height=start+(rise-start)*Math.min(1,(u-stairStart)/run)
      const post=i%10===0
      railBelowWall(g,p,stairSteel,[x,height+(post?.18:.434),u],[x,height+(post?1.19:1.035),u],post?.023:.012,steel,h)
    }
  }
  g.box(landing,m.hallOak,0,rise+.16,stairEnd-.045,2*w-.202,.435,.09,white)
  g.box(landing,m.lining,0,rise+.045,(turn+stairEnd)/2,2*w-.202,.072,stairEnd-turn)
}

export function stairs(g,b,h,bay,hand=1,east=false) {
  const m=g.m, w=bay/2, mid=(turn+stairEnd)/2
  const dorm=b.plan.id==='A'||(b.plan.id==='D'&&!east), hall=b.plan.id==='C', innerRail=dorm||hall||east||b.plan.id==='B'
  const guardWidth=hall||east?w-.06:w
  const passage=innerRail&&!g.level, last=g.level+1===b.plan.n-1
  // Twelve risers clear the ground-floor passage by 2.03 m in A and 2.18 m in B and D.
  const first=passage?12:10, rise=h*first/20
  const landing=g.part(b,'wall',0,innerRail?.13+rise:1.08,mid,bay,innerRail?.1:1.8,stairEnd-turn)
  if(passage){
    if(!dorm)stairStore(g.offset(-hand*w/2,0),b,rise-.1,w,hand)
  }else if(!innerRail)g.box(landing,m.lining,0,.18+h/4,mid,bay,h/2,stairEnd-turn)
  g.box(landing,m.floorTile,0,.13+rise,mid,bay,.1,stairEnd-turn)
  for(const s of [-1,1]){
    const x=hand*s*w/2, steps=s<0?first:20-first, depth=(turn-stairStart)/steps
    const railSides=innerRail?[]:[-hand*s]
    const height=s<0?rise:h
    const p=g.part(b,'wall',x,.18+height/2,(stairStart+turn)/2,w,height,turn-stairStart)
    const open=innerRail&&(s>0||!passage)
    if(open)g.put(p,stairProfile(s,steps,h),m.lining,x-w/2,.18,stairStart,1,1,w,white,new T.Euler(0,Math.PI/2,0))
    for(let i=0;i<steps;i++){
      const y=h*(s<0?i+1:20-i)/20,z=stairStart+(i+.5)*depth
      const thickness=s<0?y:.245
      // Stop the riser below the tiled tread to keep the two finishes from flickering.
      const cap=innerRail?.044:0
      if(!open)g.box(p,m.lining,x,.18+y-(thickness+cap)/2,z,w,thickness-cap,depth)
      g.box(p,m.floorTile,x,.158+y,z,w,.044,depth+.01)
      for(const dz of [.071,.11])g.box(p,m.trim,x,.182+y,z+s*dz,w,.006,.012,0x756c60)
      for(const dx of railSides)g.rod(p,m.brushed,[x+dx*(w/2-.055),.18+y,z],[x+dx*(w/2-.055),1.1+y,z],.017,steel)
    }
    for(const dx of railSides){
      const a=x+dx*(w/2-.055)
      for(const y of [1.13,.47]){
        g.rod(p,m.brushed,[a,y+(s<0?.09:h+.09),stairStart],[a,y+rise+.09,turn],y>1?.044:.017,steel)
      }
    }
    if(innerRail)schoolRail(g,p,s,hand,h,rise,steps,last,guardWidth)
  }
  if((hall||east)&&g.level===1)hallReturn(g,b,landing,hand,w,h)
  if(hall&&g.level===1){
    const z=stairEnd-.032
    for(const y of [1.19,1.035,.434])g.rod(landing,stairSteel,[-w,rise+y,z],[w,rise+y,z],y===1.19?.032:.012,steel)
    for(let i=0;i<=24;i++){
      const x=(i-12)*bay/25, post=i%6===0
      g.rod(landing,stairSteel,[x,rise+(post?.18:.434),z],[x,rise+(post?1.19:1.035),z],post?.021:.011,steel)
    }
  }else if(innerRail&&!east){
    // C is open below the third-floor slab. A keeps its entrance below the first landing.
    const bottom=hall&&g.level===2?0:.18+rise, top=last?2*h:h+.18+h/2
    const y=(bottom+top)/2, z=stairEnd-.06
    const wall=g.part(b,'wall',0,y,z,bay,top-bottom,.12)
    g.box(wall,m.lining,0,y,z,bay,top-bottom,.12)
    g.box(wall,m.panel,0,.18+rise+.063,z-.065,bay,.126,.01,0x747371)
  }
  if(innerRail){
    if(last){
      const rail=g.part(b,'fixture',-hand*guardWidth/2,h+.67,stairStart,guardWidth,.99,.065,g.level+1)
      for(let i=1;i<=14;i++){
        const x=-hand*i*w/15, post=i%7===0
        g.rod(rail,stairSteel,[x,h+(post?.18:.434),stairStart],[x,h+(post?1.19:1.035),stairStart],post?.021:.011,steel)
      }
    }
    return
  }
  if(last){
    const x=-hand*w/2,z=stairStart,width=w
    const rail=g.part(b,'fixture',x,h+.67,z,width,.99,.065,g.level+1)
    g.box(rail,m.brushed,x,h+1.15,z,width,.067,.066,steel)
    for(let i=0;i<=Math.round(width/.18);i++)g.box(rail,m.brushed,x-width/2+i*.18,h+.66,z,.027,.96,.027,steel)
  }
}

// The canteen goes straight from the north doors up into the hall, without a turn.
// The underside stays open. #14 shows a blond stringer and fine steel balusters.
export const hallFlight={start:1.625,run:5.6,width:2.07,steps:20}
export function hallStairs(g,b,h){
  const m=g.m, {start,run,width,steps}=hallFlight, rise=h/steps, pitch=run/steps
  const end=start+run, mid=start+run/2, angle=-Math.atan2(h,run), span=Math.hypot(h,run)
  const stair=g.part(b,'wall',0,(h+.18)/2,mid,width,h+.18,run)
  const slope=new T.Euler(angle,0,0), tone=0xefd4a3
  g.box(stair,m.lining,0,h/2+.18-.163,mid,width-.086,.198,span,0xf0e2c8,slope)
  for(let j=0;j<steps;j++){
    const z=start+(j+.5)*pitch, y=.18+(j+1)*rise
    g.box(stair,m.tiles,0,y-.121,z,width-.078,.209,pitch,0xf3ead8)
    g.box(stair,m.floorTile,0,y-.021,z-.007,width-.068,.042,pitch+.014)
    for(const dz of [-.105,-.067])g.box(stair,m.trim,0,y+.002,z+dz,width-.1,.004,.013,0x79756d)
  }
  for(const s of [-1,1]){
    const x=s*(width/2-.044)
    const side=g.part(b,'fixture',x,(h+1.26)/2,mid,.082,h+1.26,run)
    g.box(side,m.enamel,x,h/2+.134,mid,.097,.37,span+.045,tone,slope)
    g.box(side,m.trim,x+s*.05,h/2+.271,mid,.009,.019,span,0xc99f68,slope)
    for(let i=0;i<steps*2;i++){
      const z=start+(i+.5)*pitch/2,y=.178+rise*(i+.5)/2
      g.rod(side,m.brushed,[x,y,z],[x,y+1.012,z],i%6?.013:.027,steel)
    }
    for(const dy of [.232,.834,1.014]){
      const y=.18+dy
      g.rod(side,m.brushed,[x,y,start],[x,y+h,end],dy>1?.042:.017,steel)
    }
    for(const z of [start,end]){
      const y=.18+(z===end?h:0)
      g.rod(side,m.brushed,[x,y,z],[x,y+1.016,z],.038,steel)
    }
    const guard=g.part(b,'fixture',x,h+.701,mid,.082,1.04,run,1)
    for(const y of [.434,1.035,1.19])g.rod(guard,stairSteel,[x,h+y,start],[x,h+y,end],y>1.1?.032:.012,steel)
    for(let i=0;i<=40;i++){
      const z=start+run*i/40,post=i%10===0
      g.rod(guard,stairSteel,[x,h+(post?.18:.434),z],[x,h+(post?1.19:1.035),z],post?.022:.012,steel)
    }
  }
  const across=g.part(b,'fixture',0,h+.701,start,width,1.04,.08,1)
  const edge=width/2-.044
  for(const y of [.434,1.035,1.19])g.rod(across,stairSteel,[-edge,h+y,start],[edge,h+y,start],y>1.1?.032:.012,steel)
  for(let j=-6;j<=6;j++)g.rod(across,stairSteel,[j*.142,h+.434,start],[j*.142,h+1.035,start],.012,steel)
}

function finishes() {
  const rand=sequence(419)
  const stone=paint({roughness:.28,metalness:.085,emissive:0x454947,map:canvasMap(512,512,c=>{
    c.fillStyle='#eeefed';c.fillRect(0,0,512,512)
    for(let j=0;j<29;j++){
      let y=rand()*790-300
      c.strokeStyle=j%5?'#77899120':'#72848a43'
      c.lineWidth=rand()*1.8;c.beginPath();c.moveTo(0,y)
      for(let i=1;i<=64;i++){y+=4+(rand()-.5)*14;c.lineTo(i*8,y)}
      c.stroke()
    }
  })})
  const menus=['番茄炒蛋','地三鲜','时令青菜','家常豆腐'].map((name,k)=>{
    const map=canvasMap(256,356,c=>{
      c.fillStyle='#fff6dd';c.fillRect(0,0,256,356)
      c.textAlign='center';c.fillStyle='#2f6963';c.font='bold 18px "Microsoft YaHei"'
      c.fillText('追 光 餐 厅',128,38)
      c.fillStyle='#803922';c.font='bold 41px KaiTi,serif';c.fillText(name,128,98)
      c.fillStyle='#df9c38';c.fillRect(60,120,136,3)
      c.fillStyle='#60adc8';c.beginPath();c.arc(128,259,119,0,Math.PI*2);c.fill()
      c.fillStyle='#fff';c.beginPath();c.arc(128,259,107,0,Math.PI*2);c.fill()
      const colors=[['#df4822','#f79c37','#ffe574'],['#853f29','#d89939','#456b19'],['#258241','#93bd4e','#dfed9f'],['#f1b650','#d14b21','#fff3b2']][k]
      for(let i=0;i<290;i++){
        const a=rand()*6.28,r=85*Math.sqrt(rand())
        c.fillStyle=colors[i%3];c.beginPath();c.ellipse(128+r*Math.cos(a),259+r*Math.sin(a),rand()*15+4,rand()*8+4,a,0,6.29);c.fill()
      }
    })
    return paint({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.82},false)
  })
  // Vertical grain and polished seams on the orange panels in 01 / 02.
  const grain=canvasMap(160,768,c=>{
    c.fillStyle='#cb792c';c.fillRect(0,0,160,768)
    for(let i=0;i<228;i++){
      const x=rand()*166-3, bend=rand()*8-4
      c.strokeStyle=rand()<.58?'#fdc35736':'#602b0f21'
      c.lineWidth=rand()*3.2;c.beginPath();c.moveTo(x,0)
      c.bezierCurveTo(x+bend,285,x-bend,498,x+bend,768);c.stroke()
    }
  })
  const timber=paint({map:grain,emissiveMap:grain,emissive:0x674735,roughness:.29})
  return {stone:finish(stone,'paint'),menus,rand,timber:finish(timber,'wood')}
}

const tableTop=new RoundedBoxGeometry(.761,.056,1.322,2,.011)
const stoolTop=new RoundedBoxGeometry(.325,.041,.327,1,.008)
// One chamfered square tube for the table, stool and washstand uprights.
const tubeSection=new T.Shape([
  [-.42,-.5],[.42,-.5],[.5,-.42],[.5,.42],[.42,.5],[-.42,.5],[-.5,.42],[-.5,-.42]
].map(([x,y])=>new T.Vector2(x,y)))
const upright=new T.ExtrudeGeometry(tubeSection,{depth:1,bevelEnabled:false})
  .translate(0,0,-.5).rotateX(Math.PI/2)

// Videos 01 and 05 show short tables pushed end to end, with loose square
// stools. Keep two continuous cross aisles and both stair openings clear.
function seating(g,b,level,h,{stone,timber}){
  const m=g.m,{sheet,frame}=g.site.dining.steel
  for(const x of [-10.93,-3.46,3.46,10.93])for(const z of [-3.21,3.34]){
    const p=g.part(b,'wall',x,h/2,z,.433,h,.433,level)
    g.box(p,level?stone:timber,x,h/2,z,.416,h,.416)
    for(const r of [-1,1])for(const t of [-1,1])g.box(p,m.brushed,x+r*.208,h/2,z+t*.208,.025,h,.025)
    g.box(p,m.brushed,x,.26,z,.445,.16,.445,steel)
    for(const y of [1.32,2.5])g.box(p,m.metal,x,y,z,.418,.009,.418,0x8c7565)
    g.shade(p,x,.19,z,1.43,1.39)
  }
  g.detail=b
  for(const col of [-14.7,-12.1,-8.65,-5.27,-1.62,1.62,5.27]){
    for(const side of [-1,1]){
      if(side<0&&col===-8.65)continue
      // Tuck the stools beside the columns so these rows stop short of the sinks.
      const beside=level===1&&side<0&&Math.abs(col)===5.27
      const x=beside?Math.sign(col)*4.37:col
      for(let i=0;i<4;i++){
        const z=side*(1.86+i*1.331)
        const p=g.part(b,'fixture',x,.6,z,1.78,.84,1.33,level)
        g.shade(p,x,.191,z,2.22,1.93)
        g.put(p,tableTop,sheet,x,.969,z,1,1,1)
        g.box(p,frame,x,.927,z,.713,.04,1.274,0x949da4)
        for(const s of [-1,1]){
          for(const t of [-1,1]){
            const a=x+s*.306, c=z+t*.596
            g.put(p,upright,frame,a,.558,c,.047,.746,.047)
            g.box(p,m.trim,a,.207,c,.052,.048,.052,dark)
            const tucked=(beside&&i===1&&s*x<0)||(i+level+(s===t?1:0))%4===0
            const u=x+s*(tucked?.489:.695),v=z+t*.324
            g.put(p,stoolTop,sheet,u,.635,v,1,1,1)
            for(const dx of [-.136,.136])for(const dz of [-.136,.136]){
              g.put(p,upright,frame,u+dx,.408,v+dz,.027,.431,.027)
              g.box(p,m.trim,u+dx,.204,v+dz,.031,.039,.031,dark)
            }
            for(const k of [-1,1]){
              g.box(p,frame,u+k*.136,.326,v,.021,.023,.268)
              g.box(p,frame,u,.36,v+k*.136,.268,.023,.021)
            }
          }
          g.box(p,frame,x,.462,z+s*.596,.632,.038,.043)
          g.box(p,frame,x+s*.31,.872,z,.041,.052,1.236)
        }
      }
    }
  }
  g.detail=null
}

function servingLine(g,b,{stone,menus,rand}) {
  const m=g.m
  // The counter continues to the north wall. Enter from the south.
  for(let i=0;i<5;i++){
    const w=i?2.56:3.2,x=i?(i-2.5)*w:-6.72
    const p=g.part(b,'wall',x,1.89,-.334,w,3.42,1.535)
    g.box(p,stone,x,.686,0,w,1.012,.72)
    g.box(p,stone,x,1.212,0,w,.076,.851)
    g.box(p,m.brushed,x,.246,.367,w-.01,.133,.023,steel)
    g.box(p,stone,x,3.054,-.14,w,1.092,.41)
    g.box(p,m.brushed,x,2.51,-.039,w,.093,.287,steel)
    for(const s of [-1,1]){
      const a=x+s*(w/4-.017),tilt=new T.Euler(-.104,0,0)
      g.box(p,m.panel,a,3.059,.131,.705,.986,.145,0x10191e,tilt)
      g.face(p,menus[(2*i+2+(s===1?1:0))%4],a,3.068,.207,.657,.914,white,tilt)
      if(s>0||!i)g.box(p,stone,x+s*(w/2-.04),1.894,-.08,.125,1.315,.397)
      g.rod(p,m.metal,[x+s*.401,2.466,.132],[x+s*.401,2.583,.132],.006,steel)
    }
    g.box(p,m.enamel,x,2.264,.132,.976,.373,.024,white)
    for(const s of [-1,1])g.box(p,m.panel,x,2.272+s*.159,.151,.957,.021,.017,s>0?0x568477:0xbd8d54)
    g.label(p,'学生取餐处',x,2.304,.158,.816,.207,0x23584d)
    g.label(p,String(i+1),x,2.168,.16,.086,.087,red)
    // The hot tables meet the back edge of this worktop.
    g.box(p,m.brushed,x,.58,-.707,w-.003,.79,.729,steel)
    g.detail=b
    for(const s of [-1,1]){
      const a=x+s*.56
      g.box(p,m.enamel,a,1.347,.039,.71,.176,.451,0xe9a69d)
      for(const z of [-.19,.267]){
        g.box(p,m.trim,a,1.347,z,.666,.106,.006,0xab615a)
        for(let j=-9;j<=9;j++)g.box(p,m.trim,a+j*.035,1.349,z+.006*Math.sign(z),.013,.123,.012,0xffd6ca)
        g.box(p,m.trim,a,1.348,z+.009*Math.sign(z),.693,.014,.012,0xffd6ca)
      }
      g.box(p,m.enamel,a,1.443,.039,.73,.024,.481,0xffcfbc)
      for(let j=0;j<5;j++)for(let k=0;k<3;k++){
        g.ball(p,m.enamel,a+(j-2)*.121,1.457+rand()*.043,.039+(k-1)*.12,.068,rand()>.5?0xb42a23:0xdc5631)
      }
    }
    g.detail={name:'分格餐盘'+g.level,range:17,floorY:g.base.elements[13]}
    trayStacks(g,p,x-.775,21+i%3)
    trayStacks(g,p,x-.345,18+i%3)
    g.detail=null
  }
}

function diningWall(g,b,level){
  const m=g.m
  // The photographs show the equipment in relation to each other, not a measured wall length.
  const p=g.part(b,'fixture',-3.14,1.34,.427,3.912,2.35,.788,level)
  for(let i=0;i<3;i++){
    const x=-4.45+i*1.31
    g.box(p,m.brushed,x,1.31,.403,1.283,2.203,.67,0xc6cbcb)
    for(const s of [-1,1]){
      const a=x+.311*s
      g.box(p,m.brushed,a,1.212,.752,.61,1.92,.052,steel)
      g.box(p,m.metal,a-.241*s,1.312,.831,.028,.562,.086,0x666b69)
      g.box(p,m.panel,a,2.284,.755,.183,.063,.034,dark)
      g.box(p,m.lit,a-.045,2.283,.777,.05,.019,.009)
    }
    for(let j=0;j<3;j++)g.box(p,m.panel,x,2.331-j*.048,.743,.252,.015,.014,0x747773)
  }
  g.label(p,'浪 费 粮 食 可 耻',-3.14,2.704,.209,3.37,.367,0x49332c)
  g.box(p,m.lining,1.814,1.303,.436,1.087,2.27,.634)
  for(const [y,h,n] of [[2.154,.39,6],[.734,.891,14]]){
    g.box(p,m.panel,1.814,y,.767,.982,h,.041,0x19232a)
    for(let i=0;i<n;i++)g.box(p,m.trim,1.814,y+((i+.5)/n-.5)*h,.806,.974,h/n*.68,.023,n===6?dark:0xe3e4dc)
  }
  for(const x of [3.55,4.86,6.17]){
    const rad=g.part(b,'fixture',x,1.251,.217,.657,2.127,.159,level)
    for(let i=-4;i<=4;i++)g.box(rad,m.lining,x+i*.073,1.28,.26,.054,2.128,.105)
    for(const y of [.349,2.28])g.rod(rad,m.enamel,[x-.64,y,.221],[x+.64,y,.221],.026,white)
  }
  // A return shutter in the side-wall photos. It is a surface detail, not an extra exit.
  g.box(p,m.enamel,-6.719,1.606,.21,2.832,2.858,.093,0xf9f8f4)
  for(let j=0;j<36;j++)g.box(p,m.trim,-6.719,.223+j*.079,.262,2.82,.01,.015,0xb2b1ac)
  for(const x of [-8.201,-5.226]){
    g.box(p,level?m.lining:m.orange,x,1.876,.298,.141,3.451,.217)
    g.box(p,m.metal,x,1.863,.424,.036,3.454,.062,steel)
  }
}

function cultureBoard(g,b){
  const m=g.m,p=g.part(b,'fixture',0,2.39,.115,2.94,1.94,.115)
  g.box(p,m.panel,0,2.041,.081,2.94,1.23,.047,0x81715e)
  g.box(p,m.enamel,0,2.049,.122,2.89,1.18,.04,0xf7e9e3)
  g.label(p,'追光无声餐厅文化',0,2.911,.171,2.72,.279,0x52322a)
  for(const s of [-1,1]){
    g.box(p,m.trim,s*.97,2.578,.15,.914,.038,.009,s<0?0xc37c62:0x489888)
    g.box(p,m.trim,s*1.258,1.639,.15,.219,.201,.009,s<0?0xe2927f:0x419687)
  }
  for(let i=0;i<3;i++)for(let j=0;j<11;j++){
    g.box(p,m.trim,-.897+i*.897,2.467-j*.076,.15,(j===10?.462:.796)-(i+j)%3*.041,.014,.009,j?0xa38f8d:0xa33327)
  }
  g.box(p,m.enamel,0,3.273,.126,.419,.168,.029,0x317764)
  g.box(p,m.trim,0,3.274,.145,.19,.041,.008,white)
}

// Perforated baskets at the counter (#10) and beside the tables by door 2 (#70).
function cleanDishes(g,b){
  const m=g.m
  const steelMesh=paint({map:canvasMap(512,64,(c,w,h)=>{
    c.fillStyle='#e3e6e2'
    c.fillRect(0,0,w,h)
    c.globalCompositeOperation='destination-out'
    for(let i=0;i<29;i++)for(let j=0;j<4;j++){
      c.beginPath()
      c.arc(11+i*17.4+(j%2)*5,10+j*14,4,0,Math.PI*2)
      c.fill()
    }
  }),metalness:.58,roughness:.34,alphaTest:.4,side:T.DoubleSide})
  const bowl=new T.LatheGeometry([[0,0],[.046,0],[.071,.024],[.09,.056],[.09,.068],[.082,.068],[.065,.028],[.042,.008],[0,.008]].map(a=>new T.Vector2(...a)),24)
  const spoon=new T.SphereGeometry(1,10,6)
  const turnSide=new T.Euler(0,0,Math.PI/2)
  // Both counters have a cart. The extra basket by door 2 is downstairs.
  for(const [x,z,angle,level] of [[15.04,-6.81,-Math.PI/2,0],[15.04,-6.81,-Math.PI/2,1],[-3.611,-1.647,Math.PI/2,0]]){
    const f=g.offset(x,z,angle)
    f.level=level
    f.base.setPosition(f.x,level*b.plan.h,f.z)
    f.detail={name:'餐厅碗筐',range:24}
    const cart=f.part(b,'fixture',0,.692,0,1.12,1.023,.642)
    f.shade(cart,0,.19,0,1.579,1.024)
    for(const y of [.35,.698,1.021])f.box(cart,m.brushed,0,y,0,1.11,.046,.64,steel)
    for(const side of [-1,1])for(const end of [-1,1]){
      const dx=side*.513,dz=end*.27
      f.box(cart,m.chrome,dx,.729,dz,.038,.912,.038,steel)
      f.ball(cart,m.trim,dx,.259,dz,.08,dark)
    }
    for(const sign of [-1,1]){
      const mid=sign*.148
      for(const side of [-1,1]){
        const a=mid+side*.127
        f.face(cart,steelMesh,0,1.113,a,1,.136)
        f.box(cart,m.brushed,0,1.181,a,1.012,.018,.017,steel)
        const end=f.offset(side*.5,mid,Math.PI/2)
        end.face(cart,steelMesh,0,1.113,0,.254,.136)
        end.box(cart,m.brushed,0,1.181,0,.265,.018,.017,steel)
      }
      const n=sign<0?17:13
      for(let i=0;i<n;i++)f.put(cart,bowl,m.brushed,-.399+i*.052,1.154,mid,1,1,1,steel,turnSide)
      if(n===13){
        f.box(cart,m.brushed,.274,1.113,mid,.017,.133,.248,steel)
        for(let i=0;i<8;i++){
          const a=.301+i*.021,y=1.081+i%3*.022
          f.rod(cart,m.chrome,[a,y,mid-.076],[a,y+.015,mid+.044],.007,steel)
          f.put(cart,spoon,m.chrome,a,y+.017,mid+.065,.017,.006,.031,steel)
        }
      }
    }
  }
}

function sampleCabinet(g,b) {
  const m=g.m
  const casework=g.part(b,'fixture',0,1.251,0,.94,2.14,.78)
  g.box(casework,m.lining,0,1.25,-.315,.94,2.14,.15)
  for(const s of [-1,1])g.box(casework,m.enamel,s*.43,1.26,0,.081,2.14,.78,white)
  for(const y of [.29,2.196])g.box(casework,m.enamel,0,y,0,.861,.24,.78,white)
  g.box(casework,m.panel,0,2.17,.407,.87,.052,.018,0x286598)
  g.label(casework,'留 样 柜',0,2.251,.413,.59,.124,dark)
  for(let j=0;j<5;j++){
    const y=.465+j*.337
    for(let i=-6;i<=6;i++)g.rod(casework,m.enamel,[i*.059,y,-.31],[i*.059,y,.32],.007,white)
    g.box(casework,m.enamel,0,y,.319,.806,.028,.031,white)
    for(let k=-6;k<=6;k++)g.box(casework,m.enamel,k*.059,y+.04,.317,.009,.078,.01,white)
    g.box(casework,m.enamel,0,y+.078,.319,.801,.011,.012,white)
    for(const s of [-1,1]){
      g.box(casework,m.metal,s*.185,y+.073,0,.315,.118,.46,steel)
      g.box(casework,m.trim,s*.185,y+.14,0,.326,.026,.471,0x586062)
      g.box(casework,m.enamel,s*.185,y+.092,.237,.103,.078,.006,j===1&&s<0?0x5fb6df:white)
      g.box(casework,m.trim,s*.185,y+.109,.242,.082,.012,.005,j%2?0xc97557:0x368877)
    }
  }
  const glass=m.pane.clone()
  glass.opacity=.23
  g.face(casework,glass,0,1.248,.376,.796,1.68)
  for(const s of [-1,1])g.box(casework,m.panel,s*.385,1.248,.378,.018,1.67,.029,0xb5babb)
  g.box(casework,m.chrome,.345,1.27,.434,.024,.48,.045,steel)
}

const faucet=new T.TubeGeometry(new T.CatmullRomCurve3([
  new T.Vector3(0,1.29,-.244),new T.Vector3(0,1.36,-.232),
  new T.Vector3(0,1.44,-.121),new T.Vector3(0,1.427,-.028),
  new T.Vector3(0,1.354,.056),new T.Vector3(0,1.292,.066)
]),22,.021,20)

const drainTrap=new T.TubeGeometry(new T.CatmullRomCurve3([
  new T.Vector3(0,.904,.066),new T.Vector3(0,.535,.066),
  new T.Vector3(0,.457,.045),new T.Vector3(0,.432,-.012),
  new T.Vector3(0,.456,-.069),new T.Vector3(0,.543,-.106),
  new T.Vector3(0,.556,-.185)
]),28,.023,10)

const sinkFront=new RoundedBoxGeometry(5,.193,.054,2,.009)
const sinkBack=new RoundedBoxGeometry(5,.382,.182,2,.008)
const sinkEnd=new RoundedBoxGeometry(.05,.196,.585,2,.008)

function handWash(g,b,width) {
  const m=g.m,sink=g.part(b,'fixture',0,.85,0,width,1.35,.754)
  const {sheet,frame,polish}=g.site.dining.steel
  g.box(sink,sheet,0,.938,0,width,.056,.69,0xdbe2e5)
  g.put(sink,sinkBack,sheet,0,1.1,-.273,width/5,1,1)
  g.put(sink,sinkFront,sheet,0,1.031,.35,width/5,1,1)
  g.rod(sink,polish,[-width/2,1.121,.372],[width/2,1.121,.372],.009)
  for(const s of [-1,1])g.put(sink,sinkEnd,sheet,s*(width/2-.025),1.028,.058,1,1,1)
  const pitch=width/5
  // The trough sits on an open square-tube stand. Nothing covers the plumbing.
  for(const s of [-1,1]){
    g.box(sink,frame,0,.889,s*.303,width-.1,.042,.038)
    for(const x of [s*(width/2-.084),s*.62*pitch]){
      g.box(sink,frame,x,.886,0,.038,.048,.574)
      g.box(sink,frame,x,.313,0,.032,.032,.574)
      for(const z of [-.303,.303]){
        g.put(sink,upright,frame,x,.552,z,.038,.64,.038)
        g.rod(sink,polish,[x,.19,z],[x,.236,z],.014)
        g.rod(sink,m.trim,[x,.18,z],[x,.199,z],.028,dark)
        g.shade(sink,x,.187,z,.29,.29)
      }
    }
  }
  const end=2*pitch+.06,pvc=0xe5e5de
  g.rod(sink,frame,[-end,.745,-.244],[end,.745,-.244],.017)
  g.rod(sink,frame,[0,.745,-.435],[0,.745,-.244],.017)
  g.rod(sink,m.enamel,[-end,.556,-.185],[end,.556,-.185],.038,pvc)
  g.rod(sink,m.enamel,[0,.18,-.185],[0,.556,-.185],.041,pvc)
  g.rod(sink,m.enamel,[0,.18,-.185],[0,.24,-.185],.056,pvc)
  g.rod(sink,m.enamel,[0,.478,-.185],[0,.559,-.185],.047,pvc)
  for(let j=-2;j<=2;j++){
    const x=j*pitch
    g.rod(sink,frame,[x,.745,-.244],[x,.919,-.244],.013)
    g.rod(sink,polish,[x,.809,-.244],[x,.85,-.244],.022)
    g.rod(sink,frame,[x,.869,.066],[x,.912,.066],.05)
    g.put(sink,drainTrap,m.enamel,x,0,0,1,1,1,pvc)
    for(const y of [.586,.844])g.rod(sink,m.enamel,[x,y,.066],[x,y+.034,.066],.031,pvc)
    g.rod(sink,m.enamel,[x-.055,.556,-.185],[x+.055,.556,-.185],.044,pvc)
    g.put(sink,faucet,polish,x,0,0,1,1,1)
    g.rod(sink,frame,[x,1.291,-.244],[x,1.296,-.244],.047)
    g.rod(sink,polish,[x,1.296,-.244],[x,1.316,-.244],.041)
    g.rod(sink,polish,[x,1.316,-.244],[x,1.333,-.244],.027)
    g.rod(sink,m.trim,[x,1.301,.066],[x,1.305,.066],.022,dark)
    g.rod(sink,polish,[x,1.274,.066],[x,1.301,.066],.024)
    g.rod(sink,m.trim,[x,1.272,.066],[x,1.275,.066],.019,dark)
    g.shade(sink,x,1.293,-.244,.19,.135)
    g.shade(sink,x,.968,.066,.21,.21)
    g.rod(sink,polish,[x,.964,.066],[x,.97,.066],.053)
    g.rod(sink,m.metal,[x,.97,.066],[x,.972,.066],.038,dark)
    for(let k=-1;k<=1;k++)g.box(sink,polish,x+k*.017,.973,.066,.005,.002,.071)
  }
  const soap=pitch/2
  g.rod(sink,m.enamel,[soap,1.283,-.232],[soap,1.44,-.232],.065,0xeaf4ee)
  g.rod(sink,m.enamel,[soap,1.329,-.232],[soap,1.389,-.232],.066,0x439b9e)
  g.rod(sink,m.trim,[soap,1.43,-.232],[soap,1.516,-.232],.022,white)
  g.box(sink,m.trim,soap,1.521,-.199,.035,.019,.108,white)
}

// Rounded outer flange, rolled edge and the sloped inside of a steel food pan.
function panRim(){
  const pos=[],index=[]
  const sections=[
    [.612,.366,1.008],[.612,.366,1.037],[.606,.360,1.045],
    [.561,.318,1.045],[.542,.299,1.036],[.537,.294,.98]
  ]
  for(const [w,d,y] of sections)for(let corner=0;corner<4;corner++){
    const x=(corner===1||corner===2?-1:1)*(w/2-.027)
    const z=(corner<2?1:-1)*(d/2-.027)
    for(let j=0;j<8;j++){
      const a=(corner+j/7)*Math.PI/2
      pos.push(x+.027*Math.cos(a),y,z+.027*Math.sin(a))
    }
  }
  for(let k=0;k<sections.length-1;k++)for(let i=0;i<32;i++){
    const a=k*32+i,b=k*32+(i+1)%32
    index.push(a,a+32,b+32,a,b+32,b)
  }
  const rim=new T.BufferGeometry()
  rim.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  rim.setIndex(index)
  rim.computeVertexNormals()
  return rim
}

// The 6.7–8.2 s view from the kitchen shows the short end against the serving line.
function foodStations(east,b) {
  const m=east.m,rand=sequence(815)
  const {sheet,frame,polish}=east.site.dining.steel
  const pan=new RoundedBoxGeometry(1,1,1,2,.087)
  const rim=panRim()
  const broth=paint({roughness:.19,envMapIntensity:1.5,map:canvasMap(768,430,(c,w,h)=>{
    c.fillStyle='#ac5b2d'
    c.fillRect(0,0,w,h)
    for(let i=0;i<2200;i++){
      c.fillStyle=i%3?'#6b271125':'#ffbd5e5c'
      c.beginPath()
      c.arc(rand()*w,rand()*h,.5+rand()**4*6,0,Math.PI*2)
      c.fill()
    }
  })},false)
  const sliver=new T.SphereGeometry(1,7,4)
  // The north window is wider and shares its bay with the bowl cart.
  const stations=[
    [-5.76,'rice','braise','greens','lid'],
    [-3.28,'lid','greens','rice','braise'],
    [-.72,'gravy','braise','greens','rice'],
    [1.84,'rice','lid','braise','greens'],
    [4.40,'greens','braise','lid','lid']
  ]
  for(const [x,...menu] of stations){
    const g=east.offset(x,-1.88)
    const p=g.part(b,'fixture',0,.64,0,.75,.92,1.616)
    g.shade(p,0,.19,0,1.04,1.97)
    g.box(p,sheet,0,.882,0,.732,.196,1.594)
    for(let j=-2;j<=2;j++)g.box(p,sheet,0,1.002,j*.38,.607,.044,Math.abs(j)===2?.096:.036)
    g.box(p,sheet,0,.367,0,.683,.038,1.528,steel)
    for(const s of [-1,1]){
      g.box(p,sheet,s*.338,1.002,0,.074,.044,1.616)
      g.box(p,m.metal,s*.367,.804,0,.004,.009,1.586,steel)
      g.box(p,m.metal,s*.338,.391,0,.016,.047,1.527,steel)
      for(const end of [-1,1]){
        const a=s*.317,z=end*.748
        g.put(p,upright,frame,a,.523,z,.047,.551,.047)
        g.rod(p,polish,[a,.19,z],[a,.262,z],.019)
        g.rod(p,m.trim,[a,.18,z],[a,.204,z],.028,dark)
      }
    }
    g.detail={name:'保温台餐盆'+east.level,range:18,floorY:east.base.elements[13]}
    for(let j=0;j<menu.length;j++){
      const z=.57-j*.38,dish=menu[j]
      g.put(p,rim,polish,0,0,z,1,1,1)
      if(dish==='lid'){
        g.put(p,pan,sheet,0,1.044,z,.581,.012,.336)
        g.put(p,pan,sheet,0,1.052,z,.513,.009,.274,steel)
        for(const s of [-1,1])g.box(p,polish,s*.052,1.074,z,.011,.04,.027)
        g.box(p,polish,0,1.095,z,.115,.01,.028)
      }else if(dish==='rice')ricePortion(g,p,z,rand)
      else if(dish==='greens')greensPortion(g,p,z,rand)
      else if(dish==='braise'){
        g.put(p,pan,m.enamel,0,.996,z,.539,.031,.296,0x652209)
        chickenPortion(g,p,z,rand)
      }else{
        g.put(p,pan,broth,0,.997,z,.54,.05,.298,white)
        for(let k=0;k<175;k++){
          const angle=new T.Euler(rand()*.16,rand()*Math.PI,0)
          g.put(p,sliver,m.enamel,(rand()-.5)*.502,1.021,z+(rand()-.5)*.26,
            .004+rand()*.013,.001+rand()*.002,.001+rand()*.002,[0xffd898,0xc38743,0x98471b,0xe3ab60][k%4],angle)
        }
      }
    }
  }
}


export function washRoom(g,b) {
  const m=g.m
  // Leave a cross aisle behind the shutter for the turn into the main washroom.
  washBay(g.offset(b.plan.w/2-2.41,-2.2),b)
  // Align the main machines with the courtyard windows. Keep both ends of the aisle clear.
  const line=g.offset(0,3.42), stations=[-5.4,-1.8,1.8]
  dishwashers(line,b,stations)
  line.detail={name:'洗消间操作台',range:24}
  const trays=line.offset(0,.741)
  trays.detail=line.detail
  for(const x of stations){
    const a=x+1.57
    const table=line.part(b,'fixture',a,.58,0,1.17,.79,1)
    line.box(table,m.brushed,a,.943,0,1.17,.064,1,steel)
    line.box(table,m.brushed,a,.391,0,1.11,.039,.94,steel)
    for(const s of [-1,1])for(const t of [-1,1]){
      const u=a+s*.521,v=t*.432
      line.rod(table,m.chrome,[u,.188,v],[u,.92,v],.028,steel)
      line.rod(table,m.trim,[u,.18,v],[u,.215,v],.037,dark)
    }
    trayStacks(trays,table,a-.237,10)
    trayStacks(trays,table,a+.237,6)
    line.shade(table,a,.186,0,1.51,1.26)
  }
  const drain=line.part(b,'finish',-1.05,.186,1.06,10.82,.012,.24)
  line.box(drain,m.metal,-1.05,.185,1.06,10.82,.01,.24,steel)
  for(let i=-71;i<=71;i++)line.box(drain,m.trim,-1.05+i*.075,.191,1.06,.032,.004,.175,dark)
  handWash(g.offset(-2.35,-1.12),b,4.56)
  const bank=g.offset(-1.98,-6.32)
  bank.detail=line.detail
  for(const x of [-1.38,0,1.38]){
    const p=bank.part(b,'fixture',x,1.32,0,1.34,2.28,.86)
    bank.box(p,m.brushed,x,1.35,0,1.34,2.22,.79,steel)
    bank.box(p,m.trim,x,2.307,.404,1.28,.174,.033,dark)
    bank.label(p,'高温消毒柜',x-.21,2.31,.422,.6,.112,white)
    bank.box(p,m.lit,x+.428,2.308,.422,.173,.06,.01,0x68d9c0)
    for(const s of [-1,1]){
      const u=x+s*.325
      bank.box(p,m.metal,u,1.274,.416,.64,1.831,.061,steel)
      bank.box(p,m.panel,u,1.32,.451,.423,1.395,.014,0x263f48)
      for(let i=0;i<7;i++)bank.box(p,m.brushed,u,.688+i*.2,.462,.41,.023,.01,0x91a9ab)
      bank.rod(p,m.chrome,[x+s*.067,1.04,.488],[x+s*.067,1.55,.488],.022,steel)
      for(const y of [1.04,1.55])bank.rod(p,m.metal,[x+s*.067,y,.442],[x+s*.067,y,.488],.018,steel)
    }
  }
}

// The school photographed this equipment in 2022, without a surveyed room plan.
function washBay(g,b) {
  const m=g.m
  g.detail={name:'Cw wash',range:26}
  const room=g.part(b,'finish',0,.186,0,4.425,.014,6.208)
  g.box(room,m.floorTile,0,.187,0,4.427,.015,6.211)
  g.box(room,m.brushed,.173,.197,.223,.42,.009,5.557,0x9b9d9c)
  for(let i=-40;i<=40;i++)g.box(room,m.trim,.173,.203,.223+i*.066,.293,.003,.014,dark)
  for(const s of [-1,1]){
    const spans=s<0?[[-2.213,2.213]]:[[-2.213,-1.5],[-.22,2.213]]
    for(const [a,c] of spans){
      const p=g.part(b,'wall',(a+c)/2,1.846,s*3.128,c-a,3.46,.129)
      g.box(p,m.tiles,(a+c)/2,1.846,s*3.128,c-a,3.46,.129)
    }
    g.box(room,m.enamel,0,3.515,s*1.443,.163,.088,1.348,white)
    g.box(room,m.lit,0,3.458,s*1.443,.103,.032,1.271)
  }
  g.box(room,m.tiles,-.86,3.064,3.128,1.28,1.034,.129)
  const partition=g.part(b,'wall',-2.217,1.841,0,.131,3.461,6.285)
  g.box(partition,m.tiles,-2.217,1.841,0,.131,3.461,6.285)
  const leaf=new Door(g,-.86,3.128,1.28,'洗消间门').leaf(-1)
  g.box(leaf,m.enamel,-.86,1.368,3.128,1.28,2.362,.088,white)
  for(const s of [-1,1]){
    g.box(leaf,m.pane,-.86,1.738,3.128+s*.057,.981,1.129,.041,0x889caa)
    g.box(leaf,m.brushed,-.375,1.1,3.128+s*.073,.193,.042,.074,steel)
  }
  dishwashers(g.offset(1.576,-.182,-Math.PI/2),b,[-.994,.994])
  const sink=g.part(b,'fixture',-.828,.756,-2.552,2.32,1.225,.894)
  g.box(sink,m.brushed,-.828,.633,-2.552,2.32,.84,.894,steel)
  g.box(sink,m.trim,-.828,1.056,-2.552,2.21,.019,.76,0x575c5d)
  g.box(sink,m.brushed,-.828,1.181,-2.934,2.32,.278,.066,steel)
  for(const x of [-1.956,.30])g.box(sink,m.brushed,x,1.101,-2.56,.067,.144,.834,steel)
  for(let i=0;i<8;i++)g.box(sink,m.enamel,.564+i*.067,1.511,-2.98,.054,2.021,.088,white)
  g.box(sink,m.lining,1.371,3.013,-2.863,1.093,.386,.332)
  g.box(sink,m.trim,1.371,2.929,-2.69,.98,.059,.016,dark)
}

function dishwashers(wash,b,positions){
  const m=wash.m
  wash.detail={name:'洗碗机',range:34}
  for(const x of positions){
    const unit=wash.part(b,'fixture',x,1.164,0,1.965,1.975,1.201)
    wash.box(unit,m.brushed,x,.62,0,1.949,.823,1.169,steel)
    wash.box(unit,m.trim,x,1.438,-.35,1.864,.926,.261,dark)
    wash.box(unit,m.brushed,x,1.436,-.563,1.707,.85,.042,steel)
    for(let i=0;i<6;i++)wash.box(unit,m.trim,x,1.542+i*.041,-.589,.872,.016,.014,0x50606a)
    wash.box(unit,m.brushed,x,2.015,0,1.957,.331,1.189,steel)
    for(const s of [-1,1]){
      wash.box(unit,m.brushed,x+.906*s,1.423,0,.133,.921,1.171,steel)
      wash.box(unit,m.metal,x+.826*s,1.144,.279,.071,.119,.601,dark)
    }
    for(let i=-6;i<=6;i++){
      wash.box(unit,m.trim,x+i*.127,1.658,.198,.124,.383,.031,i%2?0x346687:0x548aa2)
      wash.box(unit,m.brushed,x+i*.128,1.057,.069,.077,.057,.921,0xb0b2b0)
    }
    for(const s of [-1,1])for(let i=-1;i<2;i++){
      const u=x+i*.195,y=2.016+s*.064
      wash.rod(unit,m.panel,[u,y,.58],[u,y,.631],.043,i>0?red:0x337e50)
    }
    wash.box(unit,m.panel,x-.657,2.024,.601,.177,.123,.025,dark)
    wash.box(unit,m.lit,x-.657,2.024,.616,.133,.058,.008)
    wash.label(unit,'商用洗碗机',x+.583,2.017,.6,.572,.095,0x184865)
    wash.box(unit,m.brushed,x,2.886,-.184,.64,1.43,.49,0xb6c1c6)
    for(const y of [2.219,2.86,3.538])wash.box(unit,m.metal,x,y,-.184,.684,.05,.529,steel)
    wash.box(unit,m.trim,x,.606,.589,1.836,.674,.019,dark)
    for(const s of [-1,1]){
      const u=x+s*.457
      wash.box(unit,m.brushed,u,.606,.605,.898,.655,.029,steel)
      wash.box(unit,m.panel,u,.826,.622,.218,.045,.012,dark)
      for(let i=0;i<5;i++)wash.box(unit,m.trim,u,.36+i*.041,.623,.53,.014,.012,0x4c5c64)
      for(const t of [-1,1])wash.rod(unit,m.metal,[x+s*.834,.18,t*.49],[x+s*.834,.219,t*.49],.045,dark)
    }
    wash.shade(unit,x,.19,0,2.43,1.63)
  }
}

export function diningRoom(g,b,n,depth,h,bay) {
  const finish=finishes()
  cleanDishes(g,b)
  g.site.dining={building:b,center:new T.Vector3(g.x,.186,g.z),width:n*bay-.33,length:depth-.33,height:h,steel:diningSteel(b.plan)}
  for(const level of [0,1]){
    const room=g.offset(0,0),west=g.offset(-n*bay/2,0,Math.PI/2),east=g.offset(n*bay/2-4.75,0,-Math.PI/2)
    for(const f of [room,east,west]){
      f.level=level
      f.base.setPosition(f.x,h*level,f.z)
    }
    seating(room,b,level,h,finish)
    servingLine(east,b,finish)
    diningWall(west,b,level)
    foodStations(east,b)
    // South wall, facing the hall. Leave the first window and the counter entrance clear.
    sampleCabinet(room.offset(level?10.90:11.44,7.91,Math.PI),b)
    if(level===0)cultureBoard(room.offset(8.17,8.38,Math.PI),b)
    handWash(room.offset(8.17,7.90,Math.PI),b,4.24)
    handWash(room.offset(.65,7.90,Math.PI),b,4.50)
    // North windows between the stairs. The west sink lines up on both floors.
    handWash(room.offset(-4.08,-7.9),b,5.40)
    if(level===1)handWash(room.offset(2.54,-7.9),b,5.44)
  }
}
