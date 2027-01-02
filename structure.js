import * as T from 'three'

// Clear width between the two corridor wall faces.
export const corridorWidth = 3.38

const cube = new T.BoxGeometry()
const plane = new T.PlaneGeometry()
const flat = new T.Euler(-Math.PI/2,0,0)
const cylinder = new T.CylinderGeometry(1, 1, 1, 12)
const sphere = new T.SphereGeometry(1, 24, 16)
const rivet = new T.SphereGeometry(1, 8, 6)
const up = new T.Vector3(0, 1, 0)

export function sequence(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
}

// A module owns every instance attached to it, including trim, glass and lettering.
export class Site {
  constructor(scene, surfaces) {
    this.scene = scene
    this.m = surfaces
    this.batches = new Map()
    this.buildings = []
    this.details = []
    this.doors = []
    this.ground = []
    this.random = sequence(2021)
  }

  building(name) {
    const building = { name, parts: [] }
    this.buildings.push(building)
    return building
  }

  at(x = 0, z = 0, yaw = 0) {
    return new Frame(this, x, z, yaw)
  }

  add(owner, geo, mat, matrix, color, detail) {
    const key = geo.id + '/' + mat.id + '/' + (detail?.name || '')
    let batch = this.batches.get(key)
    if (!batch) {
      batch = { geo, mat, detail, items: [] }
      this.batches.set(key, batch)
    }
    const item = { matrix, color, index: batch.items.length }
    batch.items.push(item)
    if (owner) owner.instances.push(item)
  }

  finish() {
    for (const door of this.doors) door.positionLeaves()
    const tint = new T.Color()
    for (const {geo, mat, items, detail} of this.batches.values()) {
      const mesh = new T.InstancedMesh(geo, mat, items.length)
      // Instances already use world coordinates.
      mesh.matrixAutoUpdate = false
      mesh.castShadow = mat.userData.cast !== false
      mesh.receiveShadow = true
      for (const item of items) {
        item.mesh = mesh
        mesh.setMatrixAt(item.index, item.matrix)
        if (item.color !== undefined) mesh.setColorAt(item.index, tint.set(item.color))
      }
      mesh.computeBoundingSphere()
      if (detail) {
        this.details.push({mesh,range:detail.range??Infinity,floorY:detail.floorY})
      }
      this.scene.add(mesh)
    }
    this.batches.clear()
  }

  lod(eye, distance=Infinity) {
    for (const {mesh, range, floorY} of this.details) {
      mesh.visible = (floorY===undefined || eye.y>floorY-.6 && eye.y<floorY+4.5) &&
        mesh.boundingSphere.distanceToPoint(eye) < Math.min(distance, range)
    }
  }

  // Terrain elevation used to place trees and outdoor fixtures.
  height(x, z) {
    let h = 0
    for (const {bounds:{min,max},grade} of this.ground) {
      if (x>=min.x && x<=max.x && z>=min.z && z<=max.z) {
        h = Math.max(h, max.y + grade*(z-(min.z+max.z)/2))
      }
    }
    return h
  }
}

// Model each elevation in local +Z, rotate the whole frame into the same world.
class Frame {
  constructor(site, x, z, yaw) {
    this.site = site
    this.m = site.m
    this.x = x
    this.z = z
    this.yaw = yaw
    this.level = 0
    this.base = new T.Matrix4().makeRotationY(yaw).setPosition(x, 0, z)
  }

  offset(x, z, yaw = 0) {
    const p = new T.Vector3(x, 0, z).applyMatrix4(this.base)
    const frame=this.site.at(p.x,p.z,this.yaw+yaw)
    frame.base.setPosition(p.x,p.y,p.z)
    frame.level=this.level
    return frame
  }

  part(building, kind, x, y, z, w, h, d, level = this.level) {
    const mid = new T.Vector3(x, y, z)
    const bounds = new T.Box3().setFromCenterAndSize(mid, new T.Vector3(w, h, d)).applyMatrix4(this.base)
    const part = { bounds, building, kind, level }
    if (building) {
      part.center = bounds.getCenter(new T.Vector3())
      part.instances = []
      building.parts.push(part)
    }
    return part
  }

  put(owner, geo, mat, x, y, z, w, h, d, color, angle) {
    const local = new T.Matrix4()
    if (typeof angle === 'number') local.makeRotationZ(angle)
    else if (angle?.isQuaternion) local.makeRotationFromQuaternion(angle)
    else if (angle) local.makeRotationFromEuler(angle)
    local.scale(new T.Vector3(w, h, d)).setPosition(x, y, z).premultiply(this.base)
    this.site.add(owner, geo, mat, local, color, this.detail)
  }

  box(owner, mat, x, y, z, w, h, d, color, angle) {
    this.put(owner, cube, mat, x, y, z, w, h, d, color, angle)
    const top=y+h/2
    if (!owner && top>0 && top<.19 && w>1 && d>1 && !angle) {
      this.surface(x,top,z,w,d)
    }
  }

  surface(x,y,z,w,d,grade=0) {
    const bounds=new T.Box3().setFromCenterAndSize(new T.Vector3(x,y,z),new T.Vector3(w,0,d))
    this.site.ground.push({bounds:bounds.applyMatrix4(this.base),grade})
  }

  face(owner, mat, x, y, z, w, h, color, angle) {
    this.put(owner, plane, mat, x, y, z, w, h, 1, color, angle)
  }

  shade(owner,x,y,z,w,d) {
    this.face(owner,this.m.occlusion,x,y,z,w,d,0xffffff,flat)
  }

  ball(owner, mat, x, y, z, r, color) {
    this.put(owner, r < .1 ? rivet : sphere, mat, x, y, z, r, r, r, color)
  }

  rod(owner, mat, a, b, radius, color) {
    const dir = new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a))
    const length = dir.length()
    const q = new T.Quaternion().setFromUnitVectors(up, dir.normalize())
    this.put(owner, cylinder, mat, (a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2, radius, length, radius, color, q)
  }

  label(owner, text, x, y, z, width, height, color, font) {
    this.face(owner, this.m.label(text, font), x, y, z, width, height, color)
  }

  letter(owner, char, x, y, z, size, color, depth = .075) {
    this.put(owner, this.m.letter(char), this.m.enamel, x, y, z, size, size, depth, color)
  }
}
