import type { ContactContent } from '../types/content'
import { BackgroundPattern } from '../components/graphics/BackgroundPattern'
import { ContactCard } from '../components/ui/ContactCard'
import { SectionHeading } from '../components/ui/SectionHeading'
import { SocialLinks } from '../components/ui/SocialLinks'

interface ContactSectionProps {
  data: ContactContent
}

export function ContactSection({ data }: ContactSectionProps) {
  return (
    <section className="page-section contact-section" id="contacto">
      <BackgroundPattern />
      <SectionHeading
        eyebrow={data.eyebrow}
        title={data.title}
        description={data.description}
      />
      <SocialLinks
        items={data.items.filter((item) => item.group === 'social')}
        unavailableLabel={data.unavailableLinkLabel}
      />
      <div className="contact-grid">
        {data.items.filter((item) => item.group === 'direct').map((item) => (
          <ContactCard item={item} key={item.id} />
        ))}
      </div>
    </section>
  )
}
