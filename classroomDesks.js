import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { canvasMap, paint } from './materials.js'
import { sequence } from './structure.js'
import { adjustableDesk } from './classroomAdjustable.js'
import { classroomChair } from './classroomChair.js'
import { grain } from './finishes.js'

const steel=0xb6b5af, rubber=0x303033, paper=0xf4f0de
const covers=[0x749eab,0xe3bd87,0xc37979,0x8a88ac,0x668b7b]
const deskX=i=>-1.955+i*.826

// Bake the small parts once. The student sits on the +X side, facing -X.
function furniture(stool){
  const parts=[]
  function box(x,y,z,w,h,d,color=steel,round=false){
    const geo=round?new RoundedBoxGeometry(w,h,d,1,.012):new T.BoxGeometry(w,h,d).toNonIndexed()
    const {position,normal}=geo.attributes
    const rgb=new T.Color(color), edge=new T.Color(0x928e89)
    const colors=new Float32Array(position.count*3)
    for(let i=0;i<position.count;i++){
      const tint=round&&normal.getY(i)<.35?edge:rgb
      tint.toArray(colors,3*i)
    }
    geo.setAttribute('color',new T.BufferAttribute(colors,3))
    parts.push(geo.translate(x,y,z))
  }
  const u=stool?.131:.164, v=stool?.13:.229, top=stool?.612:.953
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      box(s*u,(top+.20)/2,t*v,.025,top-.20,.025)
      box(s*u,.193,t*v,.029,.026,.029,rubber)
    }
    box(0,stool?.339:.202,s*v,2*u,.021,.021)
    if(stool){
      box(s*u,.312,0,.021,.021,2*v)
      for(const t of [-1,1])box(s*u,.641,t*v,.006,.002,.006,0x716457)
    }else{
      // Frame 44 shows an open slot below the shelf and a red stencil above it.
      box(-.043,.58,s*v,.218,.338,.016)
      box(0,.85,s*v,.304,.206,.016)
      box(0,.932,s*v,.33,.028,.028,0x94918d)
    }
  }
  if(stool)box(0,.626,0,.306,.028,.305,0xe5b369,true)
  else{
    box(-.164,.682,0,.015,.542,.438)
    box(0,.751,0,.332,.017,.444,0x989792)
    box(.161,.751,0,.018,.032,.446)
    box(0,.969,0,.417,.032,.558,0xffdf96,true)
  }
  return mergeGeometries(parts)
}

// Orange spine and small white title panel, after the reading-class photograph.
function textbook(){
  const map=canvasMap(384,512,c=>{
    const sky=c.createLinearGradient(0,0,356,150)
    sky.addColorStop(0,'#bb9771');sky.addColorStop(.6,'#ebc581');sky.addColorStop(1,'#e69c50')
    c.fillStyle=sky;c.fillRect(0,0,384,512)
    c.fillStyle='#ba542a';c.fillRect(0,0,14,512);c.fillRect(246,0,138,197)
    c.fillStyle='#fff9e9';c.fillRect(246,65,118,132)
    c.fillStyle='#322925';c.textAlign='center';c.font='bold 45px KaiTi,serif';c.fillText('语文',305,132)
    c.font='16px SimSun,serif';c.fillText('必修  上册',305,165)
    for(let i=0;i<3;i++){
      c.fillStyle=['#c29d68','#a48258','#755f47'][i]
      c.beginPath();c.moveTo(0,512)
      for(let x=0;x<=384;x+=4)c.lineTo(x,325+57*i+39*Math.sin(x*.022+i)+10*Math.sin(x*.09))
      c.lineTo(384,512);c.fill()
    }
  })
  return paint({map,roughness:.51},false)
}

