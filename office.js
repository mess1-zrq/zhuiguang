import { CircleGeometry, Euler, Vector3 } from 'three'
import { canvasMap, paint } from './materials.js'
import { finish } from './finishes.js'
import { corridorWidth } from './structure.js'
import { Door } from './doors.js'
import { panelDoor } from './classroom.js'
import { roomPlate } from './classroomWindows.js'
import { groupText, officeYardDoor } from './facades.js'

const brown=0x703d2b, black=0x302d2e, trim=0x635e56
const crest=new CircleGeometry(.5,52)

// WX04, frame 65. Text at the left of the panel can be checked against V0.
// Keep the right-hand lines as measured groups of ink where the type is lost.
function culture(g,p){
  const m=g.m, width=7.9, bottom=.312, h=2.702
  const board=paint({map:canvasMap(3680,1260,(c,w,h)=>{
    c.fillStyle='#fffeff';c.fillRect(0,0,w,h)
    c.textBaseline='middle'
    let col=0
    const X=()=>368+736*col
    function heading(title,y){
      const length=Math.min(696,title.length*31+56)
      c.fillStyle='#ce2926';c.beginPath();c.roundRect(X()-length/2,y-29,length,58,26);c.fill()
      c.fillStyle='#fff';c.textAlign='center';c.font='bold 32px "Microsoft YaHei"'
      c.fillText(title,X(),y+1,length-30)
    }
    function copy(rows,start){
      c.fillStyle='#242a2c';c.textAlign='left';c.font='bold 19px "Microsoft YaHei"'
      rows.forEach((line,i)=>c.fillText(line,X()-332,start+27*i,676))
    }
    // Each row stores its visible length as a fraction of the column.
    function impression(y,rows){
      rows.forEach((len,i)=>{
        c.fillStyle=len<0?'#b84037':'#5b5755'
        const end=Math.floor(Math.abs(len)*38)
        for(let j=0;j<end;j++){
          const x=X()-330+j*17,t=y+i*26
          if(j>0&&(j+3*i)%19===0)continue
          const a=2+(j*7+i*13)%9
          c.fillRect(x+a,t-7,2,14)
          c.fillRect(x+2,t-5,10,2)
          c.fillRect(x+1,t-1,13,2)
          c.fillRect(x+10,t-6,2,12)
          c.fillRect(x+3,t+4,8,2)
        }
      })
    }
    heading('追光集团文化（一）',219)
    copy(groupText,278)
    heading('追光集团管理文化（二）',540)
    copy(['1、教育本质：激励、点燃、唤醒','2、管理学校理念：老师至大、学生至重。','3、管理老师：核心就是沟通','4、学校核心理念：打造学校精神特区','5、学校育人理念：通过在学校里组织三百多项教育活动，让孩子受益终身。','6、学校生存理念：必须把学校打造成激情燃烧的校园。','7、管理两斗：校长要把老师的干劲斗出来，老师要把学生的干劲斗出来。'],599)
    heading('追光集团立德树人一一八八九十文化（三）',862)
    c.fillStyle='#bf3631';c.font='bold 23px "Microsoft YaHei"';c.textAlign='left'
    c.fillText('八种精神',37,929)
    copy(['1、争第一的精神，勇于争先，逢一必争，有必争第一的决心和勇气。','2、超越自我精神，超越自我，永不满足。','3、创新精神，不断创新，人无我有，人有我优。'],968)
    impression(1051,[.8,.88,.75,.9,.67,.82,.55])
    col=1
    impression(207,[-.21,.92,.96,.93,.9,-.25,.65,.68,.45,-.2,.74,.7,.39])
    heading('追光集团管理文化（四）',596)
    impression(656,[.63,.7,.63,-.38,.93,.95,.93,-.42,.65,.64,.63,.57,.67])
    heading('追光中学教学文化（五）',1040)
    impression(1093,[-.48,.86,.98,.91,-.46,.82])
    col=2
    impression(201,[-.48,.64,.83,.88,.65,.96,.94,-.4,.74,.8,.93,.56])
    heading('高中全学科小组文化（六）',584)
    impression(642,[.42,-.21,.82,.94,-.42,.71,.88,-.32,.71,.86,.88,.75])
    heading('追光中学育人文化（七）',1015)
    impression(1073,[-.29,.94,.87,.76,.64,.82,.5])
    col=3
    impression(222,[-.76,-.76,.55,.86,.63,.81,.6,.63,.53,.9,.95,.83,.97])
    impression(623,[-.66,-.66,.38,.39,.5,.42])
    impression(827,[-.77,-.77,.82,.7,.89,.88,-.9,.5,.56,.48,.52,.6,.39,.49])
    col=4
    impression(208,[-.38,.5,.49,.63,.58,.56,.76,.58,.68,.55,.64,.4,-.47,.47,.54,.45,.57,.42,.32,.41,-.44,.46,.51,.58,.46,.65,.79,.66,-.3,.57,.59,.74,.72,.71,.61,.4,.53,.61,.5])
  }),roughness:.4,emissive:0x363736},false)
  g.box(p,m.panel,0,bottom+h/2,0,width,h,.045,0xe9e8e1)
  g.face(p,board,0,bottom+h/2,.024,width-.012,h-.012)
  for(let j=-1.5;j<=1.5;j++)g.box(p,m.trim,j*width/5,bottom+h/2,.025,.005,h,.003,0xc1bebb)
  g.label(p,'追光教育集团文化',.17,2.804,.031,2.29,.317,0x127965)
  g.put(p,crest,m.badge,-1.143,2.805,.034,.292,.292,1,0xffffff)
}

