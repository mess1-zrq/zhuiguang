import * as T from 'three'
import { canvasMap, paint } from './materials.js'
import { sequence } from './structure.js'

const yellow=0xe8b626, black=0x232322

function pavers(){
  const rand=sequence(959)
  const map=canvasMap(1024,1024,(c,w,h)=>{
    c.fillStyle='#908780';c.fillRect(0,0,w,h)
    for(let i=0;i<16;i++)for(let j=0;j<16;j++){
      const x=i*64,y=j*64
      c.fillStyle=(i+j)%2?'#a17c72':'#a29e91'
      c.fillRect(x+1,y+1,62,62)
      c.fillStyle='rgba(72,64,52,'+(rand()*.24)+')';c.fillRect(x+1,y+1,62,62)
      c.fillStyle='#fff4df47';c.fillRect(x+1,y+1,62,1)
      c.fillStyle='#30292750';c.fillRect(x+1,y+62,62,1)
    }
    for(let i=0;i<85000;i++){
      c.fillStyle=i%2?'#f8efd426':'#372c2b25';c.fillRect(rand()*w,rand()*h,2,2)
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  const mat=paint({map,bumpMap:map,bumpScale:.15,roughness:.9})
  mat.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vMapUv=vBumpMapUv=(instanceMatrix*vec4(position,1.)).xz/3.84;
    `)
  }
  return mat
}

function barricade(g){
  const m=g.m
  for(const s of [-1,1]){
    const z=s*.324
    g.rod(null,m.enamel,[-1.67,.21,z],[1.67,.21,z],.028,yellow)
    for(const x of [-1.37,1.37]){
      g.rod(null,m.panel,[x,.167,z-.027],[x,.167,z+.027],.088,black)
      g.rod(null,m.chrome,[x,.167,z-.034],[x,.167,z+.034],.036,0xaaaaaa)
    }
    for(const x of [-1.6,-.8,0,.8,1.6]){
      const dx=x===0?0:-Math.sign(x)*.4
      const p=t=>[x+t*dx,.21+.97*t,z*(1-t)]
      g.rod(null,m.enamel,p(0),p(1),.025,yellow)
      g.rod(null,m.trim,p(.28),p(.54),.026,black)
    }
  }
  g.rod(null,m.enamel,[-1.68,1.18,0],[1.68,1.18,0],.031,yellow)
  for(let i=-1;i<=1;i++)for(const z of [0,-.324,.324]){
    const h=z?.21:1.18
    g.rod(null,m.trim,[i*1.26-.143,h,z],[i*1.26+.143,h,z],.032,black)
  }
}

export function westKerb(g,wallX,gateZ){
  const f=g.offset(wallX,gateZ,-Math.PI/2),m=g.m,brick=pavers()
  function strip(from,to,depth,mat,tint){
    f.box(null,mat,(from+to)/2,.022,.18+depth/2,to-from,.096,depth,tint)
    f.box(null,m.cement,(from+to)/2,.024,.222+depth,to-from,.096,.084,0xafa99f)
  }
  strip(3.72,70,1.92,brick)
  strip(-3.72,3.72,2.2,m.cement,0x834e47)
  f.box(null,m.cement,0,.022,.09,6.4,.096,.18,0x834e47)
  strip(-46.68,-3.72,5.36,brick)
  strip(-71,-46.68,5.36,m.cement,0xb3aca1)
  for(let x=8.7;x<68;x+=3.65){
    for(let k=0;k<5;k++)f.rod(null,m.enamel,[x,.07+k*.086,1.846],[x,.158+k*.086,1.846],.064,k%2?yellow:black)
    f.shade(null,x,.073,1.846,.34,.34)
  }
  for(const x of [-12.35,6.1])barricade(f.offset(x,.776))
  const relay=f.offset(-9.74,.45)
  for(const x of [-.14,.14])relay.rod(null,m.panel,[x,.07,0],[x,6.1,0],.076,black)
  relay.rod(null,m.cement,[-.38,.07,.47],[.12,3.23,.04],.047,0xc3bcb2)
  relay.box(null,m.panel,0,3.55,0,.68,.081,.216,0x4d4a41)
  const ring=new T.TorusGeometry(.171,.011,5,40)
  relay.put(null,ring,m.trim,-.014,2.52,.094,1,1.58,1,black)
  relay.put(null,ring,m.trim,.104,2.47,.139,1,1.91,1,black,.36)
  for(let i=0;i<=16;i++){
    const x=-3.95-i*2.65
    f.box(null,m.trim,x,.073,2.9,.086,.004,5.14,0xe7e3d6)
  }
  const pole=f.offset(-48.3,.63)
  pole.rod(null,m.cement,[0,.071,0],[0,8.7,0],.148,0xaca99d)
  pole.rod(null,m.trim,[0,1.17,0],[0,1.51,0],.15,0xebe8df)
}
