import * as T from 'three'
import { canvasMap, paint } from './materials.js'
import { sequence } from './structure.js'

// Straight joints continue across the wall returns, doorway and separate screen.
export function courtyardTiles() {
  const rand=sequence(5621)
  const map=canvasMap(960,640,c=>{
    c.fillStyle='#dccdc0'
    c.fillRect(0,0,960,640)
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const x=i*120,y=j*80,v=Math.round(111+rand()*17)
      c.fillStyle='#997065'
      c.fillRect(x+2,y+2,116,76)
      c.fillStyle='rgb('+v+','+(v-38)+','+(v-40)+')'
      c.fillRect(x+3,y+3,115,75)
      c.fillStyle='#3f241d55'
      c.fillRect(x+4,y+76,114,2)
    }
    for(let i=0;i<24000;i++){
      c.fillStyle=rand()<.5?'#f0c0ac13':'#220e0913'
      c.fillRect(rand()*960,rand()*640,rand()*5+1,rand()*3+1)
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  // The pale grout is recessed, with a more matte surface than the glazed face.
  const mat=paint({map,bumpMap:map,bumpScale:-.12,roughness:.34})
  mat.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vec3 p = (instanceMatrix * vec4(position,1.)).xyz;
      vec3 n = normalize(mat3(instanceMatrix)*normal);
      vMapUv = vec2(abs(n.x)>.7 ? p.z : p.x,p.y-.30)/vec2(2.4,1.6);
      vBumpMapUv = vMapUv;
    `)
    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor+=.49*smoothstep(.24,.54,texture2D(map,vMapUv).r);
    `)
  }
  return mat
}

// Only the colour and layout of the small notice are legible in the reference.
function notice() {
  const map=canvasMap(256,448,c=>{
    c.fillStyle='#b3d8cf'
    c.fillRect(0,0,256,448)
    c.fillStyle='#508976'
    c.fillRect(0,10,46,13)
    c.fillRect(204,10,52,13)
    c.fillRect(0,433,256,15)
    c.fillStyle='#577b7c'
    c.fillRect(81,37,94,6)
    const rand=sequence(923)
    for(let y=64;y<418;y+=12)for(let x=y%72===64?36:16;x<236;x+=8){
      if(rand()>.08)c.fillRect(x,y,6,rand()*3+2)
    }
  })
  return paint({map,roughness:.7},false)
}

const binBody=new T.CylinderGeometry(.45,.36,.95,4,1,false,Math.PI/4)
function wheeledBin(g,b) {
  const m=g.m,green=0x42665a
  const p=g.part(b,'wall',0,.56,0,.65,1.12,.65)
  g.put(p,binBody,m.plain,0,.555,0,1,1,1,green)
  for(const x of [-.288,.288]){
    g.rod(p,m.trim,[x-.033,.1,-.20],[x+.033,.1,-.20],.10,0x262a29)
    g.rod(p,m.panel,[x,.1,-.20],[x*1.13,.1,-.20],.039,0x61706a)
    g.box(p,m.plain,x,1.086,-.278,.053,.084,.165,green)
  }
  g.box(p,m.plain,0,1.011,0,.687,.056,.668,green)
  g.box(p,m.enamel,0,1.067,.015,.679,.063,.658,0x90aba0)
  g.box(p,m.plain,0,1.109,0,.571,.046,.489,0xa8bdb1)
  g.box(p,m.trim,0,1.052,.348,.187,.044,.044,0x627c70)
  g.shade(p,0,.021,0,1.12,1.18)
}

