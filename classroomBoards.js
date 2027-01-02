import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { canvasMap, paint } from './materials.js'
import { finish } from './finishes.js'
import { sequence } from './structure.js'
import { classMural } from './classroomMural.js'

const white=0xf8f7f0, silver=0xd6cabb, dark=0x292e35, red=0xc12821
const rounded=new RoundedBoxGeometry(1,1,1,1,.09)
const flat=new T.Euler(-Math.PI/2,0,Math.PI), circle=new T.CircleGeometry(.5,48)

// The projected example and written exercises are illustrative. No photos are used as textures.
function teachingMaterials(){
  const rand=sequence(144)
  const wood=finish(paint({map:canvasMap(768,384,(c,w,h)=>{
    c.fillStyle='#f2c88b';c.fillRect(0,0,w,h)
    for(let i=0;i<1150;i++){
      const y=rand()*h,off=rand()*w
      c.beginPath()
      for(let x=-12;x<w+18;x+=12)c.lineTo(x,y+Math.sin(x*.026+y*.07)*1.6+Math.sin((x+off)*.009)*3)
      c.lineWidth=.3+rand()*1.7;c.strokeStyle=i%3?'#83432513':'#fff6cf38';c.stroke()
    }
  }),roughness:.34}),'wood')
  const lesson=canvasMap(1280,720,(c,w,h)=>{
    c.fillStyle='#edf5f8';c.fillRect(0,0,w,h)
    c.fillStyle='#bc5027';c.fillRect(0,0,w,15)
    c.fillStyle='#274757';c.font='bold 48px Microsoft YaHei'
    c.fillText('二次函数的图象与性质',65,104)
    c.fillStyle='#859aa4';c.fillRect(66,146,1148,2)
    c.font='bold 32px Microsoft YaHei';c.fillStyle='#356b72';c.fillText('例 1    画出函数的图象',66,242)
    c.fillStyle='#213c52';c.font='italic 44px Georgia';c.fillText('y = x² − 2x − 3',117,329)
    c.fillText('= (x − 1)² − 4',150,403)
    c.font='30px Microsoft YaHei';c.fillText('写出对称轴与顶点坐标。',67,528)
    c.translate(882,355)
    c.strokeStyle='#bcced6';c.lineWidth=1.5
    for(let i=-4;i<=5;i++){c.strokeRect(-192,i*48,432,48);c.strokeRect(i*48,-192,48,480)}
    c.strokeStyle='#42556c';c.lineWidth=3;c.stroke(new Path2D('M-192 0H263l-14 -6m14 6l-14 6 M0 288V-206l-6 14m6 -14l6 14'))
    c.font='italic 28px Georgia';c.fillText('x',261,33);c.fillText('y',14,-191)
    c.fillText('O',-26,30);c.fillText('1',41,30);c.fillText('−4',-46,201)
    c.strokeStyle='#ca4830';c.lineWidth=5;c.beginPath()
    for(let i=-2.82;i<=2.82;i+=.025)c.lineTo(48*(1+i),48*(4-i*i))
    c.stroke();c.setLineDash([8,6]);c.lineWidth=2;c.strokeRect(0,0,48,192)
    c.fillStyle='#c7492e';c.fillRect(43,187,10,10)
  })
  const screen=paint({map:lesson,emissiveMap:lesson,emissive:0xffffff,emissiveIntensity:.64,roughness:.27},false)
  const writing=paint({map:canvasMap(512,640,c=>{
    c.lineWidth=5;c.strokeStyle=c.fillStyle='#dfede3';c.font='bold 29px KaiTi,serif'
    c.strokeRect(5,8,286,82);c.fillText('值日',17,39);c.fillText('日期',17,79)
    c.beginPath();c.moveTo(7,49);c.lineTo(290,49);c.moveTo(84,8);c.lineTo(84,88);c.stroke()
    c.fillText('周 三',108,79);c.fillText('第 三 组',108,39)
  }),transparent:true,depthWrite:false},false)
  const time=paint({map:canvasMap(384,384,c=>{
    c.fillStyle='#fffef8';c.fillRect(0,0,384,384)
    c.translate(192,192);c.fillStyle='#283445';c.textAlign='center';c.textBaseline='middle';c.font='bold 36px Arial'
    for(let j=0;j<60;j++){
      const a=j*Math.PI/30
      if(j%5===0)c.fillText(j/5||12,137*Math.sin(a),-137*Math.cos(a))
      c.save();c.rotate(a);c.fillRect(-1.8,-181,3.6,j%5?7:16);c.restore()
    }
    c.rotate(-1.19);c.fillRect(-6,-101,12,116);c.rotate(2.22);c.fillRect(-4,-147,8,170)
    c.rotate(1.83);c.fillStyle='#b72616';c.fillRect(-1.6,-160,3.2,202);c.beginPath();c.arc(0,0,9,0,7);c.fill()
  }),roughness:.37},false)
  const sheet=paint({map:canvasMap(300,418,c=>{
    c.fillStyle='#faf9f4';c.fillRect(0,0,300,418);c.fillStyle='#3f494d'
    c.textAlign='center';c.font='bold 18px Microsoft YaHei';c.fillText('班级值日安排表',150,44)
    for(let y=64;y<375;y+=24)for(let x=19;x<279;x+=52){
      c.strokeStyle='#838c92';c.strokeRect(x,y,52,24)
      c.fillRect(x+9,y+10,rand()*17+13,3)
    }
  }),roughness:.86},false)
  const grille=paint({map:canvasMap(180,264,c=>{
    c.fillStyle='#222731';c.fillRect(0,0,180,264)
    for(const [y,r] of [[77,60],[201,36]]){
      c.fillStyle='#10141b';c.beginPath();c.arc(90,y,r,0,7);c.fill()
      c.lineWidth=6;c.strokeStyle='#303745';c.stroke()
    }
    c.fillStyle='#606974';for(let j=0;j<264;j+=5)for(let i=0;i<180;i+=5)c.fillRect(i,j,2,2)
  }),roughness:.68},false)
  const banner=new T.PlaneGeometry(1,1,18,6)
  const {position,uv}=banner.attributes
  for(let i=0;i<position.count;i++){
    const t=1-uv.getY(i),u=uv.getX(i)
    position.setXYZ(i,(u-.5)*(.062+.372*t),.53-t-.082*u*t,.045*Math.sin(23*u)*(.3+t))
  }
  banner.computeVertexNormals()
  return {wood,screen,writing,time,sheet,grille,banner,cloth:paint({color:0xdb3425,roughness:.86,side:T.DoubleSide})}
}

