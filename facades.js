import { paint } from './materials.js'
import { cultureMural, teacherTribute, officeEntry } from './officeWest.js'
import { officePipes } from './officePipes.js'
import { conditioner } from './fixtures.js'
import { Door } from './doors.js'
import { corridorWidth } from './structure.js'
import { diningEntrance } from './dining.js'

// The pitch centre is the local origin in plan-after.png. Three's +Z points south.
export const centre={x:-47.5,z:-1}
// Keep the survey origin fixed. Move the entire stand and field together with the west jamb.
export const westShift=-1
export const passageEdges={west:-3+westShift,east:3}
export const campusPavingY=.026
// East end of the name wall, facing the southeast courtyard.
export const officeYardDoor={x:35.15,width:5.23}
// Extend only the eastern rooms. Keep the existing door and window grid fixed.
export const schoolExtension=.5
export const blocks=[
  // id, name, east, north, width, depth, storeys, floor pitch
  ['A','明志楼 · 宿舍',68.1,59.1,33.6,17.2,6,3.55],
  ['B','致远楼 · 教学楼',68.65,29.5,34,17.2,6,3.8],
  ['C','知辛堂 · 餐厅、宿舍与实验室',68.3,-1,34.6,17,6,3.6],
  ['Cw','知辛堂 · 后厨',78.4,-16.8,14.4,14.6,3,3.6],
  ['D','新增教学楼',68.2,-41.8,34,18.6,6,3.8],
  ['O','智慧楼 · 办公楼',68,-56.1,35,8,3,3.5],
  ['N1','北部长楼',5.6+westShift,121.5,78.8,18.1,5,3.4]
].map(([id,name,east,north,w,d,n,h])=>({id,name,x:centre.x+east,z:centre.z-north,w,d,n,h}))

export const groupText=[
  '1、价值观：以学生为中心，以奋斗者为本！',
  '2、办学宗旨：一切为了孩子，一切为了员工，一切为了社会；一生只做',
  '　 一件事——办教育！',
  '3、办学目标：办“百年的追光，大家的追光”！ （2021–2024年，清北生',
  '　 2人、985 211、30人，本一生240人）',
  '4、团队文化：胜者举杯相庆，败者拼死相救！',
  '5、高绩效目标文化：实现月度高绩效SABCD排名（271）',
  '6、机制、舍得、目标：年度奖金包，优秀奋斗任务评比。'
]

const white=0xf6f4ed, cream=0xffdcaa, terra=0xaa5d50, dark=0x303137
const axes={
  A:[1.72,5.45,8.58,11.56,15.42,18.18,22.04,25.02,28.15,31.88],
  CS:[1.38,5.08,8.09,11.25,15.24,18.29,22.28,25.9,28.6,32.5],
  CN:[1.62,5.34,8.45,11.6,15.5,18.78,22.72,25.9,29.02,32.85],
  Cw:[1.32,4.85,8.18,11.55],
  O:[2.5,6.27,10.04,13.81,17.58,21.35,25.12,28.89,32.66]
}

