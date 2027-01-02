import * as T from 'three'
import { Door } from './doors.js'
import { squatToilet } from './standAmenities.js'
import { mingzhiBedding } from './mingzhiBedding.js'
import { pillowTowel } from './pillowTowel.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { canvasMap, fabric, paint } from './materials.js'
import { finish } from './finishes.js'

const wood=0x723c2d, milk=0xf9f7f1, grey=0xc2c1bb, silver=0xb9c2c6, metal=0x989b99
const soft=new RoundedBoxGeometry(1,1,1,1,.1)
const folded=new RoundedBoxGeometry(1,1,1,2,.219)
const pillow=new RoundedBoxGeometry(1,1,1,2,.337)
const basin=new T.LatheGeometry([[0,.01],[.14,.01],[.188,.14],[.19,.157],[.179,.16],[.13,.028],[0,.028]].map(v=>new T.Vector2(...v)),24)
const mug=new T.CylinderGeometry(.042,.033,.103,12)
const body=new T.CylinderGeometry(.175,.175,1,18)
const turns=[0,Math.PI/2,Math.PI,-Math.PI/2].map(y=>new T.Euler(0,y,0))
const cloth=[0x9bc2ea,0xefece1,0xf1cbc8,0x92b9ad,0xc5d1ee]
const luggage=[0x314362,0x886779,0x4b505d,0x595450,0x857982,0x77858d]

function surfaces(m) {
  if(m.stripes)return
  const map=canvasMap(384,512,c=>{
    const colors=['#bad0e5','#8795b6','#dde1ec','#827ca3','#d7dceb','#f3c847','#e8eaf2','#99bfed','#c9def2','#817aa4','#d4daed']
    let x=0
    const spans=[36,36,54,32,53,13,30,41,36,21,32]
    spans.forEach((w,i)=>{
      c.fillStyle=colors[i];c.fillRect(x,0,w,512);x+=w
    })
    for(let u=0;u<384;u+=3){
      c.fillStyle='#34497a22';c.fillRect(u,0,1,512)
    }
    for(let v=0;v<512;v+=5){
      c.fillStyle='#ffffff18';c.fillRect(0,v,384,1)
    }
    c.fillStyle='#f4bd45';c.fillRect(0,0,11,512);c.fillRect(373,0,11,512)
    const shade=c.createLinearGradient(0,0,0,512)
    shade.addColorStop(0,'#0b1b4850');shade.addColorStop(.26,'#ffffff07')
    shade.addColorStop(.78,'#ffffff17');shade.addColorStop(1,'#10225066')
    c.fillStyle=shade;c.fillRect(0,0,384,512)
  })
  m.stripes=fabric({map,emissiveMap:map,emissive:0x444042})
  m.frosted=paint({color:0xb4d5d0,emissive:0x394c4d,roughness:.49,transparent:true,opacity:.81,depthWrite:false})
  m.roomPaint=m.lining
}

function shoes(g,p,x,y,z,color) {
  for(const s of [-1,1]){
    const a=x+s*.061
    g.put(p,soft,g.m.trim,a,y+.027,z,.106,.038,.264,milk)
    g.put(p,soft,g.m.plain,a,y+.073,z,.101,.076,.257,color)
    g.box(p,g.m.trim,a,y+.115,z+.054,.076,.006,.111,0x292b34)
  }
}

function southStripes(){
  const map=canvasMap(384,512,(c,w,h)=>{
    c.fillStyle='#93a7cb';c.fillRect(0,0,w,h)
    for(const x of [22,135,249,362]){
      c.fillStyle='#afdfeb';c.fillRect(x-11,0,22,h)
    }
    for(const x of [77,307]){
      c.fillStyle='#283976';c.fillRect(x-10,0,20,h)
    }
    c.fillStyle='#ffce16';c.fillRect(183,0,18,h)
    c.fillStyle='#29446d21'
    for(let x=0;x<w;x+=3)c.fillRect(x,0,1,h)
    c.fillStyle='#ffffff14'
    for(let y=0;y<h;y+=4)c.fillRect(0,y,w,1)
  })
  return fabric({map,emissiveMap:map,emissive:0x3c4252})
}

function underBunk(g,p,x,z,first){
  const m=g.m,s=Math.sign(x)
  if(first===3||first===9){
    for(const t of [-1,1]){
      g.box(p,m.panel,x,.369,z+t*.472,.751,.369,.777,0xbaa182)
      g.box(p,m.trim,x,.37,z+t*.472,.755,.371,.057,0x91795e)
    }
    return
  }
  const row=g.offset(x-s*.23,z,s<0?Math.PI/2:-Math.PI/2)
  row.detail=g.detail
  for(let j=0;j<4;j++)shoes(row,p,-.705+.284*j,.181,0,[milk,grey,0x273449,0xe7e5d8][j])
  row.put(p,basin,m.enamel,.602,.18,0,1.22,1.28,1.22,0x62b3ba)
  row.put(p,soft,m.linen,.602,.388,0,.29,.041,.442,0x9dcfc7)
}