let kit
function dais(g,b,windowSide){
  const m=g.m,wood=kit.wood
  // Keep both ends clear of the open door and the window-side heating pipes.
  const compact=b.plan.id==='B', width=compact?5.27:5.55
  const x=windowSide*(compact?.4:.18)
  const step=g.part(b,'fixture',x,.247,.782,width,.134,1.504)
  g.box(step,wood,x,.237,.782,width,.114,1.504,0xdfba8c)
  for(let i=0;i<9;i++)g.box(step,wood,x,.304,.114+i*.167,width-.004,.02,.166,i%2?0xf1d2a4:0xf6d9ab)
  g.box(step,m.enamel,x,.31,1.532,width+.006,.019,.019,0xad804c)

  // V1 04.75: writing surface recessed between three edges, eraser and open chalk box.
  const p=g.part(b,'fixture',0,.858,1.217,1.29,1.088,.507)
  g.shade(p,0,.316,1.21,1.79,.8)
  g.box(p,wood,0,.777,1.443,1.28,.924,.032)
  g.box(p,wood,0,.37,1.221,1.206,.089,.439,0xc6976e)
  for(const s of [-1,1])g.box(p,wood,s*.624,.853,1.217,.035,1.078,.499)
  for(const y of [.57,.838,1.215])g.box(p,wood,0,y,1.21,1.224,.034,.48)
  g.box(p,wood,0,1.313,1.443,1.282,.164,.032)
  g.box(p,wood,0,1.378,1.443,1.291,.043,.039)
  for(let i=0;i<4;i++){
    g.box(p,m.plain,.31,.599+i*.029,1.18,.292,.024,.216,white)
    g.box(p,m.trim,.31,.613+i*.029,1.18,.299,.005,.221,i%2?0x467587:0x8f483b)
  }
  g.box(p,m.plain,0,1.245,1.191,.302,.026,.354,white)
  g.face(p,kit.sheet,0,1.259,1.191,.29,.34,white,flat)
  g.rod(p,m.enamel,[.185,1.24,1.091],[.232,1.24,1.224],.006,red)
  g.put(p,rounded,m.trim,-.286,1.244,1.298,.16,.024,.075,0xb93e29)
  g.put(p,rounded,m.plain,-.286,1.267,1.298,.155,.025,.069,0xfff9e6)
  for(const s of [-1,1]){
    g.box(p,m.trim,-.48+s*.062,1.281,1.312,.006,.098,.115,0xf6bb34)
    g.box(p,m.trim,-.48,1.281,1.312+s*.056,.126,.098,.006,0xffca38)
  }
  for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
    const x=-.48+i*.019,z=1.312+j*.024
    g.rod(p,m.trim,[x,1.283,z],[x+.004*j,1.347+.012*Math.sin(i*8+j),z],.009,j?0x9ecde8:white)
  }
  g.rod(p,m.enamel,[.459,1.232,1.312],[.459,1.446,1.312],.041,0x75979b)
  g.rod(p,m.brushed,[.459,1.446,1.312],[.459,1.48,1.312],.043,silver)
}

