import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { Euler, CircleGeometry, Vector3 } from 'three'
import { Door } from './doors.js'
import { schoolExtension } from './facades.js'
import { bedroomLeaf, drinkingWater } from './dormitory.js'
import { canvasMap, paint } from './materials.js'
import { finish, glazing } from './finishes.js'
import { corridorWidth, sequence } from './structure.js'
import { classroomSeats } from './classroomDesks.js'
import { frontWall, rearWall } from './classroomBoards.js'
import { fourthFloorLessons } from './classroomLessons.js'
import { windowWall, classNotices, roomPlate } from './classroomWindows.js'
import { southPanel } from './southHall.js'

const white=0xf7f6ef, grey=0x9c9d9c, brown=0x824028

const clockFace=new CircleGeometry(.5,36)
let clockMaterial
function clock(){
  if(clockMaterial)return clockMaterial
  const map=canvasMap(256,256,c=>{
    c.translate(128,128)
    c.fillStyle='#373d42';c.fillRect(-128,-128,256,256)
    c.fillStyle='#f6f5e7';c.beginPath();c.arc(0,0,115,0,2*Math.PI);c.fill()
    c.fillStyle='#273039'
    for(let i=0;i<12;i++){c.fillRect(-3,-106,6,17);c.rotate(Math.PI/6)}
    c.rotate(.821);c.fillRect(-4,-85,8,86)
    c.rotate(-1.942);c.fillRect(-5,-59,10,61)
  })
  clockMaterial=paint({map,roughness:.56},false)
  return clockMaterial
}

// Raised panels around a narrow glazed insert, as seen in the 2022 back-to-school photos.
export function panelDoor(g,p,x,z,face=1,hinge=-1){
  const m=g.m, frame=0x6e3729, finish=m.doorWood
  for(const s of [-1,1]){
    g.box(p,finish,x+s*.314,1.39,z,.361,2.39,.058,frame)
    g.box(p,m.enamel,x+s*.123,1.611,z,.021,.812,.073,0xb2997f)
    g.box(p,m.enamel,x,1.611+s*.414,z,.266,.031,.07,0xb2997f)
    g.box(p,finish,x+s*.386,1.429,z-face*.031,.029,2.085,.026,brown)
    for(const y of [.866,1.906])g.box(p,m.panel,x+hinge*.497,y,z,.037,.14,.076,grey)
  }
  g.box(p,finish,x,.695,z,.272,1.001,.058,frame)
  g.box(p,finish,x,2.304,z,.272,.562,.058,frame)
  g.box(p,m.pane,x,1.611,z,.225,.786,.022,0xa1aead)
  for(const y of [.384,1.061,2.257,2.439])g.box(p,finish,x,y,z-face*.036,.783,.03,.026,brown)
  g.box(p,m.brushed,x-hinge*.379,1.194,z-face*.052,.069,.23,.037,grey)
  g.box(p,m.brushed,x-hinge*.329,1.219,z-face*.102,.151,.039,.062,white)
}

