import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, ArrowCounterClockwise, CaretLeft, CaretRight, ArrowsOutCardinal } from '@phosphor-icons/react'
import { Button } from './ui/button'
import { treatments } from './treatments'
import type { createViewer } from './dentalViewer'
import './treatmentExplorer.css'

type Viewer = ReturnType<typeof createViewer>

function DentalStage({ id, name }: { id: string; name: string }) {
  const mount = useRef<HTMLDivElement>(null)
  const viewer = useRef<Viewer | null>(null)
  const selected = useRef(id)
  const played = useRef(new Set<string>())
  const hasAssembly = id === 'implantodontia' || id === 'estetica-dental'
  const [ready, setReady] = useState(false)
  const drag = useRef<{ x: number; y: number } | null>(null)

  useLayoutEffect(() => {
    selected.current = id
    viewer.current?.select(id)
  }, [id])

  useEffect(() => {
    const host = mount.current!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    let version = 0
    function stop() {
      version++
      viewer.current?.dispose()
      viewer.current = null
      setReady(false)
    }
    async function update() {
      if (!visible || reduced.matches) return stop()
      if (viewer.current || !window.WebGL2RenderingContext) return
      const request = ++version
      try {
        const { createViewer } = await import('./dentalViewer')
        if (version !== request) return
        viewer.current = createViewer(host, selected.current, stop, played.current)
        setReady(true)
      } catch {
        stop()
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      void update()
    })
    observer.observe(host)
    reduced.addEventListener('change', update)
    return () => {
      observer.disconnect()
      reduced.removeEventListener('change', update)
      stop()
    }
  }, [])

  return (
    <div className="dental-stage">
      <div className="dental-orbit" data-treatment={id}>
        <div className="dental-object" ref={mount}
          role={ready ? 'group' : 'img'}
          aria-label={`Ilustração de ${name}`}
          aria-describedby={ready ? 'rotate-help' : undefined}
          tabIndex={ready ? 0 : undefined}
          onKeyDown={event => {
            const turns: Record<string, [number, number]> = {
              ArrowLeft: [-.35, 0], ArrowRight: [.35, 0], ArrowUp: [0, -.22], ArrowDown: [0, .22],
            }
            if (event.key === 'Home') viewer.current?.reset()
            else if (turns[event.key]) viewer.current?.rotate(...turns[event.key])
            else return
            event.preventDefault()
          }}
          onPointerDown={event => {
            if (!ready || !event.isPrimary || event.button !== 0) return
            event.currentTarget.setPointerCapture(event.pointerId)
            viewer.current?.beginDrag()
            drag.current = { x: event.clientX, y: event.clientY }
          }}
          onLostPointerCapture={() => {
            drag.current = null
            viewer.current?.endDrag()
          }}
          onPointerMove={event => {
            if (!event.isPrimary || !drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return
            const scale = 5 / event.currentTarget.clientWidth
            viewer.current?.drag((event.clientX - drag.current.x) * scale, (event.clientY - drag.current.y) * scale)
            drag.current = { x: event.clientX, y: event.clientY }
          }}
        >
          <img src={`/tratamentos/${id}.webp`} alt="" loading="lazy" width="720" height="720" />
        </div>
      </div>
      <div className="dental-controls">
        {ready ? (
          <div className="dental-tools">
            <button type="button" aria-label="Girar para a esquerda" onClick={() => viewer.current?.rotate(-.55, 0)}><CaretLeft /></button>
            <span id="rotate-help"><ArrowsOutCardinal /> Arraste para girar<span className="sr-only"> ou use as setas. Home restaura a posição.</span></span>
            <button type="button" aria-label="Girar para a direita" onClick={() => viewer.current?.rotate(.55, 0)}><CaretRight /></button>
            <button type="button" aria-label="Restaurar posição" onClick={() => viewer.current?.reset()}><ArrowCounterClockwise /></button>
          </div>
        ) : <p className="dental-static">Ilustração do tratamento</p>}
        {ready && hasAssembly && (
          <button type="button" className="dental-replay" onClick={() => viewer.current?.replay()}>
            <ArrowCounterClockwise aria-hidden="true" /> Rever montagem
          </button>
        )}
      </div>
    </div>
  )
}

export function TreatmentExplorer() {
  const [index, setIndex] = useState(0)
  const treatment = treatments[index]
  const request = useRef(0)
  // Keep the entire previous presentation while the next poster decodes.
  // A slower decode must never replace a more recent selection.
  async function choose(i: number) {
    const token = ++request.current
    const image = new Image()
    image.src = `/tratamentos/${treatments[i].id}.webp`
    try {
      await image.decode()
    } catch {
      // If just the poster fails, the live model can still be used.
    }
    if (request.current === token) setIndex(i)
  }
  return (
    <section id="explorar" aria-labelledby="explorer-title">
      <div className="section-container">
        <h2 id="explorer-title">Explore nossos tratamentos</h2>
        <div className="dental-layout">
          <fieldset>
            <legend className="sr-only">Escolha um tratamento</legend>
            {treatments.map(({ id, name, icon: Icon }, i) => (
              <label key={id}>
                <input className="sr-only" type="radio" name="tratamento" value={id}
                  checked={index === i}
                  onClick={() => { if (index === i) request.current++ }}
                  onChange={() => void choose(i)} />
                <Icon weight="duotone" />{name}<CaretRight />
              </label>
            ))}
          </fieldset>
          <DentalStage id={treatment.id} name={treatment.name} />
          <div className="dental-copy">
            <div aria-live="polite" aria-atomic="true">
              <div key={treatment.id} className="dental-info">
                <div className="dental-count" aria-hidden="true">0{index + 1}<span />0{treatments.length}</div>
                <h3>{treatment.name}</h3>
                <p>{treatment.description}</p>
                {treatment.detail && <p>{treatment.detail}</p>}
              </div>
            </div>
            <Button variant="secondary" size="lg" className="rounded-full" asChild>
              <a href="#agendar">Agendar avaliação <ArrowUpRight weight="bold" /></a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}