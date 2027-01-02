import * as T from 'three'
import { canvasMap, paint } from './materials.js'
import { plants } from './trees.js'
import { parking } from './parking.js'
import { passage } from './passage.js'
import { campusPavingY, passageEdges, westShift } from './facades.js'
import { sequence } from './structure.js'
import { Door } from './doors.js'
import { drinkingWater } from './dormitory.js'
import { southeastStreet } from './southeastStreet.js'
import { westBoundary } from './westBoundary.js'
import { floodlights } from './floodlights.js'

const offWhite=0xf5eee0, curb=0xbebfbc, teal=0x284748
const half=Math.PI/2

function avenue(g, width, length, lanes=2, side) {
  const m=g.m
  const full=[[-length/2,length/2]]
  const roadEnds=side==='west'?[[-length/2,-72-g.z],[69-g.z,length/2]]:full
  for(const [from,to] of roadEnds)g.box(null,m.asphalt,0,-.019,(from+to)/2,width,.096,to-from)
  if(side==='west')g.box(null,m.campusAsphalt,0,-.019,-1.5-g.z,width,.096,141,new T.Color(1.48,1.48,1.45))
  for (const s of [-1,1]) {
    // Leave the gate drive and the two side streets free of raised kerbs.
    const spans=s<0 ? full : side==='south' ?
      [[-500,-95.1+westShift],[-86.4+westShift,-15],[1,25.245],[30.505,500]] : roadEnds
    for(const [from,to] of spans){
      g.box(null,m.concrete,s*(width/2+.086),.057,(from+to)/2,.18,.18,to-from,curb)
      g.box(null,m.trim,s*(width/2-.34),.038,(from+to)/2,.108,.014,to-from,offWhite)
    }
  }
  if(lanes>1) {
    for(const [from,to] of roadEnds)
      g.box(null,m.trim,0,.037,(from+to)/2,.116,.012,to-from,0xeac480)
    if(lanes===4)for (let z=-length*.5+3;z<length*.5;z+=7) {
      for(const s of [-1,1])g.box(null,m.trim,s*width*.25,.037,z,.089,.012,3,offWhite)
    }
  }
}

function lamp(g,tower) {
  const m=g.m
  const h=tower?15.6:6.19
  g.box(null,m.concrete,0,.172,0,.58,.36,.58,0x9a9e9b)
  g.rod(null,m.enamel,[0,.24,0],[0,1.49,0],.122,tower?curb:0x2863a6)
  g.rod(null,m.panel,[0,1.49,0],[0,h,0],.083,offWhite)
  if(tower) {
    tower(g,h)
  } else {
    const arc=[[0,h-1.21,0],[0,h-.52,.17],[0,h-.08,.62],[0,h+.12,1.26]]
    for(let j=0;j<3;j++)g.rod(null,m.metal,arc[j],arc[j+1],.048,offWhite)
    g.box(null,m.panel,0,h+.1,1.36,.31,.112,.76,teal)
    g.box(null,m.enamel,0,h+.03,1.36,.24,.052,.62,whiteLamp)
  }
}
const whiteLamp=0xfffaf0

function perimeter(g,length,from=-length/2,to=length/2) {
  const m=g.m, n=Math.round(length/4.3), mid=(from+to)/2, span=to-from
  g.box(null,m.brick,mid,.36,0,span,.72,.32,0xcab5ab)
  g.box(null,m.concrete,mid,.77,0,span,.116,.43,offWhite)
  for(let i=0;i<=n;i++){
    const x=length*(i/n-.5)
    if(x<from||x>to)continue
    g.box(null,m.stucco,x,1.23,0,.387,2.46,.39,0xd1bc92)
    g.box(null,m.concrete,x,2.49,0,.46,.126,.46,offWhite)
  }
  for(const y of [1,2.19])g.box(null,m.metal,mid,y,0,span,.046,.064,teal)
  for(let x=-length/2;x<to;x+=.192)if(x>=from)g.box(null,m.enamel,x,1.62,0,.037,1.65,.035,teal)
}

