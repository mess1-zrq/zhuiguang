import * as T from 'three'
import { canvasMap, paint } from './materials.js'
import { sequence } from './structure.js'

const steel=0x485059, rib=0x3a414a, flashing=0x303942
const grade=z=>.012+.05*Math.max(0,z-80.5)
const basinZ=[81.9,85.4]
const centreZ=83.1,north=centreZ-8.7,south=centreZ+8.7
const doorWidth=1.76,doorHead=s=>grade(centreZ+s*8.7)+2.45

// Both long walls use the same sheet, with north at the left of the texture.
function washWall(){
  const rand=sequence(947)
  const map=canvasMap(2048,560,(c,w,h)=>{
    c.fillStyle='#485059';c.fillRect(0,0,w,h)
    c.scale(w/17.4,h/4)
    for(let i=0;i<4300;i++){
      const x=rand()*17.4,y=4-grade(north+x)
      c.fillStyle=i%3?'#151a211e':'#873f254c'
      c.fillRect(x,y-rand()**4*.13,.008+rand()*.023,.06)
      c.fillStyle='#1819220a';c.fillRect(x,rand()*4,.013,rand()*.92)
    }
    for(const z of basinZ)for(let i=0;i<3000;i++){
      const t=rand()*2-1,x=z-north+1.75*t
      const y=4-grade(z)-.93+.12*t*t
      c.fillStyle=i%4?'#dfddd622':'#e4e1d545'
      c.fillRect(x,y-.35*rand()*(1-t**8),.005+rand()*.018,.24+rand()**4*.74)
    }
    for(let j=0;j<66;j++)for(const y of [.47,1.54,2.63,3.76]){
      c.fillStyle='#c2bec0';c.fillRect((j+.5)*17.4/66,y,.012,.012)
    }
  })
  return paint({map,roughness:.67,metalness:.22})
}

// The flat basin sits level. Each square-tube foot ends on the sloping paving.
function trough(g,b,side){
  const m=g.m,silver=0xc4c2b8,edge=0xdddcd3,iron=0x979993
  const y=grade(g.z),base=x=>grade(g.z-side*x)
  const p=g.part(b,'fixture',0,y+.63,.37,3.35,1.28,.74)
  const bar=(x,h,z,w,t,d,color=silver)=>g.box(p,m.panel,x,y+h,z,w,t,d,color)
  const pipe=(a,c,r,color=edge)=>g.rod(p,m.metal,a,c,r,color)
  bar(0,.66,.405,3.33,.019,.59,iron)
  for(const z of [.11,.7]){
    bar(0,.747,z,3.33,.19,.015)
    bar(0,.845,z,3.35,.027,.043,edge)
    bar(0,.635,z,3.33,.039,.04,iron)
    bar(0,.19,z,3.28,.033,.033,iron)
    for(const x of [-1.63,0,1.63]){
      const foot=base(x)-y
      bar(x,(.84+foot)/2,z,.045,.84-foot,.044)
      bar(x,foot+.014,z,.078,.025,.073,0x61615e)
    }
  }
  for(const s of [-1,1]){
    bar(s*1.656,.747,.405,.018,.19,.578)
    bar(s*1.656,.845,.405,.036,.026,.574,edge)
    bar(s*1.63,.19,.405,.04,.032,.59,iron)
  }
  // Waste elbows feed a common pipe along the rear of the stand.
  const drain=-side*1.27
  for(const [a,c,r] of [[.67,.68,.061],[.68,.683,.047],[.66,.335,.037]])
    pipe([drain,y+a,.4],[drain,y+c,.4],r,a===.68?0x232426:silver)
  pipe([drain,y+.335,.4],[drain,y+.32,.182],.038)
  pipe([drain,y+.32,.182],[side*1.52,y+.25,.182],.038)
  pipe([side*1.52,y+.25,.182],[side*1.52,base(side*1.52),.182],.039)
  const h=y+1.37
  pipe([-1.64,h,.086],[1.64,h,.086],.036,0x25282c)
  for(const x of [-1.59,0,1.59]){
    bar(x,1.37,.051,.055,.11,.088,0x242b30)
    pipe([x-.032,h,.086],[x+.032,h,.086],.045,0x43484a)
  }
  pipe([-1.64,h,.086],[-1.64,h,0],.036,0x25282c)
  for(const x of [-1.245,-.415,.415,1.245]){
    pipe([x-.047,h,.086],[x+.047,h,.086],.047,0x24272b)
    pipe([x,h,.105],[x,h,.269],.022)
    pipe([x,h-.03,.223],[x,h+.042,.223],.033)
    pipe([x,h+.042,.223],[x,h+.088,.223],.013)
    pipe([x-.064,h+.088,.223],[x+.064,h+.088,.223],.013)
    pipe([x,h,.258],[x,h-.045,.308],.021)
    pipe([x,h-.034,.303],[x,h-.091,.303],.023)
    pipe([x,h-.091,.303],[x,h-.094,.303],.016,0x202326)
  }
}

const gable=new T.ExtrudeGeometry(new T.Shape([
  new T.Vector2(-.5,0),new T.Vector2(.5,0),new T.Vector2(0,1)
]),{depth:1,bevelEnabled:false})

