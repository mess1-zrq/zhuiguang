import * as T from 'three'
import { Door } from './doors.js'
import { canvasMap, paint } from './materials.js'
import { finish, glazing } from './finishes.js'
import { onPaving } from './grounds.js'
import { passageEdges, westShift } from './facades.js'
import { southeastGate } from './southeastGate.js'

const alloy = 0xd4dce3, joint = 0x586878, blue = 0x123771
const steel = 0xb6bcc6

function nameWall(g, building) {
  const m = g.m
  // Keep the gate lighting separate from the enamel used elsewhere on campus.
  const title=finish(m.enamel.clone(),'paint'),frame=finish(m.enamel.clone(),'paint')
  title.emissive.set(0xfff9ef)
  frame.emissive.set(0xfff2d9)
  // Soft light behind the lettering and below the displays, batched with one map.
  const spill=new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    color:0xfff4de,fog:false,map:canvasMap(96,96,c=>{
      const glow=c.createRadialGradient(48,48,0,48,48,48)
      glow.addColorStop(0,'#fff')
      glow.addColorStop(.42,'#ffffff76')
      glow.addColorStop(.75,'#ffffff15')
      glow.addColorStop(1,'#fff0')
      c.fillStyle=glow
      c.fillRect(0,0,96,96)
    })})
  spill.userData.cast=false
  const floor=new T.Euler(-Math.PI/2,0,0)
  const top = [], bottoms = []
  // North face in V0 19.75 s. The beam spans the entire glass-to-office gap.
  // Keep all three outside displays on the remaining western shoulder.
  const {west,east}=passageEdges, startX=-14.77+westShift, shoulder=(west-startX)/3
  for (let j=0;j<13;j++) {
    for (const upper of [false,true]) {
      if (!upper && (j===3 || j===4)) continue
      const left=!upper&&j<3
      let w=3.3, x=-11.85+j*w
      if(left){
        w=shoulder
        x=startX+(j+.5)*w
      }else if(j<3)x+=westShift
      else if(j<5){
        // Only the two panels across the opening grow. The east wing stays put.
        w=3.3-westShift/2
        x=east+(j-4.5)*w
      }
      const h = upper ? 2.96 : 6.44
      const y = upper ? 7.92 : 3.22
      const z = upper ? .17 : 0
      const panel = g.part(building, 'wall',upper&&j===0?x-.635:x,y,z,upper&&j===0?4.57:w,h,.85,+upper)
      if (upper) top.push(panel)
      else bottoms.push(panel)
      g.box(panel,m.panel,x,y,z,w,h,.7,joint)
      g.box(panel,m.panel,x,y,z-.365,w-.02,h-.02,.042,0xb0bac2)
      if(upper&&j===0)g.box(panel,m.cladding,-14.14+westShift,y,z+.13,1.27,h-.02,.63,0x8696aa)
      for (const offset of [-1.1,0,1.1]) {
        const tint = (j+Math.round(offset))%3 ? 0xb3bcc5 : 0xafb9c3
        g.box(panel,m.cladding,x+offset*w/3.3,y,z+.374,w/3-.016,h-.025,.064,tint)
      }
      if (upper) {
        g.box(panel,m.metal,x,9.40,z,w,.06,.89,steel)
        g.box(panel,m.panel,x,7.18,z+.41,w,.022,.016,joint)
      } else {
        g.shade(panel,x,.019,.44,6.5,1.06)
        for (let k=1;k<4;k++) g.box(panel,m.panel,x,1.61*k,.41,w-.005,.018,.014,joint)
        g.box(panel,m.metal,x,.19,.398,w,.32,.052,steel)
        const cx=left ? west-2-(2-j)*3.34 : x+.48, width=left?2.31:2.13
        const art=m.honours[bottoms.length-1]
        g.box(panel,m.metal,cx,3.33,.489,width,4.36,.16,steel)
        g.box(panel,frame,cx,3.33,.566,width-.167,4.157,.067,0xe7e6df)
        for (const s of [-1,1]) {
          g.box(panel,m.panel,cx+s*(width/2-.052),3.33,.594,.112,4.36,.064,0xc4c8cc)
          g.box(panel,m.panel,cx,3.33+s*2.124,.594,width,.112,.064,0xc4c8cc)
        }
        g.face(panel,art,cx,3.33,.607,width-.30,3.987)
        g.face(panel,spill,cx,.019,.61,4.6,6.8,0x9ca7bb,floor)
      }
    }
  }
  // The last two bays have a shared opening below the lettering.
  for(let i=0;i<3;i++){
    const x=29.4+(i+.5)*2.875
    for(const upper of [false,true]){
      if(!upper&&i>0)continue
      const y=upper?7.92:3.22,h=upper?2.96:6.44,z=upper?.17:0
      const p=g.part(building,'wall',x,y,z,2.875,h,.85,+upper)
      if(upper)top.push(p)
      g.box(p,m.panel,x,y,z,2.875,h,.7,joint)
      g.box(p,m.panel,x,y,z-.365,2.858,h-.02,.042,0xb0bac2)
      for(const dx of [-.958,0,.958])g.box(p,m.cladding,x+dx,y,z+.374,.944,h-.025,.064,0xb3bcc5)
      if(upper){
        g.box(p,m.metal,x,9.4,z,2.877,.06,.89,steel)
        g.box(p,m.panel,x,7.18,z+.41,2.875,.022,.016,joint)
      }else{
        for(let j=1;j<4;j++)g.box(p,m.panel,x,j*1.61,.41,2.875,.018,.014,joint)
        g.box(p,m.metal,x,.19,.398,2.875,.32,.052,steel)
        g.box(p,frame,x,3.33,.566,1.962,4.157,.067,0xe7e6df)
        g.face(p,m.honours[bottoms.length],x,3.33,.607,1.83,3.987)
        g.face(p,spill,x,.019,.61,4.6,6.8,0x9ca7bb,floor)
      }
    }
  }
  // Close the return from the east pier to the boundary fence.
  const end=g.part(building,'wall',38.9,1.29,0,1.75,2.58,.13)
  g.box(end,m.metal,38.9,1.29,0,1.75,2.58,.13,0x515b63)
  for(let i=-6;i<=6;i++)g.box(end,m.enamel,38.9+i*.13,1.29,0,.023,2.58,.164,0x626d74)
  const beam = x=>top.find(p=>x>=p.bounds.min.x&&x<=p.bounds.max.x)
  const badge = new T.CircleGeometry(.5,56)
  // V0 45.75 s: the crest is above the middle left frame. 台 and 市 span the opening.
  g.put(beam(-8.08+westShift),badge,m.badge,-8.08+westShift,7.96,.621,1.68,1.68,1)
  for (const [str,start,y,step,size,color,material=m.enamel] of [
    ['邢台市追光高级中学',-4.52+westShift/2,7.92,3.25,1.53,0xf5f7fb,title],
    ['立德树人',30.85,8.41,1.05,.86,0xc4322b],
    ['为国育才',32.93,7.36,1.05,.86,0xc4322b]
  ]) Array.from(str).forEach((c,i)=>{
    const x=start+i*step
    g.put(beam(x),m.letter(c),material,x,y,.675,size,size,.135,color)
    if(material===title)g.face(beam(x),spill,x,y,.6,4.46,2.97,0xd6e7ff)
  })
  const width=east-west, centre=(west+east)/2
  const reverse=g.offset(centre,-.242,Math.PI), p=beam(centre)
  // WX04 #64 shows a light raised title, a crest and two thin colour rules.
  reverse.box(p,m.cladding,0,7.92,0,width,2.936,.044,0xe0e1da)
  for(const sign of [-1,1]){
    reverse.box(p,m.metal,sign*(width/2-.022),7.92,.029,.046,2.933,.071,steel)
    reverse.box(p,m.trim,sign*(width/4+.519),9.14,.026,width/2-1.13,.071,.009,0xe4aa62)
    reverse.box(p,m.trim,sign*(width/4+.519),9.061,.026,width/2-1.13,.024,.009,0x347d75)
  }
  reverse.put(p,badge,m.badge,-.832,9.112,.034,.26,.26,1)
  reverse.label(p,'追光高级中学',.141,9.114,.035,1.497,.194,0x235850)
  const heading='邢台市追光高级中学办学目标'
  for(const [i,ch] of [...heading].entries()){
    const x=(i-6)*width*.065
    reverse.label(p,ch,x+.011,8.577,.055,.453,.472,0x384659)
    reverse.label(p,ch,x,8.602,.073,.453,.472,0xf6f3e9)
  }
  for(const [i,line] of [
    '一年内形成衡水特色管理模式，教学水平位居全市一流',
    '三年教学成绩进入省级示范性高中前列',
    '五年内打造全市领先的品牌学校'
  ].entries()){
    reverse.label(p,line,0,8.028-i*.484,.038,width*[.87,.796,.668][i],.363,0x263541)
  }
  for (const [p,x] of [[bottoms[2],west-.065],[bottoms[3],east+.065]]) {
    g.box(p,m.metal,x,3.18,.43,.13,6.36,.2,steel)
  }
  return {title,frame,spill}
}

