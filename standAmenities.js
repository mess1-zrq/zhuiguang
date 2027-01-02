import { LatheGeometry, Vector2 } from 'three'
import { schoolDesk } from './fixtures.js'
import { sequence } from './structure.js'

const white=0xf3f4ed, ink=0x30383e, steel=0xbdc7cc, teal=0x538b88
const folders=[0x427685,0x486391,0xb7624f,0xceac71]

export function standOffice(frame,b){
  const g=frame.offset(0,-5.117), m=g.m, random=sequence(Math.round(frame.z*100))
  g.detail={name:'S office '+frame.z,range:12,floorY:g.base.elements[13]}
  // Two facing rows share a continuous top, with their stools on the outside.
  for(const angle of [0,Math.PI]){
    const row=frame.offset(0,-2.58,angle)
    row.detail=g.detail
    for(let j=0;j<4;j++)schoolDesk(row,b,.209,(j-1.5)*.559,random,j===1)
  }
  // Low cabinets keep the rear high windows clear.
  const p=g.part(b,'fixture',0,.982,.232,2.34,1.6,.448)
  g.box(p,m.enamel,0,2.26,.036,1.12,.51,.071,white)
  for(const s of [-1,1])g.box(p,m.lit,s*.255,2.26,.074,.476,.392,.012,0xcde3ea)
  g.box(p,m.panel,0,1.987,.083,1.2,.043,.16,0xb4bab8)
  g.box(p,m.panel,0,.618,.225,2.336,.874,.423,0xa7acaa)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.58
    g.box(p,m.enamel,x,.645,.436,.572,.792,.027,0xd9dad2)
    g.box(p,m.metal,x+(i%2?-.23:.23),.819,.462,.024,.126,.034,ink)
  }
  for(const x of [-1.148,0,1.148])g.box(p,m.panel,x,1.416,.226,.032,.724,.413,steel)
  for(let k=0;k<2;k++){
    const y=1.054+k*.364
    g.box(p,m.panel,0,y,.226,2.34,.023,.431,steel)
    for(let i=0;i<16;i++){
      const x=(i-7.5)*.125
      g.box(p,m.plain,x,y+.163,.239,.113,.303,.293,folders[(k+Math.floor(i/3))%4])
      g.box(p,m.trim,x,y+.207,.387,.077,.113,.005,white)
    }
  }
  g.box(p,m.panel,0,1.782,.225,2.34,.023,.435,steel)
}

function washBasin(g,b,x){
  const m=g.m, p=g.part(b,'fixture',x,.612,.335,4.08,.864,.67)
  g.box(p,m.tiles,x,.838,.336,4.08,.077,.63,0xbfcfcf)
  g.box(p,m.tiles,x,.935,.616,4.08,.219,.089,white)
  for(const a of [-1.993,1.993])g.box(p,m.tiles,x+a,.935,.302,.091,.219,.598,white)
  for(const a of [-1.739,0,1.739])g.box(p,m.tiles,x+a,.492,.281,.124,.624,.55,white)
  g.box(p,m.panel,x,.854,.666,4.08,.047,.013,teal)
  g.box(p,m.panel,x,1.888,.035,4.08,.847,.053,steel)
  for(let i=-2;i<=2;i++){
    const u=x+i*.788
    g.box(p,m.brushed,u,1.888,.067,.779,.799,.018,0xc4d6dd)
    g.rod(p,m.chrome,[u,1.262,0],[u,1.262,.29],.022,steel)
    g.rod(p,m.chrome,[u,1.262,.285],[u,1.188,.315],.022,steel)
    g.rod(p,m.chrome,[u,1.236,.165],[u,1.328,.165],.028,steel)
    g.box(p,m.brushed,u,1.336,.165,.136,.022,.032,steel)
  }
  g.rod(p,m.panel,[x+.68,.18,.316],[x+.68,.881,.316],.047,steel)
  g.rod(p,m.trim,[x+.68,.88,.316],[x+.68,.883,.316],.035,ink)
}

const pan=new LatheGeometry([[.14,0],[.137,.065],[.10,.069],[.087,.048],[.051,.012],[0,.012]].map(v=>new Vector2(...v)),16)
export function squatToilet(g,b,x){
  const m=g.m, p=g.part(b,'fixture',x,1.205,.106,.448,.395,.191)
  g.box(p,m.enamel,x,1.205,.106,.448,.395,.191,white)
  g.box(p,m.enamel,x,1.417,.106,.464,.03,.203,white)
  g.box(p,m.brushed,x,1.324,.205,.069,.033,.017,steel)
  g.rod(p,m.enamel,[x,.18,.107],[x,1.029,.107],.028,white)
  g.put(p,pan,m.enamel,x,.181,.673,1,1,2.24,white)
  g.rod(p,m.trim,[x,.193,.78],[x,.199,.78],.044,0x657477)
  for(const s of [-1,1]){
    g.box(p,m.enamel,x+s*.187,.206,.665,.139,.051,.508,white)
    for(let i=-2;i<=2;i++)g.box(p,m.trim,x+s*.187,.233,.665+i*.073,.089,.005,.019,steel)
  }
}

function shower(g,b,x){
  const m=g.m, p=g.part(b,'fixture',x,1.239,.096,.31,.137,.17)
  g.rod(p,m.chrome,[x-.145,1.239,.12],[x+.145,1.239,.12],.036,steel)
  for(const s of [-1,1]){
    const a=x+s*.106
    g.rod(p,m.chrome,[a,1.239,0],[a,1.239,.176],.031,steel)
    g.rod(p,m.enamel,[a,1.239,.176],[a,1.239,.181],.019,s<0?0xc74235:0x3275b3)
  }
  g.rod(p,m.chrome,[x,1.239,.12],[x,2.433,.12],.016,steel)
  g.rod(p,m.chrome,[x,2.433,.12],[x,2.433,.524],.016,steel)
  g.rod(p,m.chrome,[x,2.433,.524],[x,2.342,.524],.021,steel)
  g.rod(p,m.brushed,[x,2.352,.524],[x,2.315,.524],.112,steel)
  g.rod(p,m.trim,[x,2.315,.524],[x,2.308,.524],.102,0x505b64)
  g.box(p,m.brushed,x,.184,.399,.167,.008,.167,steel)
  for(let j=-2;j<=2;j++)g.box(p,m.trim,x+j*.026,.189,.399,.012,.003,.123,ink)
}

// Looking in from the glazed corridor, washing is on the left (south).
// Fixture counts and furniture positions are estimates for the two upper floors.
export function standWashroom(frame,b,width){
  const g=frame.offset(0,frame.level===1?-5.117:-3.312), m=g.m
  g.detail={name:'S wash '+g.level+' '+frame.z,range:18,floorY:g.base.elements[13]}
  const half=width/2, pitch=(half-1.1)/8
  for(let i=0;i<7;i++){
    const x=(i-3)*width/7
    g.box(null,m.tiles,x,1.56,.009,width/7,2.76,.018,0xe2efef)
    g.box(null,m.panel,x,2.642,.023,width/7,.064,.014,teal)
  }
  for(const x of [-half+.53+2.04,-half+.53+6.46])washBasin(g,b,x)
  // The pans and showers form an open row, with no stall doors or dividers.
  for(let i=0;i<8;i++){
    const x=.94+(i+.5)*pitch
    if(i<4)squatToilet(g,b,x)
    else shower(g,b,x)
  }
}
