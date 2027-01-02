import * as T from 'three'
import { canvasMap, paint } from './materials.js'
import { passageEdges } from './facades.js'

const charcoal=0x242629, iron=0x3c3d3c

function noticePrint(width) {
  return paint({roughness:.76,map:canvasMap(Math.round(width*920/6.29),920,(c,w,h)=>{
    const bg=c.createLinearGradient(0,0,w,h)
    bg.addColorStop(0,'#c93d36')
    bg.addColorStop(.6,'#bd2725')
    bg.addColorStop(1,'#992124')
    c.fillStyle=bg
    c.fillRect(0,0,w,h)
    const cx=w/2, textWidth=w-174, title='喜  报'
    c.strokeStyle='#e2a456'
    c.lineWidth=3
    c.strokeRect(55,20,w-110,h-40)
    c.textAlign='center'
    c.font='bold 151px "SimHei","Microsoft YaHei",sans-serif'
    c.fillStyle='#912020'
    c.fillText(title,cx+2,179)
    c.fillStyle='#ffe497'
    c.fillText(title,cx,174)
    c.font='bold 51px "Microsoft YaHei",sans-serif'
    c.fillText('热烈祝贺追光高中学子取得优异成绩',cx,252,textWidth)
    c.fillStyle='#ecaf5b'
    for(const s of [-1,1])c.fillRect(cx+s*18,280,s*(cx-126),2)
    c.fillStyle='#ffe5a2'
    c.font='bold 35px "Microsoft YaHei","SimHei",sans-serif'
    const rows=[
      '向勤奋求学、锐意进取的同学们表示热烈的祝贺！',
      '向辛勤耕耘、悉心指导的全体老师致以崇高的敬意！',
      '向一直关心和支持学校工作的家长们表示衷心的感谢！',
      '愿同学们珍惜每一天的学习时光，',
      '把今天的收获化作明天前行的动力。',
      '在课堂上勤于思考，在实践中增长才干，',
      '在每一次尝试中发现自己的进步。',
      '胸怀祖国，超越自我。祝同学们在今后的学习中再创佳绩！'
    ]
    rows.forEach((line,i)=>c.fillText(line,cx,336+i*55+(i>=3?18:0)+(i===7?18:0),textWidth))
    c.textAlign='right'
    c.fillText('邢台市追光高级中学',w-96,833)
    c.fillStyle='#f1bd66'
    for(const s of [-1,1]) {
      c.beginPath()
      c.moveTo(w/2,h-4)
      c.quadraticCurveTo(w/2+s*24,h-82,w/2+s*117,h-27)
      c.lineTo(w/2+s*274,h-4)
      c.fill()
    }
  })},false)
}

function noticeBoard(g,width) {
  const m=g.m, post=width/2-.225
  const notice=noticePrint(width-.05)
  notice.emissiveMap=notice.map
  notice.emissive.set(0xfff4e2)
  notice.emissiveIntensity=0
  g.site.noticeLight=night=>{notice.emissiveIntensity=night?.95:0}
  for(const s of [-1,1]){
    g.box(null,m.metal,post*s,3.46,0,.146,6.9,.2,iron)
    g.box(null,m.concrete,post*s,.135,.02,.53,.27,.65,0xb2aba1)
    g.box(null,m.panel,0,3.42+s*3.21,0,width+.10,.106,.24,0xaeaca5)
  }
  g.box(null,m.panel,0,3.42,0,width,6.38,.136,0x88322a)
  g.face(null,notice,0,3.42,.072,width-.05,6.29)
  for(const s of [-1,1]){
    const x=s*1.23
    for(const dx of [-.59,.59]){
      g.box(null,m.metal,x+dx,7.45,-.033,.052,1.88,.065,iron)
      g.rod(null,m.metal,[x+dx,6.65,-.04],[x+dx,6.65,-.93],.03,iron)
      g.rod(null,m.metal,[x+dx,6.65,-.93],[x+dx,8.04,-.04],.03,iron)
    }
    g.letter(null,s<0?'自':'律',x,7.76,.037,1.76,0xb71618,.119)
  }
}