// Coordinates run from the viewer's left, looking at each exterior face.
// Keep these rows in sync with research/plan/survey/windows/openings.csv.
export function openings({id,x:cx,w,d,h},face,floor) {
  const end=face==='E'||face==='W'
  if(id==='D'&&face==='W'&&floor===1){
    const height=h-.285-.18
    return [{j:1,x:0,y:.18+height/2,width:corridorWidth,height,kind:'door'}]
  }
  // The writing covers the yellow wall. The open bays are at its south end, by the school sign.
  if(id==='O'&&face==='W'){
    const height=floor===1?2.73:2.89
    return [{j:1,x:d/2-1.55,y:(floor-1)*h+.18+height/2,width:2.42,height,kind:'passage'}]
  }
  if(id==='O'&&face==='S'){
    if(floor>2)return []
    const {x,width}=officeYardDoor, bottom=(floor-1)*h+.18
    const height=floor===1?h-.18:2.64
    return [{j:1,x:x-cx,y:bottom+height/2,width,height,kind:'passage'}]
  }
  if(id==='Cw'&&!end&&(face!=='S'||floor!==1))return []
  const extra=id==='B'?schoolExtension:0
  const teach=id==='B'||id==='D'
  const kitchenAxes=id==='Cw'&&(floor>1||!end)?axes.Cw.map((_,i)=>(i+.5)*(end?d:w)/4):axes.Cw
  const xs=id==='Cw'?kitchenAxes:end?[d/2]:id==='N1'?Array.from({length:22},(_,i)=>(i+.5)*w/22):teach?Array.from({length:8},(_,i)=>(i+.5)*(w-extra)/8+(face==='N'?extra:0)):
    id==='C'?(face==='S'&&floor<=2?axes.CS.slice(0,7):axes['C'+face]):axes[id]
  const slots=xs.map((u,i)=>{
    const j=i+1, x=u-(end?d:w)/2
    let kind='pair',width=1.9,height=1.88,y=(floor-.46)*h,ac=false
    if(id==='Cw'){
      width=1.84;height=1.86
      if(floor===2){width=1.62;height=1.67;y+=.34}
      if(floor===3){kind='short';width=1.16;height=.86;y+=.47}
      ac=floor===3&&(face==='W'||j>1) || floor===2&&(j===2||j===4)
    }else if((id==='A'||id==='B') && face==='W' && floor===1){
      kind='door'
    }else if(end){
      kind='gable';width=1.31;height=1.76
    }else if(id==='N1'){
      width=1.8;height=1.64
      if(floor===1&&(j===5||j===19))kind='door'
    }else if(teach){
      if(face===(id==='B'?'S':'N') && (j===3||j===6)){
        kind=floor===1&&(id!=='D'||j!==3)?'door':'narrow'
        width=1.35;height=floor===1?2.05:1.87
        if(floor>1)y-=1.02
      }else{kind='wide';width=2.25;height=2.05;ac=id==='B'&&face==='S'&&j%3===2&&floor!==2}
    }else if(id==='A'&&face==='S'){
      if(j===3||j===8){kind=floor===1?'door':'narrow';width=1.22;height=1.74;y-=.96}
      else ac=true
    }else if(id==='C'){
      if(face==='S'&&j===3&&floor===1)kind='shutter'
      if(face==='N'&&(j===3||j===8)){kind=floor===1?'door':'narrow';width=1.25;y-=.96}
      if(face==='N'&&floor>=3&&kind==='pair')ac=true
    }else if(id==='O'){width=2.04;height=2;ac=face==='N'}
    if(kind==='door'||kind==='shutter'){
      width=kind==='shutter'?3.03:id==='N1'?2.18:2.58;height=2.92;y=1.56
    }
    return {j,x,y,width,height,kind,ac}
  })
  // The washroom shutter faces north across the shared wall, beside the serving line.
  if(id==='C'&&face==='S'&&floor===1)
    slots.push({j:8,x:w/2-3.96,y:1.56,width:2.8,height:2.92,kind:'shutter',wash:true})
  return slots
}