// +Z points from the two wide windows towards the corridor.
// WX01, photo 60. Only the furniture changes in this former classroom.
function staffOffice(g,b,half,edge){
  const m=g.m, dark=0x202529, silver=0xe0e3e0
  const grain=finish(paint({map:canvasMap(256,256,c=>{
    const rand=sequence(724)
    c.fillStyle='#71422d';c.fillRect(0,0,256,256)
    for(let i=0;i<560;i++){
      c.fillStyle=i%2?'#4f291a44':'#d78c501c'
      c.fillRect(256*rand(),0,rand()*2.3,256)
    }
  }),roughness:.36}),'wood')
  const glass=glazing(paint({color:0xc4d4db,roughness:.16,transparent:true,opacity:.22,depthWrite:false}))
  const end=g.offset(half-.17,0,-Math.PI/2)
  const panel=end.part(b,'fixture',0,2.39,.06,5.4,1.73,.11)
  const sign=canvasMap(1400,365,c=>{
    c.fillStyle='#e2bd69';c.fillRect(44,68,1040,141)
    c.fillStyle='#17695e';c.fillRect(2,115,1120,177)
    c.fillStyle='#fffefa';c.fillRect(226,137,810,145)
    c.fillStyle='#3f5b53'
    for(let i=0;i<4;i++)c.fillRect(252,164+i*25,i===3?272:405,6)
    for(const [x,y,r,t] of [[1110,185,178,'#146655'],[1110,185,160,'#dcb557'],[1110,185,132,'#fffefa']]){
      c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=t;c.fill()
    }
    c.textAlign='center';c.fillStyle='#122d32';c.font='bold 168px KaiTi,serif';c.fillText('持',1110,237)
    c.font='bold 37px Microsoft YaHei,sans-serif'
    Array.from('自信自律自强').forEach((ch,i)=>{
      const x=180+i*132
      c.beginPath();c.arc(x,65,52,0,2*Math.PI);c.fillStyle='#107668';c.fill()
      c.lineWidth=7;c.strokeStyle='#d9b76b';c.stroke();c.fillStyle='#fffbe7';c.fillText(ch,x,78)
    })
  })
  end.face(panel,paint({map:sign,transparent:true,depthWrite:false},false),0,2.37,.014,5.62,1.355,white)
  end.box(panel,m.enamel,0,3.269,.052,.496,.485,.09,0x832732)
  end.box(panel,m.enamel,0,3.269,.103,.432,.433,.016,white)
  end.put(panel,clockFace,clock(),0,3.269,.115,.393,.393,1,white)
  const side=g.offset(0,edge-.09,Math.PI)
  side.box(panel,m.trim,0,2.045,.034,.434,2.505,.058,0xab956d)
  side.box(panel,m.lining,0,2.045,.071,.395,2.456,.026)
  Array.from('胜则举杯相庆败则拼死相救').forEach((ch,i)=>side.label(panel,ch,0,3.09-i*.19,.088,.161,.163,0x21508c))
  for(const k of [-1,1]){
    side.box(panel,m.panel,k*1.45,2.184,.026,1.229,.893,.046,silver)
    side.face(panel,m.posters[6+k],k*1.45,2.184,.054,1.2,.868)
  }
  const stand=g.offset(2.511,edge-.684)
  const coat=stand.part(b,'fixture',0,1.125,0,.43,1.893,.454)
  stand.rod(coat,m.metal,[0,.182,0],[0,.233,0],.222,dark)
  stand.rod(coat,m.metal,[0,.236,0],[0,2.112,0],.021,dark)
  for(const s of [-1,1]){
    stand.rod(coat,m.metal,[0,1.895,0],[s*.217,2.037,0],.015,dark)
    stand.ball(coat,m.enamel,s*.217,2.038,0,.032,dark)
  }
  const rand=sequence(606)
  for(const row of [-1,1]){
    const bank=g.offset(0,row*1.586)
    const p=bank.part(b,'fixture',0,.799,0,4.813,1.237,1.311)
    bank.box(p,grain,0,.934,0,4.806,.053,1.287)
    bank.box(p,m.panel,0,.611,0,4.774,.635,.042,0x505252)
    function screen(f,w){
      f.box(p,m.panel,0,.994,0,w,.201,.036,0x494649)
      f.box(p,glass,0,1.242,0,w,.315,.024)
      for(let j=0;j<5;j++)f.box(p,m.enamel,0,1.127+j*.056,0,w,.027,.027,0xb4c4c4)
      for(const y of [.899,1.09,1.406])f.box(p,m.metal,0,y,0,w,.024,.048,silver)
      for(const s of [-1,1])f.box(p,m.metal,s*w/2,.8,0,.034,1.239,.049,silver)
    }
    for(let i=-2;i<=2;i++){
      const x=i*1.2
      bank.box(p,grain,x,.546,0,.033,.728,1.29)
      screen(bank.offset(x,0,Math.PI/2),1.29)
    }
    for(let i=0;i<4;i++){
      const x=(i-1.5)*1.2
      screen(bank.offset(x,0),1.198)
      for(const s of [-1,1]){
        const f=bank.offset(x,0,s>0?0:Math.PI)
        f.rod(p,m.trim,[0,.96,.194],[0,.982,.194],.128,dark)
        f.box(p,m.trim,0,1.08,.189,.066,.218,.061,dark)
        f.box(p,m.trim,0,1.306,.203,.568,.332,.039,dark)
        f.box(p,m.enamel,0,1.31,.224,.537,.296,.005,rand()>.56?0x9ebed6:0x24323a)
        f.box(p,m.panel,0,.977,.475,.413,.024,.16,dark)
        for(let n=0;n<4;n++)f.box(p,m.trim,0,.991,.426+n*.032,.392,.004,.008,0x747d81)
        f.box(p,m.trim,.301,.979,.484,.064,.032,.103,dark)
        for(let j=0;j<4;j++)f.box(p,m.enamel,-.384,.979+j*.023,.412,.227,.022,.31,[0xeadbbe,0x85a3ab,white,0xfffbed][j])
        for(let j=0;j<4;j++)f.box(p,m.trim,.352+.049*j,1.104,.157,.042,.283+rand()*.068,.216,[0x223548,0x39434b,white,0x793831][j])
        const chair=f.part(b,'fixture',0,.644,.979,.479,.911,.422)
        for(const k of [-.202,.202]){
          for(const z of [.765,1.144])f.rod(chair,m.metal,[k,.203,z],[k,.669,z===.765?.834:1.073],.016,dark)
          f.rod(chair,m.metal,[k,.2,.757],[k,.2,1.144],.016,dark)
          f.rod(chair,m.metal,[k,.656,1.076],[k,1.071,1.159],.016,dark)
        }
        f.box(chair,m.enamel,0,.638,.956,.463,.067,.429,0x203534)
        f.box(chair,m.enamel,0,1.002,1.136,.447,.223,.043,dark,new Euler(.17,0,0))
      }
    }
  }
}


