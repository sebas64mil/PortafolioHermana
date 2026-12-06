import type { ContactContent } from '../types/content'
import { BackgroundPattern } from '../components/graphics/BackgroundPattern'
import { SectionHeading } from '../components/ui/SectionHeading'
import { SocialLinks } from '../components/ui/SocialLinks'

interface ContactSectionProps {
  data: ContactContent
}

export function ContactSection({ data }: ContactSectionProps) {
  return (
    <section className="page-section contact-section" id="contacto">
      <BackgroundPattern />
      <div className="contact-section__layout">
        <div className="contact-section__copy">
          <SectionHeading title={data.title} description={data.description} />
        </div>
        <SocialLinks items={data.items} />
      </div>
    </section>
  )
}