function plant(g,b,x,z){
  const m=g.m, p=g.part(b,'fixture',x,.498,z,.426,.635,.426)
  g.shade(p,x,.184,z,.86,.89)
  for(let i=0;i<5;i++)g.rod(p,m.enamel,[x,.18+i*.084,z],[x,.271+i*.084,z],.146+i*.023,0xb35d41)
  g.rod(p,m.trim,[x,.603,z],[x,.611,z],.209,0x463323)
  for(let i=0;i<22;i++){
    const a=i*2.4, r=.195+.043*(i%5),u=x+r*Math.cos(a),v=z+r*Math.sin(a)
    const y=1.58-.152*(i%5)
    g.rod(p,m.plain,[x,.585,z],[u,y,v],.009,0x457440)
    g.box(p,m.enamel,u,y,v,.077,.356,.019,i%2?0x47792f:0x62954a,new Euler(-1.19,a,.71))
  }
}

function seat(g,b,timber,high){
  const m=g.m,p=g.part(b,'fixture',0,.729,0,.523,1.081,.526)
  g.shade(p,0,.185,0,.921,.785)
  for(const s of [-1,1]){
    for(const z of [-.183,.188])g.box(p,timber,s*.221,.397,z,.044,.437,.048)
    g.box(p,timber,s*.243,.804,-.096,.031,.271,.047)
    g.box(p,timber,s*.246,.878,.027,.052,.048,.422)
  }
  g.box(p,m.leather,0,.643,0,.451,.105,.435,black)
  g.box(p,timber,0,high?1.012:.928,.21,.492,high?.721:.554,.073,undefined,new Euler(.113,0,0))
  g.box(p,m.leather,0,high?1.018:.928,.178,.461,high?.667:.484,.074,black,new Euler(.113,0,0))
  if(high)g.box(p,m.leather,0,1.25,.183,.447,.17,.093,0x393434,new Euler(.113,0,0))
}

function radiator(g,p,x,z){
  const m=g.m
  g.box(p,m.panel,x,.563,z,1.5,.409,.121,0xc9c7bd)
  for(let i=-9;i<=9;i++)g.box(p,m.enamel,x+i*.079,.558,z+.041,.051,.476,.065,0xe8e8df)
  for(const y of [.371,.74])g.rod(p,m.enamel,[x-.953,y,z],[x+.967,y,z],.027,0xdad9d0)
}