// Courtyard tables along the north wall of Zhiyuan, looking east towards the water room.
function oldTables(g) {
  const m=g.m,rand=sequence(317)
  const top=paint({roughness:.91,map:canvasMap(1024,570,(c,w,h)=>{
    c.fillStyle='#97a8c4'
    c.fillRect(0,0,w,h)
    c.strokeStyle='#d1d1c9'
    c.lineWidth=7
    c.strokeRect(5,5,w-10,h-10)
    c.fillStyle='#dedfd6'
    c.fillRect(0,h/2-1,w,2)
    // Uneven sun bleaching, worn paint along the ends and fine scratches.
    for(let i=0;i<80;i++){
      const x=rand()*w,y=rand()*h,r=20+rand()*150
      const patch=c.createRadialGradient(x,y,0,x,y,r)
      patch.addColorStop(0,i%3?'#e1dbd41f':'#31466a21')
      patch.addColorStop(1,'#ffffff00')
      c.fillStyle=patch
      c.fillRect(x-r,y-r,2*r,2*r)
    }
    for(let i=0;i<900;i++){
      const x=rand()*w,y=rand()*h
      c.fillStyle=i%3?'#3d548969':'#efe5d890'
      c.fillRect(i%2?x:(i%4?w-10:0)+rand()*9,y,rand()*5,rand()*2)
      if(i%8)continue
      c.strokeStyle='#f0e2cc66'
      c.lineWidth=rand()+.35
      c.beginPath()
      c.moveTo(x,y)
      c.lineTo(x+rand()*45,y+rand()*26-13)
      c.stroke()
    }
    c.fillStyle='#2e435c'
    c.fillRect(w/2-1,0,2,h)
  })})
  const net=paint({side:T.DoubleSide,alphaTest:.45,roughness:.8,map:canvasMap(840,72,(c,w,h)=>{
    c.fillStyle='#d46d62'
    c.fillRect(0,0,w,h)
    for(let y=6;y<h-6;y+=10)for(let x=6;x<w-6;x+=10)c.clearRect(x,y,7,7)
  })},false)
  const arch=new T.TubeGeometry(new T.QuadraticBezierCurve3(
    new T.Vector3(-.98,.035,0),new T.Vector3(0,1.32,0),new T.Vector3(.98,.035,0)
  ),24,.036,10)
  const iron=paint({roughness:.8,metalness:.18,map:canvasMap(512,64,(c,w,h)=>{
    c.fillStyle='#ca8271'
    c.fillRect(0,0,w,h)
    for(let i=0;i<600;i++){
      c.fillStyle=i%3?'#70392bc4':'#dab59ab0'
      c.fillRect(rand()*w,rand()*h,rand()*8,rand()*4)
    }
  })})
  for(const [x,z,yaw,tint] of [[12.4,-40.48,.025,0xffffff],[22.2,-40.41,-.019,0xe6eef5],[26.1,-40.53,.054,0xf6efe7]]){
    const f=g.offset(x,z,yaw)
    f.base.setPosition(x,.026,z)
    f.shade(null,0,.004,0,3.12,1.94)
    f.box(null,m.plain,0,.736,0,2.74,.046,1.525,0x627fab)
    f.face(null,top,0,.76,0,2.74,1.525,tint,new T.Euler(-half,0,0))
    f.offset(0,0,half).face(null,net,0,.84,0,1.715,.14)
    for(const s of [-1,1]){
      const side=s*.556
      f.box(null,m.panel,0,.678,side,2.55,.07,.048,0x475161)
      f.put(null,arch,iron,0,0,side,1,1,1)
      f.rod(null,m.panel,[s*.85,.18,-.56],[s*.85,.18,.56],.022,0x754840)
      f.rod(null,m.enamel,[0,.766,s*.86],[0,.914,s*.86],.018,0x923e37)
      f.box(null,m.panel,0,.746,s*.796,.078,.048,.17,0x803b34)
      f.rod(null,m.enamel,[0,.84+s*.073,-.864],[0,.84+s*.073,.864],.01,0xa44137)
      for(const end of [-1,1]){
        f.rod(null,m.panel,[end*.78,.27,side],[end*1.19,.68,side],.018,0xc1ada1)
        f.ball(null,m.metal,end*.78,.27,side+s*.034,.019,0x55443c)
        f.box(null,m.panel,end*.98,.014,side,.145,.028,.105,0x643e36)
        f.shade(null,end*.98,.006,side,.35,.23)
      }
    }
  }
}

function waterRoom(g){
  const m=g.m, room=g.site.building('小院 · 饮水间')
  const depth=1.72, mid=-depth/2, back=-depth+.12, top=.23
  // Match both steps to the doorway, independent of the field boundary behind them.
  g.box(null,m.cement,0,.015,mid,3.2,.03,depth,0xd2cec6)
  g.box(null,m.cement,0,(top+.03)/2,back+.54,2.32,top-.03,1.08,0xded9cf)
  g.surface(0,top,back+.54,2.32,1.08)
  g.shade(null,0,.032,back+.54,2.61,1.26)
  g.box(null,m.panel,0,2.435,mid,3.28,.12,depth,offWhite)
  g.box(null,m.lit,0,2.349,-.64,.97,.052,.24)
  for(const s of [-1,1]){
    // Leave a pocket between the room lining and the outer wall for each panel.
    g.box(null,m.lining,s*1.54,1.19,mid-.16,.12,2.38,depth-.32)
    g.box(null,m.panel,s*1.32,1.19,-.36,.56,2.38,.08,offWhite)
  }
  g.box(null,m.cladding,0,1.19,-depth+.06,3.2,2.38,.12,0xdddcd6)
  for(let i=-6;i<=6;i++)g.box(null,m.trim,i*.22,1.2,back,.024,2.34,.022,0xd9d8d2)
  const tap=g.offset(0,back)
  tap.base.setPosition(tap.x,top-.18,tap.z)
  drinkingWater(tap,room)
}

