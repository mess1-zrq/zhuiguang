import * as T from 'three'
import { canvasMap, paint } from './materials.js'
import { passageEdges } from './facades.js'

export function floodlights(site) {
  const m=site.m, steel=0x435260
  const lens=paint({color:0xf5eee0,roughness:.34,emissive:0xe2f2ff,emissiveIntensity:0},false)
  const glow=canvasMap(128,128,c=>{
    const gradient=c.createRadialGradient(64,64,0,64,64,64)
    gradient.addColorStop(0,'#effaff')
    gradient.addColorStop(.24,'#c4e5ff92')
    gradient.addColorStop(.57,'#92caff32')
    gradient.addColorStop(1,'#80bfff00')
    c.fillStyle=gradient
    c.fillRect(0,0,128,128)
  })
  const halo=new T.SpriteMaterial({map:glow,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false})
  const lights=new T.Group()
  lights.visible=false
  site.scene.add(lights)
  site.floodlights=night=>{
    lights.visible=night
    lens.emissiveIntensity=night?9:0
  }

  // The housing, lens and beam share the same downward tilt and optical axis.
  function aim({x,z},y,dx,dz,spot,depth,size) {
    const yaw=Math.atan2(dx,dz)
    const head=site.at(x,z,yaw)
    const tilt=Math.atan2(y,Math.hypot(dx,dz))
    head.base.makeRotationFromEuler(new T.Euler(tilt,yaw,0,'YXZ')).setPosition(x,y,z)
    spot.position.set(0,0,depth).applyMatrix4(head.base)
    spot.target.position.set(x+dx,0,z+dz)
    const sprite=new T.Sprite(halo)
    sprite.position.copy(spot.position)
    sprite.scale.set(size,size*.8,1)
    lights.add(spot,spot.target,sprite)
    return head
  }

  function wall(x,y,z,yaw,dx,dz,spot) {
    const g=site.at(x,z,yaw)
    g.box(null,m.metal,0,y,.025,.32,.42,.068,steel)
    g.box(null,m.metal,0,y,.26,.105,.11,.46,steel)
    g.box(null,m.metal,0,y,.46,.86,.085,.08,steel)
    for(const s of [-1,1]){
      for(const t of [-1,1])g.rod(null,m.metal,[s*.11,y+t*.15,.052],[s*.11,y+t*.15,.08],.023,0xbec6cd)
      g.box(null,m.metal,s*.4,y,.59,.054,.106,.32,steel)
      g.rod(null,m.metal,[s*.34,y,.72],[s*.452,y,.72],.065,0x8996a2)
    }
    const pivot=g.offset(0,.72)
    const head=aim(pivot,y,dx,dz,spot,.16,4.8)
    head.box(null,m.panel,0,0,0,.75,.52,.18,0x293342)
    for(let i=-4;i<=4;i++)head.box(null,m.metal,i*.073,0,-.12,.022,.42,.085,steel)
    head.box(null,m.metal,0,0,.095,.72,.49,.045,0x808d9b)
    head.box(null,lens,0,0,.122,.636,.405,.022)
    head.box(null,m.metal,0,.269,.065,.778,.036,.33,steel)
  }

  const white=0xe3f2ff, west=passageEdges.west
  // Shorter, overlapping beams cover the main walk from the gate to the library.
  for(const z of [-57.977,-41.629,-28.167,-12.781,.97,14.304,23.921,38.345,55.654])
    wall(west,7.2,z,Math.PI/2,3.2,0,new T.SpotLight(white,78,21,1.24,.82,1.12))
  // East-facing lights line up with the gaps across the dormitory passage.
  for(const z of [-45.476,-15.666,26.805])
    wall(west,7.2,z,Math.PI/2,15,0,new T.SpotLight(white,94,48,.84,.85,.62))
  // Keep the pool close to the entrance of the narrow gap beside the office.
  wall(west,7.2,50.846,Math.PI/2,6,0,new T.SpotLight(white,88,16,.71,.78,1))
  // From the library eaves along the path between Mingzhi and the notice boards.
  wall(west,6.83,-71.25,Math.PI/2,8,0,new T.SpotLight(white,33,36,1.07,.86,.35))
  // Mingzhi north wall, angled between the two toilet entrances.
  wall(20.6,7.55,-68.86,Math.PI,2.8,-15,new T.SpotLight(white,85,32,.93,.78,.66))

  // Each existing six-lamp bank uses one broad beam across the track and infield.
  return (g,h)=>{
    const spot=new T.SpotLight(white,55,102,1.21,.76,.45)
    const head=aim(g,h+.31,-47-g.x,g.z>0?-6:-.4*g.z,spot,.39,12)
    g.rod(null,m.metal,[0,h-.12,0],[0,h+.31,0],.086,steel)
    head.box(null,m.metal,0,0,0,.16,.74,.16,steel)
    for(const y of [-.31,.31]){
      head.box(null,m.metal,0,y,0,2.61,.129,.17,0x284748)
      for(let i=-1;i<=1;i++){
        head.box(null,m.panel,i*.8,y,.16,.66,.5,.259,steel)
        head.box(null,lens,i*.8,y,.319,.57,.4,.062)
      }
    }
  }
}
