import * as T from 'three'
import { canvasMap, paint } from './materials.js'
import { conditioner, fence, net } from './fixtures.js'
import { standFloors } from './standFloors.js'
import { blocks, centre, passageEdges, westShift } from './facades.js'
import { admissions } from './office.js'
import { Door } from './doors.js'

const white=0xebece7, ochre=0xffe3a9, red=0xa25345
const horizontal=new T.Euler(-Math.PI/2,0,0)
const schoolZ=blocks.find(b=>b.id==='B').z

// The two inner arcs were fitted separately. Keep their slightly different
// radii and connect the endpoints with one straight per side (field.csv).
const north=-37.61,south=37.953,lane=1.252
const courts=[
  {x:-46.231,w:14.844,d:27.88,r:1.726,key:4.765},
  {x:46.231,w:15.392,d:28.373,r:1.783,key:4.93}
]
const grass=[75.589,43.82],pitch=[70.769,40.752]
function rubber(m) {
  const map=canvasMap(4096,2048,(g,w,h)=>{
    g.scale(w/140,h/70)
    g.translate(70,35)
    g.fillStyle='#bd512d'
    g.strokeStyle='#fcf2dc'
    g.lineWidth=.067
    function outline(a,b){
      g.beginPath()
      g.arc(north,0,a,Math.PI*.5,Math.PI*1.5)
      g.arc(south,0,b,-Math.PI*.5,Math.PI*.5)
      g.closePath()
    }
    outline(31.5,31.73)
    g.fill()
    g.fillRect(-69.7,-31.74,139.4,9.32)
    for(let i=0;i<=7;i++){
      const a=22.5248+i*lane,b=22.7596+i*lane
      outline(a,b)
      g.stroke()
      g.beginPath()
      g.moveTo(south,-b)
      g.lineTo(63.5,-b)
      if(i){
        g.font='bold 0.77px Arial'
        g.fillStyle='#fff5e4'
        g.fillText(String(i),north+.37,-a+.928)
        g.fillText(String(i),63.72,-b+.928)
        const t=(i-1)*.127
        g.moveTo(south+(b-lane)*Math.sin(t),-(b-lane)*Math.cos(t))
        g.lineTo(south+b*Math.sin(t),-b*Math.cos(t))
      }
      g.stroke()
    }
    for(const x of [north,63.5]){
      g.beginPath()
      g.moveTo(x,-31.67)
      g.lineTo(x,-22.5)
      g.stroke()
    }
    for(const {x,w,d,r,key} of courts){
      g.save()
      g.translate(x,0)
      g.fillStyle='#468577'
      g.fillRect(-w/2,-d/2,w,d)
      g.strokeRect(-w/2,-d/2,w,d)
      g.fillStyle='#c76047'
      g.beginPath()
      g.arc(0,0,r,0,2*Math.PI)
      g.fill()
      g.stroke()
      g.beginPath()
      g.moveTo(-w/2,0)
      g.lineTo(w/2,0)
      g.stroke()
      for(const flip of [-1,1]){
        g.save()
        g.scale(1,flip)
        g.fillRect(-key/2,-d/2,key,5.8)
        g.strokeRect(-key/2,-d/2,key,5.8)
        for(const [y,rad] of [[1.56,6.75],[5.8,1.8],[1.56,1.25]]) {
          g.beginPath()
          g.arc(0,y-d/2,rad,0,rad===1.8?2*Math.PI:Math.PI)
          g.stroke()
        }
        g.restore()
      }
      g.restore()
    }
  })
  return sportsFinish(map,m,'stucco',true)
}

function turf(m) {
  const [l,d]=grass
  const map=canvasMap(3072,1792,(g,w,h)=>{
    g.scale(w/l,h/d)
    const edges=[-l/2,-34.56,-30.591,-26.582,-22.398,-18.584,-14.549,-10.545,-6.449,-2.463,1.597,5.595,9.691,13.723,17.827,21.725,25.951,30.074,34.086,l/2]
    g.translate(l/2,d/2)
    for(let i=0;i<19;i++){
      g.fillStyle=i%2?'#71953e':'#34623e'
      g.fillRect(edges[i],-d/2,edges[i+1]-edges[i]+.016,d)
    }
    g.strokeStyle='#f6f1d5'
    g.lineWidth=.091
    g.translate(-.22,0)
    const a=pitch[0]/2,b=pitch[1]/2
    g.strokeRect(-a,-b,2*a,2*b)
    g.beginPath()
    g.moveTo(-.223,-b)
    g.lineTo(-.223,b)
    g.stroke()
    g.beginPath()
    g.arc(-.223,0,5.969,0,2*Math.PI)
    g.stroke()
    for(const x of [-a,a]){
      const s=x<0?1:-1
      g.strokeRect(x,-13.5,13*s,27)
      g.strokeRect(x,-6.4,4.8*s,12.8)
      for(const y of [-b,b]){
        g.beginPath()
        const start=(s===1?(y<0?0:3):(y<0?1:2))*Math.PI/2
        g.arc(x,y,.64,start,start+Math.PI/2)
        g.stroke()
      }
    }
  })
  return sportsFinish(map,m,'lawn',false)
}