function bunk(g,b,level,x,z,first,twelve) {
  const m=g.m,s=Math.sign(x),a=x-s*.461
  const green=b.plan.id==='A'||b.plan.id==='C'
  const blue=b.plan.id==='D',steel=green||blue
  const frame=green?0x397b50:blue?0x174a90:grey, finish=steel?m.enamel:m.panel
  const p=g.part(b,'fixture',x,1.389,z,1.026,2.418,2.008,level)
  g.shade(p,x,.19,z,1.48,2.44)
  for(const dx of [-.449,.449])for(const dz of [-.966,.966]){
    g.box(p,finish,x+dx,1.367,z+dz,.051,2.378,.051,steel?frame:metal)
    g.box(p,m.trim,x+dx,2.565,z+dz,.053,.019,.053,steel?frame:0x787b75)
  }
  for(let i=0;i<2;i++){
    // Frame 25 shows the red 7 tag on the upper rail in the ordinary sample.
    const y=.626+1.329*i,n=first+(twelve?i:1-i)
    g.box(p,finish,x,y,z,.934,.102,1.978,frame)
    g.box(p,m.plain,x,y-.056,z,.86,.019,1.872,0xbfb9a8)
    const end=blue||n%3===1?-1:1
    const checkered=green,head=z-end*(checkered?.751:.763)
    if(checkered)mingzhiBedding(g,p,x,y,z,end)
    else if(blue){
      g.put(p,soft,m.southStripes,x,y+.102,z,.868,.109,1.89)
      g.put(p,pillow,m.linen,x,y+.224,head,.667,.145,.36,0x3279d5)
      for(let j=0;j<3;j++)
        g.put(p,folded,m.southStripes,x,y+.203+j*.087,z-.664-j*.006,.641-j*.012,.093,.482)
    }else{
      g.put(p,soft,twelve&&n===10?m.linen:m.stripes,x,y+.102,z,.868,.109,1.89,twelve&&n===10?0x67a04c:0xffffff)
      g.put(p,pillow,m.linen,x,y+.224,head,.646,.145,.344,0x98bbe6)
      for(let j=0;j<3;j++){
        const t=z+end*(j===1?.682:.665)
        g.put(p,folded,m.stripes,x-s*.009*j,y+.205+j*.098,t,.735-j*.017,.103,.481)
        if(j<2)g.put(p,pillow,m.linen,x,y+.257+j*.098,t+end*(j?.197:-.202),.698,.099,.088,0xeeb235)
      }
    }
    pillowTowel(g,p,x,y,head,checkered)
    g.box(p,m.enamel,a-s*.016,y,z-.125,.019,.094,.132,0xc5211e)
    g.face(p,m.label(String(n)),a-s*.027,y,z-.125,.111,.084,0xffde68,turns[s>0?3:1])
    for(const dz of [-.96,.96])g.rod(p,finish,[x-.435,y+.322,z+dz],[x+.435,y+.322,z+dz],.017,frame)
  }
  // South is world +Z. The south row in A faces the opposite way.
  const south=Math.cos(g.yaw)>0?1:-1
  const ladder=blue?[-.92,-.5]:green?[south*.50,south*.92]:[-.31,.11]
  const railX=steel?a-s*.024:a
  for(const k of ladder){
    const u=z+k
    g.rod(p,finish,[railX,.213,u],[railX,2.424,u],.022,frame)
    g.ball(p,m.trim,railX,2.424,u,.023,frame)
  }
  for(let i=0;i<5;i++){
    const y=.486+i*.316
    g.rod(p,finish,[railX,y,z+ladder[0]],[railX,y,z+ladder[1]],.019,frame)
  }
  const guards=steel?(green&&south>0?[[-.96,.45]]:[[-.45,.96]]):[[-.96,-.342],[.14,.96]]
  for(const [u,v] of guards){
    g.rod(p,finish,[a,2.46,z+u+.022],[a,2.46,z+v-.022],.022,frame)
    const count=steel?4:2
    for(let j=0;j<=count;j++){
      const k=u+(v-u)*j/count
      g.rod(p,finish,[a,1.991,z+k],[a,2.445,z+k],.017,frame)
      g.ball(p,finish,a,2.449,z+k,.023,frame)
    }
  }
  if(blue)return underBunk(g,p,x,z,first)
  // Storage doors flank an open shoe slot under each lower bed.
  for(const t of [-1,1]){
    const c=z+t*.662
    g.box(p,m.panel,x,.383,c,.809,.372,.619,0xa9adaf)
    for(const j of [-1,1]){
      g.box(p,m.enamel,a+s*.038,.384,c+j*.154,.035,.346,.298,0xcccfc9)
      g.box(p,m.trim,a+s*.014,.409,c+j*.043,.017,.127,.032,0x606367)
      g.box(p,m.metal,a,.411,c+j*.043,.024,.107,.015,metal)
    }
    g.box(p,m.metal,a-s*.028,.355,c,.041,.057,.045,0xbf9a4d)
    g.face(p,m.label(String(first+(t>0?1:0))),a-s*.004,.382,c+t*.182,.102,.065,0xa22c27,turns[s>0?3:1])
  }
  for(let j=0;j<2;j++){
    const y=.212+j*.174
    g.box(p,m.panel,x,y,z,.82,.026,.69,grey)
    for(const dz of [-.17,.15])g.put(p,soft,m.trim,a+s*.232,y+.068,z+dz,.255,.103,.176,j?0x897788:0x444953)
  }
}