function shutter(g,p,x,w,mode) {
  const m=g.m, pitch=.079, rows=36, side=mode==='fixed'
  const door=side?null:new Door(g,x,0,w,mode==='wash'?'洗消间卷帘门':'卷帘门','shutter')
  if(side)g.box(p,m.panel,x,1.55,.009,w,2.94,.14,0xf3f3ed)
  for(let i=0;i<rows;i++){
    const slat=side?p:door.leaf(), y=.18+i*pitch
    g.box(slat,m.trim,x,y,.085,w,.012,.012,0x9f9f97)
    if(!i)g.box(slat,m.metal,x,.157,.115,w,.097,.073,dark)
    if(side)continue
    g.box(slat,m.panel,x,y+pitch/2,.009,w,pitch,.14,0xc3c2b9)
    g.box(slat,m.enamel,x,y+.043,-.069,w-.09,.066,.021,0xe3e3dd)
    g.rod(slat,m.panel,[x-w/2+.05,y+.009,-.077],[x+w/2-.05,y+.009,-.077],.009,0xb4b6b3)
    if(!i){
      g.box(slat,m.panel,x,.13,.009,w,.10,.14,0x8c8d89)
      g.box(slat,m.panel,x,.235,-.092,w-.11,.077,.066,0xb9bbb8)
      g.box(slat,m.trim,x,.19,-.096,w-.11,.024,.062,dark)
    }
  }
  for(const s of [-1,1])g.box(p,m.metal,x+s*(w/2-.034),1.54,.105,.078,2.93,.16,0x888b8c)
  g.box(p,m.panel,x,3.021,.175,w+.17,.256,.31,0xbbb8af)
  if(side)return
  // Interior guide channels, retaining lips and the roller cover stay on the wall.
  g.box(p,m.enamel,x,3.056,-.202,w+.21,.328,.444,0xe1e1db)
  g.box(p,m.panel,x,2.917,-.427,w+.17,.032,.019,0xa3a6a4)
  g.box(p,m.trim,x,2.893,-.157,w-.13,.016,.086,0x535658)
  for(const s of [-1,1]){
    const u=x+s*(w/2-.024)
    g.box(p,m.panel,u,1.55,-.117,.105,2.77,.163,0xbabdbb)
    g.box(p,m.trim,u-s*.048,1.55,-.152,.025,2.77,.104,0x525556)
    g.box(p,m.enamel,u,1.55,-.205,.084,2.77,.028,0xe4e4df)
    g.box(p,m.panel,u+s*.109,3.056,-.204,.042,.341,.46,0xa6a8a7)
    for(const y of [.36,1.14,1.92,2.7,3.06])g.ball(p,m.metal,u,y,y>3?-.425:-.219,.012,0x757978)
  }
  if(mode==='wash')return
  g.box(p,m.panel,x,3.177,.77,w+.53,.063,1.27,0x837765)
  for(const u of [-1.53,0,1.53]){
    g.box(p,m.metal,x+u,3.139,.766,.042,.068,1.245,dark)
    g.rod(p,m.metal,[x+u,3.317,.156],[x+u,3.168,1.35],.016,dark)
  }
}

const matSteel=paint({metalness:.32,roughness:.64,envMapIntensity:.68})
function entranceMat(g,p,x,opening){
  const m=g.m, w=(opening+.62)*4/3, d=1.64*4/3, z=.22+d/2
  const top=campusPavingY+.036, rim=.038, steel=0x93989a
  g.box(p,m.panel,x,(top-.012)/2,z,w,top-.012,d,0x383c3e)
  g.box(p,matSteel,x,(top-.003)/2,.11,opening-.20,top-.003,.22,0x8a8985)
  // Closely spaced crossbars over a dark tray, separated by longitudinal strips.
  const bars=96, pitch=(d-2*rim)/bars
  for(let i=0;i<bars;i++){
    const u=z+(i-(bars-1)/2)*pitch
    g.box(p,matSteel,x,top-.011,u,w-2*rim,.015,pitch-.004,i%3?0xaaa9a3:0xa4a29d)
  }
  for(const s of [-1,1])
    g.box(p,m.brushed,x,top-.009,z+s*(d-rim)/2,w,.018,rim,steel)
  for(let j=0;j<=7;j++){
    const a=x+(j/7-.5)*(w-rim), edge=j===0||j===7
    g.box(p,m.brushed,a,top-.009,z,edge?rim:.018,.018,d-2*rim,steel)
    for(const s of [-1,1]){
      const u=z+s*(d-rim)/2
      g.rod(p,m.panel,[a,top,u],[a,top+.002,u],.007,0x56595a)
    }
  }
}