function sportsFinish(map,m,key,isTrack) {
  const a=m.textures
  const relief=isTrack?.29:.58
  const mat=paint({map,alphaTest:.49,normalMap:a[key+'-normal'],normalScale:new T.Vector2(relief,relief),roughnessMap:a[key+'-arm']},false)
  mat.customProgramCacheKey=()=>'sports-'+key
  mat.onBeforeCompile = shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>', `
      #include <uv_vertex>
      vNormalMapUv = vRoughnessMapUv = uv * ${isTrack?'vec2(112.,56.)':'vec2(61.,35.)'};
    `)
    shader.uniforms.grain={value:a[isTrack?'track-sample':'lawn-color']}
    shader.fragmentShader='uniform sampler2D grain;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float stripe=smoothstep(.42,.79,diffuseColor.b);
      float fiber=texture2D(grain,vNormalMapUv*vec2(1.,1.7)).${isTrack?'r':'g'};
      float variation=texture2D(grain,vNormalMapUv*.127).r;
      float grainLight=${isTrack?'clamp(.12+fiber*1.18+variation*.19,.45,1.45)':'clamp(.36+fiber*3.72+variation*1.06,.45,1.58)'};
      diffuseColor.rgb*=mix(grainLight,1.,stripe*.72);
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      ${isTrack?`
        // The sealed courts and painted markings catch a softer gloss than the lanes.
        vec2 court=(vMapUv-.5)*vec2(140.,70.);
        vec2 halfSize=court.x<0.?vec2(${courts[0].w/2},${courts[0].d/2}):vec2(${courts[1].w/2},${courts[1].d/2});
        float sealed=step(abs(abs(court.x)-46.231),halfSize.x)*step(abs(court.y),halfSize.y);
        roughnessFactor=clamp(.75+.17*roughnessFactor-.19*sealed-.13*stripe-.12*(fiber-.75),.53,.96);
      `:`
        roughnessFactor=clamp(.83+.14*roughnessFactor-.08*stripe,.76,.99);
      `}
    `)
  }
  return mat
}

function sportsEquipment(g) {
  const m=g.m, mesh=net(.126,0xe3e3d5)
  const ring=new T.TorusGeometry(.233,.02,8,28)
  for (const s of [-1,1]){
    const goal=g.offset(s*pitch[0]/2-.235,.078,-s*Math.PI/2)
    for (const x of [-3.28,3.28]) {
      goal.rod(null,m.enamel,[x,.095,0],[x,2.42,0],.055,white)
      goal.rod(null,m.metal,[x,2.4,0],[x,2.4,-1.5],.033,white)
      goal.rod(null,m.metal,[x,2.4,-1.5],[x,.14,-1.5],.033,white)
      goal.face(null,mesh,x,1.26,-.75,1.5,2.32,white,new T.Euler(0,Math.PI/2,0))
    }
    for(const [y,z] of [[2.42,0],[2.42,-1.49],[.15,-1.49]])goal.rod(null,m.enamel,[-3.28,y,z],[3.28,y,z],.049,white)
    goal.face(null,mesh,0,1.27,-1.49,6.56,2.32)
    goal.face(null,mesh,0,2.4,-.75,6.56,1.5,white,horizontal)
    for (const end of [-1,1]){
      const {x,d}=courts[s<0?0:1]
      const b=g.offset(x,d/2*end,end>0?Math.PI:0)
      b.box(null,m.enamel,0,.27,-1.08,.91,.42,1.75,0x114d57)
      b.rod(null,m.enamel,[0,.32,-1.42],[0,3.01,-.61],.116,0x146574)
      b.rod(null,m.enamel,[0,3,-.64],[0,3.26,1.02],.112,0x146574)
      b.rod(null,m.enamel,[0,1.86,-.93],[0,3.22,.8],.042,0x146574)
      b.box(null,m.pane,0,3.59,1.18,1.82,1.09,.054,0xdce9eb)
      for(const size of [1,.36]){
        const h=size===1?1.09:.45, y=size===1?3.59:3.34
        for (const a of [-1,1]){
          b.box(null,m.enamel,a*size*.9,y,1.22,.038,h,.05,white)
          b.box(null,m.enamel,0,y+a*h/2,1.22,size*1.83,.036,.05,white)
        }
      }
      b.put(null,ring,m.enamel,0,3.14,1.51,1,1,1,0xee4b18,horizontal)
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6
        b.rod(null,m.trim,[Math.sin(a)*.22,3.13,1.51+Math.cos(a)*.22],[Math.sin(a+.38)*.133,2.79,1.51+Math.cos(a+.38)*.133],.009,white)
      }
    }
  }
}


