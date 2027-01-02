import * as T from 'three'
import { Door } from './doors.js'
import { canvasMap, paint } from './materials.js'

const iron=0x352f30, rust=0x734239, half=2.6, pier=.76

// The outside banners use anonymous silhouettes in place of student photos.
function honours(logo,subject,i){
  const map=canvasMap(768,512,(c,w,h)=>{
    const gradient=c.createLinearGradient(0,h,w,0)
    gradient.addColorStop(0,'#aa438a')
    gradient.addColorStop(.52,['#70295f','#803068','#722962','#76245b'][i])
    gradient.addColorStop(1,'#562050')
    c.fillStyle=gradient;c.fillRect(0,0,w,h)
    c.strokeStyle='#f9c2e414';c.lineWidth=4
    for(let k=0;k<6;k++){
      c.beginPath();c.arc(16,635,430+14*k,0,Math.PI*2);c.stroke()
    }
    c.fillStyle='#f9dfed';c.fillRect(0,53,186,4);c.fillRect(582,53,186,4)
    c.drawImage(logo,200,34,42,42)
    c.font='bold 31px Microsoft YaHei';c.fillText('邢台市追光高级中学',255,67)
    c.save();c.beginPath();c.roundRect(64,119,232,315,19);c.clip()
    c.fillStyle=i%2?'#dddeb7':'#e6d7b9';c.fillRect(64,119,232,315)
    c.fillStyle='#303142'
    c.beginPath();c.ellipse(180,233,62,i%2?82:75,0,0,2*Math.PI);c.fill()
    c.fillRect(151,287,58,62)
    c.beginPath();c.ellipse(180,431,116,104,0,0,2*Math.PI);c.fill()
    c.strokeStyle='#d8dfec';c.lineWidth=12
    c.beginPath();c.moveTo(97,354);c.lineTo(180,401);c.lineTo(263,354);c.stroke();c.restore()
    c.fillStyle='#fff3ef';c.font='bold 68px KaiTi,serif';c.fillText('喜 报',351,209)
    c.font='bold 43px Microsoft YaHei';c.fillText(subject+'学科之星',354,298)
    c.fillStyle='#ffe0bb';c.font='32px KaiTi,serif';c.fillText('胸怀祖国　超越自我',354,378)
  })
  return paint({map,roughness:.65,emissiveMap:map,emissive:0xfff6ec,emissiveIntensity:0},false)
}

function fence(g,b,length,count,art,first){
  const m=g.m, pitch=length/count
  const p=g.part(b,'wall',length/2,1.27,0,length,2.64,.216)
  g.box(p,m.concrete,length/2,.067,0,length,.222,.214,0xaaa79f)
  g.box(p,m.cladding,length/2,1.38,0,length,2.41,.113,0x9a9598)
  g.box(p,m.enamel,length/2,2.605,0,length,.049,.151,0x65575f)
  for(let i=0;i<=count;i++){
    const x=i*pitch
    g.box(p,m.panel,x,1.364,-.068,.062,2.54,.067,0x554952)
    if(i===count)break
    g.face(p,art[(first+i)%art.length],x+pitch/2,1.376,.061,pitch-.011,2.403)
    g.box(p,m.trim,x,1.376,.062,.017,2.403,.009,0xc198b7)
  }
}

// u runs from the centre seam to the hinge. The fabric sags below the curved rail.
const top=u=>2.68+.47*(.5+.5*Math.cos(Math.PI*u))+.048*Math.sin(2*Math.PI*u)
function drape(side){
  const cloth=new T.PlaneGeometry(1,1,56,38)
  const {position,uv}=cloth.attributes
  for(let i=0;i<position.count;i++){
    const u=side<0?1-uv.getX(i):uv.getX(i), v=uv.getY(i)
    const sag=.046*Math.sin(3*Math.PI*u)**2+.016*Math.sin(19*u+side)
    const ripple=.012*Math.sin(62*u+5*v+side)+.008*Math.sin(117*v+7*u)
    position.setXYZ(i,side*(.035+2.519*u),.21+v*(top(u)-.236)-sag,
      .081+ripple+.045*Math.sin(Math.PI*u)*Math.sin(Math.PI*v))
  }
  cloth.computeVertexNormals()
  return cloth
}