function slopedWing(g, building) {
  const m=g.m
  const p=g.part(building,'wall',0,2.88,0,4.38,5.76,3.34)
  const glass=glazing(paint({color:0x102d4a,metalness:.69,roughness:.072,envMapIntensity:1.08}))
  const shape = new T.Shape([new T.Vector2(-2.2,.64),new T.Vector2(1.96,.64),new T.Vector2(-2.2,5.97)])
  const wing = new T.ExtrudeGeometry(shape,{depth:3.44,bevelSegments:1,bevelSize:.005,bevelThickness:.004})
  g.put(p,wing,glass,0,0,-1.72,1,1,1)
  g.box(p,m.panel,0,.32,0,4.5,.64,3.6,alloy)
  for (const z of [-1.73,1.73]) {
    for (const y of [1.94,3.19,4.44]) {
      const w=(5.97-y)*.78
      g.box(p,m.metal,-2.2+w/2,y,z,w,.032,.04,joint)
    }
    g.box(p,m.panel,-.12,3.28,z,.54,6.85,.22,alloy,.663)
  }
  // Folded louvres turn up at the tip of the cantilever.
  for(let i=0;i<39;i++) {
    const t=i/39
    g.box(p,i<12?glass:m.panel,2.17-4.08*t,.74+5.21*t,0,.26,.124,3.47,i<12?0xffffff:0x626d7a,.16)
  }
  for(const z of [-1.78,1.78]){
    g.box(p,m.metal,-.12,3.29,z,.49,6.83,.25,0x94a5b8,.663)
    for(let j=1;j<=4;j++)g.box(p,m.trim,1.96-j*.832,.64+j*1.066,z+Math.sign(z)*.129,.49,.018,.018,joint,.663)
  }
  const hatch=g.offset(-1.11,1.94)
  for(const side of [-1,1])hatch.rod(p,m.chrome,[side*.67,1.76,-.2],[side*.67,1.77,.24],.021,alloy)
  hatch.box(p,m.enamel,0,1.98,0,1.44,.87,.071,0x257ac1,new T.Euler(-.61,0,0))
  const roof=g.part(building,'roof',1.13,6.16,0,7.28,.94,4.01,1)
  g.box(roof,m.metal,.99,6.1,0,6.9,.37,3.88,steel)
  for(let i=0;i<42;i++)g.box(roof,m.panel,-2.24+i*.16,5.83,0,.096,.19,3.72,0x687688)
  for(const z of [-1.91,1.91]){
    g.box(roof,m.panel,.93,6.08,z,6.86,.69,.24,alloy)
    for(let i=1;i<7;i++)g.box(roof,m.trim,-2.5+i*.98,6.08,z+Math.sign(z)*.125,.013,.68,.015,joint)
    g.box(roof,m.panel,4.5,6.35,z,.47,1.21,.255,alloy,-.685)
  }
  g.box(roof,m.metal,4.51,6.34,0,.236,1.12,3.81,0x748294,-.685)
  for(let i=0;i<6;i++)g.box(roof,m.panel,4.25+i*.112,5.87+i*.137,0,.118,.136,3.68,0x586171,-.685)
  g.box(roof,m.metal,4.1,5.84,0,.16,.16,3.84,joint)
}