// The green and yellow bands are visible in the still. The small print is illustrative.
function studyPanels(){
  const tips=[
    ['课前预习','先读标题和小节，想想这一课要回答什么问题。圈出不懂的词，带到课堂上。'],
    ['专心听讲','留意老师怎样从已知条件推出结论。遇到转折，记下关键的一步。'],
    ['做好笔记','用自己的话概括要点，给每个概念配一个例子。留出空白，方便课后补充。'],
    ['及时提问','说清自己已经理解了什么，在哪一步遇到困难，再请老师或同学一起分析。'],
    ['独立思考','先试着写下思路，再对照例题。比较不同解法，找出各自适用的条件。'],
    ['认真审题','读清题目要求，标出条件和单位。做完后把答案放回原题检查一遍。'],
    ['回顾错题','找出第一次出错的地方，写下原因。隔几天遮住答案，再独立做一遍。'],
    ['联系新旧知识','把今天学到的内容和以前的知识放在一起，画出它们之间的联系。'],
    ['主动回忆','合上课本，试着讲清今天学到的内容。遇到说不清的地方，翻书核对。'],
    ['合理复习','把复习分到不同的日子。每次先回忆，再练习，把容易混淆的内容单独整理。']
  ]
  return Array.from({length:5},(_,i)=>
    paint({map:canvasMap(420,840,(c,w,h)=>{
      c.fillStyle='#e4f3e8';c.fillRect(0,0,w,h)
      for(const y of [0,h-40]){
        c.fillStyle='#3aa98a';c.fillRect(0,y,w,40)
        c.fillStyle='#eeb544';c.fillRect(0,y+5,w*.73,26)
      }
      for(const j of [0,1]){
        const n=i*2+j, [title,body]=tips[n], y=102+j*373
        c.fillStyle='#923d34';c.font='bold 32px Microsoft YaHei'
        c.fillText((n+1)+'、'+title,24,y)
        c.fillStyle='#304b40';c.font='27px Microsoft YaHei'
        for(let k=0;k*13<body.length;k++)c.fillText(body.slice(k*13,k*13+13),31,y+64+k*51)
      }
    })},false))
}

// Both courtyards have the dispenser behind the left pair of sliding panels.
function courtyardScreen(g,width,depth,panels) {
  const m=g.m, mint=0xb8d0c2, edge=0xe5e7e3, seam=0x97afa4, side=width/2
  const left=-.71
  for(const [a,b] of [[-side,left-1.14],[left+1.14,side]]){
    const x=(a+b)/2
    g.box(null,m.cladding,x,1.18,0,b-a,2.36,.24,mint)
    g.box(null,m.concrete,x,.085,.012,b-a,.17,.274,0xa6aea9)
  }
  g.box(null,m.cladding,0,2.715,0,width,.71,.294,edge)
  g.box(null,m.enamel,0,3.104,0,width+.04,.068,.38,edge)
  g.box(null,m.trim,0,2.347,.143,width,.036,.044,0x97a8a6)
  for(const s of [-1,1]){
    const x=s*(side-.06)
    g.box(null,m.cladding,x,1.24,.03-depth/2,.12,2.48,depth,mint)
    g.box(null,m.enamel,x,2.50,-.02-depth/2,.17,.064,depth-.10,edge)
    g.box(null,m.enamel,s*(side-.052),1.19,.135,.104,2.38,.042,edge)
  }
  for(const [a,b,n] of [[-side,-1.85,4],[3.78,side,3]]){
    for(let i=1;i<n;i++)g.box(null,m.trim,a+(b-a)*i/n,1.24,.124,.016,2.20,.018,seam)
  }
  for(const x of [left,2.64]){
    const frame=g.offset(0,x===left?-.225:.169)
    const door=x===left?new Door(frame,x,0,2.20,'饮水间门','slide'):null
    if(door){
      door.open=true
      waterRoom(g.offset(x,0))
      for(const s of [-1,1])g.box(null,m.panel,x+s*1.10,1.19,.01,.08,2.38,.31,edge)
      g.box(null,m.panel,x,2.318,.01,2.28,.084,.31,edge)
      g.box(null,m.metal,x,2.342,-.225,4.42,.046,.122,0x606564)
      g.box(null,m.brushed,x,.036,-.225,2.28,.012,.115,0xb7b8b3)
      g.label(null,'追光智能饮水系统',x,2.449,.158,1.74,.18,0x211f1e)
    }else{
      g.box(null,m.panel,x,1.215,.140,2.28,2.275,.063,0x6e7f7b)
      g.box(null,m.trim,x,1.203,.191,.045,2.24,.05,edge)
    }
    for(const s of [-1,1]){
      const u=x+s*.55, leaf=door?.leaf(s)
      frame.box(leaf,m.cladding,u,1.199,0,1.083,2.238,.038,edge)
      frame.box(leaf,m.enamel,u,1.735,.023,.995,1.091,.027,0x68767a)
      frame.box(leaf,m.panel,u,1.735,.042,.962,1.054,.016,0x405058)
      frame.box(leaf,m.enamel,u,1.151,.026,1.074,.046,.04,edge)
      if(door){
        frame.box(leaf,m.panel,u,1.735,-.024,.962,1.054,.016,0x405058)
        for(const z of [-.043,.047])frame.box(leaf,m.brushed,x+s*.11,1.06,z,.03,.31,.062,0x464847)
      }
    }
  }
  panels.forEach((board,i)=>g.face(null,board,i===4?.965:-5.595+i*1.07,1.244,.146,1.044,2.123))
  for(const [i,ch] of [...'学习方法'].entries())g.label(null,ch,(i-1.5)*1.94,2.793,.155,.675,.59,0x211f1e)
}

