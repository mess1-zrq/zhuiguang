import { CircleGeometry } from 'three'
import { canvasMap, paint } from './materials.js'
import { sequence } from './structure.js'
import { Door } from './doors.js'
import upperInk from './office-ink.json' with { type: 'json' }

// West wall mural. The smaller lines hidden in the photo use the school's existing wording.
export function cultureMural(g,p,x,width) {
  const rand=sequence(713)
  const mural=paint({roughness:.71,map:canvasMap(2080,660,(c,w,h)=>{
    const cx=w/2, horizon=217
    function spot(x,y,rx,ry,color){
      c.fillStyle=color
      c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()
    }
    const sky=c.createLinearGradient(0,0,0,horizon)
    sky.addColorStop(0,'#1764c9');sky.addColorStop(.65,'#4c9df1');sky.addColorStop(1,'#ddeafb')
    c.fillStyle=sky;c.fillRect(0,0,w,horizon)
    // Blur the whole cloud layer once instead of filtering each overlapping puff.
    const clouds=document.createElement('canvas')
    clouds.width=w;clouds.height=horizon
    const layer=clouds.getContext('2d')
    layer.fillStyle='#fffbfa3d'
    for(let i=0;i<29;i++){
      const u=rand()*w,y=25+rand()*159
      for(let j=0;j<12;j++){
        layer.beginPath()
        layer.ellipse(u+rand()*236-118,y+rand()*38,29+rand()*50,6+rand()*26,0,0,Math.PI*2)
        layer.fill()
      }
    }
    c.filter='blur(11px)'
    c.drawImage(clouds,0,0)
    c.filter='none'
    c.fillStyle='#697c9c';c.fillRect(0,horizon,w,h-horizon)
    c.globalCompositeOperation='overlay'
    c.drawImage(g.m.textures['concrete-color'].image,0,horizon,w,h-horizon)
    c.globalCompositeOperation='source-over'
    for(let i=0;i<w;i+=4)spot(i,horizon-3,9,6+rand()*10+Math.sin(i/52)*4,'#153755')
    // Roots spread across the soil below the tree.
    c.lineCap='round'
    function root(u,y,dx,dy,r){
      if(r<.8)return
      const v=u+dx, t=y+dy
      c.lineWidth=r;c.strokeStyle='#18294194'
      c.beginPath();c.moveTo(u,y);c.quadraticCurveTo(u+.34*dx,t-rand()*dy,v,t);c.stroke()
      root(v,t,dx*(.73+rand()*.44),dy*(.34+rand()*.75),r*.76)
      root(v,t,dx*(.24+rand()*.54),dy*(.6+rand())+rand()*38,r*.48)
    }
    for(const s of [-1,1])for(let i=0;i<8;i++)root(cx,horizon-3,s*(30+rand()*165),15+i*14,23-i)
    c.fillStyle='#283021'
    c.fill(new Path2D('M994 225 Q1035 204 1022 157 L954 110 L1031 144 L1050 80 L1052 141 L1144 96 Q1032 175 1102 225 Z'))
    for(let k=0;k<80;k++){
      const a=rand()*Math.PI*2, r=Math.sqrt(rand()),u=cx+139*Math.cos(a)*r,y=101+55*Math.sin(a)*r
      for(let j=0;j<88;j++){
        const t=rand()*Math.PI*2, d=Math.sqrt(rand()),v=y+d*31*Math.sin(t)
        spot(u+d*49*Math.cos(t),v,2+rand()*9,2+rand()*6,
          'hsl('+(91+rand()*32)+',64%,'+Math.max(10,48-v*.24+rand()*13)+'%)')
      }
    }
    c.textAlign='center';c.fillStyle='#f8fcff';c.shadowColor='#152b50';c.shadowBlur=7;c.shadowOffsetY=3
    c.font='bold 91px KaiTi,STKaiti,serif'
    for(const [i,ch] of [...'追光文化'].entries())c.fillText(ch,cx+[-431,-275,275,431][i],144)
    c.strokeStyle='#e7f6ff';c.lineWidth=3
    c.beginPath();c.roundRect(cx-429,322,858,91,45);c.stroke()
    c.font='54px "Microsoft YaHei",sans-serif'
    c.fillText('校训：胸怀祖国　超越自我',cx,386)
    c.font='42px "Microsoft YaHei",sans-serif'
    c.fillText('教育的本质是激励、点燃、唤醒',cx,485)
    c.font='46px KaiTi,STKaiti,serif'
    const rows=[['以学生为中心','以奋斗者为本','立德树人'],['办百年的追光','办大家的追光','自信自律自强']]
    rows.forEach((lines,i)=>lines.forEach((t,j)=>c.fillText(t,i?w-238:238,349+104*j)))
  })},false)
  g.box(p,g.m.panel,x,1.553,.172,width,1.716,.023,0x50647c)
  g.face(p,mural,x,1.553,.186,width,1.71)
}