function arch(g, building) {
  const m=g.m
  const r=6.72
  const foot=g.part(building,'wall',r,.87,0,.58,1.74,4.01)
  g.box(foot,m.panel,r,.87,0,.5,1.74,4,alloy)
  const point=a=>[r*Math.cos(a),1.74+r*Math.sin(a)]
  function rim(inside,outside,depth) {
    const shape=new T.Shape()
    shape.absarc(0,0,outside,0,Math.PI/12,false)
    shape.absarc(0,0,inside,Math.PI/12,0,true)
    shape.closePath()
    const geo=new T.ExtrudeGeometry(shape,{depth,bevelSegments:1,bevelSize:.006,bevelThickness:.006,curveSegments:8})
    return geo.translate(0,0,-depth/2)
  }
  const rail=rim(r-.257,r+.262,.173)
  const lip=rim(r-.261,r-.195,.192)
  for (let j=0;j<6;j++) {
    const a=(j+.5)*Math.PI/12
    const [x,y]=point(a)
    const panel=g.part(building,'roof',x,y,0,.62+1.72*Math.sin(a),.62+1.72*Math.cos(a),4,j+1)
    for (let i=0;i<10;i++) {
      const angle=(10*j+i+.5)*Math.PI/120
      const [cx,cy]=point(angle)
      g.box(panel,m.panel,cx,cy,0,.26,.18,3.91,0x939ca7,angle)
      g.box(panel,m.metal,cx-.168*Math.cos(angle),cy-.168*Math.sin(angle),0,.092,.115,3.87,0xd4d1cb,angle)
    }
    for(const z of [-1.97,1.97]){
      g.put(panel,rail,m.panel,0,1.74,z,1,1,1,0xb8c0cc,j*Math.PI/12)
      g.put(panel,lip,m.metal,0,1.74,z,1,1,1,steel,j*Math.PI/12)
    }
  }
}

