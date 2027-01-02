import * as T from 'three'
import { FontLoader } from 'three/addons/loaders/FontLoader.js'
import { sequence } from './structure.js'
import { finish, glazing, plaster } from './finishes.js'

export function canvasMap(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  // These static maps are read back for WebGL once. Avoid allocating a GPU canvas per sign.
  draw(canvas.getContext('2d',{willReadFrequently:true}), w, h)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  return map
}

export function paint(props = {}, cast = true) {
  const mat = new T.MeshStandardMaterial(props)
  mat.userData.cast = cast
  return mat
}

// One height field for the yarn and the shallow ridges of pressed bedding.
function drawWeave(c,w,h){
  const rand=sequence(721)
  c.fillStyle='#808080';c.fillRect(0,0,w,h)
  for(let i=0;i<82;i++){
    const length=18+rand()*60, width=3+rand()*9
    c.save()
    c.translate(length+rand()*(w-2*length),length+rand()*(h-2*length))
    c.rotate(rand()*Math.PI)
    c.scale(length,width)
    for(const [y,shade] of [[-.47,'#00000069'],[.47,'#ffffff58']]){
      const ridge=c.createRadialGradient(0,y,0,0,y,1)
      ridge.addColorStop(0,shade);ridge.addColorStop(1,'#80808000')
      c.fillStyle=ridge;c.fillRect(-1,y-1,2,2)
    }
    c.restore()
  }
  const pixels=c.getImageData(0,0,w,h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)
    pixels.data[4*(x+y*w)]+=((x^y)&1?10:-10)+(rand()-.5)*27
  c.putImageData(pixels,0,0)
}

let weave
export function fabric(props,cast=true){
  if(!weave){
    weave=canvasMap(512,512,drawWeave)
    weave.colorSpace=T.NoColorSpace
    weave.wrapT=weave.wrapS=T.RepeatWrapping
  }
  const mat=paint({bumpMap:weave,bumpScale:.53,roughness:.96,...props},cast)
  mat.onBeforeCompile=shader=>{
    // Keep thread spacing constant around the rolls, even on stretched boxes.
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
      vBumpMapUv=(p.xz+vec2(.72,-.81)*p.y)/.69;
    `)
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float nap=texture2D(bumpMap,vBumpMapUv).r-.5;
      diffuseColor.rgb*=1.+nap*.89;
    `).replace('#include <opaque_fragment>',`
      float rim=1.-saturate(dot(normal,normalize(vViewPosition)));
      outgoingLight+=sqrt(diffuseColor.rgb)*.09*rim*rim;
      #include <opaque_fragment>
    `)
  }
  return mat
}