function workbook(notes=false){
  const map=canvasMap(1024,704,c=>{
    c.fillStyle='#fffdf2';c.fillRect(0,0,1024,704)
    for(const x of [41,553]){
      if(notes){
        c.fillStyle='#bacbd9'
        for(let y=60;y<655;y+=30)c.fillRect(x,y,425,2)
        c.fillStyle='#293864';c.font='italic 25px KaiTi,serif'
        c.fillText(x===41?'二次函数的图像':'图像的平移',x,55)
        c.fillText(x===41?'y = x²':'y = (x − 1)² + 2',x+28,114)
        c.strokeStyle='#384363';c.lineWidth=3;c.beginPath()
        c.moveTo(x,480);c.lineTo(x+416,480);c.moveTo(x+190,158);c.lineTo(x+190,524)
        for(let k=-144;k<=144;k+=4){
          const a=x+(x===41?190:246)+k,b=(x===41?480:408)-k*k*.011
          if(k===-144)c.moveTo(a,b);else c.lineTo(a,b)
        }
        c.stroke();c.fillText(x===41?'顶点 (0, 0)':'顶点 (1, 2)',x+67,593)
        c.strokeStyle='#b23c30';c.beginPath();c.moveTo(x+253,581);c.lineTo(x+268,598);c.lineTo(x+314,551);c.stroke()
        continue
      }
      c.fillStyle='#277576';c.font='bold 22px Microsoft YaHei'
      c.fillText(x===41?'第三章　函数的概念与性质':'3.1　函数的概念',x,50)
      c.fillRect(x,68,425,3)
      for(let i=0;i<5;i++){
        const y=109+113*i
        c.font='17px SimSun,serif';c.fillStyle='#393e42'
        const a=i+(x===41?1:6)
        c.fillText(a+'.  已知函数 f(x) = x² − '+(a+1)+'x + '+a+'。',x,y)
        c.fillText(x===41?'分别求 f(0)、f(1)、f(2) 的值。':'画出函数图像，并写出函数的单调区间。',x+23,y+26)
        c.fillStyle='#b8c6c2'
        for(const h of [54,82])c.fillRect(x+23,y+h,386,1)
      }
      c.fillStyle='#587979';c.fillText(x===41?'62':'63',x+209,678)
    }
    const fold=c.createLinearGradient(453,0,571,0)
    for(const k of [0,.5,1])fold.addColorStop(k,k===.5?'#42311965':'#42311900')
    c.fillStyle=fold;c.fillRect(453,0,118,704)
  })
  // Give both paper blocks a curved upper surface, with a low spine between them.
  const geo=new T.BoxGeometry(.28,.012,.408,1,1,16)
  const {position,uv,normal}=geo.attributes
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),z=position.getZ(i),t=Math.abs(z)/.204
    if(position.getY(i)>0)position.setY(i,.005+.016*(1-Math.exp(-10*t))*(1-t))
    if(normal.getY(i)>.5)uv.setXY(i,.5-z/.408,.5-x/.28)
    else uv.setXY(i,.01,.01)
  }
  geo.computeVertexNormals()
  return {geo,mat:paint({map,roughness:.83},false)}
}

