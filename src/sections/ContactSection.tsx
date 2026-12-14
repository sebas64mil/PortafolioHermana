import type { ContactContent } from '../types/content'
import { BackgroundPattern } from '../components/graphics/BackgroundPattern'
import { SectionHeading } from '../components/ui/SectionHeading'
import { SocialLinks } from '../components/ui/SocialLinks'

interface ContactSectionProps {
  data: ContactContent
}

export function ContactSection({ data }: ContactSectionProps) {
  return (
    <section className="page-section contact-section">
      <BackgroundPattern />
      <div className="contact-section__layout">
        <SectionHeading title={data.title} description={data.description} />
        <div data-reveal>
          <SocialLinks items={data.items} />
        </div>
      </div>
    </section>
  )
}
