import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { canvasMap, paint } from './materials.js'
import { sequence } from './structure.js'

// A twig atlas assembled from individual cut-out leaves, never aligned to the camera.
function twig(leaf, seed) {
  const rand=sequence(seed)
  return canvasMap(512,512,g=>{
    for(let j=0;j<7;j++) {
      const direction=(j-3)*.37+(rand()-.5)*.27
      const len=420-Math.abs(j-3)*50+rand()*45
      g.save()
      g.translate(253,485)
      g.rotate(direction)
      g.strokeStyle='#675c35'
      g.lineWidth=3.5
      g.beginPath()
      g.moveTo(0,0)
      g.quadraticCurveTo(-18,-len*.49,0,-len)
      g.stroke()
      for(let i=0;i<15;i++){
        g.save()
        const t=(i+1)/16
        g.translate(-8*Math.sin(t*Math.PI),-len*t)
        g.rotate((i%2===1?1:-1)*(.58+.93*rand()))
        const h=44+45*rand(),j=Math.floor(rand()*5)
        g.drawImage(leaf,j*110,9,106,254,-h*.28,-h,h*.58,h)
        g.restore()
      }
      g.restore()
    }
  })
}

function foliage(centers,rand,bush,count=bush?14:11) {
  const positions=[],normals=[],colors=[],uv=[],indices=[]
  const back=new T.Vector3(0,1,0)
  for(const end of centers) {
    for(let j=0;j<count;j++){
      const heading=rand()*Math.PI*2
      const spread=rand()*(bush?.45:.9)
      const origin=end.clone().add(new T.Vector3(Math.cos(heading)*spread,rand()-.66,Math.sin(heading)*spread))
      const width=1.02+rand()*.84
      const angle=new T.Euler((rand()-.5)*3,heading,(rand()-.5)*2.8,'YXZ')
      const normal=new T.Vector3(0,0,1).applyEuler(angle)
      if(normal.y<0)normal.multiplyScalar(-1)
      normal.lerp(back,.46).normalize()
      const offset=positions.length/3
      const tint=(.7+rand()*.69)*(bush?.84:.57+origin.y*.064)
      for (const [x,y,z] of [[-.5,0,0],[.5,0,0],[.5,1,0],[-.5,1,0],[0,.55,.21]]) {
        const v=new T.Vector3(x*width,(y-.24)*width,z*width).applyEuler(angle).add(origin)
        positions.push(v.x,v.y,v.z)
        normals.push(normal.x,normal.y,normal.z)
        colors.push(tint*(.75+y*.41),tint*(1.03+y*.52),tint*(.72+y*.3))
        uv.push(x+.5,y)
      }
      for(let k=0;k<4;k++)indices.push(offset+k,offset+(k+1)%4,offset+4)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
  return geo
}

function branching(seed,lean) {
  const rand=sequence(seed), wood=[], tips=[]
  const up=new T.Vector3(0,1,0)
  function branch(a,b,r,taper) {
    const delta=b.clone().sub(a)
    const stem=new T.CylinderGeometry(taper,r,delta.length(),7,1,true)
    stem.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,delta.normalize()))
    stem.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2)
    wood.push(stem)
    return b
  }
  const joint=branch(new T.Vector3(0,-.15,0),new T.Vector3(lean,2.45,.1),.234,.16)
  for(let j=0;j<7;j++) {
    const theta=j*2.4+rand()
    const r=.88+rand()*.76
    const base=new T.Vector3(Math.sin(theta)*r+lean,3.42+rand()*1.19,Math.cos(theta)*r)
    branch(joint,base,.12,.079)
    for(let k=0;k<4;k++) {
      const a=theta+(rand()-.5)*2.94
      const offset=rand()*1.74
      const tip=base.clone().add(new T.Vector3(Math.sin(a)*offset,.25+rand()*2.26,Math.cos(a)*offset))
      branch(base,tip,.069,.023)
      tips.push(tip)
    }
  }
  tips.push(new T.Vector3(lean,6.3,.16))
  return {wood:mergeGeometries(wood),leaves:foliage(tips,rand,false)}
}

