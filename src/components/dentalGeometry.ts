import {
  BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, LatheGeometry,
  MathUtils, TubeGeometry, Vector2, Vector3,
} from 'three'

type Point = [number, number, number]
const tau = 2 * Math.PI
const { sin, cos, abs, sign, pow, exp } = Math
const power = (x: number, p: number) => sign(x) * pow(abs(x), p)
const bell = (x: number) => exp(-x * x)
const curve = (points: Point[]) => new CatmullRomCurve3(points.map(p => new Vector3(...p)))

// Share vertices across the seam so the highlight stays continuous during rotation.
function sweep(rows: number, sides: number, sample: (t: number, a: number) => Point) {
  const vertices = [], faces = []
  for (let row = 0; row <= rows; row++) {
    for (let col = 0; col < sides; col++) {
      vertices.push(...sample(row / rows, col * tau / sides))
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

export function molar() {
  const profile = curve([
    [0,-.64,0],[.46,-.61,0],[.67,-.47,0],[.77,-.22,.02],[.91,.21,.04],
    [.98,.57,.06],[.91,.83,.09],[.77,.96,.13],[.6,.97,.16],
    [.43,.9,.13],[.27,.82,.09],[.12,.77,.035],[0,.76,0],
  ])
  return sweep(36, 64, (t, a) => {
    const { x: r, y, z: relief } = profile.getPoint(t)
    const u = cos(a), v = sin(a)
    const lobes = -cos(4*a + .24 + .16*v) + .28*u - .19*v + .14*sin(3*a)
    const width = r * (1 + .024*sin(3*a) + .018*lobes)
    const x = width * power(u, .85)
    const z = width * power(v, .88) * (.91 + .04*u)
    const fissure = bell((x + .05*sin(8*z)) * 12) + bell((z - .06*sin(6*x)) * 13)
    return [x, y + relief * (.83*lobes - .45*fissure), z]
  })
}

export function root() {
  const path = curve([[0,-1.99,0],[.13,-1.9,0],[.24,-1.61,0],[.34,-1.04,0],
    [.39,-.48,0],[.394,-.14,0],[.396,.18,0],[0,.42,0]])
  return sweep(26, 36, (t, a) => {
    const { x: r, y } = path.getPoint(t)
    const neck = MathUtils.smoothstep(y, -.65, .06)
    return [.33 - .18*y - .09*neck - .13*bell((y+2)*4) + r*cos(a), y,
      r*(1.36 + .24*neck)*sin(a) + .046*y*y]
  })
}

// Join each root to half of the same neck ring. The shared indices at
// the bifurcation and at the crown let the normals cross both seams.
export function wholeMolar() {
  const crown = molar()
  const source = crown.getAttribute('position')
  const neck = 10 * 64
  const vertices: number[] = [], faces: number[] = []
  for (let i = neck; i < source.count; i++) {
    vertices.push(source.getX(i), source.getY(i) + .59, source.getZ(i))
  }
  const index = crown.getIndex()!
  for (let i = neck * 6; i < index.count; i++) faces.push(index.getX(i) - neck)
  crown.dispose()

  const bridge = [16]
  for (let i = 1; i < 12; i++) {
    const fraction = i / 12
    bridge.push(vertices.length / 3)
    vertices.push(0, -.33 - .11 * Math.sin(Math.PI * fraction), MathUtils.lerp(vertices[50], vertices[146], fraction))
  }
  bridge.push(48)
  for (const side of [1, -1]) {
    const rim = Array.from({ length: 33 }, (_, i) => (i + (side === 1 ? 48 : 16)) % 64)
    const inner = bridge.slice(1, -1)
    let previous = rim.concat(side === 1 ? inner : inner.reverse())
    const boundary = previous.slice()
    for (let step = 1; step <= 24; step++) {
      const t = step / 24
      const next: number[] = []
      for (let i = 0; i < boundary.length; i++) {
        const a = (i - 16) * tau / boundary.length
        const radius = .364 * Math.sqrt(1 - t*t) * (1 - .37*t)
        const center = .32 + .32*t - .14*bell((t-1)*6)
        const k = boundary[i]*3
        const mix = MathUtils.smoothstep(t, 0, .49)
        next.push(vertices.length / 3)
        vertices.push(
          MathUtils.lerp(vertices[k]*(1-.38*t), side*(center + radius*cos(a)), mix),
          MathUtils.lerp(vertices[k+1], -1.98, t),
          MathUtils.lerp(vertices[k+2]*(1-.4*t), side*radius*1.43*sin(a) + .16*t*t, mix),
        )
      }
      for (let i = 0; i < next.length; i++) {
        const j = (i+1)%next.length
        faces.push(next[i],previous[i],previous[j], next[i],previous[j],next[j])
      }
      previous = next
    }
  }
  const result = new BufferGeometry()
  result.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  result.setIndex(faces)
  result.computeVertexNormals()
  return result
}

export function incisor(kind: 'full' | 'short') {
  const base: Point[] = kind === 'full'
    ? [[0,-1.77,0],[.14,-1.64,0],[.32,-1.15,0],[.46,-.6,0]]
    : [[0,-.46,0],[.31,-.43,0],[.49,-.36,0]]
  const path = curve([...base,[.55,-.26,0],[.63,.08,0],[.71,.53,0],
    [.72,.82,0],[.65,.98,0],[.42,1.02,0],[0,1.03,0]])
  return sweep(30, 44, (t,a) => {
    const { x: r, y } = path.getPoint(t)
    const h = MathUtils.smoothstep(y,-.45,1)
    const x = r*power(cos(a), .84)
    const bulge = .1*bell((y-.15)*2) - .08*h
    const z = (.78-.48*h)*r*power(sin(a),.87) - .12*x*x + .05*y*y
    return [x + .065*bell((y+1.67)*3), y - .07*x*x*h, z + bulge]
  })
}

// Copy the actual labial triangles, preserving their diagonal and a small
// clearance along +Z. The reverse layer and perimeter make a closed shell.
export function facing(tooth: BufferGeometry) {
  const vertices: number[] = [], faces: number[] = []
  const source = tooth.getAttribute('position')
  const width = 19, height = 14, layer = width * height
  for (const offset of [.075, .018]) {
    for (let r = 0; r < height; r++) {
      for (let c = 0; c < width; c++) {
        const k = (r+11)*44 + c+2
        vertices.push(source.getX(k), source.getY(k), source.getZ(k)+offset)
      }
    }
  }
  const edge = (a: number, b: number) => faces.push(a,b+layer,b, a,a+layer,b+layer)
  for (let i = 0; i < layer; i++) {
    const x = i%width, y = Math.floor(i/width)
    if (x < width-1 && y < height-1) {
      const b = i+width, k = i+layer, l = b+layer
      faces.push(i,b,b+1, i,b+1,i+1, k,l+1,l, k,k+1,l+1)
    }
    if (x === 0 && y < height-1) edge(i,i+width)
    if (x === width-1 && y < height-1) edge(i+width,i)
    if (y === 0 && x < width-1) edge(i+1,i)
    if (y === height-1 && x < width-1) edge(i,i+1)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(vertices,3))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  return geometry
}

export function gumLine() {
  // A single arch with raised papillae between the three crowns.
  return sweep(106, 40, (t,a) => {
    const x = 2.29*(2*t-1)
    const end = Math.sqrt(Math.max(0, 1 - pow(Math.max(0, (abs(x)-1.76)/.53), 2)))
    const local = x - Math.round(x / 1.42) * 1.42
    const margin = .43 * bell((abs(x)-.71)*3.65) + .21 * bell((abs(x)-2.08)*4)
      - .06 * bell(local*3)
    const height = .71 + margin*Math.max(0,cos(a))
    const y = -.88 + end * (height*cos(a) + .042*bell(cos(a)*2))
    return [x, y, -.105*x*x - (.68 + .09*bell(local*3))*end*sin(a)*(1-.17*cos(a))]
  })
}

export function lathe(points: [number,number][]) {
  return new LatheGeometry(points.map(([r,y]) => new Vector2(r,y)), 56)
}

export function threadedBody() {
  // Section through one turn of the tapered thread, with a narrow crest.
  const profile = [[.00,0],[.18,0],[.46,.97],[.56,1],[.86,.07],[1,0]]
  return sweep(99, 40, (t,a) => {
    const phase = (t*11 + a/tau) % 1
    const i = profile.findIndex(([u]) => u > phase)
    const [u,v] = profile[i-1], [next,w] = profile[i]
    const ridge = v + (w-v)*(phase-u)/(next-u)
    const fade = MathUtils.smoothstep(t,0,.09)*MathUtils.smoothstep(1-t,0,.055)
    const r = .24 + .125*t + .099*ridge*fade
    return [r*cos(a), -1.96+1.64*t, r*sin(a)]
  })
}

export function canal() {
  const path = curve([[.54,-1.89,.19],[.62,-1.57,.14],[.52,-.96,.06],
    [.36,-.25,0],[.23,.21,0],[.28,.59,0],[.48,1.06,0]])
  return sweep(32, 18, (t,a) => {
    const {x,y,z} = path.getPoint(t)
    const r = (.025 + .078*t + .085*bell((t-.72)*7)) * Math.min(1, (1-t)*7)
    return [x+r*cos(a), y, z+r*sin(a)]
  })
}

export function archWire() {
  return new TubeGeometry(curve([[-2.12,.19,.21],[-1.43,.17,.45],[0,.15,.69],
    [1.43,.17,.45],[2.12,.19,.21]]), 56, .034, 12)
}