function cases(g,b,level,x,z,tall) {
  const m=g.m, w=tall?1.298:.775, n=tall?3:2
  const p=g.part(b,'fixture',x,1.26,z,w,n*.702,.49,level)
  for(const s of [-1,1])for(const t of [-1,1])g.box(p,m.brushed,x+s*w/2,.207+n*.351,z+t*.244,.031,n*.702,.031,silver)
  for(let j=0;j<=n;j++){
    const y=.221+j*.695
    for(let i=-2;i<=2;i++)g.box(p,m.brushed,x,y,z+i*.114,w,.033,.036,silver)
    if(j===n)continue
    const count=tall?5:j?1:3
    for(let i=0;i<count;i++){
      const dx=x+w*((i+.5)/count-.5)
      const c=!tall&&j?[0x815f91,0x383f69]:luggage[(i+5*j)%6],horizontal=!tall&&j
      for(let k=0;k<(horizontal?2:1);k++){
        const u=horizontal?.632:.22,h=horizontal?.216:.569,yy=y+h/2+.059+k*.229
        g.put(p,soft,m.panel,dx,yy,z,u,h,.398,horizontal?c[k]:c)
        for(const s of [-1,1]){
          g.ball(p,m.trim,dx+s*u*.37,yy-h/2-.018,z-.141,.031,0x292d36)
          g.box(p,m.metal,dx+s*u*.322,yy,z-.197,.016,h*.832,.009,0x82858a)
        }
        g.box(p,m.trim,dx,yy+h/2+.019,z,.131,.028,.058,0x383737)
        g.box(p,m.trim,dx,yy,z-.206,horizontal?.137:.047,horizontal?.042:.142,.03,0x383737)
        if(!horizontal)g.box(p,m.enamel,dx+.037,yy,z-.202,.008,h*.928,.009,0xb7bec4)
      }
    }
  }
}

function rack(g,b,level,x,z,wide,linen=false) {
  const m=g.m,n=wide?3:2,w=wide?1.447:1.069
  const p=g.part(b,'fixture',x,.884,z,w,1.34,.476,level)
  const finish=wide?silver:0x545966
  for(const dx of [-w/2,w/2])for(const dz of [-.226,.226])g.box(p,m.brushed,x+dx,.843,z+dz,.03,1.343,.032,finish)
  for(let j=0;j<5;j++){
    const y=.243+.298*j
    for(let k=-3;k<=3;k++)g.box(p,m.brushed,x,y,z+k*.072,w,.024,k%3?.018:.036,finish)
    for(let i=0;i<n;i++){
      const a=x+((i+.5)/n-.5)*w
      if(!wide&&j===4){
        g.box(p,m.enamel,a,y+.053,z,.455,.083,.339,0xedeae8)
        for(let u=-1;u<=1;u++){
          const x=a+.119*u,h=.132+.046*((i+u+1)%3)
          g.put(p,soft,m.enamel,x,y+.093+h/2,z,.084,h,.093,[0x5baaa1,milk,0xe6a1a3,0x4583b3][u+1+i])
          g.rod(p,m.enamel,[x,y+.093+h,z],[x,y+.131+h,z],.016,milk)
          g.box(p,m.enamel,x+.015,y+.13+h,z,.061,.016,.019,0x4c6888)
        }
        continue
      }
      if(linen&&j>=2){
        for(let k=0;k<3;k++)g.put(p,folded,m.linen,a,y+.056+k*.076,z,.43,.079,.378,
          [0x393943,milk,0xdedada,0x4c5563][(i+j+k)%4])
        continue
      }
      if(j<2){shoes(g,p,a,y+.013,z,luggage[(i+j)%6]);continue}
      const c=[0xc8e4e7,0x97bea7,0xf496ac,0xf1cddf,0x93b7e5,0xe8e6de][(j*2+i)%6]
      g.put(p,basin,m.enamel,a,y+.026,z,1,1,1,c)
      g.put(p,mug,m.enamel,a+.064,y+.134,z-.082,1,1,1,cloth[i])
      g.rod(p,m.trim,[a+.068,y+.179,z-.082],[a+.041,y+.291,z-.086],.008,milk)
      if(i===1||!wide){
        g.put(p,soft,m.linen,a,y+.2,z,.327,.054,.342,cloth[(j+i)%5])
        g.put(p,soft,m.linen,a,y+.135,z+.185,.327,.166,.042,cloth[(j+i)%5])
      }
    }
  }
}