let officeKit
function officeMaterials(){
  const wood=paint({map:canvasMap(768,384,c=>{
    const rand=sequence(3926)
    const grad=c.createLinearGradient(0,0,0,384)
    for(const [p,color] of [[0,'#a36038'],[.37,'#bc7949'],[.65,'#a7633b'],[1,'#b46d3f']])grad.addColorStop(p,color)
    c.fillStyle=grad
    c.fillRect(0,0,768,384)
    for(let i=0;i<1250;i++){
      const y=rand()*406-10, x=rand()*955-450
      c.beginPath()
      for(let u=x;u<x+480;u+=7)c.lineTo(u,y+4*Math.sin(u*.006+y*.053)+1.6*Math.sin(u*.017-y*.11)+rand()*.7)
      c.lineWidth=rand()*1.5+.2
      c.strokeStyle=i%3?'#5524102c':'#ffcb862c'
      c.stroke()
    }
  }),roughness:.39})
  const round=new RoundedBoxGeometry(1,1,1,2,.11)
  const test=paint({map:canvasMap(384,520,c=>{
    c.fillStyle='#fcf8ed';c.fillRect(0,0,384,520)
    c.fillStyle='#282b2b';c.font='bold 21px Microsoft YaHei';c.textAlign='center'
    c.fillText('高一年级  课堂练习',192,44)
    c.fillRect(23,63,338,2)
    for(let i=0;i<9;i++){
      c.fillStyle='#444b50'
      for(let j=0;j<20;j++)c.fillRect(30+15*j,82+47*i,12,4)
      for(let j=0;j<4;j++)c.fillRect(40+72*j,96+47*i,51,3)
      c.strokeStyle='#be332e';c.lineWidth=3;c.beginPath()
      c.moveTo(291,101+47*i);c.lineTo(304,111+47*i);c.lineTo(341,77+47*i);c.stroke()
    }
  }),roughness:.91})
  return {wood:finish(wood,'wood'),round,test}
}

function teachingDoor(g,x,name){
  const door=new Door(g,x,0,1.03,name)
  door.dir=-1 // Keep the corridor clear on both sides.
  door.open=true
  return door
}

function officeComputer(pc,p){
  const m=pc.m,dark=0x26373b
  pc.box(p,m.metal,0,.98,-.123,.288,.024,.19,dark)
  pc.box(p,m.metal,0,1.131,-.143,.066,.296,.061,dark)
  pc.box(p,m.panel,0,1.33,-.12,.551,.345,.047,dark)
  pc.box(p,m.enamel,0,1.333,-.094,.51,.293,.006,0x76b3c6)
  pc.box(p,m.panel,0,1.342,-.088,.381,.205,.005,0xf3f0e5)
  pc.box(p,m.trim,0,1.432,-.084,.381,.025,.004,0x31567b)
  for(let j=0;j<7;j++){
    const w=[.207,.251,.143,.219][j%4]
    pc.box(p,m.trim,-.151,1.396-j*.021,-.083,.014,.012,.003,0x639990)
    pc.box(p,m.trim,w/2-.122,1.396-j*.021,-.083,w,.007,.003,0x7399a6)
  }
  pc.box(p,m.enamel,-.061,.983,.137,.4,.033,.149,dark)
  for(let j=0;j<5;j++)for(let k=0;k<15;k++){
    if(j===4&&k>=4&&k<=9)continue
    pc.box(p,m.trim,-.236+k*.025,1.002,.087+j*.025,.021,.006,.021,0x889394)
  }
  pc.box(p,m.trim,-.0735,1.002,.187,.146,.006,.021,0x889394)
  pc.put(p,officeKit.round,m.enamel,.225,.986,.157,.074,.037,.112,dark)
  pc.box(p,m.trim,.225,1.005,.135,.008,.006,.023,0x889394)
}