// Folded iron trough on a welded frame. Both facades use the same local axes.
function washTrough(g,b) {
  const m=g.m,iron=0x737b80,sheet=0xb6bcbf,edge=0xd2d6d6
  const p=g.part(b,'fixture',0,.627,.315,3.08,1.226,.63)
  const box=(x,y,z,w,h,d,color)=>g.box(p,m.panel,x,y,z,w,h,d,color)
  const pipe=(a,b,r,color=edge)=>g.rod(p,m.metal,a,b,r,color)
  // Open basin, turned lip and square-tube legs.
  box(0,.606,.33,3.06,.018,.55,0x919b9f)
  for(const z of [.06,.60]){
    box(0,.719,z,3.06,.23,.016,sheet)
    box(0,.837,z,3.08,.026,.043,edge)
    box(0,.577,z,3.04,.04,.04,iron)
    for(const x of [-1.46,0,1.46]){
      box(x,.291,z,.04,.548,.04,iron)
      box(x,.023,z,.082,.018,.072,0x555c5f)
    }
  }
  for(const x of [-1.46,0,1.46])box(x,.536,.33,.04,.043,.57,iron)
  for(const x of [-1.52,1.52]){
    box(x,.719,.33,.016,.23,.524,sheet)
    box(x,.837,.33,.039,.026,.497,edge)
  }
  pipe([1.29,.014,.33],[1.29,.604,.33],.037,iron)
  pipe([1.29,.555,.33],[1.29,.619,.33],.065)
  pipe([1.29,.619,.33],[1.29,.621,.33],.049,0x292d2e)
  for(const x of [1.26,1.28,1.30,1.32])box(x,.623,.33,.006,.004,.081,iron)
  g.shade(p,0,.02,.33,3.8,1.08)

  // Exposed supply with wall clips and four plain T-handle bib taps.
  pipe([-1.44,1.101,.069],[1.44,1.101,.069],.026,sheet)
  pipe([-1.44,1.101,0],[-1.44,1.101,.069],.026,sheet)
  for(const x of [-1.44,0,1.44]){
    box(x,1.101,.03,.039,.084,.06,iron)
    pipe([x-.024,1.101,.069],[x+.024,1.101,.069],.034,iron)
  }
  for(const x of [-1.14,-.38,.38,1.14]){
    pipe([x-.043,1.101,.069],[x+.043,1.101,.069],.036)
    pipe([x,1.101,.069],[x,1.101,.296],.023)
    pipe([x,1.063,.206],[x,1.152,.206],.038)
    pipe([x,1.152,.206],[x,1.208,.206],.014,iron)
    pipe([x-.071,1.208,.206],[x+.071,1.208,.206],.015)
    pipe([x,1.10,.282],[x,1.035,.326],.022)
    pipe([x,1.046,.32],[x,1.006,.32],.024)
    pipe([x,1.006,.32],[x,1.004,.32],.017,0x252d30)
  }
}

function sheetRoof(g,b,w,d,joined) {
  const m=g.m,fascia=0x535c65,sheet=0x83878b
  // The sheet ends at the shared flashing where the two roof runs meet.
  const left=joined?.27:-.25, span=w+.25-left, mid=left+span/2
  const slope=new T.Euler(.025,0,0),rise=(d+.5)*.025
  const y=b.plan.h+rise/2-.04
  const p=g.part(b,'roof',mid,y-.04,-d/2,span,.22+rise,d+.5)
  g.box(p,m.plain,w/2,y-.17,-d/2,w-.025,.35,d-.025,fascia,slope)
  g.box(p,m.ceiling,w/2,y-.348,-d/2,w-.48,.008,d-.48,0xffffff,slope)
  g.box(p,m.panel,mid,y,-d/2,span,.052,d+.5,sheet,slope)
  for(let x=left+.07;x<left+span;x+=.213){
    g.box(p,m.panel,x,y+.040,-d/2,.042,.033,d+.51,sheet,slope)
  }
  for(const x of [left,left+span])g.box(p,m.panel,x,y-.021,-d/2,.043,.16,d+.54,fascia,slope)
  if(joined)g.box(p,m.panel,.126,y+.069,-d/2,.36,.052,d+.55,fascia,slope)
  for(const z of [.25,-d-.25]){
    const top=y+.057-.025*(z+d/2)
    g.box(p,m.panel,mid,top-.09,z,span+.04,.18,.05,fascia)
    g.box(p,m.metal,mid,top,z,span+.054,.019,.067,0x98a0a5)
  }
}