function radiator(g,b,level,x,z) {
  const m=g.m,p=g.part(b,'fixture',x,.661,z,.667,.941,.151,level)
  for(let i=-4;i<=4;i++)g.put(p,soft,m.panel,x+i*.073,.659,z,.059,.859,.151,0xa8a7a4)
  for(const y of [.266,1.034])g.rod(p,m.brushed,[x-.367,y,z],[x+.367,y,z],.027,metal)
  g.rod(p,m.panel,[x+.352,.26,z],[x+.352,1.034,z],.024,metal)
}

function ac(g,p,x,y,z) {
  const m=g.m
  g.put(p,soft,m.enamel,x,y,z,1.074,.366,.249,milk)
  g.box(p,m.trim,x,y-.123,z+.12,.921,.056,.019,0x4e5d67)
  g.box(p,m.trim,x,y-.124,z+.139,.9,.035,.017,grey)
  g.box(p,m.trim,x-.371,y+.106,z+.126,.13,.032,.009,metal)
  g.rod(p,m.enamel,[x+.422,y,z-.016],[x+.422,y+.583,z-.016],.026,milk)
}

export function doorframe(g,p,x,z,w,glass) {
  const m=g.m,finish=m.doorWood
  for(const s of [-1,1])g.box(p,finish,x+s*w/2,1.331,z,.084,2.352,.186,wood)
  g.box(p,finish,x,2.482,z,w+.087,.095,.182,wood)
  if(glass){
    const leaf=new Door(g,x,z,w-.1,'卫浴门').leaf(-1)
    g.box(leaf,m.frosted,x,1.33,z,.941,2.115,.029)
    for(const s of [-1,1]){
      g.box(leaf,finish,x+s*.468,1.332,z,.057,2.228,.064,wood)
      g.box(leaf,finish,x,1.332+s*1.089,z,.975,.068,.062,wood)
    }
    g.box(leaf,finish,x,1.06,z,.97,.036,.064,wood)
    g.rod(leaf,m.metal,[x+.38,1.17,z-.11],[x+.38,1.17,z+.11],.022,silver)
  }
}

function pedestalBasin(g,p,x,z) {
  const m=g.m
  // The pedestal meets the underside of the bowl, below the drain.
  g.put(p,soft,m.enamel,x-.032,.5175,z,.236,.657,.204,milk)
  g.put(p,basin,m.enamel,x,.826,z,1.533,1.28,1.717,milk)
  g.rod(p,m.metal,[x,.861,z],[x,.865,z],.028,metal)
  g.put(p,soft,m.enamel,x-.219,1.012,z,.132,.026,.159,milk)
  const tap=x-.203
  g.rod(p,m.chrome,[tap,1.009,z],[tap,1.195,z],.016,silver)
  g.rod(p,m.chrome,[tap,1.195,z],[tap+.147,1.195,z],.016,silver)
  g.box(p,m.chrome,tap,1.224,z,.081,.013,.022,silver)
}

function twinBasins(g,b,x,mid) {
  const m=g.m,pipe=x-.109
  const p=g.part(b,'fixture',x+.032,.629,mid,.643,.93,1.57)
  for(const s of [-1,1]){
    const a=mid+s*.412
    pedestalBasin(g,p,x,a)
    g.rod(p,m.trim,[pipe,.759,a],[pipe,.474,a],.024,milk)
  }
  g.rod(p,m.trim,[pipe,.474,mid-.412],[pipe,.474,mid+.412],.027,milk)
  g.rod(p,m.trim,[pipe,.474,mid],[pipe,.181,mid],.041,milk)
  return p
}

// Three double bunks along one wall and two opposite, leaving the rear right for two WCs.
export function southBedroom(g,b,depth,half){
  const {level,m}=g,h=b.plan.h
  surfaces(m)
  m.southStripes??=southStripes()
  g.detail={name:'D bedroom '+level+' '+g.x+' '+g.z,range:10,floorY:level*h}
  for(const s of [-1,1])for(let i=0;i<(s<0?3:2);i++)
    bunk(g,b,level,s*(half-.54),(s<0?-1.12:-1.305)-2.025*i,(s<0?1:7)+2*i,false)
  // The suitcases fit between the first bed and the wall, clear of the opening door.
  const bags=g.part(b,'fixture',half-.615,.539,-.18,1.14,.72,.224)
  for(let i=0;i<3;i++){
    const x=half-.239-i*.376,c=[silver,0x31495c,0x276567][i],y=.88-i*.054
    g.put(bags,soft,m.enamel,x,(y+.19)/2,-.18,.36,y-.19,.22,c)
    for(let j=-2;j<=2;j++)g.box(bags,m.enamel,x+j*.052,(y+.19)/2,-.294,.015,y-.297,.013,c)
    g.box(bags,m.trim,x,y+.014,-.18,.166,.03,.049,0x272b35)
  }
  const wash=g.offset(-1.08,-depth+.31,-Math.PI/2)
  wash.detail=g.detail
  const p=twinBasins(wash,b,0,0)
  ac(g,p,-.48,h-.59,-depth+.15)
  const end=-depth+.105
  const heat=g.part(b,'fixture',.065,.57,end,.597,.58,.154)
  for(let i=-4;i<=4;i++)g.put(heat,soft,m.brushed,.065+i*.065,.57,end,.047,.58,.148,silver)
  for(const y of [.333,.809])g.rod(heat,m.brushed,[-.22,y,end],[.37,y,end],.027,metal)
  g.rod(heat,m.brushed,[.37,.18,end],[.37,h-.22,end],.025,metal)
  const y=h-.21
  g.box(p,m.ceiling,0,y+.04,-depth/2,2*half,.08,depth,0xf0f0ee)
  for(let i=-3;i<3;i++)g.box(p,m.trim,(i+.5)*half/3.5,y-.004,-depth/2,.009,.009,depth,silver)
  for(let i=1;i<13;i++)g.box(p,m.trim,0,y-.005,-depth*i/13,2*half,.01,.009,silver)
  for(const i of [2,6,10]){
    const z=-depth*(i+.5)/13
    g.box(p,m.enamel,0,y-.02,z,.556,.04,.55,milk)
    g.box(p,m.lit,0,y-.048,z,.512,.016,.508)
  }
}

