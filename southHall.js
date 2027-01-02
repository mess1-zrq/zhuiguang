import { CatmullRomCurve3, Euler, MeshBasicMaterial, TorusGeometry, TubeGeometry, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { canvasMap, paint } from './materials.js'
import { corridorWidth, sequence } from './structure.js'

export function southPanel(m){
  if(m.southPanel)return m.southPanel
  const mat=paint({color:0xf3f5f7,roughness:.295,emissive:0x494b50,envMapIntensity:.52},false)
  // Full-height panels. Register the reveals across door heads and the adjoining wall.
  mat.onBeforeCompile=shader=>{
    const varying='varying float panelU;\n'
    shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec4 wallPt=instanceMatrix*vec4(position,1.);
      panelU=abs(instanceMatrix[0].x)>abs(instanceMatrix[0].z)?wallPt.x:wallPt.z;
    `)
    shader.fragmentShader=varying+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float px=max(fwidth(panelU),.0001);
      float seam=abs(fract(panelU/1.22+.5)-.5)*1.22;
      float joint=clamp((.0016+.5*px-seam)/px,0.,min(1.,.0032/px));
      diffuseColor.rgb*=1.-.35*joint;
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=mix(roughnessFactor,.83,joint);
    `)
  }
  return m.southPanel=mat
}

function exitSign(){
  const map=canvasMap(512,200,c=>{
    c.fillStyle='#101a1b';c.fillRect(0,0,512,200)
    c.fillStyle=c.strokeStyle='#42ff7b'
    c.font='bold 78px "Microsoft YaHei",sans-serif'
    c.fillText('安全出口',24,101)
    c.font='bold 49px Arial'
    c.fillText('EXIT',122,166)
    c.lineWidth=15
    c.beginPath();c.moveTo(360,100);c.lineTo(476,100)
    c.moveTo(428,50);c.lineTo(478,100);c.lineTo(428,150);c.stroke()
  })
  const mat=new MeshBasicMaterial({map,toneMapped:false})
  mat.userData.cast=false
  return mat
}

function ceiling(g,b){
  const {w,h}=b.plan,m=g.m,y=h-.285,span=w-.36,pitch=corridorWidth/5
  const p=g.part(b,'fixture',0,y+.046,0,span,.092,corridorWidth)
  g.box(p,m.ceiling,0,y+.046,0,span,.092,corridorWidth,0xe9e8e5)
  for(let i=-24;i<24;i++)g.box(p,m.trim,(i+.5)*span/49,y-.004,0,.009,.009,corridorWidth,0x868d96)
  for(const n of [-2.5,-1.5,-.5,.5,1.5,2.5]){
    g.box(p,m.trim,0,y-.006,n*(pitch-.003),span,.012,.019,0x737b81)
    g.box(p,m.enamel,0,y-.013,n*(pitch-.003),span,.004,.01,0xc5cacf)
  }
  for(let i=-18;i<=18;i+=6){
    const x=i*span/49
    g.box(p,m.trim,x,y-.012,0,.651,.025,.395,0x5b6063)
    g.box(p,m.enamel,x,y-.026,0,.638,.015,.382,0xe0e2dd)
    g.box(p,m.lit,x,y-.035,0,.6,.01,.343)
  }
}

const soft=new RoundedBoxGeometry(1,1,1,1,.3)
const handle=new TorusGeometry(.05,.009,4,10,Math.PI)
const strap=new Euler(-Math.PI/2,0,Math.PI/2,'ZXY')
const zip=new TubeGeometry(new CatmullRomCurve3([
  [-.165,.15],[-.165,.32],[-.136,.419],[-.064,.46],
  [.064,.46],[.136,.419],[.165,.32],[.165,.15]
].map(([x,y])=>new Vector3(x,y,0))),18,.006,4)
const colors=[
  [0x17191e,0x303337],[0x242733,0x161a24],[0x242128,0x403944],[0x17242e,0x344859],
  [0xa4a8b1,0x666b7d],[0xd7a29f,0xf4d6ca],[0xe8e1dc,0xa297be],[0x315562,0x203b44],
  [0xc14771,0x7b324f],[0xa49283,0x5f5047]
]