function entrance(g,p,q,id,face) {
  const m=g.m, {x,width:w}=q,meal=id==='C',frame=meal?0x303c43:0x989e9b
  if(id==='D'&&face==='W'){
    // The pulls clear the render when the leaves fold flat against the exterior.
    const offset=.28, door=new Door(g,x,offset,w-.03,'西侧玻璃门','outward')
    door.maxAngle=Math.PI
    door.open=true
    g.box(p,m.concrete,x,.09,offset/2,w,.18,offset+.04,0xc1bfba)
    for(const side of [-1,1]){
      const leaf=door.leaf(side),pull=x+side*.118,hinge=x+side*door.half
      g.face(leaf,m.pane,x+side*door.half/2,q.y,offset,door.half-.008,q.height-.026)
      for(const s of [-1,1]){
        const y=q.y+s*(q.height/2-.042)
        g.box(p,m.brushed,hinge+side*.047,y,offset-.063,.092,.065,.17,white)
        g.box(leaf,m.brushed,hinge-side*.086,y,offset,.17,.076,.046,white)
        g.rod(leaf,m.brushed,[pull,.916,offset+s*.07],[pull,1.606,offset+s*.07],.021,white)
        const mount=1.261+s*.255
        g.rod(leaf,m.brushed,[pull,mount,offset-.07],[pull,mount,offset+.07],.017,white)
      }
    }
    g.site.random() // Preserve the tint sequence after replacing the gable window.
    return
  }
  const door=new Door(g,x,.06,w-.2,meal?'餐厅门':'楼门','outward')
  door.open=true
  for(const s of [-1,1]){
    const a=x+s*(w/2-.047)
    g.box(p,m.panel,a,1.55,.04,.097,2.98,.29,frame)
    const leaf=door.leaf(s), r=door.half, u=x+s*r/2
    g.box(leaf,m.pane,u,1.34,.06,r-.04,2.31,.032,0xabc2c2)
    for(const k of [.03,r-.03])g.box(leaf,m.panel,x+s*k,1.34,.06,.056,2.38,.069,frame)
    if(meal)g.box(leaf,m.panel,u,1.34,.06,.044,2.38,.069,frame)
    for(const y of [.208,1.106,2.5])g.box(leaf,m.panel,u,y,.06,r-.008,.065,.068,frame)
    for(const z of [-.012,.132])g.box(leaf,m.chrome,x+s*.113,1.17,z,.033,.552,.036,white)
  }
  g.box(p,m.metal,x,2.54,.07,w,.075,.247,frame)
  if(meal){diningEntrance(g,p,x,q.j===3?1:2);return}
  g.box(p,m.pane,x,2.782,.044,w-.18,.415,.041,0xabcad8)
  g.box(p,m.panel,x,3.013,.048,w+.07,.078,.28,frame)
  g.box(p,m.clear,x,3.24,.911,w+.747,.053,1.68,0xc5d6dc)
  // Anchor the west canopy ties behind the overhead pipes.
  const westDorm=id==='A'&&face==='W'
  if(westDorm)g.site.random() // Preserve the tint sequence after replacing the gable window.
  for(const dx of [-1.55,-.515,.515,1.55]){
    g.box(p,m.metal,x+dx,3.199,.94,.068,.102,1.75,dark)
    g.rod(p,m.metal,[x+dx,3.52,.16],[x+dx,3.209,westDorm?1.04:1.69],.02,0x77868a)
  }
  g.box(p,m.metal,x,3.212,1.82,w+.747,.079,.083,dark)
  if(id==='A')g.label(p,'学生公寓',x,2.796,.115,1.62,.314,white)
}

