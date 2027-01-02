const black=0x191d21

// The map shows two rows at left. The rainy photo also shows yellow bays against the name wall.
export function parking(g,frame,westShift) {
  const m=g.m
  function row(n,start,z,pitch,dir,lot) {
    const stripe=lot?0xe3e1d7:0xe1ad43
    const mid=frame(start+n*pitch/2,z,dir)
    for (const dz of [-2.54,2.54])mid.box(null,m.trim,0,.004,dz,n*pitch+.085,.008,.085,stripe)
    for(let i=0;i<=n;i++){
      const left=start+i*pitch
      frame(left,z,dir).box(null,m.trim,0,.004,0,.084,.008,5.12,stripe)
      if(i===n)break
      const x=left+pitch/2
      const stall=frame(x,z,dir)
      for(const s of [-1,1]){
        stall.box(null,m.plain,.694*s,.059,-1.841,.579,.118,.152,black)
        for(const dx of [-.164,.164])stall.box(null,m.trim,.694*s+dx,.075,-1.84,.084,.095,.161,0xd2a141)
      }
    }
  }
  row(22,-79.475+westShift,77.46,2.65,0,true)
  row(23,-79.475+westShift,92.64,2.65,Math.PI,true)
  row(7,3.92,65.27,2.79,0,false)
}
