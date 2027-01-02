import * as T from 'three'
import { canvasMap, paint } from './materials.js'

// Ordinary single desk and stool. The seat faces the desk from local +X.
export function schoolDesk(g,b,x,z,rand,notebook){
  const m=g.m, white=0xf7f6ef, grey=0x9c9d9c
  const p=g.part(b,'fixture',x+.191,.605,z,.817,.85,.558)
  g.shade(p,x+.197,.185,z,1.151,.734)
  const top=rand()>.37?0xffebc4:0xf3d693
  g.box(p,m.wood,x,.963,z,.417,.049,.558,top)
  g.box(p,m.enamel,x,.818,z,.36,.23,.52,0xb7b6aa)
  g.box(p,m.trim,x+.183,.837,z,.011,.138,.467,0x575952)
  g.box(p,m.plain,x+.191,.808,z,.017,.062,.424,0xe3deca)
  // All desks share the same small red enamel tag.
  g.box(p,m.enamel,x-.182,.856,z,.008,.049,.123,0xa13725)
  for(const s of [-1,1]){
    const dz=z+s*.217
    g.box(p,m.panel,x,.555,dz,.036,.742,.047,grey)
    g.box(p,m.metal,x,.218,dz,.39,.049,.058,0x667378)
    for(const t of [-1,1])g.box(p,m.panel,x+.434+t*.141,.411,z+s*.136,.034,.429,.036,grey)
    g.box(p,m.metal,x+.434,.316,z+s*.136,.299,.026,.025,0x69706c)
    g.box(p,m.metal,x+.434+s*.141,.289,z,.026,.023,.273,0x69706c)
  }
  g.box(p,m.wood,x+.434,.641,z,.363,.046,.367,top)
  if(notebook){
    g.box(p,m.plain,x+.048,.999,z-.081,.263,.018,.312,0xf9f6e7)
    for(let k=-5;k<=5;k++)g.box(p,m.trim,x+.048+k*.018,1.009,z-.084,.0017,.002,.268,0xb5b9bc)
    g.rod(p,m.panel,[x-.06,1.018,z-.196],[x+.067,1.018,z-.118],.006,0x42658f)
    return
  }
  if(rand()<.62) {
    g.box(p,m.trim,x-.029,1.008,z,.32,.04,.239,white)
    g.box(p,m.plain,x-.029,1.03,z,.328,.008,.246,rand()>.42?0x4e919d:0xa45748)
  }
}

export function conditioner(g, part, x, y, z, paired = false) {
  const m = g.m, n = paired ? 2 : 1
  g.box(part,m.panel,x,y,z+.29,.87*n,.604,.38,0xe2e0d8)
  g.box(part,m.metal,x,y-.34,z+.25,.91*n,.056,.55,0x899198)
  for (let j=0;j<n;j++) {
    const a = x+(j-(n-1)/2)*.87
    g.face(part,m.fan,a-.121,y,z+.486,.51,.51)
    g.box(part,m.enamel,a+.24,y+.12,z+.493,.187,.051,.018,0x526a81)
  }
  if (paired) {
    for (const dy of [-.19,.19]) g.box(part,m.metal,x,y+dy,z+.545,1.84,.034,.042,0x959da3)
    for (const dx of [-.89,0,.89]) g.box(part,m.metal,x+dx,y,z+.545,.041,.71,.042,0x959da3)
  }
}

export function net(spacing, color, diagonal=false) {
  const map=canvasMap(256,256,g=>{
    g.strokeStyle = 'white'
    g.lineWidth = diagonal ? 2.1 : 2.65
    g.beginPath()
    for(let x=-256;x<=512;x+=32) {
      g.moveTo(x,0)
      g.lineTo(diagonal?x+256:x,256)
      g.moveTo(0,x)
      g.lineTo(256,diagonal?x-256:x)
    }
    g.stroke()
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  const mat=paint({map,color,side:T.DoubleSide,transparent:true,depthWrite:false},false)
  mat.forceSinglePass = true
  mat.onBeforeCompile = shader=>{
    shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', `
      #include <uv_vertex>
      vMapUv *= vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz)) / ${(spacing*8).toFixed(4)};
    `)
  }
  mat.customProgramCacheKey = () => 'net'+spacing
  return mat
}

export function fence(g, material, length, height, count) {
  const width = length/count
  for(let i=0;i<=count;i++){
    const x=i*width-length/2
    g.box(null,g.m.enamel,x,height/2,0,.075,height+.06,.075,0x22433c)
    if (i===count) continue
    g.face(null,material,x+width/2,height/2,0,width,height-.1)
    for (const y of [.055,height-.05]) g.box(null,g.m.enamel,x+width/2,y,0,width,.06,.051,0x194239)
  }
}