// World projection keeps the same texel density on whole walls, sills and narrow reveals.
function tiled(textures, name, span, relief, gain, sample) {
  const pack = textures[name + '-arm']
  const mat = paint({
    map: textures[name + '-color'], normalMap: textures[name + '-normal'],
    normalScale: new T.Vector2(relief, relief), roughnessMap: pack, aoMap: pack
  })
  mat.color.setRGB(...gain)
  mat.customProgramCacheKey = () => name + span
  mat.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', `
      #include <uv_vertex>
      vec3 p = (instanceMatrix * vec4(position, 1.)).xyz;
      vec3 n = normalize(mat3(instanceMatrix) * normal);
      vec2 st = abs(n.y) > .7 ? vec2(p.x, -p.z) :
        abs(n.x) > .7 ? vec2(-sign(n.x)*p.z, p.y) : vec2(sign(n.z)*p.x, p.y);
      vMapUv = vNormalMapUv = vRoughnessMapUv = vAoMapUv = st / ${span.toFixed(3)};
    `)
    if (sample) {
      shader.uniforms.photo = { value: textures[sample] }
      shader.fragmentShader = 'uniform sampler2D photo;\n' + shader.fragmentShader.replace('#include <map_fragment>', `
        #include <map_fragment>
        vec2 wall = vMapUv * 3.6;
        vec2 panel = wall / vec2(3.6,.825);
        vec2 edge=(fract(panel+.5)-.5)*vec2(3.6,.825);
        vec2 pixel=max(fwidth(wall),vec2(.0001));
        vec2 seam=clamp((.003+.5*pixel-abs(edge))/pixel,vec2(0.),min(vec2(1.),.006/pixel));
        float groove=max(seam.x,seam.y);
        float drip = texture2D(photo,vec2(wall.x*2.4,wall.y*.16)).r;
        float wear = texture2D(photo, vMapUv*vec2(1.35,3.2)).r;
        float footing = smoothstep(.15,1.38,wall.y+drip*.3);
        float weather=1.+.057*wear-.075*smoothstep(.67,.88,drip);
        float slab=fract(dot(floor(panel),vec2(.409,.617)))-.5;
        diffuseColor.rgb*=weather*(.74+.26*footing)*(1.+.055*slab-.37*groove);
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec2 lip=sign(edge)*(1.-smoothstep(vec2(.002),vec2(.009),abs(edge)));
        lip*=1.-smoothstep(vec2(.005),vec2(.02),pixel);
        normal=normalize(normal-.19*(tbn[0]*lip.x+tbn[1]*lip.y));
        roughnessFactor=mix(roughnessFactor,.96,groove);
      `)
    }
  }
  return mat
}

// Use the uncracked aggregate between the two worn seams of the street texture.
function campusAsphalt(textures) {
  // Receive shadows from the scene without the thin paving casting stripes on itself.
  const mat=paint({color:0x3b3b3b,roughness:.8},false)
  mat.onBeforeCompile=shader=>{
    shader.uniforms.gravel={value:textures['road-color']}
    shader.uniforms.gravelNormal={value:textures['road-normal']}
    shader.uniforms.binder={value:textures['stucco-color']}
    const coords='varying vec2 pavement;\n'
    shader.vertexShader=coords+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      pavement=(instanceMatrix*vec4(position,1.)).xz;
    `)
    shader.fragmentShader=coords+'uniform sampler2D gravel,gravelNormal,binder;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec2 grainUV=pavement*vec2(1.,-1.)/2.8;
        grainUV.y+=.29*grainUV.x;
        float fold=fract(grainUV.x/.44)-.5;
        grainUV.x=.19+.44*abs(fold);
        // Retain the stone flecks without repeating the old road's large dark patches.
        float grit=texture2D(gravel,grainUV).g-texture2D(gravel,grainUV,3.).g;
        float tone=texture2D(binder,pavement/13.).r;
        diffuseColor.rgb*=max(.35,.90+4.5*grit+.25*tone);
      `)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+.17*(tone-.45)-1.25*grit,.62,.94);
      `)
      .replace('#include <normal_fragment_maps>',`
        vec2 slope=texture2D(gravelNormal,grainUV).xy*2.-1.;
        normal=normalize(normal+mat3(viewMatrix)*vec3(sign(fold)*slope.x,0.,-slope.y)*.32);
      `)
      .replace('#include <aomap_fragment>',`
        #include <aomap_fragment>
        // Warm facade bounce keeps the fine aggregate visible in the shaded lanes.
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.51,.48,.43);
      `)
  }
  return mat
}