export const washDepth=1.90
function balcony(g,b,level,h,wallOffset) {
  const m=g.m,mid=1.036
  // Only the fixtures on the recessed wall move. Keep the shower entry clear.
  const p=twinBasins(g,b,-1.647+Math.min(0,wallOffset),mid)
  rack(g,b,level,-.292,.267,true)
  for(const dx of [-.67,.267]){
    g.rod(p,m.metal,[dx,2.752,.218],[dx,2.752,1.836],.018,silver)
    for(const u of [.218,1.836])g.rod(p,m.metal,[dx,2.752,u],[dx,h-.137,u],.012,silver)
  }
  for(let i=0;i<6;i++){
    const u=.418+i*.226
    g.put(p,soft,m.linen,.272,2.41-i%2*.071,u,.061,.693+i%2*.141,.211,cloth[i%5])
    g.box(p,m.trim,.269,2.159-i%2*.14,u,.065,.024,.218,0xd9c9ae)
  }
  // Tiled shower, return wall, sliding door, water heater and exposed supply.
  const bath=g.part(b,'wall',.631,h/2,mid-.514,.077,h,1.031,level)
  g.box(bath,m.tiles,.631,h/2,mid-.514,.077,h,1.031)
  g.box(bath,m.frosted,.584,1.336,mid-.492,.037,2.227,.899)
  for(const u of [mid-.95,mid-.023,mid+.955])g.box(bath,m.panel,.584,1.336,u,.07,2.327,.043,wood)
  g.box(bath,m.panel,.584,2.467,mid,.071,.066,2.02,wood)
  if(wallOffset>0)g.base.multiply(new T.Matrix4().makeTranslation(wallOffset,0,0))
  g.put(bath,body,m.enamel,1.705,2.532,mid,1.372,1.031,1.372,milk,new T.Euler(Math.PI/2,0,0))
  g.box(bath,m.panel,1.493,2.473,mid,.054,.123,.937,0x273238)
  const panel=g.offset(1.461,mid,-Math.PI/2)
  panel.label(bath,'66',-.341,2.475,.009,.086,.069,0xe6f6ff)
  for(let i=0;i<5;i++)g.box(bath,m.enamel,1.459,2.475,mid+.017+i*.058,.013,.017,.019,grey)
  g.rod(bath,m.enamel,[1.444,2.475,mid+.372],[1.468,2.475,mid+.372],.039,milk)
  for(const dz of [-.22,.22])g.rod(bath,m.enamel,[1.835,2.431,mid+dz],[1.835,1.224,mid+dz],.019,milk)
  g.rod(bath,m.chrome,[1.822,1.225,mid-.24],[1.822,1.225,mid+.275],.031,silver)
  g.rod(bath,m.metal,[1.806,1.225,mid+.261],[1.806,2.221,mid+.261],.014,silver)
  g.rod(bath,m.chrome,[1.806,2.221,mid+.261],[1.578,2.221,mid+.261],.016,silver)
  g.rod(bath,m.chrome,[1.578,2.221,mid+.261],[1.578,2.189,mid+.261],.081,silver)
}

// Raised, double-curved door mouldings in the plane of the moving leaf.
function moulding(bottom,top,bow){
  function outline(path,inset){
    const w=.315-inset,a=bottom+inset,b=top-inset
    path.moveTo(-w,a)
    path.bezierCurveTo(-.16,a,-.16,a-bow,0,a-bow)
    path.bezierCurveTo(.16,a-bow,.16,a,w,a)
    path.lineTo(w,b)
    path.bezierCurveTo(.16,b,.16,b+bow,0,b+bow)
    path.bezierCurveTo(-.16,b+bow,-.16,b,-w,b)
    path.closePath()
    return path
  }
  const shape=outline(new T.Shape(),0)
  shape.holes.push(outline(new T.Path(),.027))
  return new T.ExtrudeGeometry(shape,{depth:.005,bevelThickness:.009,bevelSize:.009,bevelSegments:2,curveSegments:6})
}
const upperMould=moulding(1.153,2.018,.093),lowerMould=moulding(.427,.891,.077)
const bezel=new T.Shape()
bezel.moveTo(-.149,-.31).lineTo(.149,-.31).lineTo(.149,.31).lineTo(-.149,.31).closePath()
const aperture=new T.Path()
aperture.moveTo(-.128,-.287).lineTo(-.128,.287).lineTo(.128,.287).lineTo(.128,-.287).closePath()
bezel.holes.push(aperture)
const windowRim=new T.ExtrudeGeometry(bezel,{depth:.08,bevelThickness:.021,bevelSize:.014,bevelSegments:3})
const doorGlass=paint({color:0xd1e3ed,roughness:.42,transparent:true,opacity:.72,depthWrite:false},false)

