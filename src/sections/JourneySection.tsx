import { useRef } from 'react'
import gsap from 'gsap'
import { useScrollAnimation } from '../animations/useScrollAnimation'
import type { ScrollSetup } from '../animations/useScrollAnimation'
import { SectionHeading } from '../components/ui/SectionHeading'
import type { EducationContent, ExperienceContent } from '../types/content'
import '../styles/journey.css'

interface JourneySectionProps {
  education: EducationContent
  experience: ExperienceContent
}

/** A mitad del recorrido la segunda foto aparece sobre la primera. */
const animatePhotos: ScrollSetup = (root, isDesktop) => {
  const next = root.querySelector('.journey-media__image--next')
  if (!isDesktop || !next) return

  gsap.fromTo(
    next,
    { opacity: 0 },
    {
      opacity: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: root.querySelector('.journey-layout'),
        start: '35% center',
        end: '65% center',
        scrub: true,
      },
    },
  )
}

export function JourneySection({ education, experience }: JourneySectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const [first, second] = experience.images ?? []
  useScrollAnimation(sectionRef, animatePhotos, second ? 2 : 1)

  const entries = [
    ...education.items.map((item) => ({ ...item, location: '' })),
    ...experience.items,
  ]

  return (
    <section
      className="page-section journey-section"
      ref={sectionRef}
    >
      <SectionHeading
        title={experience.title}
        description={experience.description}
      />
      <div className={`journey-layout${first ? ' journey-layout--with-media' : ''}`}>
        {first && (
          <div className="journey-media" aria-hidden="true">
            <img className="journey-media__image" src={first} alt="" loading="lazy" />
            {second && (
              <img
                className="journey-media__image journey-media__image--next"
                src={second}
                alt=""
                loading="lazy"
              />
            )}
          </div>
        )}
        <ol className="journey-list">
          {entries.map((entry, index) => (
            <li
              className="journey-item"
              data-reveal
              key={`${entry.organization}-${entry.title}`}
            >
              <span className="journey-item__number">
                {String(index + 1).padStart(2, '0')}
              </span>
              <article className="journey-item__card">
                <p className="journey-item__type">{entry.typeLabel}</p>
                <h3>{entry.title}</h3>
                <p className="journey-item__organization">{entry.organization}</p>
                {entry.location && <p className="journey-item__location">{entry.location}</p>}
                {entry.period && <p className="journey-item__period">{entry.period}</p>}
                <p className="journey-item__description">{entry.description}</p>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
