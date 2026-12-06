import type { ContactContent } from '../types/content'
import { ContactCard } from '../components/ui/ContactCard'
import { SectionHeading } from '../components/ui/SectionHeading'

interface ContactSectionProps {
  data: ContactContent
}

export function ContactSection({ data }: ContactSectionProps) {
  return (
    <section className="page-section contact-section" id="contacto">
      <SectionHeading
        eyebrow={data.eyebrow}
        title={data.title}
        description={data.description}
      />
      <div className="contact-grid">
        {data.items.map((item) => (
          <ContactCard item={item} key={item.id} />
        ))}
      </div>
    </section>
  )
}
