import { SectionHeading } from '@/components/SectionHeading'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'

const faqItems = [
  {
    question: 'Vocês aceitam convênio odontológico?',
    answer: 'Sim. Aceitamos os principais convênios odontológicos. Fale com nossa equipe para confirmar a cobertura do seu plano.',
  },
  {
    question: 'Qual é o horário de funcionamento?',
    answer: 'Atendemos de segunda a sexta, das 8h às 19h, e aos sábados, das 8h às 12h.',
  },
  {
    question: 'Os tratamentos causam dor?',
    answer: 'Utilizamos anestesia, técnicas modernas e protocolos de conforto para tornar os procedimentos o mais tranquilos possível.',
  },
  {
    question: 'Preciso de indicação para a primeira consulta?',
    answer: 'Não. Você pode agendar diretamente uma avaliação inicial com nossa equipe.',
  },
  {
    question: 'Quais formas de pagamento são aceitas?',
    answer: 'Aceitamos Pix, débito, crédito em até 12 vezes sem juros e pagamento à vista.',
  },
  {
    question: 'Como funciona a avaliação inicial?',
    answer: 'Conversamos sobre suas necessidades, realizamos o exame clínico e explicamos as possibilidades de tratamento com clareza.',
  },
]

export function FAQSection() {
  return (
    <section id="faq" className="section-shell bg-card">
      <div className="section-container">
        <SectionHeading
          eyebrow="Perguntas frequentes"
          title="Informação clara antes de começar"
          description="As respostas para as dúvidas mais comuns sobre atendimento, pagamento e tratamentos."
        />

        <Accordion type="single" collapsible className="mx-auto grid max-w-3xl gap-3">
          {faqItems.map((item, index) => (
            <AccordionItem key={item.question} value={`item-${index}`}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