function poster(i) {
  const titles = ['学校简介', '办学理念', '校园风采', '明德', '求知', '自律', '笃行', '自信', '勤学', '砺志', '追光']
  return paint({map:canvasMap(640,1280,g => {
    const w=320,h=640
    g.scale(2,2)
    const ink = ['#214976','#8e3027','#2b6363','#82312b'][i%4]
    g.fillStyle = '#f5f4ed'
    g.fillRect(0,0,w,h)
    g.strokeStyle = ink
    g.strokeRect(12,12,w-24,h-24)
    g.fillStyle = ink
    g.textAlign = 'center'
    g.font = 'bold 35px "Microsoft YaHei",sans-serif'
    g.fillText(titles[i],160,92)
    g.fillRect(28,38,264,6)
    if (i>2) {
      g.save()
      g.beginPath()
      g.arc(160,255,116,0,Math.PI*2)
      g.clip()
      const grad = g.createLinearGradient(0,130,0,390)
      grad.addColorStop(0,ink)
      grad.addColorStop(1,'#faf2dc')
      g.fillStyle = grad
      g.fillRect(0,100,320,300)
      g.fillStyle = '#fff0c5'
      g.beginPath()
      g.arc(196,214,35,0,Math.PI*2)
      g.fill()
      for(let j=0;j<4;j++) {
        g.fillStyle = ink
        g.globalAlpha = .35+j*.18
        g.beginPath()
        g.moveTo(5,400)
        for(let x=5;x<325;x+=10) g.lineTo(x,270+j*17+Math.sin(x/54+j+i)*28+Math.cos(x/22+i)*7)
        g.lineTo(325,400)
        g.fill()
      }
      g.restore()
    }
    const writing=[
      [
        '邢台市追光高级中学',
        '立德树人　为国育才',
        '校名与校徽并列在门楣上。透过门廊，教学楼朱红与浅黄相间的外墙映在窗间。',
        '教室里，黑板、讲台和一排排课桌，陪伴同学们从晨读走向晚自习。窗外有绿地，有操场，也有四季不同的光。',
        '体育场上，红色跑道环绕绿茵场。看台上的白色挑篷给运动场留下一片阴凉。'
      ],[
        '胸怀祖国　超越自我',
        '自信　自律　自强',
        '从一个问题开始，带着想法去阅读、求证，再把自己的发现讲给同伴。',
        '课堂上的一次追问，操场上的一次接力，都是学习的机会。认真倾听别人的思路，也清楚表达自己的理由。',
        '在每一天的学习和锻炼中，找到适合自己的节奏。回望走过的路，再给明天定一个小目标。'
      ],[
        '看台下的晨光',
        '绿茵场与红跑道',
        '朝阳映亮看台上的校徽。沿着白线绕过弯道，球场两端的篮架和中间的球门依次进入视野。',
        '教室里传来翻书声，窗帘的蓝色映着浅色课桌。午间，长桌整齐地排在橙色立柱旁。',
        '树影落在路面，从窗边向外望去，红墙与绿叶交叠。熟悉的校园在每个时刻都有不同的色彩。'
      ]
    ]
    const lines=writing[i] || [
      '尊重他人的付出，从一句谢谢开始。','把今天最想弄明白的问题写下来。',
      '给自己留出一段专心读书的时间。','认真做完眼前的小事。','相信自己，也学会欣赏同伴。',
      '每天多读几页书，多问一个为什么。','志向远大，脚踏实地。','愿每一天的努力都能被自己看见。'
    ].slice(i-3,i-2)
    g.textAlign='left'
    let y=i>2?438:146
    for (const [k,line] of lines.entries()){
      const title=i<3 && k<2
      g.font=(title?'bold 17':'14')+'px "Microsoft YaHei",sans-serif'
      g.fillStyle=title?ink:'#343434'
      for(let j=0;j<line.length;j+=17){
        g.fillText(line.slice(j,j+17),39,y,244)
        y+=title?24:20
      }
      y+=10
    }
    g.fillStyle=ink
    g.fillRect(26,574,268,1)
    g.font='bold 12px "Microsoft YaHei",sans-serif'
    g.textAlign='right'
    g.fillText('邢台市追光高级中学',286,600)
    g.fillRect(24,612,272,4)
  })},false)
}