// Local +Z faces the students. The inner pair travels in front of the fixed leaves.
export function frontWall(g,b,windowSide,open,lesson){
  kit??=teachingMaterials()
  // B's board clears the inward-opening door. Keep the lectern between the two aisles.
  const stage=g
  if(b.plan.id==='B'){
    g=stage.offset(windowSide*.30,0)
    g.detail=stage.detail
  }
  const m=g.m,p=g.part(b,'fixture',0,1.789,.119,4.84,1.635,.24)
  g.box(p,m.panel,0,1.789,.059,4.84,1.635,.115,0x676557)
  g.box(p,m.board,0,1.789,.127,4.78,1.575,.036)
  if(open){
    g.box(p,m.panel,0,1.783,.158,2.382,1.397,.062,dark)
    g.face(p,lesson??kit.screen,0,1.794,.192,2.306,1.297)
    g.box(p,m.enamel,0,1.106,.194,2.38,.042,.016,silver)
    for(let i=0;i<5;i++)g.box(p,m.trim,.946+i*.039,1.107,.203,.02,.011,.003,i?dark:0x5676de)
  }
  for(const s of [-1,1]){
    const x=s*(open?1.769:.593)
    g.box(p,m.board,x,1.789,.215,1.167,1.497,.04)
    for(const k of [-1,1])g.box(p,m.enamel,x+k*.588,1.789,.236,.029,1.524,.036,silver)
    g.box(p,m.panel,x-s*.585,1.787,.257,.018,.129,.01,dark)
    g.box(p,m.enamel,s*2.396,1.789,.172,.052,1.632,.148,silver)
    g.box(p,m.enamel,0,1.789+s*.783,.168,4.809,.064,.176,silver)
    g.box(p,m.trim,0,1.789+s*.759,.256,4.757,.009,.005,0x685848)
    // Ceiling-mounted black speakers have twin drivers behind a perforated grille.
    const a=s*2.546
    g.rod(p,m.panel,[a,3.272,.129],[a,3.79,.129],.009,dark)
    g.put(p,rounded,m.panel,a,3.236,.133,.25,.38,.202,dark)
    g.face(p,kit.grille,a,3.237,.236,.222,.35)
    g.box(p,m.trim,a,3.087,.24,.042,.012,.006,0xe5e5d8)
  }
  if(!open)g.face(p,kit.writing,-1.784,1.79,.148,1.148,1.48)
  g.box(p,m.enamel,0,.981,.217,4.845,.045,.207,silver)
  g.box(p,m.enamel,0,1.008,.316,4.84,.021,.013,silver)
  for(let i=0;i<5;i++)g.rod(p,m.trim,[.953+i*.112,1.014,.274],[1.021+i*.112,1.014,.282],.009,[white,0xf7c696,0x90cbdc][i%3])
  for(const x of [-.943,1.961]){
    g.box(p,m.enamel,x,.811,.031,.136,.129,.052,white)
    g.box(p,m.trim,x,.822,.066,.032,.04,.025,dark)
    for(let i=0;i<8;i++){
      const at=t=>[x+.415*t,.82+.152*t-.143*Math.sin(t*Math.PI),.08+.066*t]
      g.rod(p,m.trim,at(i/8),at((i+1)/8),.006,dark)
    }
  }
  // Gold and green fine rules on the glossy white school motto strip.
  g.box(p,m.enamel,0,2.932,.052,4.768,.628,.079,0xe9edf2)
  for(const s of [-1,1]){
    g.box(p,m.trim,0,2.931+s*.278,.094,4.756,.041,.008,0x68bca7)
    g.box(p,m.trim,0,2.931+s*.239,.094,4.756,.028,.008,0xe8b664)
    g.label(p,s<0?'超 越 自 我':'勇 争 第 一',s*1.417,2.929,.104,1.644,.357,red)
  }
  g.face(p,m.wallFlag,0,2.93,.107,.927,.618)
  const x=-windowSide*3.015
  g.box(p,m.enamel,x,1.942,.029,.992,.852,.044,0xb6bbbd)
  g.box(p,m.trim,x,1.537,.06,.99,.039,.013,0x48a892)
  for(let i=-2;i<=2;i++)for(const y of [1.735,2.065])g.face(p,kit.sheet,x+i*.19,y,.058,.178,.261)
  g.label(p,'班  务  栏',x,2.284,.059,.494,.112,0x334349)
  g.put(p,circle,m.enamel,x,2.853,.042,.682,.918,1,0x278aaa)
  for(const [i,t] of ['自信','自律','自强'].entries()){
    for(let j=0;j<2;j++)g.label(p,t[j],x+(.17-i*.17),2.949-j*.183,.052,.139,.157,white)
  }
  dais(stage,b,windowSide)
}

