import { canvasMap, paint } from './materials.js'

const ink='#142b3b',red='#b33828'
const sans='"Microsoft YaHei",sans-serif',serif='Georgia,"Microsoft YaHei",serif'
function text(c,str,x,y,size,color=ink,font=sans,align='left'){
  c.font=size+'px '+font
  c.textAlign=align;c.fillStyle=color;c.fillText(str,x,y)
}
function line(c,path,color=ink,width=5){
  c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(path))
}
function dot(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}

// Each row gives a heading followed by the examples on that slide.
function chinese(c,i,color){
  const [title,author,first,second,note]=[
    ['《登高》中的叠词','杜甫','无边落木萧萧下，','不尽长江滚滚来。','“萧萧”写落叶之声，“滚滚”写江水之势。'],
    ['《赤壁赋》中的动静','苏轼','清风徐来，','水波不兴。','风在动，水面却平静。两句写出江上的清幽。'],
    ['《琵琶行》中的比喻','白居易','嘈嘈切切错杂弹，','大珠小珠落玉盘。','诗人用珠落玉盘的声音，写出琴声的清脆错落。']
  ][i]
  dot(c,975,284,71,'#d76a48')
  for(const [y,tint] of [[445,'#c4d4d0'],[496,'#8ba9a6'],[540,'#446b70']]){
    c.beginPath();c.moveTo(656,555)
    for(let x=660;x<=1280;x+=5){
      const z=x+y*3
      c.lineTo(x,Math.min(555,y+(1000-x)*.26+44*Math.sin(z*.022)+12*Math.sin(z*.085)+5*Math.sin(z*.33)))
    }
    c.lineTo(1280,555);c.fillStyle=tint;c.fill()
  }
  text(c,author,85,238,38,color)
  text(c,first,80,359,77,ink,'KaiTi,SimSun,serif')
  text(c,second,80,474,77,ink,'KaiTi,SimSun,serif')
  text(c,note,80,632,41,color)
  return title
}

function english(c,i,color){
  const [title,phrase,lead,focus,tail,explanation]=[
    ['定语从句中的关系代词','who  引导定语从句','The girl ','who won the race',' is my sister.','who 指代先行词 the girl，在从句中作主语。'],
    ['现在分词作状语','分词短语表示伴随动作','','Walking home',', I listened to a podcast.','walking 的逻辑主语是 I，表示“我”边走边听。'],
    ['虚拟语气','与现在事实相反的假设','If I ','were',' you, I would try again.','从句用过去式，主句用 would 加动词原形。']
  ][i]
  text(c,phrase,80,242,43,color)
  let x=80
  for(const part of [lead,focus,tail]){
    text(c,part,x,376,55,part===focus?red:ink,serif)
    const w=c.measureText(part).width
    if(part===focus)line(c,'M'+x+' 399h'+w,red,4)
    x+=w
  }
  text(c,explanation,80,534,42)
  return title
}

function maths(c,i,color){
  const [title,equation,step,result]=[
    ['椭圆的焦点','x²/25 + y²/9 = 1','c² = 25 − 9 = 16','焦点为 (−4, 0) 和 (4, 0)'],
    ['双曲线的渐近线','x²/9 − y²/4 = 1','a = 3，b = 2','渐近线  y = ±(2/3)x'],
    ['抛物线的焦点与准线','y² = 8x','2p = 8，p = 4','焦点 (2, 0)，准线 x = −2']
  ][i]
  text(c,equation,74,276,57,color,serif)
  text(c,step,74,398,48,ink,serif)
  text(c,result,74,532,42)
  c.translate(927,394)
  line(c,'M-258 0H260l-15 -8m15 8l-15 8M0 222V-221l-8 15m8 -15l8 15','#5c7081',3)
  text(c,'x',243,37,32,ink,serif);text(c,'y',16,-198,32,ink,serif)
  text(c,'O',-32,35,28,ink,serif)
  if(i===0){
    c.beginPath();c.ellipse(0,0,215,129,0,0,Math.PI*2);c.lineWidth=7;c.strokeStyle=color;c.stroke()
    for(const s of [-1,1])dot(c,172*s,0,9,red)
  }else if(i===1){
    c.setLineDash([12,9]);line(c,'M-246 -164L246 164M-246 164L246 -164',red,4);c.setLineDash([])
    for(const s of [-1,1]){
      c.beginPath()
      for(let y=-140;y<=140;y++)c.lineTo(s*111*Math.sqrt(1+(y/74)**2),y)
      c.strokeStyle=color;c.lineWidth=7;c.stroke()
    }
  }else{
    line(c,'M200 -200Q-200 0 200 200',color,7)
    line(c,'M-50 -200v400',red,4);dot(c,50,0,9,red);text(c,'F',62,-16,34,red,serif)
  }
  return title
}