function roof(g,b,w){
  const m=g.m,slope=.18,rise=slope*w/2,y=4+rise
  const p=g.part(b,'roof',0,4+rise/2,0,w+.32,rise+.16,17.8)
  for(const s of [-1,1]){
    const end=g.offset(0,s*8.7,s<0?Math.PI:0)
    end.put(p,gable,m.panel,0,4,-.15,w,rise,.15,steel)
    for(let x=-w/2+.06;x<w/2;x+=.15){
      const h=y-Math.abs(x)*slope,base=Math.abs(x)<doorWidth/2+.02?doorHead(s):0
      end.box(p,m.panel,x,(h+base)/2,.014,.039,h-base,.033,rib)
    }
    const a=-s*Math.atan(slope),x=s*(w/2+.16)/2,h=y-slope*Math.abs(x)
    const length=Math.hypot(w/2+.16,rise+.16*slope)
    g.box(p,m.panel,x,h,0,length,.076,17.77,steel,a)
    for(let z=-8.74;z<8.8;z+=.27)g.box(p,m.panel,x,h+.054,z,length,.04,.052,rib,a)
    for(const z of [-8.88,8.88])g.box(p,m.metal,x,h,z,length,.136,.046,flashing,a)
    g.box(p,m.panel,s*(w/2+.14),3.94,0,.073,.132,17.8,flashing)
  }
  g.box(p,m.metal,0,y+.082,0,.212,.061,17.83,flashing)
  for(const z of [-4.25,0,4.25]){
    g.rod(p,m.panel,[0,y,z],[0,y+.23,z],.215,0x767f85)
    g.ball(p,m.metal,0,y+.406,z,.272,0x333941)
    for(let i=0;i<18;i++){
      const blade=g.offset(0,z,i*Math.PI/9)
      blade.box(p,m.brushed,0,y+.398,.272,.067,.328,.036,0xb3babd,.34)
    }
    g.rod(p,m.metal,[0,y+.546,z],[0,y+.592,z],.239,0xabb4b8)
  }
}

export function southeastRestrooms(site){
  const m=site.m,weathered=washWall()
  for(const side of [1,-1]){
    // Keep the rear walls by the bike shed and east fence. Allow 10.75 m between façades.
    const female=side===1,w=female?4:5.3,x=female?20.5:35.9
    const name=female?'女卫生间':'男卫生间'
    const b=site.building('东南侧'+name),g=site.at(x,centreZ)
    b.plan={id:female?'Hw':'H',x,z:centreZ,w,d:17.4,h:4,n:1}
    const front=g.offset(side*w/2,0,side*Math.PI/2)
    const wall=(f,u,z,width,height=4,bottom=0)=>{
      const p=f.part(b,'wall',u,bottom+height/2,z,width,height,.15)
      f.box(p,m.panel,u,bottom+height/2,z,width,height,.15,steel)
      return p
    }
    const back=g.offset(-side*w/2,0,-side*Math.PI/2)
    const rear=wall(back,0,-.075,17.4)
    for(let u=-8.6;u<8.7;u+=.26)back.box(rear,m.panel,u,2,.011,.038,4,.03,rib)
    const main=wall(front,0,-.075,17.4)
    const profile=[0,.41,.46,.54,.59]
    const face=new T.PlaneGeometry(17.4,4,66*5,1).toNonIndexed()
    const {position,uv}=face.attributes
    for(let i=0;i<position.count;i++){
      const k=Math.round(uv.getX(i)*66*5),t=(Math.floor(k/5)+profile[k%5])/66
      position.setX(i,(t-.5)*17.4)
      if(k%5===2||k%5===3)position.setZ(i,.021)
      uv.setX(i,female?1-t:t)
    }
    face.computeVertexNormals()
    front.put(main,face,weathered,0,2,.009,1,1,1)
    for(const [a,c] of [[north,80.5],[80.5,south]]){
      const z=(a+c)/2,rise=grade(c)-grade(a)
      front.box(main,m.panel,side*(centreZ-z),grade(z)+.033,.024,Math.hypot(c-a,rise),.066,.034,
        0x363638,-side*Math.atan2(rise,c-a))
    }
    for(const z of basinZ)trough(site.at(front.x,z,front.yaw),b,side)
    // Enter from the yard, turn behind the screen, then cross the short end wall.
    for(const s of [-1,1]){
      const jamb=(w-.3-doorWidth)/2, z=s*8.625, bottom=doorHead(s)
      for(const k of [-1,1])wall(g,k*(doorWidth+jamb)/2,z,jamb)
      const lintel=wall(g,0,z,doorWidth,4-bottom,bottom)
      g.box(lintel,m.enamel,0,bottom,z,doorWidth+.04,.055,.192,flashing)
      const y=grade(centreZ+s*10.45),h=y+2.36,sign=-side*s*10.45
      const screen=wall(g,side*.41,s*10.85,w+.82,h)
      wall(back,side*s*9.775,-.075,2.15,h)
      for(let u=-w/2+.12;u<w/2+.82;u+=.26)
        g.box(screen,m.panel,side*u,h/2,s*10.936,.033,h,.032,rib)
      const end=wall(front,sign,.82,.88,h)
      front.box(end,m.enamel,sign+side*s*.42,h/2,.82,.048,h,.18,0xd6d7d2)
      front.box(end,m.enamel,sign,y+1.934,.916,.73,.392,.036,0xf2f2ef)
      front.box(end,m.trim,sign,y+1.792,.936,.73,.105,.012,female?0xa54153:0x256594)
      front.label(end,name,sign,y+1.98,.943,.63,.182,0x303642)
    }
    for(const [a,c] of [[north,80.5],[80.5,south]]){
      const z=(a+c)/2,y=grade(z)+.048,rise=grade(c)-grade(a)
      g.face(main,m.floorTile,0,y,z-centreZ,w,Math.hypot(c-a,rise),0xffffff,new T.Euler(-Math.PI/2-Math.atan2(rise,c-a),0,0))
    }
    roof(g,b,w)
  }
}
