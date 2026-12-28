import { ArrowDown, ArrowUpRight, ShieldCheck, Smiley, Tooth } from '@phosphor-icons/react'
import heroImage from '@/assets/brand/hero-sorriso-clean.webp'
import { Button } from '@/components/ui/button'
import { BrandScene } from './BrandScene'
import './experience.css'

const benefits = [
  { label: 'Atendimento humanizado', icon: ShieldCheck },
  { label: 'Tecnologia de ponta', icon: Tooth },
  { label: 'Resultados duradouros', icon: Smiley },
]

export function Hero() {
  return (
    <section id="inicio" className="intro">
      <div className="portrait">
        <img src={heroImage} fetchPriority="high" width={1586} height={992}
          alt="Paciente sorrindo durante atendimento odontológico" />
      </div>
      <div className="section-container intro-content">
        <p className="signature">Odontologia desde 2010</p>
        <h1>Seu sorriso mais<br />saudável, brilhante<br /><span>e confiante.</span></h1>
        <p className="intro-lead">Cuidado odontológico completo com tecnologia avançada, atendimento humanizado e profissionais especializados.</p>
        <div className="intro-actions">
          <Button size="lg" variant="secondary" className="rounded-full" asChild>
            <a href="#agendar">Agende sua avaliação <ArrowUpRight weight="bold" /></a>
          </Button>
          <a href="#servicos">Conheça os serviços <ArrowDown /></a>
        </div>
        <ul aria-label="Benefícios">
          {benefits.map(({ label, icon: Icon }) => (
            <li key={label}><Icon weight="duotone" />{label}</li>
          ))}
        </ul>
      </div>
      <BrandScene />
    </section>
  )
}