// The chair backs onto the window. Local +Z faces the entrance.
function principalDesk(g,b){
  const {wood,round}=officeKit,m=g.m, walnut=0xbc9179, leather=0x2b2421
  const desk=g.part(b,'fixture',0,.57,0,2.32,.78,1)
  g.shade(desk,0,.182,0,2.69,1.36)
  g.put(desk,round,wood,0,.924,0,2.32,.072,1,walnut)
  g.box(desk,wood,0,.868,0,2.23,.044,.935,0x714933)
  g.box(desk,wood,0,.631,.38,2.04,.485,.059,walnut)
  g.box(desk,wood,0,.636,.414,1.29,.353,.022,0x95674d)
  for(const s of [-1,1]){
    const x=s*.869
    g.box(desk,wood,x,.555,0,.48,.606,.896,walnut)
    g.box(desk,wood,x,.217,0,.45,.074,.86,0x77523d)
    for(const y of [.36,.56,.76]){
      g.box(desk,wood,x,y,-.461,.466,.188,.027,walnut)
      g.box(desk,m.brushed,x,y+.025,-.488,.132,.016,.028,0xc5a775)
    }
  }
  g.put(desk,round,m.panel,-.1,.965,-.04,1.52,.01,.73,0x28433e)
  g.box(desk,m.plain,.33,.975,-.14,.307,.01,.215,white)
  g.rod(desk,m.enamel,[.062,.978,-.22],[.105,.978,-.078],.007,leather)
  for(let i=0;i<3;i++)g.box(desk,m.trim,.9,.977+i*.034,.14,.265,.033,.354,[0x67352b,0xe8dfc6,0x31455f][i])
  g.rod(desk,m.enamel,[.57,.97,.14],[.57,1.1,.14],.047,white)
  g.rod(desk,m.enamel,[.57,1.1,.14],[.57,1.101,.14],.041,0x613e23)
  const pc=g.offset(-.41,.016,Math.PI-.36)
  pc.detail=g.detail
  officeComputer(pc,desk)
  for(let j=0;j<4;j++)pc.box(desk,m.trim,0,1.44-j*.012,-.145,.346,.005,.004,0x151a1d)
  g.put(desk,round,m.panel,-.982,1.16,.14,.183,.4,.39,0x20282b)
  for(let j=0;j<8;j++)g.box(desk,m.trim,-.982,1.04+j*.015,.335,.124,.007,.004,0x11181b)
  g.box(desk,m.enamel,-.982,1.29,.335,.122,.012,.004,0x516669)

  const chair=g.part(b,'fixture',0,.804,-.81,.604,1.248,.56)
  g.shade(chair,0,.183,-.81,.907,.843)
  for(const s of [-1,1]){
    for(const z of [-1.018,-.61])g.box(chair,wood,s*.237,.39,z,.048,.42,.048,walnut)
    g.box(chair,wood,s*.277,.727,-.648,.041,.28,.042,walnut)
    g.put(chair,round,wood,s*.277,.87,-.795,.06,.052,.476,walnut)
  }
  g.put(chair,round,m.leather,0,.637,-.81,.534,.124,.509,leather)
  g.put(chair,round,wood,0,1.015,-1.044,.548,.819,.076,walnut)
  g.put(chair,round,m.leather,0,1.04,-.997,.49,.691,.092,leather)

  // The cabinet runs along the east wall, facing the chair.
  const side=g.offset(1.74,-.81,-Math.PI/2)
  side.detail=g.detail
  const cabinet=side.part(b,'fixture',0,1.15,0,.78,1.94,.56)
  side.shade(cabinet,0,.182,0,1.03,.84)
  side.box(cabinet,wood,0,1.15,-.263,.78,1.94,.034,0x79533b)
  for(const s of [-1,1]){
    side.box(cabinet,wood,s*.37,1.15,-.02,.04,1.94,.52,walnut)
    side.box(cabinet,wood,s*.175,.621,.214,.343,.772,.052,walnut)
    side.box(cabinet,m.brushed,s*.044,.761,.26,.018,.172,.039,0xc5a775)
  }
  for(const y of [.21,1.029,1.386,1.743,2.1])side.box(cabinet,wood,0,y,0,.78,.04,.56,walnut)
  for(let row=0;row<3;row++)for(let i=0;i<8-row;i++){
    const x=(row===1?1:-1)*(.304-i*.066), y=1.049+row*.357
    side.box(cabinet,m.enamel,x,y+.148,.096,.062,.296,.286,[0x32485a,0x663630,0x42615f][row])
    side.box(cabinet,m.plain,x,y+.19,.241,.041,.093,.005,white)
  }
}

function corridorWall(g,b,x,w){
  const m=g.m,h=b.plan.h,south=b.plan.id==='D'
  const p=g.part(b,'wall',x,h/2,0,w,h,.158)
  g.box(p,m.lining,x,h/2,0,w,h,.158)
  if(south)g.face(p,southPanel(m),x,h/2,.081,w,h)
  else g.box(p,m.wainscot,x,.79,.087,w,1.227,.02)
  g.box(p,m.panel,x,.24,.102,w,.115,.022,south?0x191b1d:0x747371)
  return p
}