function physics(c,i,color){
  const [title,given,step,result]=[
    ['串联电路的分压','R₁ = 2 Ω，R₂ = 4 Ω','I = 12 V / 6 Ω = 2 A','U₁ = 4 V，U₂ = 8 V'],
    ['并联电路的分流','R₁ = 3 Ω，R₂ = 6 Ω','I₁ = 2 A，I₂ = 1 A','I = I₁ + I₂ = 3 A'],
    ['电阻消耗的功率','U = 12 V，R = 6 Ω','I = U / R = 2 A','P = UI = 24 W']
  ][i]
  for(const [j,str] of [given,step,result].entries())text(c,str,75,275+122*j,49,j===2?color:ink,serif)
  c.translate(925,380)
  line(c,'M-215 -76V152H-13M13 152H215V-76M-13 108v88M13 128v48',color,6)
  text(c,i===1?'6 V':'12 V',0,246,41,color,serif,'center')
  line(c,'M-215 -76H215'+(i===1?'M-215 -76V54H215V-76':''),color,6)
  const resistors=i===0?[[-108,-76],[108,-76]]:i===1?[[0,-76],[0,54]]:[[0,-76]]
  for(const [j,[x,y]] of resistors.entries()){
    c.fillStyle='#fbe9c8';c.strokeStyle=color
    c.fillRect(x-66,y-24,132,48);c.strokeRect(x-66,y-24,132,48)
    text(c,i===2?'R':['R₁','R₂'][j],x,y-42,38,ink,serif,'center')
  }
  return title
}

function chemistry(c,i,color){
  const [title,formula,shape,angle,symbol]=[
    ['水分子的空间结构','H₂O','V 形','104.5°','O'],
    ['氨分子的空间结构','NH₃','三角锥形','107°','N'],
    ['甲烷分子的空间结构','CH₄','正四面体形','109.5°','C']
  ][i]
  text(c,formula,75,284,82,color,serif)
  text(c,'中心原子有 '+(2-i)+' 对孤电子对',75,390,44)
  text(c,'空间结构为'+shape,75,479,44)
  text(c,'键角约为 '+angle,75,568,44)
  c.translate(922,380)
  const bonds=i===0?[[-142,110],[142,110]]:[[-182,65],[12,187,'front'],[175,92,'back']]
  if(i===2)bonds.push([0,-170])
  for(const [x,y,side] of bonds){
    // Solid and hashed wedges distinguish bonds in front of and behind the page.
    c.save();c.rotate(Math.atan2(y,x))
    const depth=Math.hypot(x,y)-34,bond='#6a829a'
    if(side==='front'){
      c.fillStyle=bond;c.fill(new Path2D('M42 0L'+depth+' -23v46Z'))
    }else if(side==='back'){
      for(let a=76;a<depth;a+=15)line(c,'M'+a+' '+(-a*.13)+'v'+(a*.26),bond,7)
    }else line(c,'M0 0H'+depth,bond,14)
    c.restore()
    dot(c,x,y,46,'#d9e1e8');text(c,'H',x,y+16,48,ink,serif,'center')
  }
  dot(c,0,0,74,[red,'#2258a4',ink][i]);text(c,symbol,0,21,63,'white',serif,'center')
  for(let j=0;j<2-i;j++)for(const d of [-1,1]){
    dot(c,(i?0:j?52:-52)+d*12,-96,8,color)
  }
  return title
}

function biology(c,i,color){
  const [title,lead,detail,note]=[
    ['食物链中的营养级','草 → 兔 → 狐','草是生产者，属于第一营养级。','兔属于第二营养级。'],
    ['能量传递效率','相邻营养级的同化量','下一级同化量 ÷ 上一级同化量','图中每一级的传递效率为 10%。'],
    ['能量流动的特点','单向流动，逐级递减','部分能量经呼吸作用以热能散失。','还有部分能量流向分解者。']
  ][i]
  text(c,lead,70,276,51,color)
  text(c,detail,70,397,38);text(c,note,70,488,38)
  for(let j=0;j<3;j++){
    const w=158+j*119,y=222+j*116
    c.fillStyle=['#984623','#9a6a0c',color][j]
    c.fillRect(963-w/2,y,w,103)
    text(c,i===1?['10','100','1000'][j]:['狐','兔','草'][j],963,y+69,48,'white',sans,'center')
  }
  text(c,i===1?'同化量（相对值）':'能量金字塔',963,619,33,color,sans,'center')
  return title
}

// Sample once per campus load. All six subjects are represented, one per room.
export function fourthFloorLessons(){
  const subjects=[
    ['语文','#943326',chinese],['数学','#174e88',maths],['英语','#613d83',english],
    ['物理','#0a5968',physics],['化学','#3f438b',chemistry],['生物','#216343',biology]
  ]
  return Array.from({length:subjects.length},()=>{
    const [subject,color,draw]=subjects.splice(Math.floor(Math.random()*subjects.length),1)[0]
    let title
    const map=canvasMap(1280,720,(c,w,h)=>{
      c.fillStyle='#fcfbf6';c.fillRect(0,0,w,h)
      c.fillStyle=color;c.fillRect(0,0,w,16);c.fillRect(1007,16,208,95)
      text(c,'高二  '+subject,1111,79,37,'white',sans,'center')
      line(c,'M68 144H1214',color,3)
      c.save()
      title=draw(c,Math.floor(Math.random()*3),color)
      c.restore()
      text(c,title,66,108,66,color)
    })
    return paint({name:subject+' · '+title,map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.64,roughness:.27},false)
  })
}