// Meeting room furnishings shown in WX08.
function meeting(g,b,timber){
  const m=g.m, gold=0xd38b29
  const ring=g.part(b,'fixture',0,.591,0,6.72,.827,1.84)
  g.shade(ring,0,.186,0,8.54,3.31)
  for(const s of [-1,1]){
    g.box(ring,timber,0,.916,s*.628,6.72,.093,.614)
    g.box(ring,timber,0,.554,s*.415,6.414,.682,.097)
    g.box(ring,timber,s*3.02,.916,0,.68,.093,.65)
    g.box(ring,timber,s*2.91,.555,0,.102,.684,1.616)
    g.box(ring,m.trim,0,.903,s*.94,6.717,.013,.009,0xb38552)
    g.box(ring,m.enamel,0,.968,s*.351,6.622,.013,.023,0x8e5634)
    seat(g.offset(s*3.737,0,s*Math.PI/2),b,timber,true)
    for(let i=-3;i<=3;i++){
      const x=i*.893
      seat(g.offset(x,s*1.208,s<0?Math.PI:0),b,timber,true)
      g.rod(ring,m.brushed,[x,.961,s*.477],[x,.971,s*.477],.045,0xe3e2da)
      g.box(ring,m.panel,x,.974,s*.477,.039,.008,.011,black)
      if(i<3)g.box(ring,m.trim,x+.4465,.963,s*.628,.003,.003,.613,0x4d291f)
    }
  }
  g.box(ring,m.enamel,0,.793,0,5.361,.127,.672,0x294127)
  const flowers=[0xd22c36,0xc54477,0xffdda2,0xf4a521,0xf2e7d3]
  for(let i=0;i<87;i++){
    const x=(i%29-14)*.179,z=(Math.floor(i/29)-1)*.179,y=1.006+Math.sin(i*2.4)*.055
    g.rod(ring,m.plain,[x,.829,z],[x-.042,y,z],.014,0x528043)
    g.ball(ring,m.plain,x,.896,z,.123,i%2?0x3a6c38:0x598447)
    for(let j=0;j<4;j++)g.ball(ring,m.enamel,x+.039*Math.sin(j*1.6),y,z+.038*Math.cos(j*1.6),.052,flowers[(i*3+i%7)%5])
    g.ball(ring,m.plain,x,y+.048,z,.033,0xefa531)
  }
  const end=g.offset(5.161,0,-Math.PI/2)
  const monitor=end.part(b,'fixture',0,1.466,0,2.158,2.47,.406)
  for(const x of [-.52,.52]){
    end.box(monitor,m.panel,x,.266,0,.056,.065,.472,black)
    end.box(monitor,m.metal,x,1.063,0,.071,1.55,.067,black)
    for(const z of [-.183,.183])end.ball(monitor,m.panel,x,.227,z,.051,black)
  }
  end.box(monitor,m.panel,0,1.907,.072,2.21,1.28,.087,0x16171a)
  end.box(monitor,m.enamel,0,1.914,.121,2.151,1.199,.012,0x19232a)
  end.box(monitor,m.lit,.94,1.289,.118,.019,.006,.006)
  for(const z of [-1.672,1.672])plant(g,b,5.221,z)
  const back=g.offset(-5.562,0,Math.PI/2)
  back.label(monitor,'胸怀祖国　超越自我',0,2.26,.008,3.361,.412,gold)
  const policy=g.offset(.39,2.408,Math.PI)
  policy.label(monitor,'党的教育方针',0,2.504,.009,1.782,.301,gold)
  const lines=['教育必须为社会主义现代化建设服务、为人民服务，必须与生产劳动和社会实践相结合，','培养德智体美劳全面发展的社会主义建设者和接班人。']
  lines.forEach((t,i)=>policy.label(monitor,t,0,2.09-i*.22,.01,i?3.203:5.468,.173,0x39332f))
  for(let i=-7;i<=7;i++){
    if(i===-6 || i===5 || i===6)continue // Door openings at both ends of the corridor wall.
    g.box(monitor,m.trim,i*.742,1.832,2.423,.006,3.185,.009,0xbab6b1)
  }
  for(const x of [-3.77,0,3.77])radiator(g,monitor,x,-2.333)
}

