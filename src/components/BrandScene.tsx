import { useEffect, useRef } from 'react'
import mark from '@/assets/brand/logo-mark-sorriso-clean.png'

export function BrandScene() {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = host.current!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    let pending = false
    let dispose: (() => void) | undefined
    async function update() {
      if (!visible || motion.matches) {
        dispose?.()
        dispose = undefined
        return
      }
      if (pending || dispose) return
      pending = true
      try {
        const canvas = document.createElement('canvas')
        const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
        if (!context) return
        const { mountMark } = await import('./porcelain')
        if (visible && !motion.matches) dispose = mountMark(node, canvas, context)
      } catch {
        // The original artwork remains visible if the chunk or GPU is unavailable.
        node.removeAttribute('data-ready')
      } finally {
        pending = false
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      void update()
    }, { rootMargin: '160px' })
    observer.observe(node)
    motion.addEventListener('change', update)
    return () => {
      visible = false
      observer.disconnect()
      motion.removeEventListener('change', update)
      dispose?.()
    }
  }, [])
  return (
    <div className="brand-scene" ref={host} aria-hidden="true">
      <span style={{ backgroundImage: `url(${mark})` }} />
    </div>
  )
}