import { Euler, TorusGeometry } from 'three'

export function officePipes(g,p,edge){
  const m=g.m, black=0x22252d, steel=0x747776, red=0x9a2921
  const next=g.site.buildings.find(b=>b.plan?.id==='D').plan
  const end=g.x-(next.x-next.w/2)+.14
  const bend=.135, r=.07, elbow=new TorusGeometry(bend,r,12,12,Math.PI/2)
  const wheel=new TorusGeometry(.057,.009,6,20)
  for(const i of [0,1]){
    const x=edge-.59+i*.235, y=3.50+i*.164, z=.46+i*.264
    const start=next.z+next.d/2-g.z-.71-i*.31
    // Turn into the neighbouring west wall, then drop into the office wall at the other end.
    g.rod(p,m.panel,[start,y,end],[start,y,z-bend],r,black)
    g.put(p,elbow,m.panel,start+bend,y,z-bend,1,1,1,black,new Euler(Math.PI/2,Math.PI,0))
    g.rod(p,m.panel,[start+bend,y,z],[x-bend,y,z],r,black)
    g.put(p,elbow,m.panel,x-bend,y-bend,z,1,1,1,black)
    g.rod(p,m.panel,[x,y-bend,z],[x,2.68+bend,z],r,black)
    g.put(p,elbow,m.panel,x,2.68+bend,z-bend,1,1,1,black,new Euler(Math.PI,Math.PI/2,0))
    g.rod(p,m.panel,[x,2.68,z-bend],[x,2.68,.15],r,black)
    g.rod(p,m.metal,[x,2.68,.16],[x,2.68,.204],.106,black)
    for(const u of [-4.61,-.51])g.rod(p,m.metal,[u-.02,y,z],[u+.02,y,z],.084,steel)
    const v=3.011+i*.101
    for(const h of [v-.119,v+.119])g.rod(p,m.metal,[x,h-.018,z],[x,h+.018,z],.099,steel)
    g.ball(p,m.panel,x,v,z,.089,black)
    g.rod(p,m.metal,[x,v,z],[x,v,z+.128],.019,steel)
    g.put(p,wheel,m.enamel,x,v,z+.13,1,1,1,red)
    for(const t of [-1,1])g.rod(p,m.enamel,[x-.04,v-.04*t,z+.13],[x+.04,v+.04*t,z+.13],.007,red)
  }
  g.box(p,m.metal,-.51,3.41,.526,.058,.048,.756,steel)
  g.box(p,m.metal,-.51,3.221,.178,.113,.47,.044,steel)
  g.rod(p,m.metal,[-.51,3.052,.19],[-.51,3.389,.819],.027,steel)
  g.box(p,m.metal,-.51,3.51,.724,.044,.174,.087,steel)
}