export function plants(site) {
  const g=site.at(), rand=site.random
  const bark=paint({map:site.m.textures.bark,bumpMap:site.m.textures.bark,bumpScale:.19,roughness:.94})
  const branches=[branching(71,.27),branching(102,-.14),branching(331,.05)]
  const shrubs=foliage([new T.Vector3(0,.44,0),new T.Vector3(.54,.55,.21),new T.Vector3(-.18,.93,-.29)],rand,true)
  const leaves=[101,124].map(s=>{
    const mat=paint({map:twig(site.m.textures.leaves.image,s),alphaTest:.32,side:T.DoubleSide,vertexColors:true,roughness:.89})
    mat.alphaToCoverage=true
    mat.onBeforeCompile=shader=>{
      shader.uniforms.wind=site.m.wind
      shader.vertexShader='uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
        float gust=sin(wind*1.64-p.x*.49-p.z*.4);
        float tip=sin(wind*3.8+p.y*1.4-p.x*1.6);
        transformed.xz+=uv.y*vec2(.034*gust+.015*tip,.014*gust);
      `)
      shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
        #include <normal_fragment_begin>
        normal *= faceDirection;
      `).replace('#include <opaque_fragment>',`
        #if NUM_DIR_LIGHTS > 0
          float backlit=max(0.,-dot(normal,directionalLights[0].direction));
          outgoingLight+=diffuseColor.rgb*vec3(.23,.32,.085)*backlit;
        #endif
        #include <opaque_fragment>
      `)
    }
    return mat
  })
  const shadow=paint({transparent:true,depthWrite:false,map:canvasMap(64,64,g=>{
    const grad=g.createRadialGradient(32,32,1,32,32,32)
    grad.addColorStop(0,'rgba(22,18,10,.77)')
    grad.addColorStop(.45,'rgba(29,25,17,.29)')
    grad.addColorStop(1,'rgba(20,20,15,0)')
    g.fillStyle=grad
    g.fillRect(0,0,64,64)
  })},false)
  const distant=sequence(702)
  const sites=Array.from({length:24},(_,i)=>{
    const a=i*2.4, h=distant()*3.51
    const r=Math.sqrt(Math.max(0,1-((h-1.51)/2.1)**2))*(1.1+distant()*.71)
    return new T.Vector3(Math.cos(a)*r,h+1.22,Math.sin(a)*r)
  })
  const clusters=foliage(sites,distant,false,3)
  const clipped=sequence(8317)
  const tips=Array.from({length:56},(_,i)=>{
    const y=2*(i+.5)/56-1, r=Math.sqrt(1-y*y), a=i*2.4
    return new T.Vector3(Math.sin(a)*r,y,Math.cos(a)*r).multiplyScalar(2.15+clipped()*.38)
  })
  const crown=foliage(tips,clipped,true,5)
  const core=new T.IcosahedronGeometry(1,2)
  const flat=new T.Euler(-Math.PI/2,0,0)
  return {
    topiary(x,y,z,r) {
      const turn=new T.Euler(0,clipped()*6.28,0)
      const h=r*(.88+clipped()*.18), s=r*.31
      g.rod(null,bark,[x,y-.04,z],[x,y+.28,z],.057,0x70563e)
      g.put(null,core,site.m.trim,x,y+h,z,r*.72,h*.74,r*.72,0x223c1b,turn)
      g.put(null,crown,leaves[0],x,y+h,z,s,h*.31,s,0x99bf87,turn)
    },
    grove(x,z,size) {
      const h=size*.482
      const yaw=new T.Euler(0,distant()*6.28,0)
      const tint=new T.Color().setRGB(.74+distant()*.47,.82+distant()*.27,.74+distant()*.41)
      g.box(null,site.m.trim,x,size*.74,z,.35,size*1.52,.35,0x665141)
      g.put(null,clusters,leaves[1],x,.72*size,z,h,h*1.18,h,tint,yaw)
    },
    tree(x,z,size=1,spread=1,urban=false) {
      const y=site.height(x,z)
      const shape=branches[Math.floor(rand()*3)]
      const w=size*spread
      const yaw=new T.Euler(0,rand()*6.28,0)
      const tint=new T.Color().setRGB(.87+rand()*.4,.89+rand()*.34,.8+rand()*.3)
      g.put(null,shape.wood,bark,x,y,z,w,size,w,0xf2ece1,yaw)
      g.put(null,shape.leaves,leaves[Math.floor(rand()*2)],x,y,z,w,size,w,tint,yaw)
      if (urban) {
        g.box(null,site.m.concrete,x,.058,z,1.42,.145,1.42,0x685745)
        for(const s of [-1,1]){
          g.box(null,site.m.concrete,x+s*.72,.098,z,.11,.19,1.55,0xc1bfb6)
          g.box(null,site.m.concrete,x,.098,z+s*.72,1.34,.19,.11,0xc1bfb6)
        }
      }
      g.face(null,shadow,x,y+(urban?.142:.092),z,3*w,3*w,0xffffff,flat)
    },
    hedge(x,z,dx,dz,count,h=.51) {
      for(let i=0;i<count;i++) {
        const size=h*(.91+rand()*.24)
        const a=x+i*dx, b=z+i*dz
        g.put(null,shrubs,leaves[i%2],a,size*.35,b,size,size,size,0xc7e47d,new T.Euler(0,rand()*6.28,0))
        g.face(null,shadow,a,.105,b,2.3*size,2.3*size,0xffffff,flat)
      }
    }
  }
}


