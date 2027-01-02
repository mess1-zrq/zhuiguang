import * as T from 'three'
import { canvasMap, paint } from './materials.js'
import { centre } from './facades.js'
import { Door } from './doors.js'
import { sequence } from './structure.js'
import { westPosters } from './westPosters.js'
import { westKerb } from './westKerb.js'

const iron=0x282c2c, grey=0x747c7d, half=3.2, pier=.52
const finial=new T.LatheGeometry([[.007,0],[.011,.035],[.031,.043],[.018,.055],[.024,.078],[.001,.15]].map(([r,h])=>new T.Vector2(r,h)),6)

function header(text){
  const map=canvasMap(2048,256,(c,w,h)=>{
    c.fillStyle='#f5f3e9'
    c.fillRect(0,0,w,h)
    for(const y of [0,h-20]){
      c.fillStyle='#2f937c';c.fillRect(0,y,w,20)
      c.fillStyle='#e2b04f';c.fillRect(0,y?y:y+12,w,8)
    }
    c.textAlign='center'
    const pitch=1760/text.length
    c.font='bold '+pitch*.76+'px KaiTi, STKaiti, SimSun, serif'
    c.fillStyle='#b62736'
    for(const [i,ch] of [...text].entries())c.fillText(ch,96+(i+.5)*pitch+(i>=text.length/2?96:0),183)
  })
  return paint({map,roughness:.57,emissive:0x494544,emissiveMap:map},false)
}

// Rolled iron scrolls between the vertical bars, with four pointed leaves.
function flower(){
  const map=canvasMap(512,512,c=>{
    c.translate(256,256)
    c.lineWidth=9;c.strokeStyle='#292724'
    for(let j=0;j<4;j++){
      c.beginPath()
      c.moveTo(0,0);c.lineTo(0,236)
      c.moveTo(0,224);c.bezierCurveTo(91,157,4,161,0,107)
      c.bezierCurveTo(-4,161,-91,157,0,224)
      c.moveTo(0,136);c.bezierCurveTo(187,90,72,-83,0,0)
      c.moveTo(34,142);c.bezierCurveTo(98,92,-27,55,46,23)
      c.arc(56,45,24,-2.1,2.56)
      c.stroke()
      c.rotate(Math.PI/2)
    }
  })
  return paint({map,alphaTest:.38,metalness:.33,roughness:.48,side:T.DoubleSide},false)
}

function westGate(f){
  const m=f.m, door=new Door(f,0,0,half*2,'操场西门')
  const stripe=paint({map:canvasMap(1536,48,(c,w,h)=>{
    c.fillStyle='#232320';c.fillRect(0,0,w,h)
    c.fillStyle='#f2cf72';c.transform(1,0,.85,1,0,0)
    for(let i=-96;i<w;i+=96)c.fillRect(i,0,48,h)
  })},false)
  const blue=paint({roughness:.42,metalness:.19,map:canvasMap(1024,180,(c,w,h)=>{
    const rand=sequence(719)
    c.fillStyle='#4e94c0';c.fillRect(0,0,w,h)
    for(let i=0;i<800;i++){
      c.fillStyle=rand()<.6?'#14243a09':'#c9e2ff10'
      c.fillRect(0,h*rand(),w,1)
    }
    for(const x of [8,346,682,1017]){
      const rust=c.createLinearGradient(0,0,0,h)
      rust.addColorStop(0,'#66442672');rust.addColorStop(1,'#b1915605')
      for(let i=0;i<12;i++){
        c.fillStyle=rust;c.fillRect(x+rand()*17-8,0,rand()*2+1,rand()*h)
      }
    }
  })})
  const rose=flower()
  for(const side of [-1,1]){
    const x=side*(half+pier/2)
    f.box(null,m.cement,x,1.73,0,pier,3.46,.56,0xbfbab1)
    for(const i of [0,1])f.box(null,m.cement,x,3.51+i*.1,0,pier-.09*i,.10,.54-.08*i,0xd0cbc1)
    const leaf=door.leaf(side), mid=side*half/2
    for(const u of [side*.036,side*(half-.04)])f.box(leaf,m.panel,u,1.514,0,.069,1.71,.08,iron)
    f.box(leaf,blue,mid,.382,0,half-.018,.568,.073)
    for(const y of [.109,.367,.656])f.box(leaf,m.panel,mid,y,0,half-.009,.036,.109,0x467ea8)
    for(const y of [2.055,2.36]){
      f.box(leaf,m.panel,mid,y,0,half-.012,.077,.083,iron)
      f.face(leaf,stripe,mid,y,.043,half-.018,.067)
    }
    for(let j=1;j<18;j++){
      const a=side*half*j/18
      f.box(leaf,m.metal,a,1.352,0,.03,1.382,.041,grey)
      f.put(leaf,finial,m.enamel,a,2.398,0,1,1,1,iron)
    }
    for(const s of [-1,1]){
      const a=mid+s*.82
      f.face(leaf,rose,a,1.335,.034,.758,.758)
      f.face(leaf,rose,a,2.21,0,.257,.257)
      f.rod(leaf,m.metal,[side*half,1.27+s*.711,0],[side*half,1.44+s*.711,0],.052,iron)
    }
    f.box(leaf,m.metal,mid,2.209,0,.052,.27,.054,iron)
    f.box(leaf,m.panel,side*.119,.855,.053,.195,.049,.038,iron)
    f.box(leaf,m.brushed,side*.21,.855,.053,.04,.09,.053,grey)
  }
  f.box(null,m.panel,0,3.052,0,6.92,.864,.195,0xd3d1c6)
  f.face(null,header('胸怀祖国超越自我'),0,3.052,.101,6.89,.836)
  const sign=paint({map:canvasMap(384,192,(c,w,h)=>{
    c.fillStyle='#48a9b7';c.fillRect(0,0,w,h)
    c.strokeStyle=c.fillStyle='white';c.lineWidth=5;c.strokeRect(6,6,w-12,h-12)
    c.font='bold 45px Microsoft YaHei';c.textAlign='center'
    c.fillText('监控区域',w/2,82);c.fillText('注意安全',w/2,144)
  })},false)
  f.face(null,sign,-3.46,2.31,.282,.401,.201)
  for(const x of [-3.234,3.234])f.face(null,stripe,x,1.47,.283,1.73,.061,0xffffff,Math.PI/2)
}

