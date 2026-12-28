import {
  Color, DirectionalLight, ExtrudeGeometry, Group, HemisphereLight, Mesh,
  MeshPhysicalMaterial, PerspectiveCamera, Scene, Shape, WebGLRenderer,
} from 'three'

// Four strokes in the same coordinate system as the clinic's smile mark.
function strokes() {
  const smile = new Shape()
  smile.moveTo(-78, 5)
  smile.bezierCurveTo(-38, -28, 29, -22, 80, 38)
  smile.bezierCurveTo(54, -27, -37, -59, -78, 5)
  const crown = new Shape()
  crown.moveTo(12, 46)
  crown.bezierCurveTo(30, 57, 51, 62, 56, 35)
  crown.bezierCurveTo(42, 56, 26, 39, 12, 46)
  const left = new Shape()
  left.moveTo(-55, -24)
  left.bezierCurveTo(-48, -47, -35, -70, -24, -69)
  left.bezierCurveTo(-12, -66, -36, -53, -42, -31)
  left.lineTo(-55, -24)
  const right = new Shape()
  right.moveTo(-3, -43)
  right.bezierCurveTo(16, -35, 21, -62, 29, -57)
  right.bezierCurveTo(42, -45, 44, -26, 52, -15)
  right.lineTo(63, -5)
  right.bezierCurveTo(58, -32, 40, -72, 28, -72)
  right.bezierCurveTo(15, -72, 17, -48, -3, -43)
  return [crown, left, right, smile]
}

export function mountMark(
  node: HTMLElement,
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const scene = new Scene()
  const camera = new PerspectiveCamera(36, 1, 1, 800)
  camera.position.z = 310
  const logo = new Group()
  const material = new MeshPhysicalMaterial({
    color: 0xf8fdff, roughness: 0.24, clearcoat: 0.9, clearcoatRoughness: 0.16,
  })
  const pieces = strokes().map((shape, i) => {
    const geometry = new ExtrudeGeometry(shape, {
      depth: 8, bevelSize: 3, bevelThickness: 4, bevelSegments: 7, curveSegments: 32,
    })
    geometry.translate(0, 5, i === 3 ? 6 : -8)
    const mesh = new Mesh(geometry, material)
    logo.add(mesh)
    return mesh
  })
  scene.add(logo, new HemisphereLight(0xffffff, 0x50afe1, 1.65))
  function light(color: number, power: number, x: number, y: number, z: number) {
    const lamp = new DirectionalLight(new Color(color), power)
    lamp.position.set(x, y, z)
    scene.add(lamp)
  }
  light(0xffffff, 2, -3, 5, 5)
  light(0x00eaff, 3, 5, -2, -1)
  light(0xb0ffff, 2, -4, 2, -3)

  let frame = 0
  let x = 0
  let y = 0
  let turn = -0.36
  let tilt = 0
  function draw() {
    frame = 0
    // Settle face-on when the sculpture reaches the middle of the viewport.
    const bounds = node.getBoundingClientRect()
    const center = bounds.top + bounds.height / 2
    const progress = Math.min(1, Math.max(0, 2 * (1 - center / innerHeight)))
    const remaining = 1 - progress
    const target = (-0.52 + x) * remaining
    turn += (target - turn) * 0.13
    tilt += (y * remaining - tilt) * 0.13
    logo.rotation.set(tilt + 0.2 * remaining, turn, 0.14 * remaining)
    logo.position.z = 24 * Math.sin(progress * Math.PI)
    pieces[3].position.z = 8 * progress
    renderer.render(scene, camera)
    if (Math.abs(target - turn) + Math.abs(y * remaining - tilt) > 0.002) schedule()
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  function pointer(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return
    x = (event.clientX / innerWidth - 0.5) * 0.42
    y = (event.clientY / innerHeight - 0.5) * 0.36
    schedule()
  }
  function size() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.setSize(node.clientWidth, node.clientWidth, false)
    schedule()
  }
  const resize = new ResizeObserver(size)
  resize.observe(node)
  size()
  node.append(canvas)
  node.dataset.ready = 'true'
  canvas.addEventListener('webglcontextlost', () => node.removeAttribute('data-ready'))
  window.addEventListener('pointermove', pointer)
  window.addEventListener('scroll', schedule, { passive: true })
  return () => {
    cancelAnimationFrame(frame)
    resize.disconnect()
    window.removeEventListener('pointermove', pointer)
    window.removeEventListener('scroll', schedule)
    pieces.forEach(piece => piece.geometry.dispose())
    material.dispose()
    renderer.dispose()
    canvas.remove()
    node.removeAttribute('data-ready')
  }
}