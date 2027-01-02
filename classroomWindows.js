import * as T from 'three'
import { canvasMap, fabric, paint } from './materials.js'
import { sequence } from './structure.js'

// The blue cloth gathers in a knot above the sill. A second mesh hangs straight across the opening.
function curtain(tied){
  const geo=new T.PlaneGeometry(1,1,tied?40:80,tied?20:6)
  const {position,uv}=geo.attributes
  for(let i=0;i<position.count;i++){
    const u=uv.getX(i),t=1-uv.getY(i),a=u*Math.PI*(tied?10:24)
    const gather=tied?Math.min(1,.13+Math.abs(t-.78)*1.2):1
    const edge=tied?.082*(1-gather):0
    const x=(u-.5)*gather+edge
    const y=.5-t+.011*t*t*Math.sin(a*.5)
    const z=gather*(.039*Math.cos(a+.42*t)+.009*Math.cos(2*a))+.024*t
    position.setXYZ(i,x,y,z)
  }
  geo.computeVertexNormals()
  return geo
}

function notice(schedule){
  const rand=sequence(79)
  const map=canvasMap(384,720,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,0,h)
    grad.addColorStop(0,'#fff2ed');grad.addColorStop(.43,'#f7f6eb');grad.addColorStop(1,'#bad7b2')
    c.fillStyle=grad;c.fillRect(0,0,w,h)
    c.textAlign='center';c.fillStyle='#973932';c.font='bold 35px Microsoft YaHei'
    c.fillText(schedule?'班级课程表':'班级公约',192,83)
    c.fillStyle='#505b59';c.font='25px Microsoft YaHei'
    if(schedule){
      const courses=['语文','数学','英语','物理','历史','美术','体育','化学','生物','地理']
      for(let i=0;i<5;i++)for(let j=0;j<=9;j++){
        c.strokeStyle='#7f938a';c.strokeRect(17+i*70,138+j*51,70,51)
        c.fillText(j?courses[(j+2*i+(j>4?2:0))%10]:'周'+'一二三四五'[i],52+i*70,171+j*51)
      }
    }else{
      for(const [i,s] of ['按时到校，课前准备','专心听讲，认真思考','独立完成，及时订正','爱护公物，节约用水','尊敬师长，团结同学','保持安静，自觉自律'].entries()){
        c.fillText(s,192,170+84*i)
        for(let j=0;j<19;j++)c.fillRect(46+j*15,192+i*84,6+rand()*7,4)
      }
    }
    c.fillStyle='#e7ac4b';c.fillRect(0,680,384,9);c.fillStyle='#309375';c.fillRect(0,689,384,21)
  })
  return paint({map,roughness:.52},false)
}

function vertical(text){
  const strip=canvasMap(128,1024,c=>{
    c.fillStyle='#fffdf6';c.fillRect(0,0,128,1024)
    c.fillStyle='#244585';c.font='bold '+Math.floor(910/text.length)+'px SimSun';c.textAlign='center';c.textBaseline='middle'
    text.forEach((v,i)=>c.fillText(v,64,24+976*(i+.5)/text.length,112))
  })
  return paint({map:strip,roughness:.43},false)
}

