import type { EducationContent, ExperienceContent } from '../types/content'
import { SectionHeading } from '../components/ui/SectionHeading'

interface JourneySectionProps {
  education: EducationContent
  experience: ExperienceContent
}

export function JourneySection({ education, experience }: JourneySectionProps) {
  const entries = [
    ...education.items.map((item) => ({ ...item, location: '' })),
    ...experience.items,
  ]

  return (
    <section className="page-section journey-section" id="trayectoria">
      <SectionHeading
        eyebrow={experience.eyebrow}
        title={experience.title}
        description={experience.description}
      />
      <ol className="journey-list">
        {entries.map((entry, index) => (
          <li className="journey-item" key={`${entry.organization}-${entry.title}`}>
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
    </section>
  )
}
