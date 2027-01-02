import * as T from 'three'
import { canvasMap, fabric } from './materials.js'
import { sequence } from './structure.js'

function terry(){
  const map=canvasMap(1024,352,(c,w,h)=>{
    const random=sequence(347)
    c.fillStyle='#619ee6'
    c.fillRect(0,0,w,h)
    // Low loops in the pile form broken, gently curved ribs across the towel.
    c.lineCap='round'
    for(let x=59;x<w-35;x+=61)for(let y=37;y<h-35;y+=86){
      const u=x+random()*7, v=y+random()*10
      c.beginPath()
      c.moveTo(u,v)
      c.quadraticCurveTo(u+6,v+23,u-3,v+46+10*random())
      for(const [width,color] of [[12,'#c1e5ff52'],[8,'#4278bb80'],[4,'#346ab4a0']]){
        c.lineWidth=width;c.strokeStyle=color;c.stroke()
      }
    }
    for(let i=0;i<16;i++){
      c.strokeStyle=i===13?'#346fb2':i%2?'#90c2f5':'#6097d5'
      c.lineWidth=1
      c.strokeRect(i+.5,i+.5,w-2*i-1,h-2*i-1)
    }
    // A line of lockstitch follows the bound hem.
    c.strokeStyle='#d5eaffbb';c.lineWidth=1.5;c.setLineDash([4,4])
    c.strokeRect(9,9,w-18,h-18)
    const pixels=c.getImageData(0,0,w,h), data=pixels.data
    for(let i=0;i<data.length;i+=4){
      const fuzz=(random()+random()-1)*63
      for(let k=0;k<3;k++)data[i+k]+=fuzz
    }
    c.putImageData(pixels,0,0)
  })
  return fabric({map,bumpScale:.89,emissiveMap:map,emissive:0x494c53,
    side:T.DoubleSide,roughness:1,vertexColors:true})
}

// Only the two short ends fall over the pillow. The long hems lie on top.
function drape(checkered){
  const top=checkered?.286:.2965
  const x=checkered?[[0,0],[.06,0],[.12,0],[.18,0],[.24,0],[.277,.001],[.31,.009],[.326,.024],[.333,.043],[.339,.058]]:
    [[0,0],[.06,0],[.11,0],[.18,.002],[.24,.01],[.284,.018],[.316,.032],[.328,.05],[.334,.064],[.338,.072]]
  const z=checkered?[[0,0],[.025,0],[.05,0],[.075,0],[.1,0],[.115,0],[.119,.001],[.12,.005]]:
    [[0,0],[.025,0],[.05,0],[.075,.001],[.1,.004],[.115,.007],[.119,.009],[.12,.013]]
  function profile(half){
    let len=0
    const pts=half.map(([p,d],i)=>{
      if(i)len+=Math.hypot(p-half[i-1][0],d-half[i-1][1])
      return [p,d,len]
    })
    return pts.slice(1).reverse().map(([p,d,t])=>[-p,d,-t]).concat(pts)
      .map(([p,d,t])=>[p,d,.5+.5*t/len])
  }
  const rows=profile(z),cols=profile(x)
  const g=new T.PlaneGeometry(1,1,cols.length-1,rows.length-1),colors=[]
  let i=0
  for(const [v,dz,t] of rows)for(const [u,dx,s] of cols){
    const ripple=Math.sin(56*v+5*u)+.55*Math.cos(31*u+13*v)
    const fold=Math.cos(48*v+.7*Math.sin(12*u)+.4)
    const crown=(1-(u/.34)**2)*(1-(v/.12)**2)
    const y=top+.009+.002*ripple+crown*(.006+.005*fold)-dx-dz
    g.attributes.position.setXYZ(i,u+.07*dx*ripple,y,v+.015*u+.002*Math.sin(33*u))
    g.attributes.uv.setXY(i++,s,t)
    const shade=Math.abs(v)===.12?.45:.98+crown*(.23*fold+.07*ripple)-1.8*(dx+dz)
    colors.push(shade,shade,shade)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  return g
}

const plaid=drape(true),round=drape(false)
export function pillowTowel(g,p,x,y,z,checkered){
  g.m.pillowTowel??=terry()
  g.put(p,checkered?plaid:round,g.m.pillowTowel,x,y,z,1,1,1,0xffffff)
}