export function teacherTribute(g,p,x) {
  const sign=paint({alphaTest:.37,roughness:.48,map:canvasMap(2000,640,(c,w,h)=>{
    c.textAlign='center'
    c.shadowColor='#b88662';c.shadowOffsetX=3;c.shadowOffsetY=6
    for(const s of [-1,1]){
      c.save()
      if(s>0){c.translate(w,0);c.scale(-1,1)}
      c.fillStyle='#b40e2b'
      c.fill(new Path2D('M99 586 Q155 458 15 334 L74 343 L52 217 Q94 259 201 253 Q186 362 207 405 Q229 481 99 586 Z'))
      c.fillStyle='#dc1631'
      c.fill(new Path2D('M99 586 C193 489 23 345 52 217 Q75 264 166 257 Q121 332 176 416 Q206 481 99 586 Z'))
      for(const y of [135,156])c.fillRect(336,y,182,7)
      c.restore()
    }
    c.fillStyle='#c41126'
    c.fillRect(39,578,w-78,26)
    c.beginPath();c.roundRect(541,89,918,112,45);c.fill()
    c.fillStyle='#ffe698';c.font='bold 75px "Microsoft YaHei"'
    c.fillText([...upperInk.title].join(' '),1000,172)
    c.fillStyle='#b41029';c.letterSpacing='14px'
    c.font='bold 83px "Microsoft YaHei"'
    c.fillText('一个人遇到好老师是人生的幸运',1000,334,1510)
    c.fillText('一个学校拥有好老师是学校的光荣',1000,451,1510)
    c.letterSpacing='2px'
    c.font='bold 49px "Microsoft YaHei"'
    c.fillText('一个民族源源不断涌现出一批又一批好老师，则是民族的希望。',1000,553,1510)
  })},false)
  g.face(p,sign,x,4.723,.202,4.99,1.596)
  g.put(p,new CircleGeometry(.5,48),g.m.badge,x-1.989,5.244,.21,.56,.56,1,0xffffff)
}

// Reverse the slide axis so the left leaf travels right, in front of the fixed pane.
export function officeEntry(g,b,p,x,span) {
  const m=g.m, silver=0xc8c8b9, half=span/2
  const glass=paint({color:0xc9e8af,roughness:.26,metalness:.09,opacity:.79,transparent:true,depthWrite:false},false)
  const outer=.171, inner=.066
  const door=new Door(g.offset(x-half/2,outer,Math.PI),0,0,half,'智慧楼西门','slide')
  door.open=true
  g.box(p,m.enamel,x,2.725,.014,span,.37,.32,0xeed5a2)
  g.box(p,m.panel,x,2.508,.118,span+.105,.093,.223,silver)
  g.box(p,m.brushed,x,.185,.118,span,.01,.223,silver)
  for(const s of [-1,1]){
    const u=x+s*half/2, z=s<0?outer:inner
    const pane=s<0?door.leaf():g.part(b,'wall',u,1.32,z,half,2.28,.08)
    g.box(p,m.metal,x,.193,z,span,.011,.022,0x767973)
    g.box(p,m.metal,x,2.461,z,span,.019,.048,0x656960)
    g.box(pane,glass,u,1.326,z,half-.083,2.17,.024)
    for(const k of [-1,1])g.box(pane,m.panel,u+k*(half/2-.034),1.326,z,.061,2.263,.076,silver)
    for(const y of [.229,1.203,2.422])g.box(pane,m.panel,u,y,z,half-.006,.072,.076,silver)
    if(s>0)continue
    const handle=x-half+.082
    g.rod(pane,m.metal,[handle,1.007,z+.087],[handle,1.52,z+.087],.016,0x45474a)
    for(const y of [1.062,1.463])g.rod(pane,m.metal,[handle,y,z],[handle,y,z+.087],.014,0x464649)
    g.box(pane,m.panel,x-half+.035,1.265,z-.04,.025,.32,.006,0x464649)
  }
}