let kit
function fittings(){
  const steps=canvasMap(1280,640,c=>{
    c.lineWidth=6;c.strokeStyle=c.fillStyle='#39424a'
    c.font='bold 90px KaiTi,serif';c.fillStyle='#bd3930';c.fillText('成功',80,120)
    c.font='bold 43px KaiTi,serif';c.fillStyle='#343c43';c.fillText('源于积累',276,118)
    c.textAlign='center'
    for(let j=0;j<6;j++){
      const x=142+j*192,y=563-78*j
      c.fillRect(x-91,y,182,10)
      c.beginPath();c.arc(x,y-91,25,0,Math.PI*2);c.stroke()
      c.beginPath();c.moveTo(x,y-66);c.lineTo(x,y-32);c.lineTo(x-22,y)
      c.moveTo(x,y-32);c.lineTo(x+21,y);c.moveTo(x-33,y-42-j*8);c.lineTo(x,y-53);c.lineTo(x+34,y-61-j*6);c.stroke()
      c.fillText(['目标','行动','坚持','专注','积累','收获'][j],x,y+56)
    }
    c.fillStyle='#a82a26';c.fillText('每 天 进 步 一 点 点',890,572)
  })
  const stars=canvasMap(1536,480,c=>{
    c.fillStyle='#f4f4e9';c.fillRect(0,0,1536,480)
    c.fillStyle='#59a593';c.fillRect(0,446,1536,25);c.fillRect(0,2,1536,8)
    c.fillStyle='#e9ae54';c.fillRect(0,433,1536,13)
    c.fillStyle='#963e2a';c.font='bold 48px KaiTi,serif';c.textAlign='center'
    c.fillText('班 级 之 星',768,73)
    for(let j=0;j<2;j++)for(let i=0;i<12;i++){
      const x=102+i*121,y=164+j*166
      c.fillStyle=['#86afaf','#a6bdca','#b4b596'][(i+j)%3]
      c.fillRect(x-51,y-64,102,123)
      c.beginPath();c.fillStyle='#fff6cf'
      for(let k=0;k<10;k++){
        const a=k*Math.PI/5,r=k%2?15:38
        c.lineTo(x+r*Math.sin(a),y-r*Math.cos(a))
      }
      c.fill();c.fillStyle='#8c8e80';c.fillRect(x-33,y+69,66,5)
    }
  })
  return {tied:curtain(true),drawn:curtain(false),
    fabric:fabric({color:0x447ee3,emissive:0x10264f,roughness:.9,side:T.DoubleSide},false),
    steps:paint({map:steps,alphaTest:.32},false),stars:paint({map:stars,roughness:.5},false),
    strip:vertical(['目','标','清','北','希','望','生','2','人','985','/211','希','望','生','30','人','本','一','希','望','生','240','人']),
    sign:vertical(Array.from('不想考清华北大的学生不是好学生')),schedule:notice(true),rules:notice(false),
    glow:paint({color:0xebf7ff,emissive:0xd3e8ff,emissiveIntensity:1.57,transparent:true,opacity:.29,depthWrite:false},false)}
}

// Shallow curved plaque beside the west door, facing the corridor.
const backing=new T.BoxGeometry(.54,.282,.018,24)
const face=new T.PlaneGeometry(.534,.276,24)
for(const geo of [backing,face]){
  const pos=geo.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i)
    pos.setZ(i,pos.getZ(i)+.015*(1-(x/.27)**2))
  }
  geo.computeVertexNormals()
}

const plateMaterials=new Map()
function plateMaterial(g,name,subtitle){
  const map=canvasMap(640,330,(c,w,h)=>{
    c.fillStyle='#f6f6f4';c.fillRect(0,0,w,h)
    c.fillStyle='#177d80';c.fillRect(0,0,w,99)
    c.fillStyle='#eba950';c.fillRect(0,99,w,8)
    c.save()
    c.beginPath();c.arc(57,50,39,0,2*Math.PI);c.clip()
    c.drawImage(g.m.badge.map.image,18,11,78,78);c.restore()
    c.fillStyle='#fff';c.font='bold 40px KaiTi,serif'
    c.fillText('追光高级中学',113,51)
    c.font='14px Arial';c.fillText('ZHUI GUANG SENIOR HIGH SCHOOL',114,78)
    c.textAlign='center';c.fillStyle='#14181e'
    if(subtitle){
      c.font='99px Microsoft YaHei,sans-serif'
      c.fillText(name,w/2,222,568)
      c.font='49px Arial,sans-serif'
      c.fillText(subtitle,w/2,302,575)
    }else{
      c.font='112px Microsoft YaHei,sans-serif'
      c.textBaseline='middle'
      c.fillText(name,w/2,218,568)
    }
  })
  return paint({map,name,roughness:.42},false)
}

export function roomPlate(g,p,x,frameTop,name,subtitle){
  if(!plateMaterials.has(name))plateMaterials.set(name,plateMaterial(g,name,subtitle))
  const y=frameTop-backing.parameters.height/2
  g.box(p,g.m.panel,x,y,.087,.49,.257,.017,0x485055)
  g.put(p,backing,g.m.metal,x,y,.092,1,1,1,0xb1b8b9)
  g.put(p,face,plateMaterials.get(name),x,y,.102,1,1,1)
}

