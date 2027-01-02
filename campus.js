import { Site } from './structure.js'
import { materials } from './materials.js'
import { gate } from './gate.js'
import { field } from './field.js'
import { buildings } from './buildings.js'
import { landscape } from './grounds.js'

export async function campus(scene) {
  const site=new Site(scene,await materials())
  gate(site)
  field(site)
  buildings(site)
  landscape(site)
  site.finish()
  return site
}