// The last two seconds show a separate, simpler pair of gates against a tiled booth.
function northGate(f){
  const m=f.m,door=new Door(f,0,0,half*2,'操场西北侧门')
  f.box(null,m.cement,3.46,1.68,0,pier,3.36,.49,0xb2aca0)
  f.box(null,m.trim,0,3.015,0,6.93,.835,.14,0xe8e3d5)
  f.face(null,header('百年的追光大家的追光'),0,3.015,.074,6.92,.826)
  for(const s of [-1,1]){
    const panel=door.leaf(s),mid=s*1.6
    f.box(panel,m.panel,mid,.256,0,3.17,.32,.036,0x858888)
    for(const y of [.111,.415,2.416])f.box(panel,m.enamel,mid,y,0,3.184,.044,.065,iron)
    for(let j=0;j<=18;j++){
      const x=s*(.022+j*.175)
      f.box(panel,m.enamel,x,1.279,0,j%18?.018:.039,2.37,.027,iron)
      if(j%2)f.put(panel,finial,m.enamel,x,2.435,0,1,1,1,iron)
      if(j===18)continue
      const h=j%2?.16:0
      f.rod(panel,m.enamel,[x,1.698+h,0],[x+.175*s,1.858-h,0],.01,iron)
    }
  }
  const hut=f.offset(-4.84,-1.12)
  const map=canvasMap(768,768,(c,w,h)=>{
    c.fillStyle='#98584f';c.fillRect(0,0,w,h)
    c.fillStyle='#d5b9ac'
    for(let i=0;i<768;i+=96){c.fillRect(i,0,3,h);c.fillRect(0,i,w,3)}
  })
  hut.box(null,paint({map,roughness:.55}),0,1.8,0,3.28,3.6,2.8)
  hut.box(null,m.panel,0,3.68,0,3.6,.16,3.09,0x763f35)
  for(const w of [hut.offset(0,1.4),hut.offset(1.64,0,Math.PI/2)]){
    w.box(null,m.panel,0,1.77,.022,1.33,1.65,.05,0xd8d4c5)
    w.box(null,m.enamel,0,1.77,.056,1.22,1.55,.027,0x38444c)
    for(let i=-5;i<=5;i++)w.box(null,m.metal,i*.117,1.77,.102,.025,1.64,.025,0xc4c6bc)
    for(const y of [1.02,2.17,2.53])w.box(null,m.metal,0,y,.115,1.29,.032,.028,0xcccac1)
    w.box(null,m.panel,.91,2.02,.11,.433,.59,.22,0xb7b5ab)
  }
}

// Water marks collect along the bottom of the rendered concrete sill.
function plinth(){
  const rand=sequence(257)
  const map=canvasMap(1024,256,(c,w,h)=>{
    const base=c.createLinearGradient(0,0,0,h)
    for(const [p,col] of [[0,'#a49c8c'],[.14,'#bdb8ad'],[.78,'#b7b1a5'],[1,'#847e73']])base.addColorStop(p,col)
    c.fillStyle=base;c.fillRect(0,0,w,h)
    for(let i=0;i<320;i++){
      const x=rand()*w,l=h*(.06+rand()**3*.94)
      const streak=c.createLinearGradient(0,0,0,l)
      streak.addColorStop(0,'#36323117');streak.addColorStop(1,'#62584a00')
      c.fillStyle=streak;c.fillRect(x,0,rand()*17,l)
    }
    for(let i=0;i<75;i++){
      const x=rand()*w,y=h*(.72+rand()*.31)
      c.fillStyle='#716e671f';c.beginPath()
      for(let a=0;a<6.29;a+=.18)c.lineTo(x+Math.cos(a)*(15+rand()*14),y+Math.sin(a)*(5+rand()*7))
      c.fill()
    }
    for(let i=0;i<4000;i++){
      c.fillStyle=rand()<.62?'#524c4824':'#fff9e639';c.fillRect(rand()*w,rand()*h,rand()*3,1)
    }
  })
  return paint({map,bumpMap:map,bumpScale:.19,roughness:.91})
}