// Offices face the stair landings on the opposite side of the corridor.
function teachersRoom(g,b,places,department='教师办公室') {
  const m=g.m,south=b.plan.id==='D',half=south?2.1415:2.11025
  for(const s of [-1,1]){
    const x=s*(half+.565)/2, w=half-.565
    const wall=corridorWall(g,b,x,w)
    g.box(wall,m.doorWood,s*.544,1.39,0,.08,2.435,.202,brown)
  }
  const lintel=g.part(b,'wall',0,3.195,0,1.13,1.21,.158)
  g.box(lintel,m.lining,0,3.195,0,1.13,1.21,.158)
  if(south)g.face(lintel,southPanel(m),0,3.195,.081,1.13,1.21)
  g.box(lintel,m.doorWood,0,2.599,0,1.157,.094,.205,brown)
  const d=teachingDoor(g,0,g.level?'教师办公室门':department+'门')
  roomPlate(g,lintel,-Math.sign(Math.cos(g.yaw)),2.599+.094/2,d.name.slice(0,-1))
  const leaf=d.leaf(1)
  panelDoor(g,leaf,0,0,1,1)
  g.box(leaf,m.brushed,-.329,1.219,.097,.151,.039,.062,white)
  for(const z of [-1.45,-3.65,-5.85]){
    g.box(lintel,m.enamel,0,3.691,z,1.41,.125,.19,white)
    g.box(lintel,m.lit,0,3.619,z,1.33,.027,.155)
  }
  if(g.level===5)return
  const {wood,round,test}=officeKit??=officeMaterials()
  const dark=0x26373b, oak=0x995e37, grey=0xd5dcda
  const pitch=4.84/places, width=pitch-.04
  const academic=g.level===0&&department==='教务处'
  const perSide=academic?3:places
  const detail={name:b.plan.id+' office '+g.level,range:12,floorY:g.level*b.plan.h}
  if(academic){
    const rear=g.offset(0,-5.33)
    rear.detail=detail
    principalDesk(rear,b)
  }
  const colors=[0x3c617a,0xa14434,0xebcf90,0x4d8074,0x617180,0x963c35]
  const rand=sequence(32)
  // The seated side of a desk is local +Z. The back edge is against the wall.
  for(const s of [-1,1])for(let i=0;i<perSide;i++){
    const f=g.offset(s*1.76,-(academic?1.23:1.65)-(i+.5)*pitch,-s*Math.PI/2)
    f.detail=detail
    const p=f.part(b,'fixture',0,.57,0,width,.78,.64)
    const left=-width/2,drawer=left+.217,seat=.12
    f.shade(p,0,.181,0,width+.25,1.21)
    // Two open shelf tiers leave the whole writing surface accessible below.
    const span=width-.047
    f.box(p,wood,0,1.524,-.303,span,1.13,.024)
    for(const edge of [-1,1])f.box(p,wood,edge*(span/2-.013),1.524,-.177,.026,1.13,.277)
    for(const y of [1.352,1.715,2.078]){
      f.box(p,wood,0,y,-.175,span,.026,.284)
      f.box(p,m.trim,0,y-.01,-.032,span,.006,.004,0x6d3920)
    }
    for(let row=0;row<2;row++){
      const base=1.365+row*.363
      const divider=(row?1:-1)*span*.084
      f.box(p,wood,divider,base+.168,-.174,.022,.336,.275)
      for(const t of [-1,1]){
        const edge=t*(span/2-.038), gap=Math.abs(edge-divider)-.018
        const stack=(i+row+(s===1?1:0))%3
        if(t===(row?1:-1)){
          const count=Math.min(Math.floor(gap/.046),5+stack*2)
          for(let j=0;j<count;j++){
            const a=edge-t*(.026+j*.046),h=.239+rand()*.076
            f.box(p,m.enamel,a,base+h/2,-.166,.043,h,.221,colors[(j+row+i)%6])
            f.box(p,m.trim,a,base+h*.6,-.053,.029,.088,.006,0xece7d8)
            f.box(p,m.trim,a,base+.046,-.053,.025,.009,.006,0xc4b89b)
            f.box(p,m.plain,a,base+h,-.167,.035,.003,.201,0xf4e8c9)
          }
        }else if(stack===0){
          const x=edge-t*.165
          f.box(p,m.enamel,x,base+.105,-.167,.319,.21,.23,row?0xc6a780:0x748785)
          f.box(p,m.panel,x,base+.198,-.167,.331,.028,.239,row?0xb3906a:0x516669)
          f.box(p,m.plain,x,base+.11,-.048,.115,.049,.006,white)
        }else{
          for(let j=0;j<stack+3;j++){
            const x=edge-t*(.165+rand()*.044)
            f.box(p,m.plain,x,base+j*.031+.013,-.161,.292,.025,.207,0xeee5d0)
            f.box(p,m.trim,x,base+j*.031+.028,-.16,.304,.006,.215,colors[(j+i+2)%6])
          }
        }
      }
    }
    if((i+s+2)%3){
      const x=(i%2?1:-1)*.19
      f.box(p,m.enamel,x,2.214,-.171,.381,.246,.242,0xb9966d)
      f.box(p,m.trim,x,2.334,-.171,.39,.032,.25,0x967147)
      f.box(p,m.trim,x,2.216,-.047,.132,.063,.011,white)
      f.box(p,m.panel,x,2.213,-.04,.094,.009,.003,dark)
    }
    f.put(p,round,wood,0,.936,0,width,.048,.64)
    f.box(p,m.panel,0,.907,0,width-.019,.014,.619,0x492718)
    f.box(p,wood,0,.886,0,width-.036,.029,.59)
    f.box(p,wood,0,.591,-.259,width-.079,.548,.036)
    for(const x of [left+.043,-left-.043]){
      f.box(p,wood,x,.534,0,.042,.691,.578)
      f.box(p,m.enamel,x,.202,0,.046,.043,.581,0x39261c)
      f.box(p,m.trim,x,.547,.29,.029,.642,.009,oak)
    }
    f.box(p,m.trim,drawer,.564,.016,.346,.64,.545,0x563021)
    f.box(p,wood,drawer,.235,.028,.334,.085,.467)
    for(const [y,h] of [[.387,.249],[.609,.181],[.793,.171]]){
      f.put(p,round,wood,drawer,y,.291,.34,h,.032)
      f.box(p,m.panel,drawer,y+.021,.308,.18,.032,.009,0x4f2e1a)
      f.rod(p,m.brushed,[drawer-.078,y+.024,.325],[drawer+.078,y+.024,.325],.007,grey)
      for(const t of [-1,1])f.box(p,m.brushed,drawer+t*.076,y+.024,.317,.011,.013,.023,grey)
    }
    f.rod(p,m.brushed,[drawer+.125,.829,.309],[drawer+.125,.829,.32],.012,grey)
    f.box(p,wood,.162,.827,.256,width-.473,.102,.069)
    f.box(p,m.brushed,.153,.827,.298,.145,.015,.023,grey)
    // A writing pad, marked exercise, red pen and exercise books.
    f.put(p,round,m.panel,.113,.964,.087,width-.542,.008,.42,i%3?0x305d55:0x3e4e56)
    f.face(p,test,.111,.97,.104,.236,.316,white,new Euler(-Math.PI/2,0,.058*(i-2)))
    f.rod(p,m.panel,[.261,.977,.045],[.293,.977,.189],.006,0xb02724)
    f.rod(p,m.brushed,[.293,.977,.19],[.296,.977,.202],.004,grey)
    for(let j=0;j<2+(i%3);j++){
      const y=.964+j*.029, x=drawer+.018*rand()
      f.box(p,m.trim,x,y,.124,.248,.007,.317,colors[j])
      f.box(p,m.plain,x,y+.013,.124,.236,.02,.31,0xeee4ca)
      f.box(p,m.trim,x,y+.025,.124,.245,.005,.315,colors[j])
      f.box(p,m.trim,x,y+.028,.092,.127,.003,.047,0xffefc7)
    }
    const file=left+.232
    f.box(p,m.panel,file,.971,-.166,.374,.019,.269,dark)
    for(const t of [-1,0,1])f.box(p,m.panel,file+t*.186,1.098,-.172,.012,.258,.251,0x384958)
    for(let j=0;j<8;j++){
      const x=file+(j-3.5)*.044,h=.24+rand()*.098
      f.box(p,m.enamel,x,.982+h/2,-.159,.039,h,.221,colors[(i+j)%6])
      f.box(p,m.trim,x,1.058,-.046,.029,.09,.005,white)
      f.box(p,m.trim,x,1.148,-.046,.03,.009,.005,dark)
      f.box(p,m.plain,x,.983+h,-.155,.032,.002,.205,0xefe7d7)
    }
    const cup=width/2-.096
    f.rod(p,m.enamel,[cup,.96,-.207],[cup,1.073,-.207],.047,colors[(i+2)%6])
    for(let j=-2;j<=2;j++)f.rod(p,m.trim,[cup,.992,-.204],[cup+j*.021,1.141+rand()*.048,-.197+.012*(j%2)],.006,j===1?0xa82220:dark)
    if(i%2===0){
      f.rod(p,m.brushed,[.103,.96,-.205],[.103,1.163,-.205],.04,0xa6acac)
      f.rod(p,m.panel,[.103,1.164,-.205],[.103,1.198,-.205],.041,0x303635)
    }
    const z=.654+rand()*.076
    const chair=f.part(b,'fixture',seat,.662,z,.487,.975,.52)
    f.shade(chair,seat,.182,z,.741,.716)
    f.put(chair,round,m.panel,seat,.619,z,.48,.084,.458,0x292f35)
    f.put(chair,round,m.linen,seat,.661,z,.462,.053,.443,0x434e56)
    f.put(chair,round,m.panel,seat,.963,z+.217,.474,.368,.076,0x283136,new Euler(.113,0,0))
    f.put(chair,round,m.linen,seat,.963,z+.189,.437,.331,.053,0x45525a,new Euler(.113,0,0))
    for(const a of [seat-.2,seat+.2]){
      for(const t of [-1,1]){
        f.rod(chair,m.metal,[a,.195,z+t*.196],[a,.607,z+t*.161],.015,dark)
        f.rod(chair,m.panel,[a,.181,z+t*.196],[a,.221,z+t*.194],.018,0x20282b)
      }
      f.rod(chair,m.metal,[a,.61,z+.171],[a,1.051,z+.253],.014,dark)
    }
  }
  // Shared station and tall file cupboard on opposite sides of the door.
  const station=g.offset(1.33,-.435,Math.PI)
  station.detail=detail
  const p=station.part(b,'fixture',0,.922,0,1.37,1.478,.64)
  station.box(p,wood,0,.94,0,1.37,.048,.64)
  for(const x of [-.648,0,.648])station.box(p,wood,x,.55,0,.035,.737,.6)
  const machine=station.offset(-.318,0),pc=station.offset(.338,0)
  machine.detail=pc.detail=detail
  machine.box(p,m.panel,0,1.105,0,.57,.276,.465,grey)
  machine.box(p,m.enamel,0,1.139,.238,.513,.105,.02,dark)
  machine.box(p,m.plain,0,1.103,.284,.39,.017,.154,white)
  machine.box(p,m.panel,0,1.304,-.081,.463,.211,.254,white)
  machine.box(p,m.trim,0,1.413,-.082,.424,.012,.103,dark)
  machine.box(p,m.plain,0,1.499,-.087,.329,.168,.013,white,new Euler(-.15,0,0))
  for(let j=0;j<5;j++)for(let k=0;k<9;k++)
    machine.box(p,m.trim,(k-4)*.031,1.452+j*.024,-.067-j*.0036,.016,.008,.004,k%4?dark:0xba4a38)
  machine.label(p,'答题卡阅读机',0,1.312,.05,.36,.066,dark)
  officeComputer(pc,p)
  const cab=g.offset(-1.33,-.347,Math.PI)
  cab.detail=detail
  const cupboard=cab.part(b,'fixture',0,1.194,0,1.34,2.02,.5)
  cab.box(cupboard,m.panel,0,1.194,0,1.34,2.02,.459,0x949e9b)
  for(const s of [-1,1])for(const y of [.682,1.691]){
    cab.box(cupboard,m.enamel,s*.334,y,.235,.655,.988,.032,0xdcded5)
    cab.box(cupboard,m.brushed,s*.069,y,.267,.019,.183,.027,dark)
    cab.box(cupboard,m.trim,s*.352,y+.33,.255,.165,.058,.011,white)
  }
}


