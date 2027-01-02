import * as T from 'three'

// Door leaves are placed once, in the same world coordinates as the frames.
export class Door {
  constructor(g,x,z,width,name,type='swing') {
    this.center=new T.Vector3(x,1.34,z).applyMatrix4(g.base)
    this.axis=new T.Vector3(1,0,0).transformDirection(g.base)
    this.half=width/2
    this.name=name
    this.type=type
    this.leaves=[]
    this.dir=type==='inward'?-1:1
    this.maxAngle=type==='inward'?Math.PI:Math.PI/2
    this.open=false
    g.site.doors.push(this)
  }

  leaf(side=1) {
    const part={instances:[],side}
    this.leaves.push(part)
    return part
  }

  positionLeaves() {
    if(!this.open)return
    const transform=new T.Matrix4()
    for(const {side,instances} of this.leaves){
      if(this.type==='slide'){
        const dx=(this.leaves.length===2?side:-2)*this.half
        transform.makeTranslation(dx*this.axis.x,0,dx*this.axis.z)
      }else{
        const x=this.center.x+this.axis.x*side*this.half
        const z=this.center.z+this.axis.z*side*this.half
        const angle=side*this.dir*this.maxAngle
        const c=Math.cos(angle),s=Math.sin(angle)
        transform.makeRotationY(angle).setPosition(x-x*c-z*s,0,z+x*s-z*c)
      }
      for(const item of instances)item.matrix.premultiply(transform)
    }
  }
}