// Gate lightboxes use illustrated portraits, with no individual names or scores.
function honours(logo,index) {
  const map=canvasMap(480,960,(c,w,h)=>{
    const purple='#402457', white='#fffefa', gold='#ffe9aa'
    const rand=sequence(141+index)
    function oval(x,y,a,b,color){
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill()
    }
    function line(text,x,y,size,color,font='KaiTi'){
      c.fillStyle=color;c.font='bold '+size+'px '+font+',serif';c.fillText(text,x,y)
    }
    c.textAlign='center'
    c.fillStyle=white;c.fillRect(0,0,w,h)
    c.fillStyle=purple;c.fillRect(0,0,w,124)
    c.fillStyle=gold;c.fillRect(0,124,w,3)
    c.save();c.beginPath();c.arc(64,62,39,0,Math.PI*2);c.clip()
    c.drawImage(logo.image,25,23,78,78);c.restore()
    line('邢台市追光高级中学',277,63,34,gold,'Microsoft YaHei')
    line('XINGTAI ZHUI GUANG SENIOR HIGH SCHOOL',277,88,14,white,'Arial')
    line('2025 高考喜报',240,209,56,'#252033')

    // Arched portrait on the school grounds.
    c.save()
    c.beginPath();c.roundRect(66,248,348,374,[174,174,24,24])
    c.strokeStyle='#e0d6bb';c.lineWidth=10;c.stroke();c.clip()
    c.fillStyle='#c1d9df';c.fillRect(60,242,360,390)
    c.fillStyle='#7c9954';c.fillRect(60,441,360,192)
    for(let i=0;i<60;i++){
      const r=18+rand()*39
      oval(60+rand()*360,315+rand()*120,r,r,['#2c5243','#54814f','#759951','#97ab62'][i%4])
    }
    c.fillStyle='#e2dbbd';c.fillRect(60,462,360,10)
    c.fillStyle='#9f5346';c.fillRect(60,525,360,32)
    c.translate(240,412)
    const long=[1,3,4,7,9,10].includes(index), glasses=[0,4,5,7,8,10].includes(index)
    const hair=['#231f25','#262636','#342728'][index%3], navy='#192844'
    const skin=['#efbf99','#f4cbae','#e5b18c','#f5c6a1'][index%4]
    if(long)oval(0,26,96,145,hair)
    oval(0,212,169,112,navy)
    oval(0,207,107,111,'#f9fcfa')
    oval(0,90,32,42,'#cb9070')
    for(const side of [-1,1]){
      c.save();c.scale(side,1)
      c.fillStyle=navy;c.beginPath();c.moveTo(0,139);c.lineTo(44,88);c.lineTo(91,113);c.lineTo(48,119);c.fill()
      c.strokeStyle='#ccdadf';c.lineWidth=5
      c.beginPath();c.moveTo(0,140);c.lineTo(0,218);c.moveTo(88,132);c.lineTo(135,207);c.stroke()
      c.restore()
    }
    c.drawImage(logo.image,46,156,29,29)
    c.rotate((rand()-.5)*.12)
    oval(0,-11,91,110,hair)
    for(const s of [-1,1])oval(s*73,14,13,20,'#d89d7b')
    oval(0,7,72+rand()*5,90,skin)
    for(let j=-4;j<=4;j++){
      const y=Math.abs(j)*7+(long?-17:2)+rand()*9
      oval(j*16,y-80,20,26+rand()*14,hair)
    }
    for(const s of [-1,1]){
      oval(s*31,-4,17,3,hair);oval(s*31,12,7,8,hair);oval(s*31-2,9,2,2,white)
      if(glasses){
        c.strokeStyle=navy;c.lineWidth=4;c.beginPath();c.roundRect(s*32-26,-3,52,34,11);c.stroke()
        c.fillStyle=navy;c.fillRect(-6,8,12,4)
      }
    }
    c.strokeStyle='#994f4a';c.lineWidth=3;c.lineCap='round'
    c.beginPath();c.moveTo(-17,54);c.quadraticCurveTo(0,61+rand()*11,17,54);c.stroke()
    c.restore()

    c.fillStyle=purple;c.beginPath();c.roundRect(48,651,384,156,12);c.fill()
    line('—  追光学子  —',240,707,39,white)
    c.fillStyle='#bca8ce';c.fillRect(68,725,344,2)
    line('2025 届　优秀毕业生',240,777,31,white)
    line('胸怀祖国　超越自我',240,859,29,purple)
    c.beginPath();c.moveTo(0,h-18);c.quadraticCurveTo(260,h-21,w,h-84);c.lineTo(w,h);c.lineTo(0,h);c.fill()
    line('邢 台 市 追 光 高 级 中 学',331,946,16,white)
  })
  return paint({map,roughness:.53,emissiveMap:map,emissive:0x777077},false)
}

function grille() {
  return paint({ map: canvasMap(256,256,g=>{
    g.fillStyle='#50545a'
    g.beginPath()
    g.arc(128,128,125,0,Math.PI*2)
    g.fill()
    g.translate(128,128)
    g.fillStyle='#21262b'
    for(let i=0;i<5;i++){
      g.rotate(2*Math.PI/5)
      g.beginPath()
      g.ellipse(26,66,.27*128,60,-.3,0,Math.PI*2)
      g.fill()
    }
    g.strokeStyle='#c4c1b8'
    g.lineWidth=3
    g.beginPath()
    for(let r=16;r<126;r+=9){g.moveTo(r,0);g.arc(0,0,r,0,Math.PI*2)}
    for(let i=0;i<12;i++){g.rotate(Math.PI/6);g.moveTo(0,0);g.lineTo(0,124)}
    g.stroke()
    g.fillStyle='#d2d2cd'
    g.beginPath()
    g.arc(0,0,25,0,Math.PI*2)
    g.fill()
  }), alphaTest:.45 },false)
}