function backpack(g,b,rand,reversed){
  const m=g.m,[body,trim]=colors[rand()<.55?0:1+Math.floor(rand()*9)]
  const p=g.part(b,'fixture',0,.23,.017,.34,.46,.29)
  g.shade(p,0,.004,.02,.57,.47)
  g.put(p,soft,m.linen,0,.23,0,.33,.46,.21,body)
  g.put(p,soft,m.linen,0,.14,.113,.285,.248,.117,rand()<.55?body:trim)
  g.put(p,handle,m.trim,0,.45,-.041,1,1,1,trim)
  g.put(p,zip,m.trim,0,0,.025,1,1,1,trim)
  if(reversed)for(const s of [-1,1]){
    g.put(p,handle,m.trim,s*.082,.24,-.072,2.95,1.3,2.5,trim,strap)
    g.box(p,m.trim,s*.082,.145,-.127,.055,.018,.016,0x25272d)
  }
  const pull=rand()<.5?1:-1
  g.box(p,m.enamel,.144*pull,.386,.039,.012,.057,.006,0xc8cbcb,-pull*.35)
  g.box(p,m.trim,0,.185,.172,.213,.012,.005,trim)
  g.box(p,m.enamel,.082*pull,.167,.178,.011,.04,.005,0xbfc5c7,pull*.22)
  if(rand()<.55)g.box(p,m.trim,0,.325,.106,.079,.031,.006,0xccc5ad)
  else for(const s of [-1,1])g.box(p,m.trim,s*.09,.105,.171,.025,.129,.008,trim)
  if(rand()<.4){
    g.rod(p,m.trim,[-.165,.09,0],[-.165,.235,0],.034,0xc1ced6)
    g.rod(p,m.trim,[-.165,.235,0],[-.165,.26,0],.027,rand()<.5?0xe9b337:0x6695af)
    g.put(p,soft,m.linen,-.156,.099,0,.095,.153,.125,trim)
  }
}

function books(g,b,rand){
  const m=g.m,p=g.part(b,'fixture',0,.08,0,.29,.16,.22)
  g.shade(p,0,.004,0,.45,.37)
  const covers=[0x94b4c6,0xe4c797,0x8d9a8b,0xc7856f,0xbab4ca]
  for(let i=0;i<5;i++){
    const book=g.offset(rand()*.034-.017,0,(rand()-.5)*.42),y=i*.031
    book.detail=g.detail
    book.box(p,m.trim,0,y+.015,0,.275,.029,.203,0xf5eddd)
    book.box(p,m.trim,0,y+.03,0,.281,.002,.21,covers[i])
    book.box(p,m.trim,0,y+.0155,-.102,.281,.031,.005,covers[i])
    if(i===4)book.box(p,m.trim,.053,y+.032,0,.049,.002,.126,0xf2eddf)
  }
}

export function southHall(floor,b){
  const {w,h}=b.plan,level=floor.level,m=floor.m,rand=sequence(17421+level)
  const detail={name:'D hall '+level,range:18,floorY:level*h}
  ceiling(floor,b)
  m.southExit??=exitSign()
  for(const side of [-1,1]){
    const wall=floor.offset(0,side*corridorWidth/2,side>0?Math.PI:0)
    wall.detail=detail
    // Facing either wall these arrows point towards a stair, clear of the doors.
    for(const x of level<2?[-10.48,2.32]:[-3*w/8,0]){
      const p=wall.part(b,'fixture',x,.89,.019,.419,.177,.036)
      wall.box(p,m.panel,x,.89,.019,.419,.177,.036,0x858c90)
      wall.face(p,m.southExit,x,.89,.038,.398,.156)
    }
    if(level>=2)continue
    for(const center of [-3*w/8,0,3*w/8])for(const s of [-1,1]){
      for(let i=0;i<5;i++){
        const front=i===4,x=center+s*(front?.78+rand()*.45:.375+i*.404)
        const z=front?.557:.224+rand()*.02,turn=rand()-.5
        const reversed=!front&&turn<-.24
        const g=wall.offset(x,z,reversed?Math.PI+turn*.32:turn*(front?1.12:.5))
        g.detail=detail
        g.base.elements[13]+=.18
        if(front&&rand()<.56)books(g,b,rand)
        else{
          g.base.scale(new Vector3(.91+rand()*.1,.88+rand()*.24,.92+rand()*.1))
          backpack(g,b,rand,reversed)
        }
      }
    }
  }
}