const deckHeight=4.015, stageColor=0xb65540

function stairs(g, building, x, w, middle) {
  const m=g.m
  const h=deckHeight
  const platform=g.part(building,'wall',x,h/2,.99,w,h,2.44)
  g.box(platform,m.panel,x,h/2,1.06,w,h,2.19,0xd9dde0)
  if(middle){
    g.box(platform,m.plain,x,h-.012,1.06,w,.032,2.12,stageColor)
  }

  const run=6.16, steps=22, rise=h/steps, step=run/steps
  const seam=0x919ba6, seamY=2.62
  const divisions=middle?16:Math.round(w/.66)
  for(let j=1;j<divisions;j++) {
    const a=-w/2+j*w/divisions,base=(middle&&Math.abs(a)<.52)?3.12:0
    g.box(platform,m.metal,x+a,(h+base)/2,2.157,.014,h-base,.005,seam)
  }
  g.box(platform,m.metal,x,seamY,2.157,w,.015,.005,seam)
  if(middle){
    g.box(platform,m.plain,x,1.175,2.164,1.02,2.35,.009,0x61656b)
    g.box(platform,m.panel,x,1.18,2.172,.973,2.292,.008,0xd1d7db)
    g.box(platform,m.chrome,x+.393,1.1,2.184,.022,.22,.018,0x6b777f)
  }
  for (const k of middle?[-1,0,1]:[0]){
    const u=x+k*3.87, ww=middle?(k?1.15:1.02):.90, wh=middle?.83:.45, y=middle?2.72:seamY
    g.box(platform,m.enamel,u,y,2.168,ww,wh,.018,white)
    g.box(platform,m.metal,u,y,2.18,ww-.11,wh-.11,.012,0x465366)
    g.box(platform,m.enamel,u,y,2.19,.049,wh,.01,white)
    g.box(platform,m.metal,u,y-wh/2,2.178,ww+.038,.044,.024,seam)
  }
  for(const dy of [.12,.85])g.box(platform,m.metal,x,h+dy,2.116,w,.035,.044,white)
  for(let u=-w/2;u<w/2;u+=.155) g.box(platform,m.metal,x+u,h+.51,2.12,.027,1.03,.027,white)
  g.box(platform,m.chrome,x,h+1.02,2.12,w,.068,.068,white)
  for(const s of [-1,1]) {
    const origin=x+s*w/2
    const p=g.part(building,'wall',origin+s*run/2,h/2,1.02,run,h,2.06)

    // The sloping cladding sits outside the individual treads.
    const sh=new T.Shape()
    sh.moveTo(0,0)
    sh.lineTo(s*run,0)
    sh.lineTo(s*run,.11)
    sh.lineTo(0,h+.11)
    sh.closePath()
    const skirt=new T.ExtrudeGeometry(sh,{depth:.064,bevelEnabled:false})
    g.put(p,skirt,m.panel,origin,0,2.091,1,1,1,0xd9dde0)
    for(let u=0;u<run;u+=w/divisions){
      const height=(1-u/run)*h+.09
      g.box(p,m.metal,origin+s*u,height/2,2.157,.014,height,.005,seam)
    }
    const chord=run*(1-(seamY-.11)/h)
    g.box(p,m.metal,origin+s*chord/2,seamY,2.157,chord,.015,.005,seam)
    g.rod(p,m.metal,[origin,h+.105,2.135],[origin+s*run,.105,2.135],.036,0x797a76)
    for(let i=0;i<steps;i++) {
      const a=origin+s*(i+.5)*step, y=rise*(steps-i)
      g.box(p,m.panel,a,y/2,1.05,step,y,2.08,0xd0d3d5)
      g.box(p,m.concrete,a,y,1.04,step+.012,.048,2.092,0xb3a092)
      for(const f of [-.25,.25])g.box(p,m.metal,a+s*step*f,y+.454-rise*f,2.05,.022,1,.022,white)
    }
    for (const y of [.2,.87,1.04]) g.rod(p,m.chrome,[origin,h+y,2.05],[origin+s*run,y,2.05],.033,white)
  }
}