// Local grain moves with the doors and runs lengthwise along the tabletops.
function woodGrain(){
  const rand=sequence(872)
  return canvasMap(256,512,(c,w,h)=>{
    c.fillStyle='#fff';c.fillRect(0,0,w,h)
    for(let x=-8;x<w+8;x+=.35+rand()*.9){
      const band=.5+.5*Math.sin(x*.37+1.6*Math.sin(x*.155))
      c.strokeStyle='rgba(77,48,32,'+(.012+rand()*.077+band*.035)+')'
      c.lineWidth=.3+rand()*.95
      c.beginPath()
      for(let y=0;y<=h;y+=4){
        const swell=7*Math.exp(-((x-98)**2/1250+(y-182)**2/4600))
        c.lineTo(x+2*Math.sin(y*.022+x*.035)+swell*Math.sin((x-98)*.08)+rand()*.42,y)
      }
      c.stroke()
    }
  })
}

export const surfaceKeys = ['paving','road','lawn','stucco','concrete','brick'].flatMap(n=>[n+'-color',n+'-normal',n+'-arm'])

export async function materials() {
  const textureLoader = new T.TextureLoader()
  const textures = {}
  const keys = [...surfaceKeys,'wall-sample','track-sample','bark','leaves','library-board']
  const [font,logo] = await Promise.all([
    new FontLoader().loadAsync(new URL('./materials/letters.json',import.meta.url).href),
    textureLoader.loadAsync(new URL('./materials/school-emblem.jpg',import.meta.url).href),
    ...keys.map(async key=>{
      const url=new URL(`./materials/${key}.webp`,import.meta.url)
      textures[key]=await textureLoader.loadAsync(url.href)
    })
  ])
  for(const [key,map] of Object.entries(textures)){
    map.anisotropy = 8
    map.wrapS = map.wrapT = key.endsWith('sample') ? T.MirroredRepeatWrapping : T.RepeatWrapping
    map.colorSpace = key.endsWith('-normal') || key.endsWith('-arm') ? T.NoColorSpace : T.SRGBColorSpace
  }
  logo.colorSpace = T.SRGBColorSpace
  logo.anisotropy = 8
  const labels = new Map(), letters = new Map()
  const wind = {value:0}
  const flag=flagMaterial(wind)
  const pane = glazing(new T.MeshPhysicalMaterial({color:0xb6d1dc,metalness:.36,roughness:.084,
    transparent:true,opacity:.63,depthWrite:false,side:T.DoubleSide,
    clearcoat:.92,clearcoatRoughness:.056,envMapIntensity:1.38}))
  pane.userData.cast = false
  pane.forceSinglePass = true
  const grain=woodGrain()
  const wallReflection={
    wallPlane:{value:[new T.Vector4(),new T.Vector4()]},
    wallView:{value:[new T.Matrix4(),new T.Matrix4()]},
    wallImage:{value:[null,null]}
  }
  const reflection={floorY:{value:-1000},floorView:{value:new T.Matrix4()},floorImage:{value:null}}
  return {
    textures,
    cladding:finish(enamelPanel(),'paint'),
    occlusion:contactShadow(),
    reflection,
    floorTile:porcelain(textures,reflection),
    tiles:porcelain(textures),
    wainscot:porcelain(textures,wallReflection),
    wallReflection,
    ceiling:plaster(paint({color:0xe9eff6,roughness:.94,emissive:0x515965}),textures),
    board:chalk(),
    linen:fabric(),
    leather:finish(new T.MeshPhysicalMaterial({roughness:.51,sheen:.34,sheenColor:0x6d605b,sheenRoughness:.73}),'paint'),
    wind,
    flag,
    wallFlag:fabric({map:flag.map,roughness:.83},false),
    lit:paint({color:0xfffcf6,emissive:0xfff9ea,emissiveIntensity:2.1},false),
    brushed:finish(paint({metalness:.84,roughness:.24,envMapIntensity:1.12}),'steel'),
    lining:plaster(paint({color:0xfbfafa,roughness:.91,emissive:0x525354}),textures),
    doorWood:finish(paint({map:grain,roughness:.305,emissive:0x230e06}),'wood'),
    mahogany:finish(paint({map:grain,color:0x813e2e,emissive:0x36160d,roughness:.285}),'wood'),
    wood:finish(paint({map:grain,color:0xf5cc85,roughness:.34,emissive:0x583d18}),'wood'),
    orange:finish(paint({color:0xf29b34,roughness:.23,metalness:.16,emissive:0x693305}),'paint'),
    badge:paint({map:logo,roughness:.5},false),
    stucco:tiled(textures,'stucco',3.6,.30,[1.92,2.01,2.08],'wall-sample'),
    concrete:tiled(textures,'concrete',3.1,.48,[2.01,2.34,2.81]),
    cement:tiled(textures,'stucco',2.4,.19,[2.05,2.10,2.13]),
    paving:tiled(textures,'paving',2.55,.46,[1.84,1.99,2.23]),
    asphalt:tiled(textures,'road',10,.58,[1.17,1.18,1.24]),
    campusAsphalt:campusAsphalt(textures),
    lawn:tiled(textures,'lawn',3.8,.78,[.64,1.56,.69]),
    brick:tiled(textures,'brick',3,.88,[.98,.85,.87]),
    plain:finish(paint({roughness:.86}),'paint'),
    trim:finish(paint({roughness:.59},false),'paint'),
    enamel:finish(paint({metalness:.085,roughness:.29}),'paint'),
    metal:finish(paint({metalness:.73,roughness:.275,envMapIntensity:1.23}),'steel'),
    chrome:finish(paint({metalness:.93,roughness:.15,envMapIntensity:1.31}),'steel'),
    panel:finish(paint({metalness:.23,roughness:.385}),'paint'),
    pane,
    clear:new T.MeshPhysicalMaterial({color:0xe1f2fd,metalness:.12,roughness:.056,transmission:.76,thickness:.16,ior:1.48,side:T.DoubleSide}),
    fan:grille(),
    posters:Array.from({length:11},(_,i)=>poster(i)),
    honours:Array.from({length:12},(_,i)=>honours(logo,i)),
    letter(char) {
      if (!letters.has(char)) {
        const geo = new T.ExtrudeGeometry(font.generateShapes(char,1),{depth:1,bevelSegments:1,bevelSize:.003,bevelThickness:.045,curveSegments:3})
        geo.center()
        letters.set(char,geo)
      }
      return letters.get(char)
    },
    label(str, font = 'bold 82px "Microsoft YaHei",sans-serif') {
      const id = str + font
      if (!labels.has(id)){
        const map=canvasMap(Math.max(128,Math.min(2048,str.length*100)),110,(g,w)=>{
          g.textAlign='center'
          g.textBaseline='middle'
          g.font=font
          g.fillStyle='white'
          g.fillText(str,w/2,58,w-4)
        })
        labels.set(id,paint({map,alphaTest:.36,roughness:.57},false))
      }
      return labels.get(id)
    }
  }
}


