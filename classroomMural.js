import { canvasMap, paint } from './materials.js'
import { sequence } from './structure.js'

// Video 04, 4.56 s. Draw once for all the rear boards, without the pinned notices.
let mural
export function classMural(){
  if(mural)return mural
  const map=canvasMap(2016,640,(c,w,h)=>{
    const rand=sequence(456), chalk='#dcebe2', green='#24463e'
    c.scale(2,2)
    c.lineCap=c.lineJoin='round'
    const path=(d,color,width)=>{
      const p=new Path2D(d)
      if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke(p)}
      else{c.fillStyle=color;c.fill(p)}
    }
    const oval=(x,y,a,b,angle,color)=>{
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,angle,0,Math.PI*2);c.fill()
    }
    c.fillStyle=green;c.fillRect(0,0,1008,320)
    for(let i=0;i<700;i++){
      const x=rand()*1140-60,y=rand()*390
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+12,y-53,x+88,y-68)
      c.lineWidth=3+rand()*20;c.strokeStyle=i%3?'#dbf5e408':'#0e141915';c.stroke()
    }

    // Sails, a paper plane and the layered crests of the waves.
    path('M5 185 Q58 111 26 32 Q119 33 162 122 Q106 92 72 156 Q71 96 48 66 Q63 128 5 185','#e8cf89')
    for(let i=0;i<4;i++)path(`M0 ${80+i*26} q46 -42 116 -16`,i%2?'#f8e9ba':'#48625b',8)
    path('M8 22 Q66 16 127 61 M87 52 Q137 72 159 112','#faedba',3)
    for(let i=0;i<3;i++){
      c.save();c.translate(0,i*31)
      path('M0 180 Q21 131 83 144 Q51 149 57 174 Q101 191 134 157 L121 179 Q179 146 225 199 L232 331 H0Z',['#4c90ad','#6cb6d3','#5398bf'][i])
      path('M0 179 Q21 131 83 144 M121 179 Q170 149 202 183','#b2dce8',3)
      c.restore()
    }
    path('M112 168 L162 127 L205 115 L201 141 L166 141 L154 151 L153 139Z',chalk)
    path('M154 151 L159 134 L204 116','#659ca6',2)
    for(let i=0;i<45;i++)oval(rand()*224,219+rand()*99,2+rand()*14,2,-.31,i%3?'#acf6ff5e':'#f9b7d384')

    // Flower bank and scattered leaves climbing into the margin.
    path('M615 320 C685 258 729 289 805 235 S922 161 1008 134 V320Z','#e96b80')
    for(let i=0;i<100;i++){
      const x=660+rand()*365, y=304-(x-660)*.47+rand()*(x-660)*.53
      oval(x,y,rand()*11+2,3+rand()*3,rand()*3,i%3?'#c7435977':'#f9b69db5')
    }
    for(let i=0;i<26;i++){
      const x=705+rand()*300,y=316-rand()*Math.pow((x-650)/360,1.2)*236
      oval(x-6,y,10,4,.93,'#387948')
      oval(x+5,y-4,10,5,-1.12,'#68a153')
      if(i%2)continue
      for(let j=0;j<5;j++)oval(x+6*Math.cos(1.257*j),y-15+6*Math.sin(1.257*j),5,4,j,'#f9b2b6')
      oval(x,y-15,3,3,0,'#ffe597')
    }

    c.font='bold 25px KaiTi, STKaiti, serif'
    c.fillStyle=chalk
    c.fillText('以书为帆',133,35);c.fillText('赴远方',161,63)
    c.fillText('少年没有乌托邦，心向',609,35)
    c.fillText('远方自明朗',622,64)
    c.fillStyle='#eca6b3'
    for(const [i,s] of ['积蓄','力量','向阳生长'].entries())c.fillText(s,679,99+i*29)

    // Open book and geared mechanism linked to the hollow chalk lettering.
    path('M223 86 Q253 57 276 91 Q296 59 322 82 L304 141 Q279 127 265 148 Q256 125 233 133Z M276 91 L265 148 M230 142 L267 159 L351 159 M567 177 L635 159 L648 137 L674 131 L641 164 L637 204',chalk,3)
    for(let i=0;i<4;i++)path(`M236 ${90+i*10} q14 -7 29 5 M282 ${96+i*10} q9 -11 23 -9`,chalk,1.6)
    for(const [x,y,r] of [[812,90,20],[860,75,29]]){
      c.save();c.translate(x,y)
      c.beginPath()
      for(let i=0;i<40;i++){
        const a=i*Math.PI/20, d=i%4<2?r:r*.79
        c.lineTo(Math.cos(a)*d,Math.sin(a)*d)
      }
      c.closePath();c.lineWidth=2.5;c.strokeStyle='#b2d3cd';c.stroke()
      c.beginPath();c.arc(0,0,r*.39,0,Math.PI*2);c.stroke()
      c.restore()
    }
    path('M804 142 L849 114 L899 96 M791 151 L850 136 M637 223 l-7 14 7 8 -9 11',chalk,2.6)
    for(const [x,y,r] of [[848,125,13],[798,146,5],[637,214,9],[637,187,5]]){
      oval(x,y,r,r,0,chalk);oval(x,y,r-3,r-3,0,green)
    }
    for(const [x,y,a,d] of [
      [326,36,-.12,'M13 19 H112 M63 1 V36 M27 112 V40 H99 V112 M29 64 H97 M29 88 H97 M4 114 H120'],
      [475,29,-.06,'M18 26 H100 M4 61 H120 M62 4 V110 M16 82 V112 H107 V81'],
      [375,180,.04,'M8 19 H61 M18 3 V74 M52 3 V74 M19 38 H51 M19 56 H51 M3 75 H65 M22 91 L5 113 M49 92 L61 105 M72 115 Q83 99 82 66 V8 H122 V115 L110 110 M83 42 H121 M83 73 H121'],
      [531,177,-.06,'M0 16 V66 H98 V16 H0 M49 0 V124']
    ]){
      c.save();c.translate(x,y);c.rotate(a)
      path(d,chalk,19);path(d,green,12)
      c.restore()
    }
    // Break up solid fills and strokes with dry pigment and pinholes.
    const pixels=c.getImageData(0,0,w,h),rgb=pixels.data
    for(let i=0;i<rgb.length;i+=4){
      const grain=(rand()+rand()-1)*32, fade=rand()<.075?.58:1
      for(let j=i;j<i+3;j++)rgb[j]=rgb[j]*fade+grain
    }
    c.putImageData(pixels,0,0)
  })
  mural=paint({map,roughness:.94},false)
  return mural
}