function windowUnit(g,p,q,id,face,floor) {
  const m=g.m,{x,y,width:w,height:h,kind}=q
  for(const s of [-1,1]){
    g.box(p,m.enamel,x+s*(w/2-.048),y,.012,.096,h,.428,white)
    g.box(p,m.enamel,x,y+s*(h/2-.049),.017,w+.023,.104,.454,white)
  }
  g.box(p,m.enamel,x,y-h/2-.023,.046,w+.151,.082,.55,white)
  const count=kind==='wide'?3:2
  for(let i=1;i<count;i++)g.box(p,m.enamel,x+w*(i/count-.5),y,.074,.05,h-.1,.118,white)
  g.box(p,m.enamel,x,y+h*.156,.077,w-.1,.054,.12,white)
  // The three dorm windows above the kitchen share the upper floors' axes.
  // Keep the tint sequence for the surveyed panes unchanged.
  const added=face==='S'&&(id==='C'&&floor===3&&q.j>7||id==='Cw'&&floor===1)
  const r=added||floor===1&&kind==='narrow' ? .5 : g.site.random()
  g.face(p,m.pane,x,y,.042,w-.113,h-.12,r<.21?0xc4d9e8:r<.78?0xa3c1da:0xbbcdd3)
  // WX04 shows the two windows flanking the name without bars, just above the yellow belt.
  const nameBay=id==='A'&&face==='S'&&floor===4&&q.j<=2
  const barred=(id==='C'&&floor>=3&&floor<=5||id==='A')&&kind==='pair'&&!nameBay
  if(barred) {
    for(const dy of [-.36,.38])g.box(p,m.metal,x,y+h*dy,.279,w-.095,.036,.044,white)
    g.detail=p.building
    for(let i=-6;i<=6;i++)g.box(p,m.enamel,x+i*.135,y,.28,.018,h*.74,.019,0xe1e1db)
    g.detail=null
  }
  const curtain=(id==='B'||id==='D')&&kind==='wide'&&q.j!==3&&q.j!==6
  // Classroom curtains are fitted to the inner reveals in classroomWindows.js.
  // Retain the office pair on the north side of the ground floor.
  if(curtain && id==='B' && face==='N' && floor===1 && (q.j===4||q.j===5)) {
    g.detail=p.building
    for(const s of [-1,1])for(let f=0;f<7;f++){
      const dx=x+s*(w/2-f*.05)
      g.box(p,m.plain,dx,y-.035,-.28-.039*(f%2),.072,h+.38,.069,f%2?0x3461bf:0x6085cd)
    }
    g.rod(p,m.panel,[x-w*.56,y+h/2+.184,-.29],[x+w*.56,y+h/2+.184,-.29],.027,white)
    g.detail=null
  }else if(!curtain && floor>1 && !barred && kind!=='narrow' && r>.78 && !(id==='C'&&floor===2)){
    const size=w*(r>.956?.96:.3)
    g.box(p,m.trim,x+(q.j%2?1:-1)*(w-size)*.48,y,-.124,size,h*.971,.031,id==='O'?0xbacddc:0x8196b1)
  }
  if(q.ac){
    const side=q.j%2?1:-1, cx=x+side*(id==='Cw'?.15:.43), cy=y-h/2-(nameBay?.043:.414)
    conditioner(g,p,cx,cy,nameBay?.296:.156)
    if(nameBay){
      for(const s of [-1,1]){
        const a=cx+s*.323
        g.rod(p,m.metal,[a,cy-.326,.816],[a,cy-.326,.161],.026,dark)
        g.rod(p,m.metal,[a,cy-.326,.638],[a,cy-.567,.168],.022,dark)
      }
      const pipe=[[cx+side*.407,cy-.12,.647],[cx+side*.554,cy-.197,.343],
        [cx+side*.688,cy-.118,.201],[cx+side*.762,cy+.718,.186],[cx+side*.819,cy+.813,.158]]
      for(let i=1;i<pipe.length;i++)g.rod(p,m.trim,pipe[i-1],pipe[i],.026,0x653931)
    }else g.rod(p,m.trim,[cx+.29,cy,.36],[cx+.75,cy-.17,.16],.023,0x7e7e74)
  }
}