export function bedroomDoor(g,name='寝室门',hinge=1,number){
  const door=new Door(g,0,0,1.056,name),leaf=door.leaf(hinge)
  if(number){
    door.dir=-1
    door.open=true
    g.label(leaf,number,0,2.275,.036,.432,.161,0x47da96,'bold 94px Arial')
  }
  bedroomLeaf(g,leaf,hinge,Boolean(number))
}

export function bedroomLeaf(g,leaf,hinge,glazed=true){
  const m=g.m
  if(glazed){
    // Build around the light so the frosted pane is recessed on both faces.
    for(const s of [-1,1])g.box(leaf,m.mahogany,s*.321,1.314,0,.408,2.247,.069)
    g.box(leaf,m.mahogany,0,.744,0,.234,1.107,.069)
    g.box(leaf,m.mahogany,0,2.1425,0,.234,.59,.069)
    g.box(leaf,doorGlass,0,1.5725,0,.235,.551,.022)
    g.put(leaf,windowRim,m.brushed,0,1.5725,-.04,1,1,1,0xeee7d6)
    const detail=g.detail
    const mouldings={name:'door trim '+g.level+'/'+Math.floor(g.x/16)+'/'+Math.floor(g.z/16),range:18}
    for(const s of [-1,1]){
      const flip=s<0?turns[2]:turns[0]
      g.detail=mouldings
      for(const trim of [upperMould,lowerMould])g.put(leaf,trim,m.mahogany,0,0,s*.035,1,1,1,0xffffff,flip)
      g.detail=detail
      g.put(leaf,soft,m.trim,0,1.952,s*.044,.285,.063,.023,milk)
      g.box(leaf,m.brushed,0,.231,s*.036,1.048,.071,.005,silver)
      g.rod(leaf,m.chrome,[-.4*hinge,1.232,s*.052],[-.4*hinge,1.232,s*.09],.022,silver)
      g.rod(leaf,m.panel,[-.4*hinge,1.161,s*.058],[-.4*hinge,1.161,s*.061],.01,0x2e2827)
    }
  }else{
    g.box(leaf,m.doorWood,0,1.314,0,1.05,2.247,.069,wood)
    for(const s of [-1,1]){
      g.box(leaf,m.pane,0,1.574,s*.041,.256,.676,.012)
      g.box(leaf,m.trim,0,2.062,s*.046,.461,.112,.022,milk)
    }
  }
  for(const s of [-1,1]){
    g.box(leaf,m.brushed,-.4*hinge,1.217,s*.046,.058,.197,.024,silver)
    g.box(leaf,m.brushed,-.36*hinge,1.232,s*.087,.146,.036,.044,silver)
  }
}

// Video 03, 00:34.70. Reuse the stainless finish and display across all floors.
function dispenserFinish(m){
  if(m.waterSteel)return
  const sheet=canvasMap(512,256,(c,w,h)=>{
    const band=c.createLinearGradient(0,0,w,0)
    for(const [x,color] of [[0,'#adaeb0'],[.07,'#f6e8d7'],[.19,'#c7bfba'],[.39,'#dbdcda'],[.61,'#bebcba'],[.88,'#eae6df'],[1,'#afacac']])
      band.addColorStop(x,color)
    c.fillStyle=band;c.fillRect(0,0,w,h)
    for(let y=0;y<h;y++){
      c.fillStyle=y%2?'#ffffff14':'#1b24260c'
      c.fillRect(0,y,(y*173)%w,1)
    }
  })
  m.waterSteel=finish(paint({map:sheet,metalness:.61,roughness:.26,emissiveMap:sheet,emissive:0x56524e}),'steel')
  const screen=canvasMap(400,200,c=>{
    c.fillStyle='#11172a';c.fillRect(0,0,400,200)
    c.fillStyle='#c5f3ff';c.textAlign='center'
    c.font='19px Microsoft YaHei';c.fillText('水 温',184,39)
    c.font='80px Consolas';c.fillText('100',184,124)
    c.font='32px Arial';c.fillText('°C',276,87)
    for(let i=0;i<4;i++){
      c.beginPath();c.arc(125+50*i,163,6,0,Math.PI*2);c.fill()
    }
  })
  m.waterLCD=paint({map:screen,emissiveMap:screen,emissive:0xd9edff,roughness:.18},false)
}