function looseCorner(){
  const cloth=new T.PlaneGeometry(1,1,28,17)
  const {position,uv}=cloth.attributes
  for(let i=0;i<position.count;i++){
    const u=uv.getX(i), v=uv.getY(i)
    const x=-1.43+v*(2.27*u-1.10)
    const y=.87+v*(1.776-.54*u)-.09*Math.sin(Math.PI*v)
    const z=.186+.17*(1-v)+v*(.025*Math.sin(21*u)+.038*Math.cos(9*u+v))
    position.setXYZ(i,x,y,z)
  }
  cloth.computeVertexNormals()
  return cloth
}

function leaves(g){
  const m=g.m, door=new Door(g,0,0,2*half,'东南角红门')
  const cloth=paint({roughness:.92,side:T.DoubleSide})
  const spike=new T.ConeGeometry(.042,.143,4)
  for(const s of [-1,1]){
    const p=door.leaf(s), edge=s*(half-.049)
    for(const x of [s*.041,edge]){
      const h=top(x*s/half)
      g.box(p,m.enamel,x,h/2+.094,0,.071,h-.137,.079,iron)
    }
    for(const y of [.187,1.14])g.box(p,m.enamel,s*1.29,y,0,2.53,.068,.073,rust)
    g.rod(p,m.enamel,[s*.06,2.21,-.047],[edge,.18,-.047],.023,iron)
    for(let i=0;i<18;i++){
      const u=i/18,v=(i+1)/18,t=(u+v)/2,x=s*2.55*t
      const h=top(t)
      g.box(p,m.enamel,x,h/2+.104,0,.023,h-.074,.027,iron)
      g.put(p,spike,m.enamel,x,h+.121,0,1,1,1,iron)
      g.rod(p,m.enamel,[s*2.55*u,top(u),0],[s*2.55*v,top(v),0],.029,iron)
    }
    for(const y of [.42,1.47,2.33]){
      g.rod(p,m.metal,[s*half,y-.091,0],[s*half,y+.091,0],.044,rust)
      g.box(p,m.enamel,s*2.441,y,-.056,.321,.071,.036,iron)
    }
    g.put(p,drape(s),cloth,0,0,0,1,1,1,s<0?0xbd3d47:0xc14a52)
    if(s<0)g.put(p,looseCorner(),cloth,0,0,0,1,1,1,0xd0cdce)
    g.box(p,m.enamel,s*.144,1.12,.127,.248,.111,.028,iron)
    g.rod(p,m.metal,[0,1.12,.16],[s*.232,1.12,.16],.022,0x938888)
    g.box(p,m.enamel,s*.096,1.12,.159,.042,.087,.067,rust)
    g.rod(p,m.enamel,[s*.077,.174,-.095],[s*.077,.54,-.095],.018,iron)
  }
}

export function southeastGate(site){
  const x=27.875,z=94.35,west=18.5,y=.012+.05*(z-80.5)
  const g=site.at(x,z),m=g.m,b=site.building('东南角围墙与红门')
  g.base.setPosition(x,y,z)
  const art=['语文','数学','英语','政治'].map((subject,i)=>honours(m.badge.map.image,subject,i))
  fence(g.offset(west-x,0),b,x-half-pier-west,2,art,0)
  fence(g.offset(half+pier,0),b,39.78-x-half-pier,2,art,2)
  for(const s of [-1,1]){
    const u=s*(half+pier/2)
    const post=g.part(b,'wall',u,1.455,0,pier,3.01,.74)
    g.box(post,m.concrete,u,1.416,0,pier,2.93,.74,0xadaaa2)
    g.box(post,m.cement,u,2.916,0,pier+.026,.088,.768,0x999790)
    g.box(post,m.concrete,u,3.037,0,.531,.164,.524,0x908d87)
    if(s<0)continue
    g.rod(post,m.metal,[u,3.067,0],[u,3.89,0],.034,iron)
    g.rod(post,m.enamel,[u,3.83,0],[u,3.93,.178],.021,0xb9bcbf)
    g.box(post,m.enamel,u,3.95,.227,.165,.151,.32,0xd8dbd7,new T.Euler(.32,0,0))
    g.rod(post,m.panel,[u,3.918,.334],[u,3.889,.41],.059,0x25313a)
    const cable=[[u,3.89,.154],[u-.125,3.69,.132],[u+.03,3.45,.173],[u+.217,3.2,.316],[u+.281,2.99,.413],[u+.301,1.89,.398],[u+.383,.09,.401]]
    for(let i=1;i<cable.length;i++)g.rod(post,m.trim,cable[i-1],cable[i],.013,iron)
  }
  leaves(g)
  return art
}