// Project in metres so joints continue across slab cuts, doors and narrow reveals.
function porcelain(textures,reflection) {
  const floor=reflection?.floorY
  const mat=paint({roughness:reflection?.214:.245,emissive:0x53504e})
  mat.customProgramCacheKey=()=>floor?'floorTile':reflection?'wainscot':'wallTile'
  mat.onBeforeCompile=shader=>{
    shader.uniforms.mottle={value:textures['stucco-color']}
    const surface='varying vec3 tilePosition, tileFace;\nvarying vec2 metres;\n'
    shader.vertexShader=surface+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      tilePosition=(instanceMatrix*vec4(position,1.)).xyz;
      tileFace=normalize(mat3(instanceMatrix)*normal);
      metres=tilePosition.xz;
      if(abs(tileFace.y)<.7){
        metres.x=abs(tileFace.x)>.7?tilePosition.z:tilePosition.x;
        // Start each run of skirting tiles at the base of its own storey.
        metres.y=${reflection?.wallPlane?'(position.y+.5)*length(instanceMatrix[1].xyz)':'tilePosition.y-.29'};
      }
    `)
    shader.fragmentShader=surface+'uniform sampler2D mottle;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        float glaze=${floor?'step(.99,tileFace.y)':'1.'};
        ${reflection?`
          const float size=.8;
          diffuseColor.rgb*=mix(vec3(.75,.85,1.),vec3(1.08,.795,.49),glaze);
          totalEmissiveRadiance=mix(vec3(.061,.095,.178),vec3(.152,.109,.077),glaze);
        `:`
          const float size=.30;
        `}
        vec2 grid=metres/size;
        vec2 edge=(fract(grid+.5)-.5)*size;
        vec2 pixel=max(fwidth(metres),vec2(.0001));
        // Integrate a thin grout line even when it is narrower than a pixel.
        vec2 joint=clamp((.0016+.5*pixel-abs(edge))/pixel,vec2(0.),min(vec2(1.),.0032/pixel));
        float grout=max(joint.x,joint.y)*glaze;
        float batch=fract(52.982*fract(dot(floor(grid),vec2(.06711,.005838))))-.5;
        float cloud=texture2D(mottle,metres*.58).r-.45;
        float glazeCloud=texture2D(mottle,metres*2.2+batch).r-.45;
        float variation=(batch*.052+cloud*.14+glazeCloud*.18)*glaze;
        diffuseColor.rgb*=1.+variation-.62*grout;
        totalEmissiveRadiance*=1.+.48*variation-.69*grout;
      `)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=mix(.94,clamp(roughnessFactor+variation+.61*grout,.16,.94),glaze);
      `)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec2 bevel=sign(edge)*(1.-smoothstep(vec2(.0016),vec2(.005),abs(edge)));
        bevel*=.16*glaze*(1.-smoothstep(vec2(.003),vec2(.014),pixel));
        vec3 slope=abs(tileFace.y)>.7?vec3(bevel.x,0.,bevel.y):
          abs(tileFace.x)>.7?vec3(0.,bevel.y,bevel.x):vec3(bevel,0.);
        normal=normalize(normal-mat3(viewMatrix)*slope);
      `)
    if(!reflection){
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float rim=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
        outgoingLight+=vec3(.09,.115,.14)*rim*rim*(1.-grout);
        #include <opaque_fragment>
      `)
      return
    }
    if(!floor){
      // Soften the courtyard's warm bounce on vertical tiles. Keep direct light and reflections intact.
      shader.fragmentShader=shader.fragmentShader.replace('#include <aomap_fragment>',`
        #include <aomap_fragment>
        vec3 bounce=reflectedLight.indirectDiffuse;
        reflectedLight.indirectDiffuse=mix(bounce,vec3(dot(bounce,vec3(.213,.715,.072))),.72);
      `)
    }
    Object.assign(shader.uniforms,reflection)
    shader.fragmentShader=`
      ${floor?`
        uniform float floorY;
        uniform mat4 floorView;
        uniform sampler2D floorImage;
      `:`
        uniform vec4 wallPlane[2];
        uniform mat4 wallView[2];
        uniform sampler2D wallImage[2];
      `}
      vec3 glazeSample(sampler2D source,vec2 uv,vec2 delta){
        vec3 c=texture2D(source,uv).rgb*2.;
        c+=texture2D(source,uv+delta).rgb+texture2D(source,uv-delta).rgb;
        delta.x=-delta.x;
        c+=texture2D(source,uv+delta).rgb+texture2D(source,uv-delta).rgb;
        return c/6.;
      }
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      ${floor?`
      if(glaze>.5 && abs(tilePosition.y-floorY)<.024){
        vec4 projected=floorView*vec4(metres.x,-metres.y,0.,1.);
      `:`
      int side=tileFace.x+tileFace.z>0.?1:0;
      vec4 plane=wallPlane[side];
      if(dot(tileFace,plane.xyz)>.99 && abs(dot(plane,vec4(tilePosition,1.)))<.014){
        vec4 projected=wallView[side]*vec4(tilePosition,1.);
      `}
        vec2 uv=projected.xy/projected.w+bevel*.044+vec2(cloud,glazeCloud)*.002;
        vec2 delta=vec2(.0017,.0035)*clamp(1.+variation*4.,.65,1.6);
        vec3 reflected=${floor?'glazeSample(floorImage,uv,delta)':
          'side==0?glazeSample(wallImage[0],uv,delta):glazeSample(wallImage[1],uv,delta)'};
        float grazing=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
        float sheen=(.102+.34*grazing*grazing)*(1.-grout);
        outgoingLight=mix(outgoingLight,reflected+max(reflected-.8,0.)*3.4,sheen);
      }
      #include <opaque_fragment>
    `)
  }
  return mat
}

function chalk() {
  const rand=sequence(572)
  return paint({map:canvasMap(800,384,c=>{
    c.fillStyle='#1f4843'
    c.fillRect(0,0,800,384)
    for(let i=0;i<1200;i++){
      const x=rand()*800, y=rand()*384
      c.beginPath()
      c.moveTo(x,y)
      c.quadraticCurveTo(x-45,y-34,x+46,y-59)
      c.lineWidth=rand()*12
      c.strokeStyle='#ebfffa05'
      c.stroke()
    }
  }),roughness:.87})
}


function flagMaterial(wind) {
  const map=canvasMap(384,256,c=>{
    c.scale(12.8,12.8)
    c.fillStyle='#d51e23'
    c.fillRect(0,0,30,20)
    c.fillStyle='#ffde37'
    for(const [x,y,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]) {
      c.beginPath()
      const heading=r===3?-Math.PI/2:Math.atan2(5-y,5-x)
      for(let i=0;i<10;i++){
        const a=heading+i*Math.PI/5, rad=r*(i%2?.382:1)
        c.lineTo(x+rad*Math.cos(a),y+rad*Math.sin(a))
      }
      c.fill()
    }
  })
  const cloth=paint({map,side:T.DoubleSide,roughness:.91})
  cloth.onBeforeCompile=shader=>{
    shader.uniforms.wind=wind
    shader.vertexShader=`uniform float wind;
      vec3 flutter(vec3 p) {
        float u=p.x/3.15;
        float wave=sin(p.x*3.05 + p.y*.61 - wind*4.);
        float ripple=sin(p.x*6.4 - p.y*.82 - wind*6.1);
        float breeze=.77+.22*sin(wind*1.7);
        return vec3(p.x - u*.128*wave,
          p.y - u*(.35+.12*ripple+.19*(1.-breeze)),
          p.z + u*(.38*wave+.144*ripple)*breeze);
      }
    `+shader.vertexShader.replace('#include <beginnormal_vertex>',`
      vec3 origin=flutter(position);
      vec3 objectNormal=normalize(cross(
        flutter(position+vec3(.015,0.,0.))-origin,
        flutter(position+vec3(0.,.015,0.))-origin));
    `).replace('#include <begin_vertex>','vec3 transformed=origin;')
  }
  return cloth
}


function enamelPanel() {
  const rand=sequence(408)
  const map=canvasMap(384,768,(g,w,h)=>{
    g.fillStyle='#ebedee'
    g.fillRect(0,0,w,h)
    for(let i=0;i<190;i++) {
      const x=rand()*w, y=rand()*h
      g.fillStyle=rand()<.43?'#343c4604':'#ffffff07'
      g.fillRect(x,y,1+rand()*3,6+rand()*89)
    }
    for(let i=0;i<16;i++){
      const x=rand()*w, y=rand()>.6?0:rand()*h
      const shade=g.createLinearGradient(0,y,0,y+172)
      shade.addColorStop(0,'#252c390e')
      shade.addColorStop(1,'#252c3900')
      g.fillStyle=shade
      g.fillRect(x,y,2+rand()*6,172)
    }
    const shade=g.createLinearGradient(0,0,0,h)
    shade.addColorStop(0,'#71818d27')
    shade.addColorStop(.067,'#89909d00')
    shade.addColorStop(.88,'#89909d00')
    shade.addColorStop(1,'#22273317')
    g.fillStyle=shade
    g.fillRect(0,0,w,h)
  })
  return paint({map,roughness:.44,metalness:.32})
}

function contactShadow() {
  const map=canvasMap(96,96,g=>{
    const grad=g.createRadialGradient(48,48,0,48,48,48)
    grad.addColorStop(0,'rgba(22,17,16,.79)')
    grad.addColorStop(.18,'rgba(32,27,21,.54)')
    grad.addColorStop(.5,'rgba(34,31,27,.25)')
    grad.addColorStop(1,'rgba(35,29,25,0)')
    g.fillStyle=grad
    g.fillRect(0,0,96,96)
  })
  const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
  mat.userData.cast=false
  return mat
}