// Check 35. Local +Z points out towards the street. Only the direction of rise is known.
const toe=80.5, lip=107.5, grade=.05, apronY=.012
export const forecourtEnd=21.5
const level=z=>apronY+grade*T.MathUtils.clamp(z-toe,0,lip-toe)
export function onPaving(g,x,z,yaw=0) {
  const f=g.site.at(x,z,yaw)
  if(z>toe && z<lip)f.base.premultiply(new T.Matrix4().makeRotationX(-Math.atan(grade)))
  f.base.setPosition(x,level(z),z)
  return f
}

// Follow the kerb around both parking rows, returning to the left gate pier.
function parkingFence(g) {
  const m=g.m
  const corners=[[-85.5+westShift,69],[-85.5+westShift,toe],[-85.5+westShift,96.57],[-17.47,96.57],[-17.47,80.2]]
  for(let i=1;i<corners.length;i++){
    const [x,z]=corners[i-1], [endX,endZ]=corners[i]
    const dx=endX-x, dz=endZ-z, bays=Math.ceil(Math.hypot(dx,dz)/2.9)
    const a=level(z), b=level(endZ)
    for(const h of [.29,1.77])g.rod(null,m.metal,[x,a+h,z],[endX,b+h,endZ],.038,teal)
    for(let j=1;j<=bays*15;j++){
      const t=j/(bays*15), px=x+dx*t, pz=z+dz*t, y=level(pz)
      if(j%15){
        g.box(null,m.enamel,px,y+1.05,pz,.038,1.68,.038,teal)
      }else{
        g.box(null,m.concrete,px,y+.108,pz,.28,.24,.28,curb)
        g.box(null,m.metal,px,y+1.04,pz,.137,1.84,.137,teal)
        g.box(null,m.metal,px,y+1.97,pz,.168,.056,.168,teal)
      }
    }
  }
}

function washYard(g){
  // Hairline cracks and worn cement beneath the two rows of sinks.
  const rand=sequence(966), f=onPaving(g,27.875,85.66)
  const map=canvasMap(768,1152,(c,w,h)=>{
    for(let j=0;j<76;j++){
      let x=rand()*w,y=150+rand()*665
      c.fillStyle=j%3?'#eee9df20':'#5654491c'
      for(let i=0;i<34;i++){
        x+=rand()*22-11;y+=rand()*12-6
        c.fillRect(x,y,rand()*18,rand()*8)
      }
    }
    for(const [x,y,dx,dy,n] of [[86,0,1.1,6,192],[164,420,5,1.3,122],[244,828,-5,1,51],[519,512,1,5,45]]){
      c.beginPath();c.moveTo(x,y)
      for(let i=1;i<=n;i++)c.lineTo(x+i*dx+Math.sin(i*.18)*11+rand()*6,y+i*dy+rand()*6)
      c.strokeStyle='#49474295';c.lineWidth=n>160?2.1:1.2;c.stroke()
    }
  })
  f.face(null,paint({map,transparent:true,depthWrite:false},false),0,.007,0,10.68,10.1,0xffffff,new T.Euler(-half,0,0))
  const disc=new T.CircleGeometry(1,48)
  for(const [r,y,color] of [[.407,.009,0x47453f],[.39,.012,0xaea99e],[.364,.015,0x555653],[.35,.018,0x888880]])
    f.put(null,disc,g.m.metal,.27,y,-.38,r,r,1,color,new T.Euler(-half,0,0))
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)if(i*i+j*j<21)
    f.box(null,g.m.metal,.27+i*.07,.02,-.38+j*.07,.039,.005,.017,0x6c6c66,new T.Euler(0,.68,0))
}