function room(g,b,timber,wide,index,inset=0){
  const m=g.m,x=wide?-1.48:-.59
  const p=g.part(b,'fixture',x,.661,-.389,1.563,.951,.754)
  g.box(p,timber,x,.927,-.389,1.561,.058,.751)
  for(const s of [-1,1])g.box(p,timber,x+s*.69,.541,-.389,.061,.725,.67)
  g.box(p,timber,x,.633,-.092,1.396,.506,.042)
  g.box(p,m.panel,x,.969,-.268,.371,.02,.195,black)
  g.box(p,m.panel,x,1.097,-.268,.074,.256,.063,black)
  g.box(p,m.trim,x,1.301,-.268,.576,.336,.042,black)
  g.box(p,m.enamel,x,1.302,-.291,.533,.298,.008,0x273747)
  g.box(p,m.panel,x,.97,-.611,.394,.023,.141,black)
  for(let k=0;k<3;k++)g.box(p,m.enamel,x+.51,.968+k*.032,-.393,.238,.031,.281,[0xf4eee6,0xb96250,0xd1d9d2][k])
  seat(g.offset(x,-1.154,Math.PI),b,timber,false)
  const side=wide?3.406:1.485
  const files=g.part(b,'fixture',side,1.139,-.758,.412,1.908,1.483)
  g.box(files,m.panel,side,1.136,-.758,.388,1.907,1.477,0xc0bcb5)
  for(const s of [-1,1]){
    g.box(files,m.enamel,side-.196,.718,-.758+s*.367,.037,1.008,.714,0xdfded6)
    g.box(files,m.pane,side-.207,1.646,-.758+s*.367,.042,.741,.665,0x6d8787)
    g.box(files,m.metal,side-.225,1.044,-.758+s*.081,.042,.145,.025,black)
  }
  if(index%3===0)plant(g,b,side-.08,1.968-inset)
  radiator(g,p,wide?1.885:0,-2.342+inset)
}

// The end bay under the stand is independent of the dormitory. The office
// occupies the back half of the bay, with parcel shelves in front.
export function admissions(g,b,w,d){
  const m=g.m, half=w/2, h=3.49, back=.4-d, front=back+5, door=-w/4
  const length=-back-.26, center=back+length/2
  const floor=g.part(b,'slab',0,.101,center,w,.158,length)
  g.box(floor,m.floorTile,0,.101,center,w,.158,length)
  g.box(floor,m.ceiling,0,h,center,w,.054,length)
  for(const x of [-1.78,1.78])for(const z of [-1.5,-4,front-1.28,front-3.68]){
    g.box(floor,m.enamel,x,h-.046,z,1.24,.056,.37,0xe6e3df)
    g.box(floor,m.lit,x,h-.08,z,1.17,.018,.31)
  }
  function wall(x,z,width,depth){
    const p=g.part(b,'wall',x,h/2,z,width,h,depth)
    g.box(p,m.lining,x,h/2,z,width,h,depth)
    g.box(p,m.trim,x,.249,z,width+.023,.137,depth+.023,trim)
    return p
  }
  // Span the full structural depth so neither end of the partition is passable.
  wall(half-.09,-(d+.26)/2,.18,d-.26)
  wall(.25-half,center,.1,length)
  const rear=wall(0,back,w,.1)
  g.put(rear,crest,m.badge,.6,2.53,back+.057,.62,.62,1,0xffffff)
  g.label(rear,'招 生 办 公 室',.6,1.942,back+.058,2.31,.34,0x1e6652)
  const left=door-.55,right=door+.55
  const p=wall((left-half)/2,front,left+half,.14)
  const lintel=g.part(b,'wall',door,(h+2.58)/2,front,1.1,h-2.58,.14)
  g.box(lintel,m.lining,door,(h+2.58)/2,front,1.1,h-2.58,.14)
  for(const s of [-1,1])g.box(p,m.enamel,door+s*.531,1.392,front,.062,2.46,.224,brown)
  g.box(p,m.enamel,door,2.603,front,1.12,.074,.224,brown)
  const office=new Door(g,door,front,1,'招生办公室门')
  office.open=true
  office.dir=-1
  panelDoor(g,office.leaf(-1),door,front,-1)
  const mid=(right+half)/2, width=half-right
  const partition=g.part(b,'wall',mid,h/2,front,width,h,.14)
  g.box(partition,m.lining,mid,.58,front,width,1.16,.14)
  g.box(partition,m.trim,mid,.249,front,width,.137,.164,trim)
  g.box(partition,m.lining,mid,3.06,front,width,.86,.14)
  g.box(partition,m.enamel,mid,1.147,front,width,.074,.29,brown)
  g.box(partition,m.enamel,mid,2.603,front,width,.074,.16,brown)
  g.face(partition,m.pane,mid,1.91,front,width,1.49,0xcddbd9)
  for(let i=0;i<=5;i++)g.box(partition,m.enamel,right+i*width/5,1.9,front,.045,1.51,.094,trim)
  g.box(lintel,m.enamel,door,2.945,front+.091,1.38,.416,.052,0x1c6157)
  g.label(lintel,'招生办公室',door,2.945,front+.12,1.17,.242,0xfff8df)
  room(g.offset(1.24,back+2.48),b,m.wood,false,0)
  for(const x of [.23,1.04])seat(g.offset(x,back+3.27),b,m.wood,false)
  plant(g,b,-2.91,back+.74)

  const rack=g.offset(half-.54,-2.97,-Math.PI/2)
  const shelf=rack.part(b,'fixture',0,1.25,0,3.56,2.14,.65)
  for(const u of [-1.75,0,1.75])for(const z of [-.292,.292])
    rack.box(shelf,m.panel,u,1.249,z,.053,2.14,.053,0x386674)
  for(let j=0;j<5;j++){
    const y=.27+j*.51
    rack.box(shelf,m.enamel,0,y,0,3.54,.045,.631,0xe7e5df)
    if(j===4)break
    for(let i=0;i<6;i++){
      if((i+3*j)%7===1)continue
      const x=(i-2.5)*.57, height=.2+.067*((i+j)%4)
      rack.box(shelf,m.plain,x,y+.024+height/2,0,.476,height,.389,0xd59e64)
      rack.box(shelf,m.trim,x,y+.024+height/2,.196,.043,height,.007,0xb58452)
      rack.box(shelf,m.enamel,x+.115,y+height*.6,.198,.129,.082,.009,0xfff7ea)
    }
  }
}

