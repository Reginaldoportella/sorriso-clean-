import { treatments } from './treatments'

export function TrustIndicators({ onSelect }: { onSelect: (id: string) => void }) {
  return (
    <section className="treatments" aria-label="Tratamentos em destaque">
      <div className="section-container">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-y-5 min-[360px]:grid-cols-3 md:grid-cols-6">
          {treatments.map((item) => {
            const Icon = item.icon
            return (
              <a key={item.id}
                href={`#${item.id}`}
                onClick={(event) => {
                  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
                  if (location.hash === event.currentTarget.hash) {
                    event.preventDefault()
                    onSelect(item.id)
                  }
                }}
                className="group flex flex-col items-center gap-3 text-center"
              >
                <span className="flex size-14 sm:size-18 items-center justify-center rounded-full border border-secondary/40 bg-white text-primary transition group-hover:border-secondary group-hover:bg-accent">
                  <Icon className="size-8" weight="duotone" />
                </span>
                <span className="text-[11px] min-[390px]:text-xs lg:text-sm font-semibold leading-5 text-primary">{item.name}</span>
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}