function booth(g, building) {
  const m=g.m
  const p=g.part(building,'roof',0,2.86,0,3.28,.64,3.2)
  const glass=glazing(paint({color:0x5d8691,metalness:.89,roughness:.053,envMapIntensity:.92}))
  g.site.booth={glass,eye:new T.Vector3(g.x,1.84,g.z+1.79)}
  g.shade(p,0,.019,0,6.21,5.58)
  g.box(p,m.metal,0,.018,0,3.28,.036,3.22,alloy)
  g.box(p,m.panel,0,3.12,0,3.49,.16,3.46,alloy)
  g.box(p,m.plain,0,2.98,0,3.32,.11,3.23,0x343d45)
  for (let i=0;i<4;i++) {
    const side=g.offset(0,0,i*Math.PI/2)
    const z=i%2?1.64:1.6, w=i%2?3.24:3.28
    side.box(p,m.enamel,0,2.802,z,w,.49,.12,blue)
    for(const y of [2.61,2.996])side.box(p,m.enamel,0,y,z+.063,w,.026,.012,0xf0f3ec)
    for(const y of [2.54,3.048])side.box(p,m.chrome,0,y,z+.06,w,.053,.085,alloy)
    for(const x of [-w/2+.08,w/2-.08])side.box(p,m.panel,x,1.55,z,.18,3.1,.18,alloy)
    // The opposite wall sits flush against the foot of the arch.
    const entry=i===3
    const spans=entry?[[-w/2,.20],[1.16,w/2]]:[[-w/2,w/2]]
    for(const [a,b] of spans){
      const x=(a+b)/2
      side.box(p,m.metal,x,.42,z,b-a,.84,.10,alloy)
      for(const y of [.18,.72,.84])side.box(p,m.chrome,x,y,z+.06,b-a,.053,.085,alloy)
      side.box(p,glass,x,1.69,z,b-a,1.66,.044)
      side.box(p,m.trim,x,1.46,z+.036,b-a,.025,.028,0x18232b)
      if(i%2)for(const y of [1.18,2.24])side.box(p,m.trim,x,y,z+.071,b-a,.042,.053,0x182025)
    }
    if(i%2||i===2){
      side.label(p,'校园',-1.187,2.8,z+.077,.426,.235,0xffffff)
      side.put(p,new T.CircleGeometry(.5,28),m.badge,-.814,2.8,z+.081,.203,.203,1)
      side.label(p,'警卫室  GUARDHOUSE',.38,2.8,z+.077,2.02,.239,0xffffff)
      if(i===2)continue
      for(let k=-5;k<=5;k++)if(!entry||k<=0||k===5)side.box(p,m.metal,k*.262,1.69,z+.044,.025,1.66,.028,0x20272a)
      if(!entry)continue
      const door=side.offset(.68,z+.094)
      const leaf=new Door(door,0,0,.87,'岗亭门').leaf()
      door.box(leaf,glass,0,1.27,0,.87,2.5,.04)
      for(const s of [-1,1])door.box(p,m.panel,s*.458,1.27,0,.063,2.5,.113,joint)
      door.rod(leaf,m.chrome,[-.32,.88,.075],[-.32,1.45,.075],.022,steel)
    }else{
      side.label(p,'警  卫  室',0,2.8,z+.078,1.85,.35,0xffffff)
      side.box(p,m.panel,.32,1.69,z+.03,.047,1.66,.048,joint)
    }
  }
  // Laminated notice and camera warning on the light metal corner panel.
  g.box(p,m.enamel,-1.37,1.67,1.69,.47,1.72,.072,0xd1cfc5)
  const signs=canvasMap(320,890,c=>{
    c.fillStyle='#efede3';c.fillRect(0,0,320,890)
    c.fillStyle='#182f6a';c.fillRect(42,9,236,434)
    c.fillRect(21,9,8,434);c.fillRect(291,9,8,434)
    c.fillStyle='white';c.textAlign='center';c.font='bold 41px "Microsoft YaHei"'
    c.save();c.translate(160,87);c.rotate(-.38);c.fillRect(-52,-24,117,49);c.fillRect(-48,28,30,12);c.restore()
    for(let j=0;j<4;j++){
      c.fillText('监控区域'[j],128,222+j*57)
      c.fillText('您已进入'[j],191,222+j*57)
    }
    c.fillStyle='#479ec2';c.fillRect(4,463,312,423)
    c.fillStyle='#f7f7ed';c.fillRect(9,498,302,369)
    c.fillStyle='#fff';c.font='bold 21px "Microsoft YaHei"';c.fillText('校园门岗公示栏',160,490)
    c.fillStyle='#344853';c.font='bold 22px "Microsoft YaHei"';c.fillText('入校须知',160,553)
    for(let j=0;j<13;j++)c.fillRect(35,584+j*19,j%4===3?154:251,4)
  })
  g.face(p,paint({map:signs}),-1.37,1.84,1.731,.386,1.08)
  g.rod(p,m.enamel,[-1.11,.11,1.719],[-1.11,3.23,1.719],.018,0xf3f0df)
  for(const y of [.18,.88,2.53,3.09])g.box(p,m.chrome,-1.11,y,1.723,.071,.038,.047,steel)
}