// One-sided corridor aligned with the western recess. Interior partitions and
// stair position are estimates. Keep the partitions between existing windows.
function officeEntrance(g,b){
  const m=g.m, w=officeYardDoor.width, stone=0xd6d1bf, frame=0x606972
  const door=new Door(g,0,.48,w-.08,'智慧楼灰门','outward')
  door.open=true
  for(const s of [-1,1]){
    const u=s*(w/2+.13)
    const post=g.part(b,'wall',u,3.22,-.16,.26,6.44,1.22)
    g.box(post,m.cladding,u,3.22,-.16,.26,6.44,1.22,stone)
    for(let j=1;j<=7;j++)g.box(post,m.trim,u,j*.805,-.16,.264,.012,1.224,0x586878)
    const leaf=door.leaf(s), x=s*door.half/2
    g.box(leaf,m.metal,x,3.24,.48,door.half-.018,6.25,.062,frame)
    for(let i=-9;i<=9;i++)g.box(leaf,m.enamel,x+i*.134,3.24,.48,.024,6.22,.09,0x727d87)
    for(const y of [.13,2.32,6.35])g.box(leaf,m.metal,x,y,.48,door.half,.051,.109,0x424950)
    for(const y of [.58,2.34,4.38,5.9])g.rod(leaf,m.metal,[s*door.half,y-.09,.48],[s*door.half,y+.09,.48],.048,frame)
    g.rod(leaf,m.brushed,[s*.17,1.1,.55],[s*.17,1.42,.55],.02,0xb6bcc6)
  }
  // One low step bridges the yard and the office floor. The gallery above is railed.
  g.box(null,m.concrete,0,.081,-.044,w,.138,1.38,stone)
  const gallery=g.part(b,'slab',0,3.68,-.15,w,.24,1.1,1)
  g.box(gallery,m.floorTile,0,3.68,-.15,w,.24,1.1)
  g.box(gallery,m.trim,0,3.54,.31,w,.072,.17,frame)
  const rail=g.part(b,'wall',0,5.12,.08,w,2.64,.082,1)
  for(const y of [3.84,4.85,5.35,6.4])g.box(rail,m.enamel,0,y,.08,w,.054,.064,stone)
  for(let j=-16;j<=16;j++)g.box(rail,m.enamel,j*w/33,5.12,.08,j%8?.028:.06,2.64,.045,stone)
  g.box(rail,m.lining,0,6.53,-.17,w,.19,1.15)
}