function paving(g) {
  const m=g.m
  const frame=(x,z,yaw)=>onPaving(g,x,z,yaw)
  // Split each strip at the changes of grade.
  function strip(mat,left,right,from,to,tint,dy=0) {
    const x=(left+right)/2, w=right-left
    const cuts=[from,...[toe,lip].filter(z=>z>from && z<to),to]
    for(let k=1;k<cuts.length;k++) {
      const a=cuts[k-1], b=cuts[k], d=b-a, z=(a+b)/2
      const slope=(level(b)-level(a))/d
      const y=level(z)+dy
      g.face(null,mat,x,y,z,w,Math.hypot(d,level(b)-level(a)),tint,new T.Euler(-half-Math.atan(slope),0,0))
      if(w>1 && d>1)g.surface(x,y,z,w,d,slope)
    }
  }
  const stone=0xe1dfd7, cut=0x99958d
  // The full width of the forecourt is clear. The parking aisles meet its western edge.
  strip(m.concrete,-18,39.75,59.15,91,stone)
  strip(m.concrete,1,11.65,91,lip,stone)
  strip(m.concrete,11.65,39.78,91,94.5,stone)
  strip(m.concrete,11.65,forecourtEnd,94.5,102,stone)
  strip(m.concrete,25.245,30.505,94.5,lip,0xd5d0c6)
  strip(m.concrete,11.65,25.245,102,lip,0xaa7260)
  strip(m.concrete,30.505,44.5,102,lip,0xaa7260)
  strip(m.concrete,-80+westShift,-18,69,96.5,0xbbb9af)
  strip(m.asphalt,-86.5+westShift,-80+westShift,69,96.5,0xd2d1c9)
  // One continuous surface across the passage and courtyards, with a return past the laundry.
  const {west}=passageEdges
  const laundry=g.site.buildings.find(b=>b.plan?.id==='N4').plan
  const board=-73.68, wall=39.78, y=campusPavingY
  for(const [left,from,to] of [
    [west,board,59.15],
    [laundry.x+laundry.w/2,laundry.z+laundry.d/2,board]
  ])g.box(null,m.campusAsphalt,(left+wall)/2,y/2,(from+to)/2,wall-left,y,to-from)
  for(let x=-17;x<39.75;x+=4.8)strip(m.trim,x,x+.017,61,91,cut,.003)
  for(let z=65;z<91;z+=4.5)frame(11.5,z).box(null,m.trim,0,.002,0,59,.004,.019,cut)
  for(const [z,end] of [[69.02,29.5],[76.85,18.5]]){
    const drain=frame(0,z)
    drain.box(null,m.panel,(end-17.5)/2,.005,0,end+17.5,.01,.126,0x42484a)
    for(let x=-17.45;x<end;x+=.11)drain.box(null,m.trim,x,.012,0,.051,.009,.138,0x949695)
  }
  for(const [x,z,color] of [[3.39,63.08,0xe8a421],[west+.66,53.54,0x185692],[west+.66,19.2,0x185692],[west+.66,-16.15,0x185692]]){
    const bin=g.offset(x,z)
    bin.shade(null,0,.048,0,1.02,.92)
    bin.box(null,m.panel,0,.428,0,.462,.794,.459,color)
    bin.box(null,m.enamel,0,.837,0,.526,.083,.521,color)
    bin.box(null,m.trim,0,.727,.231,.315,.091,.014,0x29261d)
    bin.box(null,m.enamel,0,.44,.23,.166,.155,.022,0xf8e5c6)
  }
  parking(g,frame,westShift)
  // Keep the verge outside the paved drive and the apron beside the bike shed.
  strip(m.lawn,-500,-15,toe,lip,0xa2be85,-.039)
  strip(m.lawn,forecourtEnd,500,toe,lip,0xa2be85,-.039)
  strip(m.concrete,-15,1,91,lip,0xd5d0c6)
  for(const x of [-15.09,1.09]){
    const mid=(91+lip)/2
    frame(x,mid).box(null,m.concrete,0,.015,0,.18,.18,(lip-91)*Math.hypot(1,grade),curb)
  }
  for(const x of [-14.6,.52])strip(m.trim,x,x+.105,91,lip,offWhite,.008)
  for(const x of [-11,-7,-3])strip(m.trim,x,x+.017,91,lip,cut,.004)
  for(let z=91;z<lip;z+=4.12)frame(-7,z).box(null,m.trim,0,.003,0,16,.006,.019,cut)
  for (const [left,right,end] of [[-86.48+westShift,-17.47,96.57],[-17.47,-15,91.07]]){
    const x=(left+right)/2, w=right-left
    frame(x,end).box(null,m.concrete,0,.038,0,w,.158,.18,curb)
  }
  for(const [x,w] of [[-90.76+westShift,8.55]]){
    strip(m.asphalt,x-w/2,x+w/2,toe,lip,0xffffff,.015)
    strip(m.trim,x-.05,x+.05,toe,lip,0xeac480,.024)
    for(const s of [-1,1])strip(m.trim,x+s*(w/2-.38),x+s*(w/2-.38)+.09,toe,lip,offWhite,.024)
  }
}