// Each square of grass shares a tuft mesh. Blade tips vary in height, lean and colour.
export function grass(g,x,z,w,d) {
  const rand=sequence(827)
  const vertices=[], normals=[], colors=[], indices=[]
  for(let i=0;i<523;i++){
    const a=rand()*Math.PI*2, u=rand()-.5, v=rand()-.5
    const h=.051+rand()*.104, r=.00165+rand()*.0021
    const cos=Math.cos(a),sin=Math.sin(a)
    const k=i*5, tilt=h*rand()*.88
    const hue=.61+rand()*.65
    for(const [offset,t] of [[-1,0],[1,0],[-.64,.59],[.64,.59],[0,1]]){
      vertices.push(u+offset*r*cos+tilt*t*t*sin,h*t,v+offset*r*sin-tilt*t*t*cos)
      normals.push(sin*.33,.932,-cos*.33)
      const lum=(.26+t*.94)*hue
      colors.push(.208*lum,.328*lum,.032*lum)
    }
    indices.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)
  }
  const geo=new T.BufferGeometry()
  for(const [name,data] of [['position',vertices],['normal',normals],['color',colors]]) {
    geo.setAttribute(name,new T.Float32BufferAttribute(data,3))
  }
  geo.setIndex(indices)
  const mat=paint({vertexColors:true,side:T.DoubleSide,roughness:1},false)
  mat.onBeforeCompile=shader=>{
    shader.uniforms.wind=g.m.wind
    shader.vertexShader='uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
      float wave=sin(wind*2.36-p.x*1.25-p.z*.64);
      transformed.xz+=position.y*position.y*vec2(wave,.42*wave+.38*sin(p.z*5.+wind*3.));
      transformed.y*=1.-smoothstep(8.,14.9,distance(p,cameraPosition));
    `)
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\nnormal *= faceDirection;')
  }
  const group=g.offset(x,z)
  for(let i=0;i<w;i++)for(let j=0;j<d;j++){
    group.detail={name:'grass'+Math.floor(i/13)+'/'+Math.floor(j/10),range:15}
    const yaw=new T.Euler(0,Math.floor(rand()*4)*Math.PI/2,0)
    const green=new T.Color().setRGB(.76+rand()*.37,.87+rand()*.17,.81+rand()*.37)
    group.put(null,geo,mat,i-w/2+.5,.086,j-d/2+.5,1,.72+rand()*.68,1,green,yaw)
  }
}
