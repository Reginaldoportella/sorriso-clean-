import {
  BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, DoubleSide,
  Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, SphereGeometry,
  TubeGeometry, Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

type Point = [number, number, number]
const tau = Math.PI * 2
const curve = (points: Point[]) => new CatmullRomCurve3(points.map(p => new Vector3(...p)))

// Sweep a rounded rectangular cross-section from neck to biting surface.
// Each station stores radius, height and the relief of the four cusps.
function enamel(front: boolean, withRoot = false) {
  const base: Point[] = withRoot
    ? [[0, -1.65, 0], [.13, -1.58, 0], [.37, -1.05, 0], [.52, -.45, 0]]
    : [[0, -.48, 0], [.38, -.46, 0]]
  const profile = curve(front ? [
    ...base, [.57, -.35, 0], [.72, .15, 0],
    [.77, .79, 0], [.71, .98, 0], [.35, 1, 0], [0, .98, 0],
  ] : [
    [0, -.55, 0], [.46, -.52, 0], [.7, -.41, 0], [.82, -.09, .01],
    [.96, .43, .05], [.94, .77, .13], [.76, .97, .19],
    [.52, .93, .15], [.28, .83, .07], [0, .78, 0],
  ])
  const vertices = [], faces = []
  const rings = 44, sides = 80
  for (let row = 0; row <= rings; row++) {
    const { x: radius, y, z: relief } = profile.getPoint(row / rings)
    for (let col = 0; col < sides; col++) {
      const angle = col * tau / sides
      const c = Math.cos(angle), s = Math.sin(angle)
      const lobe = -Math.cos(4 * angle + .22)
      const r = radius * (1 + .065 * lobe + .024 * Math.sin(3 * angle))
      vertices.push(r * c, y + relief * (lobe + .23 * c), r * s * (front ? .49 : .9))
      if (row) {
        const a = row * sides + col, b = row * sides + (col + 1) % sides
        faces.push(a - sides, a, b, a - sides, b, b - sides)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  return geometry
}

export function dentalModel(id: string) {
  const group = new Group()
  const ceramic = new MeshStandardMaterial({ color: 0xfffdf7, roughness: .26 })
  const titanium = new MeshStandardMaterial({ color: 0x9aafbf, metalness: .48, roughness: .29 })
  const aqua = new MeshStandardMaterial({ color: 0x00bbca, roughness: .22 })
  const gums = new MeshStandardMaterial({ color: 0xf1989b, roughness: .42 })
  function add(geometry: BufferGeometry, material: MeshStandardMaterial, x=0, y=0, z=0) {
    const mesh = new Mesh(geometry, material)
    mesh.position.set(x, y, z)
    group.add(mesh)
    return mesh
  }
  function tube(points: Point[], r: number, material: MeshStandardMaterial) {
    add(new TubeGeometry(curve(points), Math.max(24, points.length), r, 10), material)
  }
  function root(x: number, y: number, width: number, length: number) {
    const geometry = new SphereGeometry(1, 40, 32)
    const pos = geometry.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const h = pos.getY(i), taper = .78 + .38 * h
      pos.setXYZ(i, pos.getX(i) * taper + Math.sign(x) * (.15 - h * .24),
        h, pos.getZ(i) * taper + h * h * .22)
    }
    geometry.computeVertexNormals()
    add(geometry, ceramic, x, y).scale.set(width, length, width * 1.12)
  }

  if (id === 'implantodontia') {
    add(enamel(false), ceramic, 0, .98)
    const part = (a: number, b: number, height: number, y: number, material = titanium) =>
      add(new CylinderGeometry(a, b, height, 64), material, 0, y)
    part(.29, .4, .36, .12)
    part(.47, .47, .09, -.075, aqua)
    part(.47, .39, .2, -.22)
    part(.385, .26, 1.59, -1.11)
    add(new SphereGeometry(.258, 32, 16), titanium, 0, -1.9).scale.y = .52
    // A continuous helical thread follows the taper of the implant.
    tube(Array.from({ length: 281 }, (_, i): Point => {
      const t = i / 280, angle = tau * t * 10, r = .416 - .125 * t
      return [r * Math.cos(angle), -.32 - 1.55 * t, r * Math.sin(angle)]
    }), .055, titanium)
    group.rotation.z = -.24
  } else if (id === 'ortodontia' || id === 'periodontia') {
    const braces = id === 'ortodontia'
    for (const side of [-1, 0, 1]) {
      const x = 1.46 * side, z = -.23 * Math.abs(side)
      const tooth = add(enamel(true, braces), ceramic, x, -.05, z)
      tooth.rotation.y = side * .23
      if (braces) {
        add(new RoundedBoxGeometry(.6, .5, .2, 3, .07), titanium, x, .16, z + .37)
        for (const offset of [-.16, .16]) {
          add(new RoundedBoxGeometry(.16, .45, .16, 2, .04), aqua, x + offset, .16, z + .5)
        }
      } else {
        add(new SphereGeometry(1, 48, 32), gums, x * .89, -.98, z).scale.set(1, .89, .9)
      }
    }
    if (braces) tube([[-2.18,.16,.11],[-1.46,.16,.4],[0,.16,.64],[1.46,.16,.4],[2.18,.16,.11]], .045, titanium)
    group.position.y = .2
  } else if (id === 'estetica-dental') {
    const tooth = add(enamel(true, true), ceramic, -.36, .36)
    tooth.scale.set(1.27, 1.36, 1)
    const veneer = add(enamel(true), new MeshStandardMaterial({
      color: 0xd4faff, roughness: .16, side: DoubleSide,
    }), .78, .36, 1.05)
    veneer.scale.set(1.24, 1.34, .18)
    veneer.rotation.y = -.55
  } else {
    add(enamel(false), ceramic, 0, .59)
    for (const side of [-1, 1]) root(.39 * side, -.66, .48, 1.32)
    if (id === 'endodontia') {
      ceramic.transparent = true
      ceramic.opacity = .48
      ceramic.depthWrite = false
      add(new SphereGeometry(1, 32, 20), aqua, 0, .48).scale.set(.49,.48,.36)
      for (const side of [-1,1]) {
        tube([[0,.4,0],[.31*side,.08,0],[.45*side,-.67,.04],[.56*side,-1.81,.1]], .075, aqua)
      }
    } else {
      ceramic.color = new Color(0xffffff)
      ceramic.roughness = .18
    }
    group.rotation.z = -.15
  }
  return group
}