export function drinkingWater(tap,b){
  const m=tap.m, dark=0x343b43
  dispenserFinish(m)
  const p=tap.part(b,'fixture',0,1.063,.423,1.681,1.749,.759)
  const sheet=(x,y,z,w,h,d)=>tap.box(p,m.waterSteel,x,y,z,w,h,d)
  // Recessed plinth, two service doors and barrel locks.
  tap.box(p,m.metal,0,.236,.399,1.58,.112,.61,dark)
  sheet(0,.699,.41,1.672,.844,.652)
  tap.box(p,m.trim,0,.677,.74,1.579,.78,.012,0x716d68)
  for(const s of [-1,1]){
    sheet(s*.395,.677,.747,.781,.767,.018)
    tap.rod(p,m.brushed,[s*.051,.701,.756],[s*.051,.701,.764],.012,silver)
    tap.box(p,m.trim,s*.051,.701,.765,.003,.011,.002,dark)
  }
  for(const [i,text] of ['WATER','PURIFICATION','SYSTEM','商用反渗透净化设备'].entries()){
    const w=[.119,.242,.125,.299][i]
    tap.label(p,text,-.734+w/2,1.01-i*.034,.758,w,.039,dark,'76px Microsoft YaHei')
  }
  // Raised drip-tray edge and removable slotted drain insert.
  sheet(0,1.128,.426,1.68,.063,.687)
  sheet(0,1.366,.198,1.659,.438,.216)
  tap.box(p,m.panel,0,1.162,.523,1.601,.009,.391,0x54545a)
  for(let i=-24;i<=24;i++)sheet(i*.032,1.167,.525,.026,.009,.376)
  sheet(0,1.162,.746,1.68,.036,.047)
  sheet(0,1.178,.324,1.65,.041,.035)
  for(const s of [-1,1])sheet(s*.82,1.162,.527,.04,.036,.401)
  // Projecting header, central temperature display and four independent card readers.
  sheet(0,1.71,.412,1.68,.243,.652)
  sheet(0,1.836,.412,1.677,.009,.649)
  tap.label(p,'Midea',-.743,1.775,.741,.119,.05,dark,'italic bold 82px Arial')
  tap.box(p,m.panel,0,1.738,.741,.254,.128,.011,0x161c26)
  tap.face(p,m.waterLCD,0,1.738,.748,.239,.117)
  for(const a of [-.652,-.212,.212,.652]){
    const x=a+Math.sign(a)*(Math.abs(a)>.4?-.068:.085)
    tap.box(p,m.panel,a,1.692,.744,.058,.056,.012,0x152230)
    tap.put(p,soft,m.enamel,x,1.692,.762,.11,.147,.047,milk)
    tap.box(p,m.trim,x,1.725,.787,.079,.03,.004,0x281624)
    tap.label(p,'0.00',x,1.725,.79,.05,.022,0xff5264,'bold 88px Consolas')
    tap.put(p,soft,m.enamel,x,1.663,.787,.082,.054,.015,0xe6e6e2)
    tap.box(p,m.trim,x,1.635,.795,.048,.004,.003,0x73777e)
    for(const [y,h,r] of [[1.588,.014,.024],[1.574,.026,.014],[1.548,.012,.009]])
      tap.rod(p,m.chrome,[a,y,.59],[a,y-h,.59],r,silver)
    tap.label(p,'⚠',a,1.465,.309,.056,.055,dark,'82px Segoe UI Symbol')
    tap.label(p,'当心烫伤',a,1.429,.309,.061,.019,dark)
  }
}

export function fireCabinet(side,front){
  const m=side.m
  side.box(front,m.enamel,0,1.645,.048,.748,1.132,.125,0xbb433e)
  side.box(front,m.enamel,0,1.645,.119,.682,1.061,.027,0x93c1b2)
  side.box(front,m.trim,-.094,1.798,.136,.363,.376,.012,milk)
  side.box(front,m.metal,.266,1.633,.143,.023,.144,.044,silver)
}

