import type { AboutContent } from '../types/content'
import { BackgroundPattern } from '../components/graphics/BackgroundPattern'
import { SectionHeading } from '../components/ui/SectionHeading'

interface AboutSectionProps {
  data: AboutContent
}

export function AboutSection({ data }: AboutSectionProps) {
  return (
    <section className="page-section about-section" id="sobre-mi">
      <BackgroundPattern />
      <div className="about-section__image-wrap">
        <img
          src={data.portrait}
          alt={data.portraitAlt}
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="about-section__copy">
        <SectionHeading title={data.title} />
        <p className="about-section__lead">{data.lead}</p>
        {data.paragraphs.map((paragraph) => (
          <p className="about-section__paragraph" key={paragraph}>
            {paragraph}
          </p>
        ))}
      </div>
    </section>
  )
}