// Each facade bay owns the trim and the wall around its opening.
function row(g,b,id,face,level,h,span,slots) {
  const m=g.m,y0=level*h,y1=y0+h
  const split=id==='O'?2:id==='N1'||id==='D'?0:3
  const tint=level<split?cream:terra
  const lined=!level||['A','B','C','D'].includes(id)||id==='O'||level===1&&id!=='Cw'
  const washStart=id==='C'&&face==='S'&&!level?span/2-blocks.find(q=>q.id==='Cw').w:Infinity
  const panel=(x,w)=>g.part(b,'wall',x,y0+h/2,0,w,h,.32,level)
  const fill=(p,l,r,bottom,top)=>{
    if(r-l<.001||top-bottom<.001)return
    const x=(l+r)/2,y=(bottom+top)/2
    g.box(p,m.stucco,x,y,0,r-l,top-bottom,.32,tint)
    if(lined)g.box(p,id==='Cw'?m.tiles:m.lining,x,y,-.169,r-l,top-bottom,.021)
    if(r>washStart){
      const a=Math.max(l,washStart)
      g.box(p,m.tiles,(a+r)/2,y,.17,r-a,top-bottom,.02)
    }
  }
  let start=-span/2
  if(!slots.length){
    const p=panel(0,span)
    fill(p,start,span/2,y0,y1)
  }
  for(const [i,q] of slots.entries()){
    const {x,y,width:w,height:t,kind}=q,next=slots[i+1]
    const a=x-w/2,c=x+w/2, end=next?(c+next.x-next.width/2)/2:span/2
    const isDoor=kind==='door'||kind==='shutter'||kind==='passage'
    const p=panel((start+end)/2,end-start)
    const bottom=y-t/2,top=y+t/2
    fill(p,start,a,y0,y1)
    fill(p,c,end,y0,y1)
    fill(p,a,c,top,y1)
    if(!isDoor)fill(p,a,c,y0,bottom)
    if(kind==='door')entrance(g,p,q,id,face)
    else if(q.wash)shutter(g.offset(x,0,Math.PI),p,0,w,'wash')
    else if(kind==='shutter')shutter(g,p,x,w)
    else if(kind!=='passage')windowUnit(g,p,q,id,face,level+1)
    if(isDoor&&!q.wash&&['A','B','C'].includes(id))entranceMat(g,p,x,w)
    start=end
  }
  const owner=b.parts.at(-1)
  const band=(l,r)=>{
    if(r<=l)return
    const x=(l+r)/2
    if(level){
      g.box(owner,m.stucco,x,y0+.062,.197,r-l,.116,.166,level===split?0xeec480:tint)
      g.box(owner,m.trim,x,y0+.13,.209,r-l,.021,.17,level===split?white:0xc29e83)
    }else{
      g.box(owner,m.concrete,x,.137,.16,r-l,.24,.101,0xbcb39d)
      g.box(owner,m.panel,x,.244,-.18,r-l,.134,.04,0x8c8376)
    }
  }
  start=-span/2
  for(const q of slots)if(q.y-q.height/2<y0+.245){
    band(start,q.x-q.width/2-.09)
    start=q.x+q.width/2+.09
  }
  band(start,span/2)
}

function notice(g,p,x,meal,grade){
  const m=g.m,w=meal?1.66:1.08,y=1.927,h=meal?1.81:1.63
  g.box(p,m.metal,x,y,.211,w,h,.075,0xa39782)
  g.box(p,m.enamel,x,y,.256,w-.051,h-.042,.032,meal?0xc51d26:0x743728)
  if(meal){
    g.label(p,grade+'德育月度光荣榜',x,2.674,.28,1.45,.142,0xffefc1)
    for(const t of [-1,0,1]){
      g.box(p,m.trim,x+t*.47,y-.017,.279,.43,1.208,.01,0xdb4743)
      for(let k=0;k<14;k++)g.box(p,m.trim,x+t*.47,2.435-k*.077,.287,.34,.012,.008,0x982a25)
    }
  }else{
    g.box(p,m.trim,x,y+.522,.278,.923,.105,.023,0xe8c492)
    for(let j=0;j<2;j++)for(let i=-1;i<=1;i++)g.box(p,m.trim,x+i*.311,y-j*.45+.091,.284,.277,.307,.018,j?0xaab7c0:0x9bafb9)
  }
}