function boundaryRail(f){
  const m=f.m, boards=westPosters(m), base=plinth()
  const back=paint({map:canvasMap(256,384,(c,w,h)=>{
    c.fillStyle='#d9d7cf';c.fillRect(0,0,w,h)
    c.fillStyle='#a9a79f'
    for(let j=0;j<25;j++)c.fillRect(16,23+14*j,j%6===5?153:224,4)
  }),roughness:.8},false)
  const wire=[]
  for(let j=0;j<=132;j++){
    const a=Math.PI*j/11
    wire.push(new T.Vector3(j/132,.208*Math.sin(a),.211*Math.cos(a)))
  }
  const coil=new T.TubeGeometry(new T.CatmullRomCurve3(wire),132,.0046,4)
  for(const [side,start,limit,count] of [[-1,60.2,71,4],[-1,half+pier,50,16],[1,half+pier,70,23]]){
    const pitch=(limit-start)/count
    const mid=side*(start+limit)/2
    for(const y of [.937,2.854])f.box(null,m.enamel,mid,y,0,limit-start,.041,.045,iron)
    for(let i=0;i<=count;i++){
      const edge=side*(start+i*pitch)
      f.rod(null,m.enamel,[edge,.812,0],[edge,2.91,0],.043,iron)
      f.ball(null,m.panel,edge,2.91,0,.044,iron)
      if(i===count)continue
      const x=edge+side*pitch/2
      f.box(null,base,x,.418,0,pitch,.836,.36)
      f.box(null,m.concrete,x,.842,0,pitch,.03,.375,0xcac5bc)
      for(let j=1;j<18;j++){
        const a=x+(j-9)*pitch/18
        f.box(null,m.enamel,a,1.896,0,.015,1.922,.019,iron)
        if(j%2)f.put(null,finial,m.enamel,a,2.875,0,1,1,1,iron)
      }
      for(let j=0;j<18;j++){
        const a=x+(j-9)*pitch/18,h=j%2?.088:0
        f.rod(null,m.enamel,[a,1.922+h,0],[a+pitch/18,2.01-h,0],.008,iron)
      }
      f.put(null,coil,m.trim,x-pitch/2,3.023,0,pitch,1,1,iron)
      // Two tied banners in a bay. Leave the end sections clear.
      for(const s of [-1,1]){
        const a=x+s*pitch/4
        if(start>50 || i>16 || (i*3+s+side)%11===0)continue
        const n=i*2+(s+1)/2
        const slot=side<0?n%9:(i<6?9:13)+n%4
        const reverse=side<0 && (i===15 || i===0 && s>0)
        f.box(null,m.trim,a,2.191,.042,.844,1.329,.018,0xe0ddd4)
        f.face(null,reverse?back:boards[slot],a,2.191,.053,.844,1.329)
        f.face(null,reverse?boards[slot]:back,a,2.191,.031,.844,1.329,0xffffff,new T.Euler(0,Math.PI,0))
        for(const d of [-1,1])for(const y of [1.567,2.821])
          f.rod(null,m.trim,[a+d*.393,y,.056],[a+d*.496,y+.017,0],.005,0x827b70)
      }
    }
  }
}

export function westBoundary(g,wallX){
  // Look east from the street. Local +X runs south and +Z faces the pavement.
  const f=g.offset(wallX,centre.z,-Math.PI/2),m=f.m
  westGate(f)
  northGate(f.offset(-53.72,0))
  boundaryRail(f)
  westKerb(g,wallX,centre.z)
  // Keep the concrete strip between the outer rail and the playing-field mesh clear.
  f.box(null,m.cement,-.5,.028,-2.44,141,.056,4.88,0xcccac5)
  for(let j=-23;j<=23;j++)f.box(null,m.trim,j*3,.057,-2.531,.012,.002,4.69,0x88857f)
  const box=f.offset(10.68,-.65)
  box.rod(null,m.enamel,[0,.05,0],[0,1.38,0],.096,0x224c81)
  box.box(null,m.panel,0,1.227,0,.39,.508,.213,0x696e70)
  box.box(null,m.enamel,0,1.227,.11,.353,.47,.023,0xacb6b3)
  box.box(null,m.metal,0,1.491,0,.439,.032,.265,0x4e5756)
  const loop=new T.TorusGeometry(.225,.013,6,38)
  box.put(null,loop,m.trim,.097,1.178,.144,1,1.42,1,0xb48431)
  box.rod(null,m.trim,[.298,1.056,.141],[.163,.063,.152],.013,0xb48431)
}