// Keep each desk in one batch. Warm tops, grey steel and pale seat shells share vertex colours.
function furnitureFinish(map){
  const mat=paint({map,vertexColors:true,metalness:.32,roughness:.33})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.deskGrain={value:grain}
    const vars='varying vec2 deskUV;\n'
    shader.vertexShader=vars+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      deskUV=position.xz*vec2(1.64,.92)+fract(instanceMatrix[3].xz*vec2(.713,.377));
      vMapUv=position.xz*1.65+.5;`)
    shader.fragmentShader=vars+'uniform sampler2D deskGrain;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        float timber=smoothstep(.15,.36,vColor.r-vColor.b);
        float frame=(1.-timber)*smoothstep(.07,.22,vColor.g)*(1.-smoothstep(.57,.76,vColor.g));
        vec2 grain=texture2D(deskGrain,deskUV).rg-.5;
        vec3 veneer=texture2D(map,vMapUv).rgb*(vec3(1.09,1.04,.99)+grain.x*vec3(.64,.78,1.));
        diffuseColor.rgb*=mix(vec3(1.+.095*grain.y),veneer,timber);`)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor+=.14*(1.-frame)-timber*(.18+.17*grain.x);`)
      .replace('#include <metalnessmap_fragment>',`
        #include <metalnessmap_fragment>
        metalnessFactor*=frame;`)
  }
  return mat
}

let kit
export function classroomSeats(g,b,seed,recessed,bare=false){
  kit??={desk:furniture(false),stool:furniture(true),book:workbook(),
    adjustable:adjustableDesk(),chair:classroomChair(),
    notes:workbook(true),cover:textbook(),pouch:new RoundedBoxGeometry(.184,.055,.078,1,.021),
    enamel:furnitureFinish(g.m.wood.map)}
  const {desk,stool,enamel}=kit
  const modern=b.plan.id==='B'&&(g.level===2||g.level===3)
  const m=g.m,rand=sequence(seed)
  const detail=g.detail
  g.detail={name:b.plan.id+' desks '+seed,range:8,floorY:g.level*b.plan.h}
  // D lacks the extra half metre at B's east end. Recover ten centimetres by the recessed door.
  const scale=recessed?.806/.826:1
  // B keeps nine columns, two 748 mm aisles and space for the radiators.
  const compact=b.plan.id==='B', width=compact?.535:.558
  const bank=compact?2.365:2.49, pitch=compact?.541:.567
  const offset=compact?Math.sign(b.plan.z-g.z)*.046:0
  for(let i=0;i<6;i++)for(let j=0;j<9;j++){
    const x=deskX(0)+i*.826*scale,z=(Math.floor(j/3)-1)*bank+(j%3-1)*pitch+offset
    const p=bare?g.part(b,'fixture',x,.5825,z,.417,.805,width)
      :g.part(b,'fixture',x+.191,.605,z,.817,.85,width)
    g.shade(p,bare?x:x+.197,.185,z,bare?.751:1.151,compact?.565:.734)
    g.put(p,modern?kit.adjustable:desk,enamel,x,0,z,1,1,width/.558,rand()<.35?0xf6f3ed:0xffffff)
    if(bare)continue
    const seatX=modern?.355+rand()*.01:.32+rand()*.112
    const seatZ=z+.045*(rand()-.5),yaw=(rand()-.5)*(modern?.08:.13)
    g.put(p,modern?kit.chair:stool,enamel,x+seatX,0,seatZ,1,1,1,0xffffff,new T.Euler(0,yaw,0))
    const count=2+Math.floor(rand()*4)
    for(let k=0;k<count;k++){
      const a=x+(modern?.008:.018)+rand()*.03,y=.76+k*.03,c=z+(rand()-.5)*.068
      g.box(p,m.trim,a,y+.013,c,.246,.026,.319,0xc7bfae)
      g.box(p,m.trim,a,y+.028,c,.25,.004,.326,covers[(i+j+k)%5])
    }
    const type=rand(),s=rand()>.5?1:-1,open=type<.56,cross=open&&rand()<.38
    if(open){
      const book=rand()<.34?kit.notes:kit.book
      const size=book===kit.notes?.82:1
      const c=z+s*rand()*.021,a=x+(cross?-.018:(rand()-.5)*.046),angle=new T.Euler(0,(rand()-.5)*.18,0)
      g.box(p,m.trim,a,.987,c,.287*size,.004,.416*size,covers[(i+j)%5],angle)
      g.put(p,book.geo,book.mat,a,.995,c,size,1,size,0xffffff,angle)
    }else if(type<.93){
      const c=z+s*(.092+.037*rand())
      const n=1+Math.floor(rand()*3)
      for(let k=0;k<n;k++){
        const a=x+(rand()-.5)*.05,y=.985+k*.025,yaw=(rand()-.5)*.22,angle=new T.Euler(0,yaw,0)
        const chinese=k===n-1&&rand()<.52
        g.box(p,m.trim,a,y+.011,c,.285,.022,.21,paper,angle)
        g.box(p,m.trim,a,y+.0235,c,.29,.003,.214,chinese?0xc36534:covers[(i+j+k)%5],angle)
        if(chinese)g.face(p,kit.cover,a,y+.026,c,.214,.29,0xffffff,new T.Euler(-Math.PI/2,yaw+Math.PI/2,0,'YXZ'))
      }
    }
    if(type>.78&&type<=.85){
      const c=z-s*.115
      g.put(p,kit.pouch,m.trim,x-.09,1.0125,c,1,1,1,rand()>.5?0xc0d4ad:0xe7d7b8)
      g.box(p,m.trim,x-.09,1.041,c,.149,.003,.006,0x778475)
      g.box(p,m.trim,x-.034,1.044,c,.022,.005,.009,steel)
    }else if(type>.85&&type<.93){
      const a=x-.139,c=z-s*.205
      g.rod(p,m.trim,[a,.985,c],[a,1.166,c],.036,rand()>.5?0x7aabab:0xeae2ce)
      g.rod(p,m.trim,[a,1.166,c],[a,1.176,c],.035,steel)
      g.rod(p,m.trim,[a,1.176,c],[a,1.215,c],.036,0x384550)
    }
    // Keep pens in the free strip beside the open pages or across their lower edge.
    if(rand()<.75){
      const a=x+(cross?.174:open?rand()*.1-.05:.086)
      const c=z+(cross?rand()*.21-.105:-s*(open?.249:.133))
      const t=cross?Math.PI/2+(rand()-.5)*.46:(rand()-.5)*(open?.4:Math.PI)
      const at=d=>[a+d*Math.cos(t),.99,c+d*Math.sin(t)]
      g.rod(p,m.trim,at(-.073),at(.064),.005,rand()<.79?0x25354e:0xad3532)
      g.rod(p,m.trim,at(.064),at(.077),.003,steel)
    }
  }
  g.detail=detail
}