function laundryBoard(g,width,scale,front) {
  const m=g.m, capInset=front?.05:0 // Clear the overhang on the red notice.
  const paper='#b4dfc8'
  g.base.scale(new T.Vector3(scale,scale,scale))
  g.box(null,m.panel,0,3.42,0,width-.12,6.38,.136,paper)
  g.box(null,m.concrete,0,.106,0,width,.212,.18,0xada99f)
  for(const s of [-1,1]){
    g.box(null,m.panel,capInset/2,3.42+s*3.21,0,width-capInset,.106,.24,0xaeaca5)
    g.box(null,m.metal,s*(width/2-.06),3.42,0,.12,6.314,.24,iron)
  }
  if(front){
    const article=paint({roughness:.85,map:canvasMap(Math.round((width-.24)*920/6.29),920,(c,w,h)=>{
      c.fillStyle=paper
      c.fillRect(0,0,w,h)
      c.strokeStyle='#bc9249'
      c.lineWidth=3
      c.strokeRect(36,24,w-72,h-48)
      c.fillStyle='#000000'
      c.font='bold 37px "Microsoft YaHei","SimHei",sans-serif'
      c.textAlign='center'
      const rows=[
        '加强学习，可以从弄懂今天课堂上的一个疑问开始。',
        '有时，听老师讲一道题，觉得每一步都很清楚，',
        '等到合上书，自己动笔，却在半路停了下来。',
        '这时，先别急着翻答案，看看自己在哪一步犯了难。',
        '是漏看了题里的条件，还是没弄懂公式的来由？',
        '把疑问说清楚，往往就离答案近了一步。',
        '带着这个问题再读一遍课本，和同学交换思路，',
        '也可以把自己的解法拿给老师看，听听老师的建议。',
        '隔几天，再把这道题找出来，试着独立做一遍。',
        '如果换一个条件，你依然能想出解法，',
        '还能给同学讲清其中的道理，这道题就算学透了。'
      ]
      rows.forEach((line,i)=>c.fillText(line,w/2,106+i*62+(i>=3?15:0)+(i>=6?15:0),w-146))
      c.textAlign='right'
      c.fillText('邢台市追光高级中学',w-88,846)
    })},false)
    g.face(null,article,0,3.42,.072,width-.24,6.29)
  }
}

function planters(g,plant) {
  const m=g.m, boards=[0x935638,0x81462e,0x99593c,0x895034,0x8e4e30]
  // One pair in front of each building along the passage.
  for(const {plan} of g.site.buildings){
    if(!['A','B','C'].includes(plan?.id))continue
    for(const offset of [-4.65,4.65]){
      const x=1.62,z=plan.z+offset,y=g.site.height(x,z),box=g.offset(x,z)
      box.shade(null,0,y+.009,0,2.35,2.35)
      box.box(null,m.plain,0,y+.31,0,1.32,.61,1.32,0x3d2519)
      for(let side=0;side<4;side++){
        const face=box.offset(0,0,side*Math.PI/2)
        for(let i=0;i<12;i++)
          face.box(null,m.doorWood,(i-5.5)*.11,y+.327,.674,.102,.604,.038,boards[(i+side)%boards.length])
        face.box(null,m.doorWood,.66,y+.327,.66,.072,.604,.072,0x713c28)
        face.box(null,m.doorWood,.044,y+.65,.656,1.312,.046,.088,0x7c442b)
      }
      box.box(null,m.plain,0,y+.62,0,1.23,.03,1.23,0x483728)
      plant.topiary(x,y+.622,z,.724)
    }
  }
}

function pipework(g) {
  const m=g.m
  const runs=[[2.06,3.41,.104],[2.51,3.37,.08]]
  for(const [x,h,r] of runs){
    g.rod(null,m.panel,[x,h,-68.65],[x,h,3.19],r,charcoal)
    for(const z of [-68.65,3.19]){
      g.rod(null,m.metal,[x,h,z],[3.58,h,z],r,charcoal)
      g.ball(null,m.panel,x,h,z,r*1.08,charcoal)
    }
  }
  // Only the end supports at each building reach the pavement.
  const brackets=[
    [3.34,[3.19,-1.69,-6.57,-8.25]], // 知辛堂
    [3.99,[-22.24,-26.23,-28.43,-32.57,-34.67,-38.89]], // 致远楼
    [3.64,[-51.75,-57.1,-63.1,-68.51]] // 明志楼，避开西门雨棚
  ]
  for(const [wall,positions] of brackets)for(const [i,z] of positions.entries()){
    const x=2.97
    const post=i===0||i===positions.length-1
    const bottom=post?0:2.56
    g.box(null,m.panel,x,(3.46+bottom)/2,z,.122,3.46-bottom,.126,charcoal)
    if(post){
      g.box(null,m.metal,x,.058,z,.41,.094,.405,iron)
      for(const s of [-1,1])for(const t of [-1,1]){
        g.box(null,m.metal,x+s*.146,.114,z+t*.146,.038,.041,.038,0x72716a)
      }
    }
    g.box(null,m.panel,2.417,3.223,z,1.37,.103,.104,charcoal)
    g.rod(null,m.panel,[x,2.614,z],[2.202,3.197,z],.054,charcoal)
    for(const [u,h,r] of runs){
      g.rod(null,m.metal,[u,h,z-.058],[u,h,z+.058],r+.036,iron)
      g.box(null,m.panel,u,3.279,z,.215,.12,.112,charcoal)
    }
    g.box(null,m.metal,(wall+x)/2,2.982,z,wall-x,.097,.117,iron)
    g.box(null,m.panel,wall-.025,3.056,z,.07,.467,.266,charcoal)
  }
}