function corner(g,b,x,s,bare){
  const m=g.m,p=g.part(b,'fixture',x,1.173,.283,.536,1.986,.531)
  g.shade(p,x,.183,.286,.865,.925)
  g.put(p,rounded,m.enamel,x,1.173,.283,.536,1.986,.531,white)
  g.box(p,m.panel,x,1.902,.549,.46,.306,.014,0x333a40)
  for(let j=0;j<9;j++)g.box(p,m.enamel,x,1.776+j*.031,.562,.45,.014,.041,0xdededa,new T.Euler(-.29,0,0))
  g.box(p,m.enamel,x,1.583,.553,.234,.082,.012,dark)
  g.box(p,m.enamel,x,1.491,.557,.084,.012,.01,greyTrim)
  for(let j=0;j<6;j++)g.box(p,m.trim,x,.391+j*.027,.551,.426,.009,.016,greyTrim)
  g.box(p,m.enamel,x-s*.413,1.544,.046,.17,.156,.087,white)
  g.box(p,m.trim,x-s*.413,1.544,.092,.116,.079,.014,0xe69a35)
  g.rod(p,m.trim,[x-s*.413,.18,.052],[x-s*.413,1.478,.052],.008,dark)
  if(bare)return
  g.rod(p,m.enamel,[x,2.16,.27],[x,2.318,.27],.114,0xe9e2d6)
  g.rod(p,m.trim,[x,2.305,.27],[x,2.326,.27],.124,0x76654f)
  for(let i=0;i<13;i++){
    const a=i*2.4,r=.16+.063*Math.sin(i),u=x+r*Math.sin(a),v=.27+r*Math.cos(a),y=2.445+.11*Math.cos(4*i)
    g.rod(p,m.trim,[x,2.32,.27],[u,y,v],.005,0x4a7d38)
    g.put(p,circle,m.plain,u,y,v,.126,.192,1,i%2?0x4b8739:0x286431,new T.Euler(-1+a*.018,a,.6))
  }
  // The small folded red flag beside the cabinet in video 04, 4.56 s.
  const pole=x+s*.405
  g.rod(p,m.panel,[pole,.185,.514],[pole,.235,.514],.112,dark)
  g.rod(p,m.brushed,[pole,.235,.514],[pole,2.229,.514],.014,silver)
  g.ball(p,m.enamel,pole,2.235,.514,.032,0xcda249)
  g.put(p,kit.banner,kit.cloth,pole,1.636,.541,1,1,1,white,new T.Euler(0,-s*1.04,0))
}
const greyTrim=0xb5b7b9

export function rearWall(g,b,windowSide,edge,bare){
  corner(g,b,windowSide*(edge-.615),windowSide,bare)
  if(bare)return
  const m=g.m,p=g.part(b,'fixture',0,1.782,.053,4.744,1.56,.106)
  g.box(p,m.panel,0,1.782,.048,4.744,1.56,.093,0x8d8675)
  g.face(p,classMural(),0,1.782,.098,4.66,1.48)
  for(const s of [-1,1]){
    g.box(p,m.enamel,0,1.782+s*.759,.101,4.743,.038,.033,silver)
    g.box(p,m.enamel,s*2.351,1.782,.101,.037,1.5,.033,silver)
  }
  for(const [i,title] of ['零抬头','零扭头','零回头'].entries()){
    const x=(i-1)*1.561
    g.label(p,title,x,3.367,.026,1.158,.361,red,'bold 85px KaiTi,serif')
    g.label(p,['作业零抬头','左右零扭头','身后零回头'][i],x,3.097,.027,.872,.16,0x272324)
  }
  g.rod(p,m.enamel,[0,2.789,.013],[0,2.789,.083],.209,0x423942)
  g.put(p,circle,kit.time,0,2.789,.086,.378,.378,1)
  for(let i=0;i<5;i++){
    const x=i===4?1.866:-windowSide*(2.573+.307*(i%2)), y=i===4?1.62:2.273-.459*Math.floor(i/2)
    const z=i===4?.107:.025
    g.face(p,kit.sheet,x,y,z,.269,.384,white,(i%3-1)*.038)
    g.ball(p,m.enamel,x,y+.18,z+.006,.013,red)
  }
}