function membrane() {
  const geo=new T.PlaneGeometry(1,1,18,14)
  geo.rotateX(-Math.PI/2)
  const a=geo.attributes.position
  for(let i=0;i<a.count;i++){
    const x=Math.abs(a.getX(i)*2),z=Math.abs(a.getZ(i)*2)
    const sag=(1-x*x)*z*z + (1-z*z)*x*x
    a.setY(i,1.54*Math.pow(Math.max(0,1-Math.sqrt(x*x+z*z)*.76),2.12)-.15*sag)
  }
  geo.computeVertexNormals()
  return geo
}

function canopy(g, p, geo, fabric, w, y) {
  const m=g.m
  g.put(p,geo,fabric,0,y,.01,w,1,6)
  g.rod(p,m.metal,[0,y+.2,0],[0,y+1.96,0],.035,white)
  g.box(p,m.enamel,0,y+1.48,0,.31,.1,.31,0xe3e1d4)
  for(const t of [-.415,-.255,0,.255,.415])g.rod(p,m.metal,[t*w,y-.133,2.975],[0,y+1.37,0],.026,0xd1c5af)
  for (const side of [-1,1]) {
    const x=side*w*.5
    g.rod(p,m.enamel,[x,y,-2.985],[x,y,2.985],.081,white)
    g.rod(p,m.enamel,[x,y-.88,-2.985],[x,y-.191,2.985],.056,white)
    g.rod(p,m.enamel,[x,y,-2.985],[0,y+1.09,0],.051,white)
    g.rod(p,m.enamel,[x,y,2.985],[0,y+1.09,0],.051,white)
    for(let j=0;j<10;j++){
      const z=-2.985+j*.597
      g.rod(p,m.trim,[x,y,z],[x,y-.87+j*.071,z+.2985],.035,white)
      g.rod(p,m.trim,[x,y-.87+j*.071,z+.2985],[x,y,z+.597],.035,white)
    }
  }
  for (const [dy,z] of [[0,2.985],[-.16,2.985],[-.36,1.9],[-.32,-1.1],[-1,1.9]]) {
    g.rod(p,m.enamel,[-w/2,y+dy,z],[w/2,y+dy,z],.052,white)
  }
  for(let i=0;i<14;i++){
    const a=-w/2+w*i/14
    g.rod(p,m.trim,[a,y-1,1.9],[a+w/28,y-.35,1.9],.032,white)
    g.rod(p,m.trim,[a+w/28,y-.35,1.9],[a+w/14,y-1,1.9],.032,white)
  }
}

// The hinge sits beyond the inner mullion so the leaf can fold against the glass.
function standEntry(g,b,x,pitch,service) {
  const m=g.m, dark=0x364449, width=pitch-.07, hinge=-.63
  const head=g.part(b,'wall',x,3.02,-.31,pitch,.94,.62)
  g.box(head,m.metal,x,3.02,-.267,pitch,.94,.21,0x5b7071)
  g.box(head,m.pane,x,3.056,-.117,pitch-.049,.903,.061,0xb9cbe3)
  if(!service)g.box(head,m.metal,x,3.04,-.054,.047,.9,.116,0x4a5052)
  g.box(head,m.enamel,x,2.56,-.29,pitch,.05,.61,dark)
  for(const s of [-1,1])g.box(head,m.enamel,x+s*pitch/2,1.35,-.29,.07,2.46,.61,dark)
  const depth=(service?.26:.462)+.04
  const step=g.part(b,'slab',x,.101,.04-depth/2,pitch,.158,depth)
  g.box(step,m.concrete,x,.101,.04-depth/2,pitch,.158,depth,0xd2cfc6)
  const door=new Door(g,x,hinge,width,service?'快递站门':'看台宿舍门','inward')
  door.open=true
  const sides=service?[1]:[-1,1], w=width/sides.length
  for(const side of sides){
    const leaf=door.leaf(side), u=x+side*(width-w)/2, handle=u-side*(w/2-.112)
    g.box(leaf,m.pane,u,1.38,hinge,w-.079,2.24,.024,0xbfdde0)
    for(const s of [-1,1]){
      g.box(leaf,m.panel,u+s*(w/2-.026),1.37,hinge,.05,2.35,.072,dark)
      g.box(leaf,m.brushed,handle,1.35,hinge+s*.08,.033,.61,.031,white)
    }
    for(const y of [1.1,1.6])g.box(leaf,m.brushed,handle,y,hinge,.027,.027,.162,white)
    for(const y of [.25,2.493])g.box(leaf,m.panel,u,y,hinge,w,.103,.071,dark)
    g.box(leaf,m.enamel,u,1.12,hinge,w,.082,.035,0x137a80)
  }
}