export function officeHall(g,b){
  const {w,h,n}=b.plan, m=g.m
  officeEntrance(g.site.at(officeYardDoor.x,59.8),b)
  const axis=b.openings.find(r=>r.face==='W'&&r.floor===1).slots[0].x
  // Leave the south culture wall and west entrance in place.
  const shift=corridorWidth-(2*1.31-.108), inset=shift/2
  const xs=b.openings.find(r=>r.face==='N'&&r.floor===1).slots.map(q=>-q.x).reverse()
  const edges=[-w/2+.18,...xs.slice(1).map((x,i)=>(x+xs[i])/2),w/2-.18]
  const middle=Math.floor(xs.length/2)
  const timber=finish(paint({map:canvasMap(512,160,(c,w,h)=>{
    c.fillStyle='#673a28';c.fillRect(0,0,w,h)
    for(let i=0;i<120;i++){
      c.fillStyle=i%3?'#bd81671c':'#381a161c'
      c.fillRect(0,(i*39)%h,172+Math.sin(i*1.52)*321,1.5)
    }
  }),roughness:.29}),'wood')
  for(let level=0;level<n;level++){
    let f=g.offset(0,axis)
    f.level=level
    f.base.setPosition(f.x,g.base.elements[13]+level*h,f.z)
    function light(p,x,z){
      f.box(p,m.enamel,x,h-.048,z,1.239,.091,.251,0xbfc1bd)
      f.box(p,m.lit,x,h-.102,z,1.171,.022,.202)
    }
    const opening=b.openings.find(r=>r.face==='S'&&r.floor===level+1).slots[0]
    const end=opening?opening.x-opening.width/2:w/2-.18
    const span=end+w/2-.18, mid=end-span/2
    const south=f.part(b,'wall',mid,h/2,1.31,span,h,.108)
    f.box(south,m.lining,mid,h/2,1.31,span,h,.108)
    for(let j=-26;j*.647<end;j++)f.box(south,m.trim,j*.647,h/2,1.253,.004,h,.004,0xc7c8c2)
    f.box(south,m.trim,mid,.25,1.244,span,.142,.035,trim)
    for(let j=-4;j<=4;j++)light(south,j*3.86,-inset)
    if(!level){
      culture(f.offset(-12.456,1.218,Math.PI),south)
      plant(f,b,-16.938,.922)
      const strip=f.offset(2.28,1.207,Math.PI)
      for(const [i,t] of ['胸怀祖国','超越自我'].entries()){
        const x=(i-.5)*4.14
        strip.label(south,t,x,2.018,.006,2.972,.594,0x9f3323,'bold 87px KaiTi,serif')
        strip.box(south,m.trim,x,1.507,0,2.991,.011,.009,0xc49355)
      }
      for(const [i,t] of ['以学生为中心','以奋斗者为本'].entries())
        strip.label(south,t,(i-.5)*4.14,1.179,.006,1.778,.236,0x306456)
      const far=f.offset(9.32,1.207,Math.PI)
      far.put(south,crest,m.badge,0,2.238,.012,.681,.681,1,0xffffff)
      far.label(south,'邢 台 市 追 光 高 级 中 学',0,1.43,.012,3.84,.383,0x236155)
    }
    plant(f,b,end-.523,.775)
    f=f.offset(0,-shift)
    function partition(x){
      const z=-3.78+inset, depth=4.929-shift
      const p=f.part(b,'wall',x,h/2,z,.113,h,depth)
      f.box(p,m.lining,x,h/2,z,.113,h,depth)
      f.box(p,m.trim,x,.253,z,.138,.142,depth,trim)
    }
    function wall(l,r){
      const x=(l+r)/2
      const p=f.part(b,'wall',x,h/2,-1.31,r-l,h,.108)
      f.box(p,m.lining,x,h/2,-1.31,r-l,h,.108)
      f.box(p,m.wainscot,x,.795,-1.251,r-l,1.238,.023)
      f.box(p,m.trim,x,.249,-1.229,r-l,.123,.024,trim)
      f.box(p,m.trim,x,.249,-1.383,r-l,.123,.024,trim)
      return p
    }
    const plates=f.offset(0,-1.335)
    function doorway(p,x,name,hinge){
      f.box(p,m.lining,x,(h+2.58)/2,-1.31,1.1,h-2.58,.108)
      for(const s of [-1,1])f.box(p,m.enamel,x+s*.531,1.392,-1.31,.062,2.46,.224,brown)
      f.box(p,m.enamel,x,2.603,-1.31,1.12,.074,.224,brown)
      const door=new Door(f,x,-1.31,1,name+'门')
      panelDoor(f,door.leaf(hinge),x,-1.31,-1,hinge)
      roomPlate(plates,p,x-hinge*.949,2.603+.074/2,name,name==='会议室'?'Meeting Room':'Office')
    }
    for(let i=0;i<xs.length;){
      if(i===middle){
        const x=xs[i]
        partition(edges[i+1])
        light(south,x,-3.94+inset)
        f.box(south,m.lining,x,3.235,-1.31,edges[i+1]-edges[i],.53,.133)
        f.box(south,m.panel,x,3.181,-1.231,.718,.313,.048,0x22644e)
        f.label(south,(level+1)+' F',x,3.183,-1.203,.371,.218,0xf6faf3)
        i++
        continue
      }
      const conference=level===0&&i===1
      const count=conference?3:level!==1&&i===6?2:1
      const l=edges[i],r=edges[i+count],centre=(l+r)/2
      const x=l+(conference?1.179:1.013)
      const name=conference?'会议室':'办公室'
      const end=i+count===xs.length?r-.18:r
      const p=wall(l,x-.55)
      doorway(p,x,name,-1)
      if(conference){
        const east=r-1.53 // Leave room for the open leaf beside the planter.
        wall(x+.55,east-.55)
        doorway(wall(east+.55,end),east,name,1)
      }else wall(x+.55,end)
      if(end<r){
        // Return the end of the partition against the north jamb of the east window.
        const post=f.part(b,'wall',r-.09,h/2,-1.816,.18,h,1.12)
        f.box(post,m.lining,r-.09,h/2,-1.816,.18,h,1.12)
      }
      if(i+count<xs.length)partition(r)
      if(!level&&i===0){
        // V0 24.60 s. Narrow vertical displays follow the first door.
        for(let j=0;j<4;j++){
          const u=x+1.615+j*.516
          f.box(p,m.panel,u,1.898,-1.219,.481,1.443,.048,0x786f66)
          f.face(p,m.posters[j%3],u,1.898,-1.192,.455,1.411)
          f.box(p,m.enamel,u,1.418,-1.188,.435,.315,.009,0x92352c)
          f.box(p,m.enamel,u,2.511,-1.187,.438,.152,.012,0x304c6a)
        }
        f.label(p,'胸怀祖国　超越自我',x+2.39,2.976,-1.206,2.256,.25,0xad3023)
      }
      const suite=f.offset(centre,-3.826+inset)
      for(let k=i;k<i+count;k++)for(const dz of [-4.968,-2.65])light(p,xs[k],dz+inset)
      if(conference){
        suite.base.scale(new Vector3(1,1,1-shift/4.929))
        meeting(suite,b,timber)
      }else{
        // The three offices above the meeting room keep their original ground-floor furnishings.
        const movedUp=level===1&&i>=1&&i<=3
        room(suite,b,timber,count===2,movedUp?i:i+level,inset)
      }
      i+=count
    }
  }
  return {x:xs[middle],width:edges[middle+1]-edges[middle],stairFront:axis-1.31-shift}
}