function classroom(g,b,span,depth,openBoard,seed,office,nearTap,number,lesson){
  const m=g.m,h=b.plan.h, half=span/2, edge=depth/2
  const bare=b.plan.id==='B'&&g.level===5
  for(const s of [-1,1]){
    const x=s*(half-.088), z=-edge+.104
    const p=g.part(b,'wall',x,h/2,0,.143,h,depth)
    g.box(p,m.lining,x,h/2,0,.143,h,depth)
    g.box(p,m.enamel,x-s*.081,.284,0,.026,.201,depth,0x938777)
    if(!office)continue
    g.box(p,m.panel,x-s*.131,2.96,-2.821,.248,.396,.218,0x252b35)
    const u=s*span/4
    const radiator=g.part(b,'fixture',u,.573,z,1.687,.699,.148)
    for(let k=-10;k<=10;k++)g.box(radiator,m.panel,u+k*.078,.578,z,.052,.617,.125,0xa5a3a0)
    for(const y of [.31,.836])g.rod(radiator,m.enamel,[u-.843,y,z],[u+.843,y,z],.021,grey)
    g.box(radiator,m.enamel,u-s*1.593,2.004,z,.569,1.561,.038,0x928a7a)
    g.face(radiator,m.posters[s<0?5:7],u-s*1.593,2.004,z+.022,.534,1.531)
  }
  // Only the room shell follows the corridor. All desks face world -X (west).
  const furniture=g.offset(0,0,-g.yaw)
  let windowMid
  if(!office){
    const rooms=g.site.classrooms??=[]
    const side=Math.sign(g.z-b.plan.z)
    rooms.push({x:g.x,y:g.level*h,z:g.z,half,edge,h,side})
    const front=furniture.offset(-half+.167,0,Math.PI/2)
    const rear=furniture.offset(half-.167,0,-Math.PI/2)
    const windows=g.offset(0,-edge)
    front.detail=rear.detail=windows.detail={name:b.plan.id+' classroom '+g.level,range:12,floorY:g.level*h}
    if(!bare)frontWall(front,b,-side,openBoard,lesson)
    rearWall(rear,b,side,edge,bare)
    windowMid=windowWall(windows,b,half,seed,bare)
  }
  const side=g.offset(0,edge)
  const inner=half-1.548
  // Recess the two doors nearest the cooler along the corridor wall.
  const shift=nearTap*0.65
  const p=corridorWall(side,b,-shift/2,2*inner-Math.abs(shift))
  for(const s of [-1,1]){
    const inset=s===nearTap?Math.abs(shift):0
    const x=s*(inner+.596-inset)
    corridorWall(side,b,s*(half-.178-inset/2),.356+inset)
    side.box(p,m.lining,x,(h+2.604)/2,0,1.192,h-2.604,.156)
    if(b.plan.id==='D')side.face(p,southPanel(m),x,(h+2.604)/2,.081,1.192,h-2.604)
    for(const r of [-1,1])side.box(p,m.doorWood,x+r*.594,1.394,0,.084,2.443,.219,brown)
    side.box(p,m.doorWood,x,2.603,0,1.272,.091,.219,brown)
    const door=teachingDoor(side,x,office?'大办公室门':'教室门')
    if(office)roomPlate(side,p,x-1,2.603+.091/2,door.name.slice(0,-1))
    const leaf=door.leaf(s)
    if(office){
      panelDoor(side,leaf,x,0,1,s)
      side.box(leaf,m.brushed,x-s*.329,1.219,.097,.151,.039,.062,white)
    }else{
      // Fit the dormitory leaf to this opening without moving the hinge or sill.
      for(const r of [-1,1])side.box(p,m.doorWood,x+r*.53,1.369,.073,.048,2.377,.068,brown)
      const frame=side.offset(x,0),sy=2.36/2.247
      frame.base.scale(new Vector3(2*door.half/1.05,sy,1))
      frame.base.elements[13]+=.19-.1905*sy
      bedroomLeaf(frame,leaf,s)
    }
  }
  if(office){
    side.box(p,m.enamel,0,1.887,.123,2.912,1.388,.065,0xb9b7ad)
    for(let i=-2;i<=2;i++)side.face(p,m.posters[i+6],i*.541,1.883,.159,.492,1.208)
  }else if(!bare){
    const northHydrant=b.plan.id==='B'&&g.level===0&&nearTap===1
    // The opposite wall faces back into the room and its door opening can be recessed.
    classNotices(side.offset(-shift/2,0),p,2*inner-Math.abs(shift),-windowMid-shift/2,northHydrant?.88:0,number)
    if(northHydrant)hydrant(side.offset(inner-shift-.575,.085),b)
  }
  for(const x of [-2.387,0,2.387])for(const z of [-2.301,0,2.301]){
    if(office){
      g.box(p,m.enamel,x,h-.119,z,1.259,.136,.154,0xd5d6d4)
      for(const k of [-1,1])g.box(p,m.lit,x,h-.196,z+k*.041,1.213,.027,.043)
    }else{
      g.box(p,m.enamel,x,h-.047,z,1.259,.087,.123,white)
      for(const k of [-1,1]){
        g.box(p,m.enamel,x+k*.614,h-.106,z,.039,.073,.112,white)
        g.rod(p,m.lit,[x-.597,h-.108,z+k*.026],[x+.597,h-.108,z+k*.026],.019)
      }
    }
  }
  if(office)staffOffice(g,b,half,edge)
  else classroomSeats(nearTap?furniture.offset(-.37,0):furniture,b,seed,!!nearTap&&b.plan.id==='D',bare)
}

