import {
  CanvasTexture, DirectionalLight, EquirectangularReflectionMapping, HemisphereLight,
  MathUtils, PerspectiveCamera, Scene, SRGBColorSpace, WebGLRenderer,
} from 'three'
import { createModelLibrary } from './dentalModels'

// A small, local reflection map gives the metal broad highlights without an HDR download.
function studio() {
  const sheet = document.createElement('canvas')
  sheet.width = 256
  sheet.height = 128
  const paint = sheet.getContext('2d')!
  const gradient = paint.createLinearGradient(0,0,0,128)
  gradient.addColorStop(0,'#f8fcff')
  gradient.addColorStop(.48,'#52647b')
  gradient.addColorStop(.55,'#182a41')
  gradient.addColorStop(1,'#a9c3ce')
  paint.fillStyle = gradient
  paint.fillRect(0,0,256,128)
  paint.fillStyle = '#ffffff'
  for (const [x,y,w,h] of [[12,28,52,40],[95,34,15,70],[154,11,32,76],[216,36,10,58]]) {
    paint.fillRect(x,y,w,h)
  }
  const texture = new CanvasTexture(sheet)
  texture.colorSpace = SRGBColorSpace
  texture.mapping = EquirectangularReflectionMapping
  return texture
}

export function createViewer(host: HTMLElement, id: string, onLoss: () => void, played: Set<string>) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
  if (!context) throw new Error('WebGL2 indisponível')
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const scene = new Scene()
  const camera = new PerspectiveCamera(32, 1, .1, 40)
  camera.position.z = 10.4
  const reflections = studio()
  const light = (color: number, power: number, x: number, y: number, z: number) => {
    const source = new DirectionalLight(color, power)
    source.position.set(x, y, z)
    scene.add(source)
  }
  scene.add(new HemisphereLight(0xfffcfa, 0x6e92b0, .98))
  light(0xfffaf4, 1.78, -4, 6, 5) // key
  light(0xd2ecff, .76, 4, 1, 4) // fill
  light(0x5be3ef, 1.65, 5, 2, -3) // rim
  light(0xffffff, 1.08, -2, 4, -4)

  const library = createModelLibrary(reflections)
  let model = library.model(id)
  scene.add(model.group)
  let current = id
  const homeYaw = -.33, homePitch = .27
  let yaw = homeYaw, pitch = homePitch, targetYaw = yaw, targetPitch = pitch
  let frame = 0, lastFrame = 0, lastDrag = 0, speedX = 0, speedY = 0
  let elapsed: number | null = null
  let showPoster = true
  let pending = true
  let disposed = false
  function finishAssembly() {
    const demo = model.assembly
    if (demo) demo.pose(demo.duration)
    elapsed = null
    canvas.dataset.assembly = 'complete'
  }
  function startAssembly() {
    if (!model.assembly) return
    halt()
    elapsed = 0
    canvas.dataset.assembly = 'playing'
    schedule()
  }
  let dragging = false
  const limit = (value: number) => MathUtils.clamp(value, -1.12, 1.12)
  function render(time: number) {
    frame = 0
    if (showPoster) {
      // Give the decoded poster one paint before a cold shader compilation.
      showPoster = false
      schedule()
      return
    }
    const dt = MathUtils.clamp((time - lastFrame)/1000, .001, .05)
    lastFrame = time
    if (!dragging) {
      const decay = Math.exp(-10*dt)
      targetYaw += speedX*(1-decay)/10
      targetPitch = limit(targetPitch + speedY*(1-decay)/10)
      speedX *= decay
      speedY *= decay
    }
    const damping = dragging ? 32 : 16
    yaw = MathUtils.damp(yaw, targetYaw, damping, dt)
    pitch = MathUtils.damp(pitch, targetPitch, damping, dt)
    // Rotate the camera around the subject so the studio lights stay fixed.
    camera.position.setFromSphericalCoords(10.4, Math.PI/2 - pitch, -yaw)
    camera.lookAt(0,0,0)
    try {
      if (elapsed !== null && model.assembly) {
        // Bound time steps so a slow initial GPU frame cannot skip the demonstration.
        if (!pending) elapsed += dt * 1000
        if (elapsed >= model.assembly.duration) finishAssembly()
        else model.assembly.pose(elapsed)
      }
      renderer.render(scene, camera)
      if (renderer.getContext().isContextLost()) return onLoss()
      if (pending) {
        // Swap both layers in this paint only after drawing the selected model.
        canvas.dataset.model = current
        host.dataset.drawn = current
        pending = false
        if (model.assembly) played.add(current)
      }
    } catch {
      onLoss()
      return
    }
    if (elapsed !== null || Math.abs(targetYaw-yaw)+Math.abs(targetPitch-pitch) > .001 ||
      (!dragging && Math.abs(speedX)+Math.abs(speedY) > .01)) schedule()
  }
  function schedule() {
    if (!disposed && !frame) frame = requestAnimationFrame(render)
  }
  function resize() {
    const size = host.clientWidth
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
    renderer.setSize(size, size, false)
    schedule()
  }
  function halt() {
    speedX = speedY = 0
    dragging = false
  }
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()
  canvas.addEventListener('webglcontextlost', onLoss)
  host.append(canvas)
  if (!played.has(id) && model.assembly) startAssembly()
  else finishAssembly()

  return {
    select(next: string) {
      if (current === next) return
      halt()
      finishAssembly()
      delete host.dataset.drawn
      pending = true
      showPoster = true
      scene.remove(model.group)
      current = next
      try {
        model = library.model(next)
      } catch {
        onLoss()
        return
      }
      scene.add(model.group)
      yaw = targetYaw = homeYaw
      pitch = targetPitch = homePitch
      if (model.assembly && !played.has(next)) startAssembly()
      else finishAssembly()
      schedule()
    },
    replay: startAssembly,
    beginDrag() {
      finishAssembly()
      schedule()
      halt()
      dragging = true
      lastDrag = performance.now()
    },
    drag(dx: number, dy: number) {
      const now = performance.now()
      const dt = Math.max(8, now-lastDrag)/1000
      lastDrag = now
      speedX = MathUtils.clamp(.5*speedX+.5*dx/dt,-3,3)
      speedY = MathUtils.clamp(.5*speedY+.5*dy/dt,-2,2)
      targetYaw += dx
      targetPitch = limit(targetPitch+dy)
      schedule()
    },
    endDrag() {
      dragging = false
      if (performance.now()-lastDrag > 80) halt()
      schedule()
    },
    rotate(dx: number, dy: number) {
      finishAssembly()
      halt()
      targetYaw += dx
      targetPitch = limit(targetPitch + dy)
      schedule()
    },
    reset() {
      finishAssembly()
      halt()
      targetYaw = yaw + Math.atan2(Math.sin(homeYaw-yaw), Math.cos(homeYaw-yaw))
      targetPitch = homePitch
      schedule()
    },
    dispose() {
      disposed = true
      delete host.dataset.drawn
      observer.disconnect()
      cancelAnimationFrame(frame)
      canvas.removeEventListener('webglcontextlost', onLoss)
      library.dispose()
      reflections.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
