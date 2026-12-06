import type { HeroContent } from '../types/content'
import { CinematicOverlay } from '../components/graphics/CinematicOverlay'
import { TextLink } from '../components/ui/TextLink'

interface HeroSectionProps {
  data: HeroContent
}

export function HeroSection({ data }: HeroSectionProps) {
  return (
    <section className="hero-section" id="inicio">
      <img className="hero-section__image" src={data.backgroundImage} alt="" fetchPriority="high" />
      <CinematicOverlay />
      <div className="hero-section__content">
        <p className="hero-section__eyebrow">{data.eyebrow}</p>
        <h1>{data.name}</h1>
        <p className="hero-section__discipline">{data.discipline}</p>
        <div className="hero-section__actions">
          {data.buttons.map((button) => (
            <TextLink
              href={`#${button.target}`}
              variant={button.variant}
              key={button.target}
            >
              {button.label}
            </TextLink>
          ))}
        </div>
      </div>
      <p className="hero-section__caption">{data.frameCaption}</p>
    </section>
  )
}
