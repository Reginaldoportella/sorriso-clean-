import {
  DirectionalLight, HemisphereLight, Mesh, PerspectiveCamera, Scene, WebGLRenderer,
} from 'three'
import { dentalModel } from './dentalModels'

export function createViewer(host: HTMLElement, id: string, onLoss: () => void) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
  if (!context) throw new Error('WebGL2 indisponível')
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const scene = new Scene()
  const camera = new PerspectiveCamera(32, 1, .1, 40)
  camera.position.z = 10.4
  const light = (color: number, power: number, x: number, y: number, z: number) => {
    const source = new DirectionalLight(color, power)
    source.position.set(x, y, z)
    scene.add(source)
  }
  scene.add(new HemisphereLight(0xf3ffff, 0x477aa1, 1.04))
  light(0xfffaf4, 2.05, -4, 6, 5)
  light(0xc3eaff, .84, 4, 1, 3)
  light(0x23e6ef, 2.15, 4, 1, -3)
  light(0xffffff, 1.75, -2, 4, -4)

  let model = dentalModel(id)
  scene.add(model)
  let current = id
  let yaw = -.33, pitch = .27, targetYaw = yaw, targetPitch = pitch
  let frame = 0
  function render() {
    frame = 0
    yaw += (targetYaw - yaw) * .23
    pitch += (targetPitch - pitch) * .23
    scene.rotation.set(pitch, yaw, 0, 'YXZ')
    renderer.render(scene, camera)
    if (Math.abs(targetYaw - yaw) + Math.abs(targetPitch - pitch) > .001) schedule()
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render)
  }
  function resize() {
    const size = host.clientWidth
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
    renderer.setSize(size, size, false)
    schedule()
  }
  function release() {
    scene.remove(model)
    model.traverse(child => {
      if (child instanceof Mesh) {
        child.geometry.dispose()
        child.material.dispose()
      }
    })
  }
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()
  canvas.addEventListener('webglcontextlost', onLoss)
  host.append(canvas)

  return {
    select(next: string) {
      if (current === next) return
      current = next
      release()
      model = dentalModel(next)
      scene.add(model)
      targetYaw = -.33
      targetPitch = .27
      yaw = -.92
      schedule()
    },
    rotate(dx: number, dy: number) {
      targetYaw += dx
      targetPitch = Math.max(-1.12, Math.min(1.12, targetPitch + dy))
      schedule()
    },
    reset() {
      targetYaw = -.33
      targetPitch = .27
      schedule()
    },
    dispose() {
      observer.disconnect()
      cancelAnimationFrame(frame)
      canvas.removeEventListener('webglcontextlost', onLoss)
      release()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}