function hydrant(g,b){
  const m=g.m, red=0xb82929
  const p=g.part(b,'fixture',0,1.59,.064,.722,1.12,.128)
  g.box(p,m.enamel,0,1.59,.063,.722,1.12,.126,red)
  g.box(p,m.metal,0,1.59,.135,.706,1.108,.022,0xe3e5df)
  g.box(p,m.enamel,0,1.59,.149,.651,1.045,.008,0x9bcac3)
  g.box(p,m.trim,-.043,1.727,.156,.376,.434,.005,0xf0efde)
  for(let i=0;i<8;i++)g.box(p,m.trim,-.043,1.858-i*.04,.16,.317,.006,.002,0x939894)
  g.label(p,'消火栓',0,1.344,.158,.378,.116,red)
  g.label(p,'火警 119',0,1.214,.158,.326,.077,red)
  g.box(p,m.brushed,.265,1.59,.17,.023,.135,.034,0xc1c7ca)
}

// 致远楼手填图。每层先北排后南排，均从西向东。三楼西侧两间暂不挂牌。
const zhiyuanClasses=[
  [[2,null,4],[1,3,5]],
  [[10,8,6],[11,9,7]],
  [[null,12,14],[null,13,15]],
  [[2,4,16],[1,5,6]],
  [[12,10,8],[13,11,9]]
]

