import { TreatmentExplorer } from './components/TreatmentExplorer'
import { FinalCTA } from './components/FinalCTA'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { ServicesSection } from './components/Services'
import { AboutSection } from './components/About'
import { TestimonialsSection } from './components/Testimonials'
import { FAQSection } from './components/FAQ'
import { WhatsAppButton } from './components/WhatsAppButton'
import { Header } from './components/Header'
import { DifferencialSection } from './components/Diferenciais'

export default function App() {
  return (
    <div className="min-h-screen">
      <Header />

      <main>
        <Hero />

        <ServicesSection />

        <TreatmentExplorer />

        <DifferencialSection />

        <AboutSection />

        <TestimonialsSection />

        <FAQSection />

        <FinalCTA />
      </main>

      <Footer />

      <WhatsAppButton />
    </div>
  )
}