function details(g,b,{id,w,d,n,h},f) {
  const m=g.m,end=f==='W'||f==='E',width=end?d:w,H=n*h
  const p=b.parts.at(-1)
  const words=(str,u,y,length,size,color=dark,vertical=false)=>{
    const letters=Array.from(str)
    letters.forEach((ch,i)=>{
      const a=((i+.5)/letters.length-.5)*length
      const x=u-width/2+(vertical?0:a),cy=y-(vertical?a:0)
      if(color===white&&id!=='O')g.letter(p,ch,x,cy,.311,size,white)
      else g.label(p,ch,x,cy,.324,size,size,color)
    })
  }
  let posts=[]
  if(id==='N1'&&!end)posts=[.21,w*5/22,w/2,w*17/22,w-.21]
  if(f==='S'&&id==='A'){
    words('明志楼',(axes.A[0]+axes.A[1])/2,3.51*h,2.71,.747,white,true)
    g.box(p,m.stucco,0,3*h-.149,.205,w,.243,.135,0xecc481)
    g.box(p,m.enamel,0,3*h-.264,.207,w,.049,.177,0xe7ba70)
  }
  if(f==='S'&&id==='B'){
    words('致远楼',.55,H-1.87,3.06,.71,white,true)
    for(const [u,upper,lower] of [[4.18,'用活动点燃激情','用活动启迪智慧'],[16.75,'用活动陶冶情操','用活动净化心灵'],[29.32,'用活动提升素质','用活动升华境界']]){
      words(upper,u,4.085,7.14,.739)
      words(lower,u,3.405,7.14,.739)
    }
    for(const u of [4.19,8.16,12.78,16.75,20.71,25.37,29.31])notice(g,p,u-w/2,false)
  }
  if(f==='S'&&id==='C'){
    words('知辛堂',3.23,14.75,5.3,1.028,white,true)
    words('打造激情燃烧的校园',11.48,7.764,21.76,.975)
    for(const [i,ch] of [...'自信自律自强'].entries())words(ch,[3.23,6.58,13.25,20.28,24.09,30.55][i],H-1.72,1,.974,white)
    posts=[.22,9.64,16.78,24.02,34.34]
  }
  if(f==='W'&&id==='C'){
    // 17/18 show a closed roller and a grid display. Match the inner face in 50
    // without converting a speculative connection into a second door.
    shutter(g.offset(0,.164),p,6.719,2.832,'fixed')
    g.box(p,m.metal,3.063,1.934,.203,3.81,1.648,.082,0x86857c)
    g.box(p,m.enamel,3.063,1.934,.249,3.73,1.568,.02,0xf6f4ee)
    g.box(p,m.trim,3.063,2.627,.262,1.58,.043,.008,0xb96b68)
    for(let i=0;i<15;i++)g.box(p,m.trim,1.271+i*.256,1.852,.262,.01,1.302,.009,0xb2b8ba)
    for(let j=0;j<11;j++)g.box(p,m.trim,3.063,1.202+j*.13,.262,3.594,.011,.009,j===10?0xad5950:0xb2b8ba)
    for(const [i,c] of [...'超越自我'].entries())words(c,[2.1,5.4,11.6,14.9][i],H-1.81,1,1.37,white)
  }
  if(f==='N'&&id==='C'){
    words('追光餐厅31',13.48,3.68,6.32,.787,0xc11b20)
    words('年不对外承包',20.53,3.68,6.32,.787,0xc11b20)
    notice(g,p,13.55-w/2,true,'高三')
    notice(g,p,20.76-w/2,true,'高二')
    posts=[9.98,16.94,24.28]
  }
  if(f==='W'&&id==='Cw'){
    words('打造学校精神特区',d/2,7.83,d-.98,.81,0xc11b20)
    const u=d/2-.19
    g.rod(p,m.enamel,[u,h+.18,.29],[u,H+.08,.29],.058,white)
    for(const y of [h+.68,2*h+.21,H-.22])g.box(p,m.metal,u,y,.27,.136,.048,.19,0xaba59b)
  }
  if(id==='O'&&f==='N'){
    for(const [i,ch] of [...'智慧楼'].entries())
      g.label(p,ch,16.76,H-.706-i*1.05,.304,.938,1.048,white,'bold 88px KaiTi,STKaiti,serif')
    posts=[34.87]
    g.rod(p,m.enamel,[17.37,H,.316],[17.37,H+.173,.103],.069,white)
  }
  if(id==='O'&&f==='W'){
    const bays=b.openings.filter(o=>o.face==='W').map(o=>o.slots[0])
    const {x,width:span}=bays[0], edge=x-span/2, centre=(edge-d/2)/2
    for(const [level,bay] of bays.entries()){
      const y0=level*h
      const head=bay.y+bay.height/2
      const part=g.part(b,'wall',x,head+.073,.041,span,.146,.39,level)
      if(!level){
        cultureMural(g,part,centre-.033,edge+d/2-.086)
        officePipes(g,part,edge)
        officeEntry(g,b,part,x,span)
      }else if(level===1)teacherTribute(g,part,centre)
      g.box(part,m.lining,x,head+.079,.025,span+.025,.151,.392)
      for(const side of [-1,1]){
        const a=x+side*(span/2+.033)
        g.box(part,m.enamel,a,bay.y,.006,.066,bay.height,.358,0xe6e0cf)
        g.box(part,m.panel,a,y0+.273,.014,.086,.187,.366,0x8b847a)
      }
    }
    // Two steps from the paving to the finished floor at .30.
    for(const [z,depth,top] of [[.72,.38,.05],[.265,.53,.18]]){
      const base=-.09, w=span+(top===.05?.36:.23)
      const step=g.part(b,'slab',x,(base+top)/2,z,w,top-base,depth)
      g.box(step,m.concrete,x,(base+top)/2,z,w,top-base,depth,0xc2b8a8)
      g.box(step,m.panel,x,top-.013,z,w+.012,.026,depth,0xafa89c)
      for(const inset of [.044,.08])g.box(step,m.trim,x,top+.001,z+depth/2-inset,w-.06,.002,.012,0x736d66)
    }
    // Guard the full opening while keeping the entrance panel at its original width.
    for(let level=1;level<n;level++){
      const base=level*h, y=base+.18
      const rail=g.part(b,'wall',x,y+.535,.39,span+.11,1.07,.085,level)
      g.box(rail,m.concrete,x,base+.068,.232,span+.139,.216,.517,0xe8dcb9)
      if(level===1){
        const length=1.73, mid=edge+length/2
        g.box(rail,m.enamel,mid,base-.209,.36,length+.154,.768,.43,0xffd675)
        g.box(rail,m.panel,mid,base-.209,.581,.976,.753,.046,0xae9e74)
        g.box(rail,m.enamel,mid,base-.209,.609,.945,.721,.021,0xfffdf0)
        g.box(rail,m.panel,mid,base-.62,.365,length+.198,.061,.47,0x666562)
      }else{
        g.box(rail,m.panel,x,base-.017,.257,span+.164,.061,.558,0x404247)
        g.box(rail,m.panel,x,base-.074,.483,span+.17,.089,.079,0x323233)
      }
      const finish=level===1?m.enamel:m.metal
      const tint=level===1?0xe3e0ce:0x505355
      for(const dy of [.099,.926,1.075])g.box(rail,finish,x,y+dy,.392,span+.079,.042,.046,tint)
      for(let k=0;k<=18;k++)g.box(rail,finish,edge+span*k/18,y+.532,.39,k%6?.021:.046,1.084,.034,tint)
      for(const side of [-1,1])g.box(rail,finish,x+side*span/2,y+1.075,.217,.047,.044,.358,tint)
    }
  }
  for(const u of posts){
    const x=u-width/2
    g.rod(p,m.enamel,[x,.16,.316],[x,H,.316],.069,white)
    for(let j=0;j<n;j++)g.box(p,m.metal,x,h*j+.795,.286,.158,.049,.217,0xadafa6)
  }
}

export function exterior(g,b,block,upper) {
  const {id,n,h}=block
  b.openings=[]
  for(const [side,f] of ['S','E','N','W'].entries()){
    if(id==='Cw'&&f==='N')continue // Shared wall with C, no overlapping second shell.
    const wall=({frame=g,w,d})=>frame.offset(0,0,side*Math.PI/2).offset(0,(side%2?w:d)/2)
    let frame=wall(block)
    for(let k=0;k<n;k++){
      const plan=k&&upper?upper:block
      if(k===1&&upper)frame=wall(upper)
      const slots=openings(plan,f,k+1)
      row(frame,b,id,f,k,h,side%2?plan.d:plan.w,slots)
      b.openings.push({face:f,floor:k+1,slots})
    }
    details(frame,b,upper||block,f)
  }
}