function barrier(g, start, end, dir) {
  const m=g.m
  const count=Math.round((end-start)/.64)
  const span=(end-start)/count
  const gate=new Door(g,(start+end)/2,0,end-start,'伸缩门','gate')
  gate.dir=dir
  const p=gate.leaf()
  for (let i=0;i<count;i++) {
    const x=start+i*span
    for (const z of [-.254,.254]) {
      g.rod(p,m.chrome,[x,.1,z],[x,1.86,z],.042,alloy)
      for (const sign of [-1,1]) {
        g.box(p,m.metal,x+span*.5,.98,z+.06*sign,.065,1.32,.05,steel,sign*.54)
        g.box(p,m.chrome,x+span*.5,1.36,z-.076*sign,.055,.95,.044,alloy,sign*.79)
      }
      for(const y of [.18,.99,1.84])g.ball(p,m.chrome,x,y,z,.066,alloy)
      g.box(p,m.plain,x,.107,z,.16,.19,.1,0x21242a)
    }
    g.shade(p,x,.018,.08,.98,1.29)
    g.rod(p,m.chrome,[x,1.84,-.255],[x,1.84,.255],.053,alloy)
    g.box(p,m.metal,x,.25,0,.085,.075,.54,steel)
  }
  const x=dir>0?end:start
  const motor=gate.leaf()
  g.box(motor,m.chrome,x,.92,0,.55,1.73,.91,alloy)
  g.box(motor,m.plain,x,1.29,.475,.47,.72,.044,0x16212a)
  g.box(motor,m.plain,x,1.48,.51,.32,.052,.017,0xbc3c30)
}