// D has classrooms only on floors 1–2. Count west to east, odd numbers on the north.
export function classrooms(g,b){
  const {w,d,n,h}=b.plan, south=b.plan.id==='D',extra=south?0:schoolExtension
  const bay=(w-extra)/8, corridor=(corridorWidth+.158)/2, depth=d/2-.193-corridor
  for(let j=0;j<(south?2:n);j++){
    const floor=g.offset(0,0)
    floor.base.setPosition(g.x,j*h,g.z)
    floor.level=j
    const lessons=b.plan.id==='B'&&j===3?fourthFloorLessons():null
    for(const side of [-1,1])for(const room of [-1,0,1]){
      const eastern=room===1?extra:0
      const f=floor.offset(3*bay*room+(eastern-extra)/2,side*(corridor+depth/2),side>0?Math.PI:0)
      const office=b.plan.id==='B'&&j===0&&side===-1&&room===0
      const number=south?j*6+2*(room+1)+(side<0?1:2):zhiyuanClasses[j]?.[side<0?0:1][room+1]
      const openBoard=b.plan.id==='B'||(room>=0&&j%2===0)
      classroom(f,b,bay*2+eastern,depth,openBoard,8913+47*j+room*9+side,office,room===1?-side:0,number,lessons?.pop())
    }
    if(south){
      teachersRoom(floor.offset(-1.5*bay,corridor,Math.PI),b,4)
      teachersRoom(floor.offset(1.5*bay,corridor,Math.PI),b,5)
      if(!j)teachersRoom(floor.offset(1.5*bay,-corridor),b,4)
    }else{
      teachersRoom(floor.offset(-1.5*bay-extra/2,-corridor),b,4,'德育处')
      teachersRoom(floor.offset(1.5*bay-extra/2,-corridor),b,5,'教务处')
    }
    if(j<4)drinkingWater(floor.offset(w/2-.166,0,-Math.PI/2),b)
    if(south)continue
    for(let k=-5;k<=5;k++){
      const x=k*w/11
      floor.box(null,g.m.enamel,x,h-.058,0,1.397,.107,.183,0xcdcecb)
      floor.box(null,g.m.lit,x,h-.126,0,1.283,.031,.129)
    }
  }
}