function stand(g) {
  const building=g.site.building('运动场看台 · 背侧宿舍'), m=g.m
  const geo=membrane(), fabric=paint({side:T.DoubleSide,roughness:.71,color:0xfffae9,
    normalMap:m.textures['stucco-normal'],normalScale:new T.Vector2(.09,.09)})
  const banner=canvasMap(1600,96,(c,w,h)=>{
    c.fillStyle='#170f1a'; c.fillRect(0,0,w,h)
    c.fillStyle='#ff4648'; c.textAlign='center'; c.font='bold 70px "Microsoft YaHei"'
    c.fillText('邢 台 市 追 光 高 级 中 学',800,73)
  })
  const mainPanel=canvasMap(1600,464,(c,w,h)=>{
    const bg=c.createLinearGradient(0,0,w,h)
    for(const [a,t] of [[0,'#85051b'],[.5,'#cc2030'],[1,'#8a0817']])bg.addColorStop(a,t)
    c.fillStyle=bg; c.fillRect(0,0,w,h)
    c.strokeStyle='#ffc36832'
    c.lineWidth=2
    for(let i=0;i<11;i++){
      c.beginPath();c.moveTo(-10,300+i*9);c.bezierCurveTo(450,520+i*10,1120,218+i*13,1610,320+i*8);c.stroke()
    }
    c.fillStyle='#ffe6ac';c.textAlign='center';c.font='bold 144px "Microsoft YaHei"'
    c.fillText('胸怀祖国　超越自我',800,272)
    c.fillStyle='#13052936'
    for(let y=0;y<h;y+=5)c.fillRect(0,y,w,1)
  })
  const lit=map=>paint({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.82,roughness:.74})
  const translucent=paint({color:0xb9cfce,roughness:.39,metalness:.089,emissive:0x394344})
  const privacy=paint({roughness:.275,emissive:0x6a8582,emissiveIntensity:.54})
  const panels=[]
  // The outermost end wall meets the back of the sign, as seen from the courts.
  const depth=passageEdges.west-g.x
  const span=(119.4-11.7)/14
  const offset=j=>j*span+Math.sign(j)*(11.7-span)/2
  const landings=new Map([[-6,3.1],[0,11.6],[6,4.35]])
  const tierDepths=[.36,.36,.36,.36,.56], tierRise=.21
  const topRise=tierDepths.length*tierRise
  for(let j=-7;j<=7;j++) {
    const a=offset(j), w=j?span:11.7
    const bay=g.offset(a,0)
    const wall=bay.part(building,'wall',0,1.96,-.17,w,3.92,.38)
    bay.box(wall,m.stucco,0,1.96,-.16,w,3.92,.36,ochre)
    for(let u=1.4;u<w;u+=1.4)bay.box(wall,m.panel,u-w/2,1.96,.026,.013,3.92,.01,0xb69470)
    bay.box(wall,m.plain,0,2.57,.024,w,.016,.01,0xa78669)
    bay.box(wall,m.plain,0,.21,.034,w,.23,.078,0xc8ae95)
    const upper=bay.part(building,'wall',0,5.43,-3.05,w,2.94,.31,1)
    bay.box(upper,m.stucco,0,5.43,-3.068,w,2.94,.256,ochre)
    for(let u=1.4;u<w;u+=1.4)bay.box(upper,m.panel,u-w/2,5.43,-2.934,.014,2.94,.01,0xc9a988)
    bay.box(upper,m.panel,0,5.36,-2.93,w,.018,.016,0xc9a988)
    for (const x of [-w/4,w/4]) {
      for (const [p,y,z] of [[wall,2.53,.038],[upper,5.95,-2.923]]) {
        bay.box(p,m.enamel,x,y,z,1.04,.47,.06,white)
        bay.box(p,m.metal,x,y,z+.033,.94,.37,.032,0x728290)
        bay.box(p,m.plain,x,y,z+.064,.045,.4,.02,white)
      }
    }
    if (Math.abs(j)>=2 && Math.abs(j)<=5) {
      conditioner(bay,wall,0,2.41,.03,true)
      bay.box(wall,m.trim,.81,3.08,.063,.071,1.67,.06,white)
    }
    // The terrace ends at the second-storey wall, outside the offices.
    const floor=bay.part(building,'slab',0,3.91,-1.45,w,.21,3.26,1)
    bay.box(floor,m.concrete,0,3.91,-1.45,w,.21,3.26,0xb4aca0)

    if(!j){
      bay.box(floor,m.plain,0,deckHeight-.012,-1.468,w,.032,2.936,stageColor)
      for(const s of [-1,1]){
        const sx=s*(w/2-.03)
        bay.box(floor,m.panel,sx,deckHeight+topRise/2,-1.92,.053,topRise,2,0xaf674e)
        bay.box(floor,m.chrome,sx,deckHeight+topRise+.017,-1.92,.064,.05,2.01,white)
      }
    }else{
      // Keep the front aisle open and allow more standing room against the back wall.
      let edge=-.92
      for(const [k,stepD] of tierDepths.entries()){
        const y=deckHeight+(k+1)*tierRise,z=edge-stepD/2
        const bodyHeight=y-deckHeight-.024
        bay.box(floor,m.cement,0,deckHeight+bodyHeight/2,z,w,bodyHeight,stepD,0x965349)
        bay.box(floor,m.cement,0,y-.013,z,w,.026,stepD+.008,0xba715b)
        bay.box(floor,m.trim,0,y-.014,edge+.006,w,.026,.008,0xd29777)
        edge-=stepD
      }
    }
    // Only the landing opens onto the aisle. The outside handrail remains continuous.
    const gap=landings.get(j)
    for(const [lo,hi] of gap?[[-w/2,-gap/2],[gap/2,w/2]]:[[-w/2,w/2]]){
      for(let x=lo;x<hi;x+=.154)bay.box(floor,m.metal,x,4.55,.014,.022,1.1,.022,white)
      for(const y of [4.14,4.9,5.096])bay.box(floor,m.metal,(lo+hi)/2,y,.014,hi-lo,.046,.046,white)
    }
    // The ledge connects the recessed facade to the wall behind the seating.
    const ledge=bay.part(building,'slab',0,6.93,-3.82,w,.24,1.97,2)
    bay.box(ledge,m.stucco,0,6.93,-3.82,w,.24,1.97,ochre)
    bay.box(ledge,m.lining,0,6.867,-4.11,w,.184,1.84)
    const front=bay.part(building,'wall',0,8.78,-4.77,w,3.92,.48,2)
    bay.box(front,m.stucco,0,8.78,-4.77,w,3.92,.42,red)
    if(j===0) {
      bay.box(front,m.metal,0,8.685,-4.30,10.54,3.35,.51,0x37404b)
      bay.box(front,m.panel,0,8.435,-4.025,10.42,2.78,.043,0x181922)
      bay.box(front,m.panel,0,10.083,-4.025,10.42,.475,.043,0x23232d)
      bay.face(front,lit(mainPanel),0,8.435,-3.997,10.36,2.74)
      bay.face(front,lit(banner),0,10.083,-3.997,10.36,.45)
      bay.box(front,m.metal,0,9.832,-3.994,10.48,.032,.024,0xa5aab4)
    }else{
      for(const u of (j%2?[-.42,-.23,.17,.36]:[-.39,.04,.32]))conditioner(bay,front,u*w,7.43,-4.43)
    }
    // Only the east side projects beyond the membrane. Keep the risers and canopy fixed.
    const glass=bay.offset(0,5.837-depth)
    for (let k=0;k<3;k++) {
      const h=3.49, service=j===7 && k===0
      // V0 reverse view and the rainy passage: dark, narrow panes and banded transoms.
      const panes=j===0?10:8, spacing=w/panes
      const dorm=!k && Math.abs(schoolZ-bay.z)<w/2
      const entry=service?1.5*spacing:schoolZ-bay.z
      const slot=service||dorm?Math.floor((entry+w/2)/spacing):-1
      // Two equal leaves share the outer jambs, with no post in the opening.
      const doorPitch=dorm?2*spacing-.07:spacing
      const left=entry-doorPitch/2,right=entry+doorPitch/2
      const spans=slot<0?[[-w/2,w]]:[[-w/2,left+w/2],[right,w/2-right]]
      let rear
      for(const [start,width] of spans){
        const x=start+width/2
        rear=glass.part(building,'wall',x,k*h+h/2,-5.596,width,h,.482,k)
        glass.box(rear,m.metal,x,k*h+h/2,-5.57,width,h,.21,0x5b7071)
        if(!k)glass.box(rear,m.metal,x,.91,-5.786,width,.056,.081,0x4d525a)
        glass.box(rear,m.panel,x,k*h+.226,-5.73,width,.452,.14,k===1?0x8f412c:k===0?0x555960:0x43494e)
      }
      for(let i=0;i<panes;i++) {
        if(i===slot)continue
        const start=slot>=0 && i===slot+1?right:i*spacing-w/2
        const end=i===slot-1?left:(i+1)*spacing-w/2
        const x=(start+end)/2,pitch=end-start
        // WX1 and video 02 show opaque skirting, privacy panels and a clear top light.
        const lower=k?.451:.909
        // The inside face follows the same mullions on all three floors.
        if(j!==7 || service){
          const dark=0x343a3d
          glass.box(rear,m.panel,x,k*h+(.18+lower)/2,-5.416,pitch,lower-.18,.047,dark)
          glass.box(rear,privacy,x,k*h+(lower+2.586)/2,-5.416,pitch,2.586-lower,.047,i%4===1?0x589b8d:i%3?0xe4efed:0xbcd3d9)
          glass.box(rear,privacy,x,k*h+3.031,-5.416,pitch,.89,.047,0xe7f1f0)
          glass.box(rear,m.enamel,x-pitch/2,k*h+1.83,-5.361,.053,3.34,.089,dark)
          for(const y of [lower,2.59])glass.box(rear,m.enamel,x,k*h+y,-5.365,pitch,.059,.08,dark)
        }
        glass.box(rear,translucent,x,k*h+(lower+2.586)/2,-5.72,pitch-.043,2.586-lower,.066,i%3?0xe6f2f3:0xfcf9ec)
        glass.box(rear,m.pane,x,k*h+3.056,-5.72,pitch-.049,.903,.061,0xb9cbe3)
        glass.box(rear,m.metal,x-pitch/2,k*h+h/2,-5.783,.047,h,.116,0x4a5052)
        if(!k)glass.box(rear,m.panel,x,.658,-5.746,pitch-.041,.513,.053,0x555960)
      }
      glass.box(rear,m.metal,0,k*h+2.59,-5.791,w,.064,.087,0x596162)
      const back=glass.offset(0,-5.837,Math.PI)
      back.rod(rear,m.enamel,[w/2-.092,k*h,0],[w/2-.092,(k+1)*h,0],.059,0xe3e0d8)
      for(const y of [.355,1.934])back.box(rear,m.metal,w/2-.092,k*h+y,.024,.153,.054,.15,0x858882)
      if(k===1 && j>=-4) {
        const text=['胸怀祖国　超越自我','自信　自律　自强','立德树人　为国育才'][(j+6)%3]
        back.box(rear,m.panel,0,h+.226,0,w-.25,.436,.034,0xb95128)
        back.label(rear,text,0,h+.224,.024,Math.min(w-1.7,5.56),.267,0xffddb0)
      }
      if(slot>=0){
        standEntry(back,building,-entry,doorPitch,service)
        if(service)admissions(back,building,w,depth)
      }else if(k===0 && j>=-3) {
        for(const x of [-spacing*2.5,spacing*.5]){
          const width=spacing*.76
          back.box(rear,m.trim,x,1.683,0,width,1.21,.034,0xc75b26)
          back.box(rear,m.trim,x,2.09,.02,width*.87,.056,.01,0xffdea6)
          for(let n=0;n<7;n++)back.box(rear,m.trim,x,1.935-n*.097,.022,width*(n===6?.49:.77),.013,.01,0xf3bc83)
        }
      }
      if(k===2){
        const d=depth-4.479+.048
        bay.box(rear,m.concrete,0,10.55,-4.479-d/2,w,.21,d,0x96999b)
        glass.box(rear,m.metal,0,10.634,-5.851,w,.114,.089,0x596162)
      }
      if(Math.abs(j)===7){
        const x=Math.sign(j)*(w/2-.12)
        const end=bay.part(building,'wall',x,k*h+h/2,-depth/2,.24,h,depth,k)
        if(j>0){
          bay.box(end,m.panel,x,k*h+h/2,-depth/2,.24,h,depth,0x8493a2)
          for(let u=.37;u<depth;u+=.96)bay.box(end,m.panel,x+.122,k*h+h/2,-u,.016,h,.018,0x475964)
          bay.box(end,m.metal,x+.122,(k+1)*h-.081,-depth/2,.021,.038,depth,0x526778)
        }else bay.box(end,m.stucco,x,k*h+h/2,-depth/2,.24,h,depth,k===2?red:ochre)
      }
    }
    const y=j?10.77:11.42
    const roof=bay.part(building,'roof',0,y,-2.5,w,1.28,6,3)
    canopy(bay.offset(0,-2.5),roof,geo,fabric,w,y)
    // Enclose the exposed end of each rear truss inside the third-floor setback.
    for(const s of [-1,1])bay.box(roof,m.lining,s*(w/2-.105),10.16,-5.30,.21,.684,.606)
    bay.box(roof,m.panel,0,10.57,-4.34,w,.44,1.58,0x85645c)
    if(j===0)bay.box(roof,m.panel,0,11.01,-4.27,w,.8,1.26,0x646b7c)
    panels.push(front)
  }
  for (const [title,start,step] of [['为国家培养栋梁之才',-53,5.33],['逢一必争的决心　勇于争先的霸气',8.3,3.49]]) {
    Array.from(title).forEach((char,i)=>{
      if (char==='　') return
      const x=start+step*i
      const panel=panels.find(p=>p.bounds.min.z<=x+g.z && p.bounds.max.z>=x+g.z)
      g.letter(panel,char,x,8.52,-4.482,1.01,white)
    })
  }
  for(const [j,w] of landings)stairs(g,building,offset(j),w,j===0)
  standFloors(g,building,depth,span,schoolZ)
  return building
}