function steelRails(g, building) {
  const m=g.m
  const steelSkin=finish(paint({color:0xe5e4db,metalness:.72,roughness:.205,envMapIntensity:1.18}),'steel')
  const swingGlass=paint({color:0xd3e6ec,metalness:.21,roughness:.07,
    transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide},false)
  const led=[false,true].map(enter=>{
    const map=canvasMap(160,236,c=>{
      for(let j=0;j<16;j++)for(let i=0;i<12;i++){
        const x=i*12+12+(j%2)*5
        c.fillStyle=j<8 && Math.abs(x-79)<(enter?j:7-j)*6?(enter?'#54ff9a':'#ff4438'):'#171918'
        c.beginPath();c.arc(x,14+j*13,5.45-j*.24,0,2*Math.PI);c.fill()
      }
    })
    return paint({map,alphaTest:.35,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.59})
  })
  for(let i=0;i<3;i++){
    const x=i*1.45
    const p=g.part(building,'gate',x,.558,0,.23,1.116,1.4)
    g.shade(p,x,.009,0,.68,1.96)
    for(const y of [.074,1.011])g.box(p,steelSkin,x,y,0,.226,y<.5?.111:.172,1.394)
    for(const s of [-1,1]){
      g.box(p,steelSkin,x,.541,s*.593,.224,1.066,.21)
      g.box(p,m.trim,x,1.102,s*.568,.217,.014,.249,0x161f28)
      g.box(p,m.enamel,x,1.11,s*.564,.067,.005,.093,0xe9ede2)
      for(const d of [-1,1])g.box(p,m.trim,x+d*.114,1.012,s*.303,.006,.013,.45,0x565454)
      const lane=s===1?i:i-1
      if(lane<0 || lane>1)continue
      const enter=lane===1
      const pivot=x+s*.153
      g.rod(p,m.chrome,[pivot,.121,0],[pivot,.971,0],.026,alloy)
      for(const y of [.185,.879])g.box(p,m.metal,pivot,y,0,.113,.052,.076,steel)
      g.box(p,swingGlass,pivot+s*.285,.53,0,.56,.696,.014)
      g.box(p,m.chrome,pivot+s*.285,.88,0,.56,.009,.016,steel)
      for(const face of [-1,1]){
        const text=enter?'入口':'出口'
        g.face(p,m.label(text[s===face?0:1]),pivot+s*.285,.547,face*.011,.427,.487,0xfffdf4,
          face<0?new T.Euler(0,Math.PI,0):undefined)
      }
    }
    for(const s of [-1,1]){
      const enter=s>0?i===2:i!==0
      g.face(p,led[+enter],x,.914,s*.7,.123,.185,0xffffff,s<0?new T.Euler(0,Math.PI,0):undefined)
      if((i===0 && s>0)||(i===2 && s<0))continue
      // Reader, camera bar and tilted screen, with a metal rear housing.
      const reader=g.site.at()
      reader.base.copy(g.base).multiply(new T.Matrix4().makeTranslation(x,0,s*.377))
      if(s<0)reader.base.multiply(new T.Matrix4().makeRotationY(Math.PI))
      reader.rod(p,m.chrome,[0,1.104,0],[0,1.29,0],.026,steel)
      reader.rod(p,m.metal,[0,1.1,0],[0,1.119,0],.064,alloy)
      const tilt=new T.Euler(-.145,0,0)
      reader.box(p,steelSkin,0,1.359,0,.175,.296,.058,0xffffff,tilt)
      reader.box(p,m.trim,0,1.36,.032,.165,.281,.015,0x0f151a,tilt)
      reader.box(p,m.panel,0,1.349,.042,.14,.202,.009,0x153541,tilt)
      for(const j of [-1,0,1])reader.ball(p,m.chrome,j*.043,1.467,.028,.009,j?0xbb7749:0xa8d2f5)
      reader.label(p,enter?'入口':'出口',0,1.346,.056,.114,.061,enter?0x99ffdc:0xffaa9b)
    }
  }
}

function guardRail(g,building,length,dark=false) {
  const m=g.m, metal=dark?m.metal:m.chrome, color=dark?0x344954:alloy
  const n=Math.ceil(length/2.15), pitch=length/n, h=dark?1.76:1.13
  for(let i=0;i<n;i++){
    const x=(i+.5)*pitch, p=g.part(building,'gate',x,h/2,0,pitch,h,.088)
    for(const y of [.17,h-.18,h])g.rod(p,metal,[x-pitch/2,y,0],[x+pitch/2,y,0],.029,color)
    for(let j=0;j<=(i===n-1?12:11);j++)g.rod(p,metal,[i*pitch+j*pitch/12,j%12?.17:0,0],[i*pitch+j*pitch/12,h,0],j%12?.014:.038,color)
  }
}