function grounds(g,panels) {
  const m=g.m
  g.box(null,m.lawn,0,-.153,0,1900,.25,1900,0xa5c68d)
  g.box(null,m.concrete,-25.12,-.09,-10.1,129.82,.18,181.2,0xd4d1cb)
  paving(g)
  washYard(g)
  oldTables(g)
  for(const z of [-69,-46,-21,4,28,52])lamp(g.offset(-84.36+westShift,z,-half))
  for(const z of [-72,26.51])lamp(g.offset(38.32,z,half))
  const tower=floodlights(g.site)
  for(const z of [-64,-5,52])lamp(g.offset(-83.64+westShift,z,half),tower)
  // V2 01.60: the light stands between the notice and the last window.
  lamp(g.offset(-15.91+westShift,-63.22,-half),tower)
  perimeter(g.offset(-22.9+westShift/2,-100.94),125.35-westShift)
  // Keep the old post centres outside the two gaps. Traverse the east side from south to north.
  const east=g.offset(39.78,-17.33,half)
  let start=-83.61
  for(const [x,south,north] of [[37.76,-8.5,-21.9],[37.51,-39.1,-51.5]]){
    perimeter(east,167.22,start,east.z-south)
    courtyardScreen(g.offset(x,(south+north)/2,-half),south-north,east.x-x+.15,panels)
    start=east.z-north
  }
  perimeter(east,167.22,start)
  perimeter(g.offset(39.78,(66.28+toe)/2,half),toe-66.28)
  perimeter(onPaving(g,39.78,(toe+94.35)/2,half),(94.35-toe)*Math.hypot(1,grade))
  perimeter(g.offset(-85.5+westShift,-15.94,half),170,56.06)
  westBoundary(g,-85.5+westShift)
  parkingFence(g)
}


// V1, 23 s. The shops and recessed balconies break up the far sideline.
function residences(g,stories) {
  const m=g.m, h=stories*3+5.3, rand=g.site.random
  const cream=0xe3d3b9
  g.box(null,m.stucco,0,h/2,0,44,h,13.8,cream)
  g.box(null,m.concrete,0,h+.09,0,44.48,.28,14.19,offWhite)
  for (const x of [-12,12])g.box(null,m.stucco,x,h+1.44,-1.16,6.3,2.88,5.7,cream)
  for(const s of [-1,1]) {
    const front=g.offset(0,0,s>0?0:Math.PI)
    for(let i=-5;i<=5;i++) {
      const x=i*3.85, deck=Math.abs(i)%3===1
      if(deck)for(const sign of [-1,1])front.box(null,m.plain,x+1.48*sign,h/2,7.52,.23,h,1.39,cream)
      for(let j=0;j<stories;j++) {
        const y=j*3+6.56
        front.box(null,m.panel,x,y,6.914,deck?2.54:1.81,deck?2.37:1.72,.063,rand()>.27?0x5a696b:0x8a9093)
        if(deck) {
          front.box(null,m.concrete,x,y-1.3,7.41,3.32,.25,1.61,0xb6a898)
          front.box(null,m.plain,x,y-.84,8.18,3.05,.89,.19,cream)
        } else front.box(null,m.plain,x,y,6.965,.093,1.83,.094,0xd7c9b3)
      }
    }
    for(let j=0;j<stories;j++)front.box(null,m.panel,22.021,6.51+j*3,3.92,.082,1.68,1.37,0x616570)
  }
  const retail=g.offset(0,10.28)
  retail.box(null,m.brick,0,2.25,0,46,4.5,6.91,0x9c736b)
  for(let i=-3;i<=3;i++) {
    const x=i*6.46
    retail.box(null,m.trim,x,1.72,3.46,6.04,3.21,.078,0x33414b)
    retail.box(null,m.enamel,x,3.89,3.56,6.31,1.04,.33,[0x3b3f46,0x823827,0xd5d3cd,0x49312a][(i+3)%4])
    for(let j=-2;j<=2;j++)retail.box(null,m.trim,x+j*1.13,1.72,3.55,.052,3.24,.16,curb)
  }
}