function flagpole(g,building) {
  const m=g.m
  const pole=g.part(building,'wall',0,7.56,0,1.04,14.96,.84)
  g.box(pole,m.metal,0,.12,0,1.04,.076,.84,0x657070)
  for(const x of [-.48,.48])for(const z of [-.38,.38]){
    g.rod(pole,m.metal,[x,.15,z],[0,.32,0],.025,0x596463)
  }
  g.rod(pole,m.chrome,[0,.15,0],[0,14.8,0],.05,white)
  g.ball(pole,m.metal,0,14.92,0,.122,0xffd675)
  const flag=new T.PlaneGeometry(3.15,2.08,48,18).translate(1.575,0,.07)
  g.put(pole,flag,m.flag,0,13.54,0,1,1,1)
}

export function field(site) {
  const g=site.at(centre.x+westShift,centre.z,-Math.PI/2)
  g.face(null,rubber(g.m),0,.064,0,140,70,white,horizontal)
  g.face(null,turf(g.m),-.015,.082,.075,...grass,white,horizontal)
  g.surface(0,.064,0,139.4,65)
  g.surface(-.015,.082,.075,...grass)
  sportsEquipment(g)
  const stands=stand(g.offset(.8,-33.59))
  // In front of the central stage, between the touchline (20.4) and track (22.6).
  flagpole(g.offset(0,-21.05),stands)
  const mesh=net(.087,0x193429,true)
  // Leave the gap in the inner mesh opposite the west gate.
  for(const end of [-69,63]){
    const start=Math.sign(end)*1.81
    fence(g.offset((end+start)/2,33.12),mesh,Math.abs(end-start),2.43,Math.round(Math.abs(end-start)/3))
  }
  // Local +Z points west. Shift the entire north fence and poster wall together.
  const north=g.offset(0,2)
  for(const dir of [-1,1]) {
    if(dir<0)fence(north.offset(-71,-.25,Math.PI/2),mesh,65.9,2.43,22)
    else {
      // Leave an open pair of hinged mesh panels at the end of the running track.
      fence(site.at(-51.7+westShift,68.69),mesh,57,2.43,19)
      fence(site.at(-16.2+westShift,68.69),mesh,6,2.43,2)
      for(const x of [-23.2,-19.2])fence(site.at(x+westShift,69.67,Math.PI/2),mesh,1.96,2.38,1)
    }
    for(let i=0;i<122;i++)g.box(null,g.m.trim,i*.61-37,.067,dir*22.14,.28,.004,.044,0x55352f)
  }
  const banner=north.offset(-71.4,-1,Math.PI/2)
  for(let i=0;i<10;i++){
    const trim=i===9?.30:0, x=i*6.5-29.25-trim/2
    banner.box(null,g.m.enamel,x,3.73,0,6.51-trim,7.31,.28,0xbc4230)
    banner.face(null,g.m.posters[3+i%8],x,3.97,.15,2.81,5.54)
  }
}