function bikeShed(g,building) {
  const m=g.m, frame=0x264252
  const span=2.4
  const sheet=paint({color:0x245c90,roughness:.32,metalness:.18,transparent:true,opacity:.86,side:T.DoubleSide})
  const arc=z=>2.73-.062*z*z
  for(let i=0;i<=4;i++) {
    const x=i*span
    const post=g.part(building,'wall',x,1.34,0,.112,2.68,.112)
    g.box(post,m.metal,x,1.34,0,.112,2.68,.112,frame)
    for(const s of [-1,1])g.rod(post,m.metal,[x,1.73,0],[x,arc(1.92)-.09,s*1.92],.041,frame)
    for(let j=-7;j<7;j++){
      const z=j*.385
      g.rod(post,m.metal,[x,arc(z)-.07,z],[x,arc(z+.385)-.07,z+.385],.057,frame)
    }
    if(i===4)break
    const mid=x+span/2
    const p=g.part(building,'roof',mid,2.51,0,span,.56,5.4,1)
    for(let j=-7;j<7;j++){
      const z=(j+.5)*.385, slope=.124*z
      g.box(p,sheet,mid,arc(z),z,span,.032,.386*Math.hypot(1,slope),0xffffff,new T.Euler(Math.atan(slope),0,0))
      if(j%2===0)g.box(p,m.metal,mid,arc(z)-.048,z,span,.042,.041,frame)
    }
    for(const s of [-1,1])g.box(p,m.enamel,mid,2.25,s*2.69,span,.103,.074,0x275275)
  }
}

export function gate(site) {
  const building=site.building('校门')
  const g=site.at(0,59.8), m=g.m
  const {title,frame,spill}=nameWall(g,building)
  // Keep the right arch foot and align both gate halves to the booth face.
  const front=site.at(0,80.79)
  slopedWing(front.offset(-17.1,-.47),building)
  arch(front.offset(4.66,-.47),building)
  booth(site.at(9.16,79.19),building)
  steelRails(onPaving(g,6.06,82.95),building)
  guardRail(onPaving(g,5.84,80.72,-Math.PI/2),building,2.23)
  guardRail(onPaving(g,10.79,82.95,Math.PI/2),building,2.15)
  guardRail(onPaving(g,8.96,82.95),building,1.83)
  barrier(front,-14.98,-2.4,1)
  barrier(front,2.45,5.93,-1)
  // Start level with the booth and run out toward the street, following the slope.
  bikeShed(onPaving(g,14.52,front.z,-Math.PI/2),building)
  const stones=onPaving(g,0,87.6)
  for(let x=-15.08;x<12;x+=2.46) {
    if(Math.abs(x)<2.4 || x>5.8) continue
    stones.shade(null,x,.007,0,1.43,1.16)
    stones.ball(null,m.concrete,x,.31,0,.324,0xb7b5b2)
    stones.box(null,m.metal,x,.052,0,.39,.09,.39,steel)
  }
  for(const x of [6.06,7.51,8.96]){
    const bollard=onPaving(g,x,85.06)
    bollard.ball(null,m.concrete,0,.304,0,.301,0xb7b5b2)
  }
  const board=onPaving(g,10.68,85.56,-.34)
  const sign=board.part(building,'gate',0,.77,0,1.08,1.54,.29)
  board.box(sign,m.metal,0,.16,0,1.12,.32,.4,steel)
  for(const x of [-.31,.31]){
    board.box(sign,m.panel,x,.97,0,.574,1.17,.079,x<0?0x244f99:0xdeb15b)
    board.box(sign,m.enamel,x,.88,.045,.506,.92,.021,0xe6e7e2)
    board.label(sign,x<0?'入校须知':'温馨提示',x,1.44,.067,.46,.096,0xffffff)
    for(let j=0;j<8;j++)board.box(sign,m.panel,x,1.23-j*.094,.061,j%3?.37:.26,.012,.006,0x607489)
  }
  // The public bike shed sits outside the rail between the booth and women's restroom.
  guardRail(g.offset(10.8,18.26),building,7.7,true)
  const southeast=southeastGate(site)
  site.gateLights=night=>{
    spill.visible=night
    spill.opacity=.22*night
    title.emissiveIntensity=3.2*night
    frame.emissiveIntensity=.73*night
    for(const art of m.honours)art.emissiveIntensity=1+6*night
    for(const art of southeast)art.emissiveIntensity=1.35*night
  }
  site.gateLights(false)
}