// A-02. C's four bays between the stairs use 900 mm bunks for a 1.10 m aisle.
export function mingzhiRoom(g,b,width,d,narrow,wallOffset){
  const {m,level}=g,h=b.plan.h,half=width/2,end=washDepth-d
  surfaces(m)
  const head=g.part(b,'wall',0,(h+2.49)/2,end,1.092,h-2.49,.117)
  g.box(head,m.roomPaint,0,(h+2.49)/2,end,1.092,h-2.49,.117)
  doorframe(g,head,0,end,1.092,false)
  for(const side of [-1,1]){
    const w=half-.546,u=side*(half-w/2)
    const divider=g.part(b,'wall',u,h/2,end,w,h,.117)
    g.box(divider,m.roomPaint,u,h/2,end,w,h,.117)
    g.box(divider,m.tiles,u,1.48,end-.068,w,2.60,.022,milk)
  }
  g.box(head,m.floorTile,wallOffset/2,.186,end-washDepth/2,width+Math.abs(wallOffset),.012,washDepth)
  for(const z of [end*.25,end*.75,end-washDepth/2]){
    g.box(head,m.enamel,0,h-.045,z,.575,.078,.575,milk)
    g.box(head,m.lit,0,h-.089,z,.497,.017,.497)
  }
  g.detail={name:b.plan.id+' '+level+' '+g.x+' '+g.z,range:7,floorY:level*h}
  const beds=narrow?g.offset(0,0):g, bedScale=narrow?.9/1.026:1
  if(narrow){
    beds.detail=g.detail
    beds.base.scale(new T.Vector3(bedScale,1,1))
  }
  for(const side of [-1,1])for(let j=0;j<2;j++)
    bunk(beds,b,level,side*(half/bedScale-.52),-1.50-j*2.022,(side<0?1:5)+j*2,false)
  // Keep both full-length bed frames and leave the centre aisle clear.
  const luggageBay=g.offset(0,-.274)
  luggageBay.detail=g.detail
  luggageBay.base.scale(new T.Vector3(1,1,.72))
  cases(luggageBay,b,level,.454-half,0,false)
  radiator(g,b,level,half-.42,-.181)
  ac(g,head,.62-half,h-.615,end+.198)
  g.rod(head,m.panel,[-half,h-.32,end+.184],[half,h-.32,end+.184],.033,grey)
  const wash=g.offset(0,-d)
  wash.detail=g.detail
  wash.base.scale(new T.Vector3(width/3.88,1,washDepth/2.08))
  balcony(wash,b,level,h,wallOffset*3.88/width)
}

// S-02. Keep the bunk rows on local -Z. On the third floor that runs north.
export function standBedroom(frame,b,width,side){
  const level=frame.level, upper=level===2
  const g=upper?frame.offset(-width/2,-1.656,-Math.PI/2):frame.offset(0,0)
  const m=g.m, h=3.45, half=upper?1.656:width/2, d=upper?width:7.962
  const bath=upper?2.203:1.6, end=-d+bath+.06
  surfaces(m)
  g.detail={name:'S bedroom '+level+' '+frame.z,range:13,floorY:g.base.elements[13]}

  const w=half-.546
  for(const s of [-1,1]){
    const x=s*(half-w/2), p=g.part(b,'wall',x,h/2,end,w,h,.12)
    g.box(p,m.roomPaint,x,h/2,end,w,h,.12)
    g.box(p,m.tiles,x,h/2,end-.066,w,h,.012,milk)
    g.box(p,m.tiles,s*(half-.007),h/2,-d+bath/2,.014,h,bath,milk)
    radiator(g,b,level,s*(upper?.941:1.007),end+(upper?.183:.163))
    for(let j=0;j<3;j++){
      const z=-(upper?2.444:1.102)-j*2.022
      bunk(g,b,level,s*(half-(upper?.544:.553)),z,(s<0?1:7)+j*2,true)
    }
  }
  // The upper room is entered from the side. Turn the alternate rack away from the door swing.
  if(upper&&side>0){
    const luggageWall=g.offset(-1.339,-.705,-Math.PI/2)
    luggageWall.detail=g.detail
    cases(luggageWall,b,level,0,0,true)
  }else cases(g,b,level,upper?-.965:side*1.319,upper?-.32:-.355,true)

  const p=g.part(b,'wall',0,(h+2.49)/2,end,1.092,h-2.49,.12)
  g.box(p,m.roomPaint,0,(h+2.49)/2,end,1.092,h-2.49,.12)
  doorframe(g,p,0,end,1.092,true)
  ac(g,p,upper?-.99:-1.254,h-.642,end+.201)
  g.rod(p,m.panel,[-half,h-.302,end+.193],[half,h-.302,end+.193],.035,grey)
  g.box(p,m.floorTile,0,.186,-d+bath/2,2*half,.012,bath)
  g.box(p,m.tiles,0,h/2,-d+.007,2*half,h,.014,milk)
  g.box(p,m.enamel,0,2.852,-d+.049,1.816,.668,.073,grey)
  g.box(p,m.lit,0,2.852,-d+.089,1.736,.584,.01)
  g.box(p,m.enamel,0,2.852,-d+.10,.038,.604,.02,milk)
  // On 3F the rear rack takes the old toilet corner, clear of the second basin.
  rack(g,b,level,upper?.966:-1.15,-d+.32,false,side===1)
  if(upper){
    const wall=g.offset(-half+.29,end-.837,Math.PI/2)
    wall.detail=g.detail
    rack(wall,b,level,0,0,false,side!==1)
  }else rack(g,b,level,1.31,-d+.32,false,side!==1)

  // Fixture positions are estimates. Keep the door and the centre of the washroom clear.
  const back=g.offset(0,-d+.016)
  back.detail=g.detail
  squatToilet(back,b,upper?-.46:half-.56)
  const wash=g.offset(upper?half-.334:-half+.334,-d+(upper?1.35:.80),upper?Math.PI:0)
  wash.detail=g.detail
  const sink=twinBasins(wash,b,0,0)
  for(const z of [-.412,.412])wash.box(sink,m.brushed,-.304,1.683,z,.023,.815,.588,0xc3d3db)
}