// Folding display stands on the glass side of the far end.
function displays(g) {
  const m=g.m
  for(const [i,z] of [-55.7,-50.99,-41.74,-32.16,-28.71,-22.67,-10.86,-3.33,3,12.07,18.34].entries()){
    const frame=g.offset(passageEdges.west+.7,z,Math.PI*.471)
    for(const s of [-1,1]){
      for(const side of [-1,1]){
        frame.rod(null,m.enamel,[s*.43,.015,side*.35],[s*.43,1.54,0],.027,0xdadbd7)
      }
      frame.box(null,m.metal,s*.43,.487,0,.037,.027,.48,0x9a9b99)
    }
    const tilt=new T.Euler(-.224,0,0)
    frame.box(null,m.panel,0,.928,.155,.847,1.21,.063,0xbcbeb9,tilt)
    frame.face(null,m.posters[i%3],0,.936,.188,.773,1.114,0xffd7d5,tilt)
    for(const s of [-1,1])frame.box(null,m.panel,s*.423,.945,.184,.038,1.203,.018,0xc53230,tilt)
  }
}

// Video 02 shows both sides of this passage. No student names or portraits.
function galleries(g) {
  const m=g.m
  const board=g.offset(3.87,-32.77,-Math.PI/2)
  board.box(null,m.panel,-2.892,1.616,0,5.3,2.871,.092,0x9d3b38)
  for(let i=0;i<4;i++)for(let j=0;j<7;j++){
    const x=(j-7)*.723,y=.666+i*.63
    board.box(null,m.trim,x,y,.058,.601,.51,.035,0xf4efe1)
    board.box(null,m.enamel,x,y,.08,.569,.456,.017,[0x889fbd,0x899488,0xb0b3ab,0x8191a2][(i*7+j)%4])
    board.box(null,m.trim,x,y-.181,.091,.448,.031,.012,0xe7dbcd)
    board.rod(null,m.enamel,[x,y+.07,.084],[x,y+.07,.106],.092,0xddd8c4)
    board.box(null,m.trim,x,y-.083,.101,.277,.103,.023,0x505d73)
  }
  board.box(null,m.pane,-3.681,3.152,.68,3.98,.044,1.35,0xb6d6de)
  for(let i=0;i<5;i++)board.box(null,m.metal,-5.599+i*.96,3.094,.698,.063,.083,1.449,charcoal)
  const schoolZ=g.site.buildings.find(b=>b.plan?.id==='B').plan.z
  const glass=g.offset(passageEdges.west+.042,schoolZ,Math.PI/2)
  // Keep the doorway clear and place the drainpipes between posters.
  for(let i=0;i<10;i++){
    const x=i<2?(i-3)*1.156:i*1.156-.128
    glass.box(null,m.panel,x,1.761,0,.991,1.409,.068,0xf1eee4)
    glass.face(null,m.posters[i%3],x,1.789,.043,.912,1.228)
    for(const y of [1.136,2.378])glass.box(null,m.enamel,x,y,.054,.981,.134,.028,0x18427f)
  }
}

export function passage(g,plant) {
  galleries(g)
  const library=g.site.buildings.find(b=>b.plan?.id==='N8').plan
  const dorm=g.site.buildings.find(b=>b.plan?.id==='A').plan
  const laundry=g.site.buildings.find(b=>b.plan?.id==='N4').plan
  const left=library.x+library.w/2, right=dorm.x-dorm.w/2
  const north=library.z-library.d/2, scale=1.04
  const board=g.offset((left+right)/2,north)
  board.base.scale(new T.Vector3(scale,scale,scale))
  noticeBoard(board,(right-left+.10)/scale)
  // The front meets the red notice and the plain return meets the laundry wall.
  const start=right+.05, east=laundry.x+laundry.w/2, south=laundry.z+laundry.d/2
  laundryBoard(g.offset((start+east)/2,north),(east-start)/scale,scale,true)
  const corner=north-.12*scale
  laundryBoard(g.offset(east-.12*scale,(corner+south)/2,Math.PI/2),(corner-south)/scale,scale,false)
  displays(g)
  planters(g,plant)
  pipework(g)
  for(const z of [-3,-12,-21,-30,-39,-48,-57,-66,-73]){
    const y=g.site.height(1.09,z)
    g.box(null,g.m.panel,1.09,y+.004,z,.621,.008,.293,0x464646)
    for(let i=-5;i<=5;i++)g.box(null,g.m.metal,1.09+i*.054,y+.011,z,.022,.009,.27,0xa09f9d)
  }
}
