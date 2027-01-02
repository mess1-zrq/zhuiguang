import * as T from 'three'

// Low folded metal roof. Each section stays attached to its own top slab.
const skins=new Map()
const metal=0x687889, seam=0x52606f, edge=0x414c57
export function hipRoof(g,p,x,y,z,i,k,nx,nz,bay,depth=bay,color=metal) {
  const m=g.m, cx=i-(nx-1)/2, cz=k-(nz-1)/2
  const a=i===0?-.61:-.5, b=i===nx-1?.61:.5
  const c=k===0?-.58:-.5, d=k===nz-1?.58:.5
  const height=(u,v)=>1.21*Math.min(nx/2-Math.abs(cx+u),nz/2-Math.abs(cz+v))/(nz/2)
  const point=(u,v)=>[x+u*bay,y+height(u,v),z+v*depth]
  // Split where the ridge crosses a slab. Use the higher diagonal at a hip.
  const vertices=[]
  for(const [l,r] of [[a,0],[0,b]])for(const [f,h] of [[c,0],[0,d]]) {
    const q=[[l,f],[l,h],[r,h],[r,f]].map(([u,v])=>[u,height(u,v),v])
    if(q[0][1]+q[2][1]<q[1][1]+q[3][1])q.push(q.shift())
    for(const j of [0,1,2,0,2,3])vertices.push(...q[j])
  }
  const key=vertices.join()
  if(!skins.has(key)){
    const mesh=new T.BufferGeometry()
    mesh.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    mesh.computeVertexNormals()
    skins.set(key,mesh)
  }
  g.put(p,skins.get(key),m.panel,x,y,z,bay,1,depth,color)
  for(const s of [-1,1]){
    if(s*cz===(nz-1)/2){
      g.box(p,m.trim,x+(a+b)*bay/2,y-.179,z+s*depth*.534,(b-a)*bay,.06,.31,edge)
      g.box(p,m.panel,x+(a+b)*bay/2,y-.138,z+s*depth*.565,(b-a)*bay,.21,.095,edge)
      g.box(p,m.metal,x+(a+b)*bay/2,y-.054,z+s*depth*.582,(b-a)*bay,.056,.093,0xa0a7ad)
    }
    if(s*cx===(nx-1)/2){
      g.box(p,m.trim,x+s*bay*.547,y-.186,z+(c+d)*depth/2,.378,.06,(d-c)*depth,edge)
      g.box(p,m.panel,x+s*bay*.598,y-.146,z+(c+d)*depth/2,.084,.21,(d-c)*depth,edge)
      g.box(p,m.metal,x+s*bay*.608,y-.066,z+(c+d)*depth/2,.093,.056,(d-c)*depth,0xa0a7ad)
    }
  }
  // The ribs run downhill on each face and stop exactly at a hip or ridge.
  const dx=nx/2-Math.abs(cx), dz=nz/2-Math.abs(cz)
  for(let q=-.42;q<.5;q+=1/6){
    const u=nx/2-Math.abs(cx+q), v=nz/2-Math.abs(cz+q)
    for(const s of [-1,1]){
      const from=Math.max(c,-cz), to=Math.min(d,-cz)
      const lo=s>0?Math.max(from,nz/2-u-cz):c
      const hi=s>0?d:Math.min(to,u-nz/2-cz)
      if(hi>lo)g.rod(p,m.metal,point(q,lo),point(q,hi),.012,seam)
    }
    const lo=cx>0?Math.max(a,nx/2-v-cx):a
    const hi=cx>0?b:Math.min(b,v-nx/2-cx)
    if(hi>lo)g.rod(p,m.metal,point(lo,q),point(hi,q),.012,seam)
  }
  if(cz===0 && dx>=nz/2) {
    const lo=Math.max(a,(nz-nx)/2-cx), hi=Math.min(b,(nx-nz)/2-cx)
    g.rod(p,m.panel,point(lo,0),point(hi,0),.068,0x87939b)
  }
  if(Math.abs(dx-dz)<1) {
    const low=Math.max(dx-.5,dz-.5)||-.08, high=Math.min(dx+.5,dz+.5,nz/2)
    const hip=(t,s)=>point(Math.sign(cx)*(nx/2-t)-cx,s*(nz/2-t)-cz)
    for(const s of cz?[Math.sign(cz)]:[-1,1])g.rod(p,m.panel,hip(low,s),hip(high,s),.047,0x87939b)
  }
}