export function restroom(frame,b,tile) {
  const {id,w,d}=b.plan,female=id==='N6'
  const g=female?frame.offset(-w/2,-d/2,-Math.PI/2):frame.offset(-w/2,d/2)
  const m=g.m,width=female?d:w,depth=female?w:d
  // Continue the west wall of N6 north through the 3.70 m roof overlap.
  const overlap=3.70,faceEnd=female?width:width-overlap
  const projection=1.81
  const entries=female?[projection+.05+1.44,width-1.44]:[1.59,faceEnd-1.44]
  const half=1.16,lintel=2.54
  const slab=g.part(b,'slab',width/2,.05,-depth/2,width,.10,depth)
  g.box(slab,m.floorTile,width/2,.05,-depth/2,width,.10,depth)
  function wall(x,z,wide,deep,h=3.40){
    const p=g.part(b,'wall',x,h/2,z,wide,h,deep)
    g.box(p,m.concrete,x,.15,z,wide,.30,deep,0xb4b1ab)
    g.box(p,tile,x,(h+.30)/2,z,wide,h-.30,deep,0xffffff)
    return p
  }
  wall(width/2,.12-depth,width,.24)
  if(female){
    wall(width-.12,-depth/2,.24,depth-.48)
    wall(.12,.24-(overlap+depth)/2,.24,depth-overlap)
  }else{
    wall(.12,-depth/2,.24,depth-.48)
    for(const x of [faceEnd+.12,width-.12])wall(x,.12-depth/2,.24,depth-.24)
  }
  const facade=(from,to)=>wall((from+to)/2,-.12,to-from,.24)
  facade(0,entries[0]-half)
  const middle=facade(entries[0]+half,entries[1]-half)
  facade(entries[1]+half,faceEnd)
  for(const entry of entries){
    const top=g.part(b,'wall',entry,(3.40+lintel)/2,-.12,2*half,3.40-lintel,.24)
    g.box(top,tile,entry,(3.40+lintel)/2,-.12,2*half,3.40-lintel,.24,0xffffff)
    for(const x of [entry-half,entry+half])g.box(top,m.panel,x,1.32,-.12,.062,2.44,.263,0x31373b)
    g.box(top,m.panel,entry,lintel,-.12,2.38,.056,.265,0x31373b)
    const panel=Math.min(entry,width-1.59)
    const inner=g.part(b,'wall',panel,1.70,-1.98,3.02,3.4,.16)
    g.box(inner,m.plain,panel,1.70,-1.98,3.02,3.4,.16,0x42494a)
    g.box(inner,m.trim,panel,1.12,-1.887,3.02,.028,.035,0x707472)

    // Both pairs face inward along their own facade.
    const open=entry===entries[0]?1:-1
    // Keep the men's sign on the part visible past the women's return.
    const eastDoor=!female&&open<0,extra=eastDoor?projection:0
    const center=entry-.24*open-extra/2,sign=center-extra/2
    const screen=wall(center,1.68,2.4+extra,.26,2.90)
    g.box(screen,m.concrete,center,2.91,1.68,2.43+extra,.029,.29,0xd3bcb0)
    // The men's east screen terminates directly against the N6 facade.
    if(!eastDoor){
      const sideX=center-1.07*open,run=1.554
      const side=wall(sideX,.775,.26,run,2.90)
      g.box(side,m.concrete,sideX,2.91,.775,.29,.029,run,0xd3bcb0)
    }
    g.face(screen,tile,sign-.05*open,2.20,1.813,1.80,.80,0xf5c9c2)
    g.label(screen,female?'女':'男',sign+.32*open,1.59,1.82,.545,.52,0xf6eee1,'bold 96px "Microsoft YaHei",sans-serif')
  }
  const board=female?entries[1]-2.82:entries[0]+2.82
  g.box(middle,m.panel,board,1.91,.028,.627,1.133,.047,0x586c63)
  g.face(middle,m.restroomNotice??=notice(),board,1.91,.054,.598,1.097,0xffffff)
  wheeledBin(g.offset(board,.49),b)
  washTrough(g.offset(board+(female?-3.02:2.20),0),b)
  sheetRoof(g,b,width,depth,female)
}