// Three glazed sheets share the red header and skyline in the south school corridor.
function southDisplay(badge){
  const rand=sequence(674)
  const map=canvasMap(2304,576,(c,w,h)=>{
    c.fillStyle='#b8322b';c.fillRect(0,0,w,h)
    const paper=c.createLinearGradient(0,99,0,518)
    paper.addColorStop(0,'#f4e16b');paper.addColorStop(.27,'#fffbdc');paper.addColorStop(1,'#f6f5e9')
    const skyline=c.createLinearGradient(0,460,0,529)
    skyline.addColorStop(0,'#b43137');skyline.addColorStop(1,'#ec732c')
    for(const [i,title] of ['班 级 之 星','每 周 学 习 计 划','班 级 风 采'].entries()){
      c.save();c.translate(768*i,0)
      c.fillStyle='#e9a543';c.fillRect(0,6,768,43)
      c.fillStyle='#197867';c.fillRect(0,6,98,43);c.fillRect(642,6,126,43);c.fillRect(0,47,768,5)
      c.fillStyle='#fff9dd';c.font='bold 26px KaiTi,serif';c.fillText('追光高级中学',162,37)
      c.save();c.beginPath();c.arc(126,35,32,0,Math.PI*2);c.clip()
      c.drawImage(badge,94,3,64,64);c.restore()
      c.textAlign='center';c.font='bold 24px Microsoft YaHei'
      c.fillText('追 光 逐 梦      奋 勇 争 先',384,84)
      c.fillStyle=paper;c.beginPath();c.roundRect(18,105,732,418,14);c.fill()
      c.fillStyle='#a52f1d';c.font='bold 34px KaiTi,serif';c.fillText(title,384,151)
      const cols=i===1?5:4,rows=i===1?6:2
      c.strokeStyle='#aa9877';c.lineWidth=1.6
      c.fillStyle='#55483e';c.font='21px Microsoft YaHei'
      for(let j=0;j<cols;j++){
        const x=44+j*680/cols
        const heading=[['勤学','进步','阅读','互助'],['周一','周二','周三','周四','周五'],['文体','劳动','实践','志愿']][i][j]
        c.fillText(heading,x+340/cols,197)
        for(let k=0;k<rows;k++)c.strokeRect(x+3,212+k*246/rows,680/cols-6,246/rows-6)
      }
      c.fillStyle=skyline
      for(let x=18;x<748;){
        const size=6+rand()*24,top=468+rand()*42
        c.fillRect(x,top,Math.min(size+1,750-x),524-top)
        if(rand()<.3)c.fillRect(x+2,top-14,2,16)
        x+=size
      }
      c.restore()
    }
    c.fillStyle='#ec9e33';c.fillRect(0,531,w,14)
    c.fillStyle='#1c886a';c.fillRect(0,545,w,h-545)
  })
  return paint({map,roughness:.14,metalness:.065,envMapIntensity:.82},false)
}

// Keep the layouts without student photos or names.
export function classNotices(g,p,w,sign,reserved,number){
  const m=g.m
  const f=g.offset(0,0,Math.PI)
  f.box(p,m.panel,sign,2.167,.105,.348,2.559,.049,0xc6ad7d)
  f.face(p,kit.sign,sign,2.167,.134,.318,2.524)
  const artWidth=w/2+sign-.48
  f.face(p,kit.steps,-w/2+.15+artWidth/2,1.939,.091,artWidth,artWidth/2)
  f.box(p,m.panel,0,.246,.094,w,.132,.022,0x555550)
  const south=p.building.plan.id==='D',width=w-.541-reserved
  const boardY=number?1.70:1.96
  g.box(p,m.enamel,-reserved/2,boardY,.106,width,1.214,.048,south?0xb6bab9:0xb89f70)
  if(south){
    kit.south??=southDisplay(m.badge.map.image)
    for(const s of [-1,1])g.box(p,m.brushed,s*(width-.042)/6,boardY,.138,.009,1.176,.009,0xdedfdc)
  }
  g.face(p,south?kit.south:kit.stars,-reserved/2,boardY,.134,width-.042,1.175)
  if(number){
    const west=-Math.sign(Math.cos(g.yaw)),x=west*(width/2-.345)-reserved/2
    const grade=south?3:g.level<3?1:2
    roomPlate(g,p,x,2.6485,'高'+'一二三'[grade-1]+'（'+number+'）班','Class '+number+' Senior Grade '+grade)
  }
}

