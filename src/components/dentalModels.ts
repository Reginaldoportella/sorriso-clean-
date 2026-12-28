import {
  BufferGeometry, Group, InstancedMesh, MathUtils, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, type Texture,
  SphereGeometry, TorusGeometry,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { archWire, canal, facing, gumLine, incisor, lathe, molar, root, threadedBody, wholeMolar } from './dentalGeometry'

// One pool per visible viewer. Only build the shapes that have been requested.
export function createModelLibrary(reflections: Texture) {
  const shapes = new Map<string, BufferGeometry>()
  function shape(key: string, make: () => BufferGeometry) {
    let geometry = shapes.get(key)
    if (!geometry) {
      geometry = make()
      shapes.set(key, geometry)
    }
    return geometry
  }
  const porcelain = {
    color: 0xfffbf4, roughness: .29, clearcoat: .28, clearcoatRoughness: .19,
    // Thin alpha layer avoids a full refraction pass for every opaque part.
    ior: 1.53, transparent: true, opacity: .975,
  }
  const enamel = new MeshPhysicalMaterial(porcelain)
  const veneer = new MeshPhysicalMaterial({ ...porcelain, color: 0xeffcff, opacity: .92 })
  const metal = new MeshStandardMaterial({ color: 0x98a8bc, metalness: .88, roughness: .33, envMap: reflections, envMapIntensity: .7 })
  const polished = new MeshStandardMaterial({ color: 0xe5edf5, metalness: .82, roughness: .23, envMap: reflections, envMapIntensity: .68 })
  const aqua = new MeshStandardMaterial({ color: 0x00a6b9, roughness: .32 })
  const tissue = new MeshPhysicalMaterial({
    color: 0xe28a86, roughness: .62, sheen: .25, sheenColor: 0xffc0ac, sheenRoughness: .78,
  })
  const shell = new MeshPhysicalMaterial({
    color: 0xd8f7ff, transparent: true, opacity: .37, depthWrite: false,
    roughness: .34, clearcoat: .16,
  })
  const pulp = new MeshStandardMaterial({ color: 0x006886, emissive: 0x003a44, roughness: .45 })

  // Batch the identical bracket parts into one draw per shape. Their transforms
  // are static relative to the arch, so no instance buffer updates are needed.
  const instances: InstancedMesh[] = []
  function batchBrackets(group: Group) {
    const batches = new Map<BufferGeometry, Mesh[]>()
    group.updateMatrixWorld()
    group.traverse(child => {
      if (!(child instanceof Mesh) || child.material.transparent) return
      const parts = batches.get(child.geometry) ?? []
      parts.push(child)
      batches.set(child.geometry, parts)
    })
    batches.forEach((parts, geometry) => {
      const batch = new InstancedMesh(geometry, parts[0].material, parts.length)
      parts.forEach((part, i) => {
        batch.setMatrixAt(i, part.matrixWorld)
        part.removeFromParent()
      })
      group.add(batch)
      instances.push(batch)
    })
  }

  type Assembly = { duration: number; pose: (ms: number) => void }
  const models = new Map<string, { group: Group; assembly?: Assembly }>()
  function model(id: string) {
    const cached = models.get(id)
    if (cached) return cached
    const group = new Group()
    let assembly: Assembly | undefined
    function add(geometry: BufferGeometry, material: MeshStandardMaterial, x=0, y=0, z=0, parent=group) {
      const mesh = new Mesh(geometry, material)
      mesh.position.set(x, y, z)
      parent.add(mesh)
      return mesh
    }
    if (id === 'implantodontia') {
      const screw = new Group(), connector = new Group(), crown = new Group()
      group.add(screw, connector, crown)
      add(shape('molar', molar), enamel, 0, 1.03, 0, crown)
      add(shape('abutment', () => lathe([
        [0,-.32],[.365,-.32],[.404,-.29],[.447,-.175],[.45,-.13],
        [.445,-.115],[.386,-.1],[.39,-.045],[.437,-.036],[.44,.005],
        [.42,.035],[.34,.135],[.298,.32],[.335,.39],[.46,.46],[.48,.54],[0,.56],
      ])), metal, 0, 0, 0, connector)
      add(shape('collar', () => lathe([[.39,-.103],[.419,-.096],[.419,-.049],[.39,-.045]])), aqua, 0, 0, 0, connector)
      const ring = shape('ring', () => new TorusGeometry(.432,.012,8,56))
      for (const y of [-.204,-.24,-.276]) {
        const band = add(ring, polished, 0, y, 0, connector)
        band.rotation.x = Math.PI/2
        band.scale.setScalar(1 + (y+.204)*1.04)
      }
      add(shape('spiral', threadedBody), metal, 0, 0, 0, screw)
      add(shape('tip', () => lathe([[0,-2.05],[.14,-2.04],[.21,-2.01],[.24,-1.96]])), metal, 0, 0, 0, screw)
      group.rotation.z = -.24
      // Local offsets from the assembled pose, never deltas from the previous frame.
      assembly = {
        duration: 1200,
        pose(ms) {
          // Distribute the opening gap across both ends of the model.
          group.position.y = -.19 * (1 - MathUtils.smootherstep(ms, 700, 1200))
          screw.rotation.y = -.95 * (1 - MathUtils.smootherstep(ms, 0, 350))
          screw.position.y = -.16 * (1 - MathUtils.smootherstep(ms, 0, 350))
          connector.position.y = .29 * (1 - MathUtils.smootherstep(ms, 350, 700))
          crown.position.y = .58 * (1 - MathUtils.smootherstep(ms, 700, 1200))
        },
      }
    } else if (id === 'ortodontia' || id === 'periodontia') {
      const braces = id === 'ortodontia'
      for (const side of [-1, 0, 1]) {
        const unit = new Group()
        group.add(unit)
        unit.position.set(1.42*side, -.04*Math.abs(side), -.226*Math.abs(side))
        unit.rotation.y = side*.31
        unit.rotation.z = side*-.04
        const kind = braces ? 'full' : 'short'
        add(shape(kind, () => incisor(kind)), enamel, 0, 0, 0, unit)
        if (!braces) continue
        add(shape('base', () => new RoundedBoxGeometry(.63,.55,.11,1,.05)), metal, 0,.17,.52,unit)
        const wing = shape('wing', () => new RoundedBoxGeometry(.195,.18,.21,1,.04))
        const tie = shape('tie', () => new TorusGeometry(.193,.024,8,32))
        for (const x of [-.16,.16]) {
          for (const y of [.023,.315]) add(wing, polished, x,y,.665,unit)
          const band = add(tie, aqua, x,.17,.762,unit)
          band.scale.x = .48
        }
      }
      if (braces) {
        batchBrackets(group)
        add(shape('wire', archWire), polished)
      } else {
        add(shape('gum', gumLine), tissue)
      }
      group.position.y = .28
    } else if (id === 'estetica-dental') {
      const tooth = shape('full', () => incisor('full'))
      const base = add(tooth, enamel, 0,.39)
      base.scale.set(1.27,1.33,1)
      const cover = add(shape('shell', () => facing(tooth)), veneer)
      cover.scale.copy(base.scale)
      assembly = {
        duration: 950,
        pose(ms) {
          const align = 1 - MathUtils.smootherstep(ms, 260, 690)
          const approach = 1 - MathUtils.smootherstep(ms, 690, 950)
          // First align in front of the tooth. Only then close the depth gap.
          base.position.x = -.57 * align
          cover.position.copy(base.position)
          cover.position.x += 1.58 * align
          cover.position.z += .76 * approach
          cover.rotation.y = -.55 * align - .17 * Math.sin(Math.PI*Math.min(ms/300,1))
        },
      }
      assembly.pose(assembly.duration)
    } else if (id === 'clareamento') {
      add(shape('wholeMolar', wholeMolar), enamel)
      group.rotation.z = -.15
    } else {
      add(shape('molar', molar), shell, 0,.59)
      for (const side of [-1,1]) {
        add(shape('root', root), shell).scale.x = side
        add(shape('canal', canal), pulp).scale.x = side
      }
      add(shape('pulp', () => new SphereGeometry(1,28,18)), pulp, 0,.49).scale.set(.43,.4,.28)
      group.rotation.z = -.15
    }
    const entry = { group, assembly }
    models.set(id, entry)
    return entry
  }

  return {
    model,
    dispose() {
      instances.forEach(batch => batch.dispose())
      models.clear()
      shapes.forEach(geometry => geometry.dispose())
      shapes.clear()
      for (const material of [enamel, veneer, metal, polished, aqua, tissue, shell, pulp]) {
        material.dispose()
      }
    },
  }
}