// Secondary skyline. The facades are generated materials on distant 3D volumes.
function district(g,canopy) {
  const rand=g.site.random, m=g.m
  const cladding=paint({map:canvasMap(768,1152,c=>{
    c.fillStyle='#e8e4dd'
    c.fillRect(0,0,768,1152)
    for(let y=0;y<18;y++)for(let x=0;x<12;x++) {
      c.fillStyle='#b6ada0'
      c.fillRect(x*64+11,y*64+11,43,40)
      c.fillStyle=rand()>.25?'#75808c':'#b0aba1'
      c.fillRect(x*64+14,y*64+16,37,34)
      c.fillStyle='#c7c5ba'
      c.fillRect(x*64+32,y*64+16,2,32)
    }
  })},false)
  streetTrees(g,canopy)
  for(const x of [-437,-323,-218,-152,-58,21,93,169,272,389]) {
    for(let z=-455;z<465;z+=71){
      if(Math.abs(x)<143 && Math.abs(z)<141)continue
      if(x<0 && x>-191 && z>-133 && z<248) continue
      if(Math.abs(x)<113 && z>110 && z<236) continue
      if(rand()<.22 || x===169 && Math.abs(z)<121)continue
      const pos=g.offset(x+rand()*6,z+rand()*11,rand()<.91?0:half)
      const h=15+Math.round(rand()*16)*3
      const w=25+rand()*15
      const tint=[0xfff3e5,0xc1a996,0xd6c2a9,0xb4b6b6][Math.floor(rand()*4)]
      pos.box(null,m.paving,0,-.073,2,w+13,.14,36,0xacaaa4)
      pos.box(null,m.concrete,0,1.57,2,w+4,3.14,21,0xa49986)
      pos.box(null,m.trim,0,1.43,12.59,w+3,2.54,.12,0x494e55)
      pos.box(null,m.trim,0,3.14,12,w+4,.35,2.89,0x786453)
      for(let k=-w/2;k<w/2;k+=4.56)pos.box(null,m.trim,k,1.54,12.71,.45,3.08,.62,0xb3aaa5)
      pos.box(null,cladding,0,h*.5,0,w,h,15,tint)
      for(let k=0;k<7;k++){
        const a=pos.offset(w*(k/6-.5),16.41)
        canopy(a.x,a.z,3+rand()*1.62)
      }
      pos.box(null,m.trim,0,h,0,w+.57,.56,15.44,0xb4a895)
      for(const sign of [-1,1]){
        pos.box(null,cladding,sign*w*.27,h*.5,3.5,w*.22,h+1.38,14.7,tint)
        pos.box(null,m.trim,sign*w*.27,h+1,2.15,w*.18,2.75,7.6,0xc1b195)
      }
    }
  }
}

function vegetablePlots(g) {
  const m=g.m, rand=sequence(39)
  const leaf=new T.SphereGeometry(1,7,5)
  g.box(null,m.concrete,119.85,-.08,-10,159,.18,180,0x996d45)
  for(let i=0;i<8;i++)for(let j=0;j<7;j++){
    const plot=g.offset(50.3+i*19.76,-87+j*25.58)
    const crops={name:'plot '+i+'/'+j,range:32}
    const color=[0x789039,0x4c762b,0x8a993e,0x527c39][Math.floor(rand()*4)]
    plot.box(null,m.concrete,0,.05,0,18.6,.12,24.5,0x835c3e)
    for(let row=-6;row<=6;row++){
      const x=row*1.36
      plot.box(null,m.plain,x,.15,0,1.12,.18,24,0x705237)
      if(rand()<.08)continue
      plot.put(null,leaf,m.lawn,x,.21,0,.54,.33,11.98,color)
      // Keep the continuous rows in the distance, resolve individual leaves up close.
      plot.detail=crops
      for(let k=-11;k<=11;k++)plot.put(null,leaf,m.plain,x+rand()*.16-.08,.34,k,.47,.24+rand()*.19,.59,color)
      plot.detail=null
    }
  }
}

function town(g,plant) {
  // Snapshot the existing town seeds so changes to tree counts do not move the skyline.
  g.site.random=sequence(1694325072)
  const m=g.m, rand=g.site.random
  const road=g.offset(0,lip+9.5,half)
  // Match the top of the asphalt to the inclined paving.
  road.base.setPosition(0,level(lip)-.029,lip+9.5)
  avenue(road,19,1000,4,'south')
  avenue(g.offset(-90.76+westShift,-94.5),8.55,350,2,'west')
  vegetablePlots(g)
  // The old background road ran through N1's south wall.
  avenue(g.offset(12,-107.06,half),11.36,420)
  g.box(null,m.concrete,-106.07+westShift,-.099,-9,22,.19,195,0xc1c3bd)
  const sidewalk=onPaving(g,0,130.25)
  sidewalk.box(null,m.paving,0,0,0,1000,.12,7.5,0xbbbcb5)
  const bankLength=11, bankY=level(lip)+.06, bankZ=134+bankLength/2
  g.face(null,m.lawn,0,bankY/2,bankZ,1000,Math.hypot(bankLength,bankY),0x93ac7d,new T.Euler(-half+Math.atan(bankY/bankLength),0,0))
  g.surface(0,bankY/2,bankZ,1000,bankLength,-bankY/bankLength)
  for(const z of [-49,5,59])residences(g.offset(-111.11-(z<40?32:0),z,half),15+Math.round(rand()*3))
  for(const x of [-78,-54,-26,69,92])plant.tree(x,99+rand()*3,.88+rand()*.26,.83)
  for(let x=-149;x<157;x+=18.5)plant.tree(x,136+rand()*5,1.1+rand()*.72,.9)
  for(let x=-123;x<108;x+=27)lamp(onPaving(g,x,127.5,Math.PI))
  g.site.random=sequence(2305514824)
  district(g,plant.grove)
}

