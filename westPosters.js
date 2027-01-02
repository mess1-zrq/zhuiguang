import { canvasMap, paint } from './materials.js'

// Illustrative portraits and subject labels keep the original purple and white layout.
function portrait(c,index){
  const long=index%3===1, hair=['#27242a','#1a1b25','#37312d'][index%3]
  function oval(x,y,w,h,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
  }
  c.save()
  c.translate(192,306)
  oval(0,0,140,140,'#b9b6bf')
  oval(0,0,137,137,'#f5f3ed')
  oval(0,0,131,131,'#a7b8bf');c.clip()
  c.fillStyle='#748a72';c.fillRect(-140,-31,280,174)
  for(let i=0;i<14;i++)oval(i*22-140,-21,24,29+(i%4)*10,i%2?'#475c51':'#586f5e')
  c.fillStyle='#d9d6c8';c.fillRect(-140,4,280,9)
  if(long)oval(0,15,70,103,hair)
  oval(0,132,114,73,'#172437')
  oval(0,138,67,89,'#e5ebe4')
  oval(0,46,19,24,'#cf9c80')
  oval(0,-31,57,66,hair)
  for(const s of [-1,1]){
    oval(s*48,-3,9,15,'#ce9578')
    c.strokeStyle='#637b71';c.lineWidth=5
    c.beginPath();c.moveTo(0,87);c.lineTo(s*38,57);c.lineTo(s*98,103);c.stroke()
  }
  oval(0,-12,48,60,'#e5b89b')
  for(let j=-3;j<=3;j++)oval(13*j,-60+Math.sin(j+index)*7,16,13+Math.abs(j)*4,hair)
  for(const s of [-1,1]){
    oval(s*19,-19,11,2,hair);oval(s*19,-9,5,3,hair)
    if(index%2){
      c.strokeStyle='#443c3c';c.lineWidth=3
      c.beginPath();c.roundRect(s*19-16,-19,32,21,8);c.stroke()
      c.fillStyle=hair;c.fillRect(-4,-12,8,3)
    }
  }
  c.strokeStyle='#9b5b52';c.lineWidth=2.5
  c.beginPath();c.moveTo(-10,21);c.quadraticCurveTo(0,26+index%4,10,21);c.stroke()
  c.restore()
}

export function westPosters(m){
  return ['语文','数学','英语','物理','化学','生物','地理','历史','政治','进步','励志','勤奋','笃学','卓越','优秀','求真','明志'].map((subject,i)=>{
    const map=canvasMap(384,608,(c,w,h)=>{
      const purple='#372948',white='#f7f6f4'
      c.fillStyle=white;c.fillRect(0,0,w,h)
      c.fillStyle=purple;c.fillRect(0,0,w,72)
      c.beginPath();c.moveTo(0,h);c.quadraticCurveTo(204,616,w,558);c.lineTo(w,h);c.fill()
      c.save();c.beginPath();c.arc(53,36,24,0,Math.PI*2);c.clip()
      c.drawImage(m.badge.map.image,29,12,48,48);c.restore()
      c.textAlign='center'
      function line(t,x,y,size,col,font='Microsoft YaHei'){
        c.fillStyle=col;c.font='bold '+size+'px '+font;c.fillText(t,x,y,354)
      }
      line('邢台市追光高级中学',201,39,22,white)
      line('ZHUI GUANG SENIOR HIGH SCHOOL',201,55,10,white,'Arial')
      line(i<9?'2025高考单科学霸':i<13?'2025高考提分榜':'2025高考600分以上',192,131,36,purple,'KaiTi')
      portrait(c,i)
      c.fillStyle=purple;c.beginPath();c.roundRect(66,407,252,112,7);c.fill()
      line('—  追 光 学 子  —',192,450,26,white,'KaiTi')
      c.fillStyle='#ab9fb6';c.fillRect(77,462,230,1)
      line(subject+' · 荣誉榜',192,502,27,white)
      line('胸怀祖国　超越自我',192,554,22,purple)
    })
    return paint({map,roughness:.59,emissiveMap:map,emissive:0x4a474b},false)
  })
}