// Window coordinates come from the built facade. The east extension leaves the glazing off centre.
export function windowWall(g,b,half,seed,bare){
  kit??=fittings()
  const m=g.m, white=0xf5f6ef,pipe=0xb5b5ac
  const dir=Math.sign(Math.cos(g.yaw))
  const row=b.openings.find(r=>r.face===(dir>0?'N':'S') && r.floor===g.level+1)
  const windows=row.slots.filter(q=>q.kind==='wide' && Math.abs(dir*(b.plan.x-g.x)-q.x)<half)
  const mid=dir*(b.plan.x-g.x)-(windows[0].x+windows[1].x)/2
  const top=b.plan.h-.216
  for(const q of windows){
    const x=dir*(b.plan.x-g.x)-q.x,s=Math.sign(x-mid),y=q.y-g.level*b.plan.h
    const p=bare?null:g.part(b,'fixture',x,.576,.093,1.689,.696,.161)
    const sill=y-q.height/2
    g.face(p,kit.glow,x,y,-.149,q.width-.18,q.height-.16)
    g.box(p,m.enamel,x,sill-.036,.035,q.width+.114,.058,.169,white)
    for(const a of [-1,1]){
      g.box(p,m.enamel,x+a*.727,y-.338,-.082,.038,1.226,.09,white)
      g.box(p,m.enamel,x+a*.391,y-.36,-.058,.017,.163,.056,0xa9a9a6)
    }
    if(bare)continue
    // Keep the curtain silhouettes visible from the yard.
    const detail=g.detail
    g.detail=b
    g.rod(p,m.enamel,[x-1.169,y+1.051,.068],[x+1.169,y+1.051,.068],.017,white)
    const tied=s<0||seed%5!==0
    const a=x+(tied?s*.868:0)
    g.put(p,tied?kit.tied:kit.drawn,kit.fabric,a,tied?y+.264:y+.03,.057,tied?.42:2.195,tied?1.55:2.015,1)
    if(tied){
      g.rod(p,kit.fabric,[a+.032,y-.214,.081],[a+.032,y-.133,.081],.067,0xacc2f3)
      for(let k=-3;k<=3;k++)g.box(p,m.enamel,a+k*.058,y+1.05,.065,.011,.054,.014,white)
    }
    g.detail=detail
    for(let k=-10;k<=10;k++)g.box(p,m.panel,x+k*.077,.578,.089,.049,.603,.115,0xd3d2c9)
    const riser=mid+s*.292
    for(const k of [-1,1]){
      const line=riser+k*.058,at=.578+k*.253
      g.rod(p,m.enamel,[x+s*.789,at,.087],[line,at,.087],.021,pipe)
      g.rod(p,m.panel,[line,at,.087],[line,top,.087],.021,pipe)
      for(const h of [1.175,2.256,3.405])g.box(p,m.metal,line,h,.058,.062,.022,.114,0xbdbbae)
      g.rod(p,m.panel,[line,top,.087],[line,top,.171+k*.058],.019,pipe)
      g.rod(p,m.enamel,[mid,top,.171+k*.058],[s*(half-.241),top,.171+k*.058],.032,pipe)
      g.rod(p,m.enamel,[s*(half-.241),top,.171+k*.058],[s*(half-.241),.193,.171+k*.058],.031,pipe)
    }
    g.box(p,m.enamel,x-s*.883,.865,.088,.056,.076,.048,0xa14431)
    const u=mid+s*.662
    const outer=(x+s*(q.width/2+half-.23))/2
    for(const [v,notice] of [[u,s<0?kit.rules:kit.schedule],[outer,s<0?kit.schedule:kit.rules]]){
      g.box(p,m.panel,v,2.107,.019,.496,1.099,.046,0x966645)
      g.face(p,notice,v,2.107,.046,.462,1.06)
    }
    if(s<0){
      g.box(p,m.enamel,mid,2.167,.027,.348,2.559,.071,0xc0a985)
      g.face(p,kit.strip,mid,2.167,.067,.318,2.524)
      g.box(p,m.panel,0,.247,.021,half*2-.32,.131,.029,0x585654)
    }
  }
  return mid
}