function officePlanters(site,plant) {
  // The planter and grate are modelled relative to the original 4 cm paving.
  const g=site.at(), dy=campusPavingY-.04
  g.base.setPosition(0,dy,0)
  const m=g.m, box=g.offset(1.68,50.85)
  box.shade(null,0,.049,0,2.76,1.65)
  box.box(null,m.plain,0,.356,0,2,.59,.86,0x854937)
  for(const y of [.107,.366,.634])box.box(null,m.trim,0,y,0,2.06,.044,.92,0x61382c)
  for(const s of [-1,1]){
    box.box(null,m.trim,0,.354,s*.44,.063,.583,.042,0x6d402f)
    plant.topiary(box.x+s*.465,.572+dy,box.z,.48)
  }
  box.box(null,m.plain,0,.665,0,1.91,.025,.76,0x483728)
  const pot=g.offset(.55,51.99)
  pot.shade(null,0,.048,0,.64,.61)
  pot.put(null,new T.CylinderGeometry(.235,.169,.436,4).rotateY(Math.PI/4),m.enamel,0,.258,0,1,1,1,0xf3f1e8)
  pot.box(null,m.plain,0,.476,0,.286,.01,.286,0x493828)
  plant.topiary(pot.x,.464+dy,pot.z,.142)
  const grate=g.offset(.34,52.78)
  grate.box(null,m.panel,0,.046,0,.49,.01,.665,0x27292c)
  for(let i=-3;i<=3;i++)grate.box(null,m.metal,i*.08,.054,0,.023,.012,.69,0x747473)
  for(let i=-2;i<=2;i++)grate.box(null,m.metal,0,.054,i*.166,.5,.014,.026,0x747473)
}

export function landscape(site) {
  const g=site.at(), plant=plants(site)
  grounds(g,studyPanels())
  southeastStreet(site)
  passage(g,plant)
  officePlanters(site,plant)
  town(g,plant)
  for(const z of [-67,-49,19,27,44,58])plant.tree(-82.52+westShift,z,.86,.73,true)
}


// Looser tree silhouettes and shorter eaves beyond the campus.
function streetTrees(g,tree) {
  const rand=g.site.random,m=g.m
  for(const x of [-362,-266,-181,220,333]){
    g.box(null,m.asphalt,x,-.031,0,12,.087,904,0xbdbfbd)
    g.box(null,m.trim,x,.022,0,.11,.012,904,0xeccd87)
  }
  for(const z of [-345,-275,-205,-132,-60,11,155,225,295]){
    for(const x of (z===-60||z===11?[-319,298]:[0])){
      const w=x===0?946:x>0?194:345
      g.box(null,m.asphalt,x,-.028,z,w,.091,8.3,0xbfc0c1)
      for(let i=-w/2+5;i<w/2;i+=13.8) {
        if(Math.abs(i+x)>250 && rand()<.67)continue
        tree(x+i,z-8-rand()*1.76,2.33+rand()*1.86)
      }
    }
  }
  for(const z of [-186,172]){
    for(let x=-125;x<140;x+=32.5){
      const block=g.offset(x,z)
      const h=4+rand()*4
      block.box(null,m.concrete,0,h*.5,0,25,h,14,0xd8c5b1)
      block.box(null,m.panel,0,h,0,26,.478,14.6,rand()>.74?0x63768d:0x9f8a82)
      for(const side of [-1,1])for(let j=-4;j<=4;j++){
        block.box(null,m.trim,j*2.46,h*.53,side*7.04,1.52,1.93,.18,0x4e5d67)
      }
      for(let j=-12;j<14;j+=6.67)tree(j+x,z+12,2.73+rand())
    }
  }
  for(let z=-94;z<94;z+=6.95){
    if(z>82)tree(125+rand()*3,z,2.53+rand()*2)
    if(z<30)tree(-124+rand()*3,z,2.95+rand()*1.65)
  }
}
