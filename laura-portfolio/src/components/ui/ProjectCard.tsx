import type { PortfolioProject } from '../../types/content'
import type { CSSProperties } from 'react'

interface ProjectCardProps {
  project: PortfolioProject
  actionLabel: string
  animationDuration: string
  onSelect: (projectId: string) => void
}

export function ProjectCard({
  project,
  actionLabel,
  animationDuration,
  onSelect,
}: ProjectCardProps) {
  const cardStyle = {
    '--project-card-duration': animationDuration,
  } as CSSProperties

  return (
    <article className="project-card" style={cardStyle}>
      <img
        className="project-card__image"
        src={project.image}
        alt={project.imageAlt}
        loading="lazy"
        decoding="async"
      />
      <div className="project-card__shade" aria-hidden="true" />
      <div className="project-card__content">
        <div className="project-card__topline">
          <span className="project-card__number">{project.number}</span>
          <span className="project-card__role">
            {project.role.trim() || 'Cargo por definir'}
          </span>
        </div>
        <div className="project-card__copy">
          <p className="project-card__category">{project.category}</p>
          <h3 className="project-card__title">{project.title}</h3>
          <p className="project-card__description">{project.shortDescription}</p>
          <button
            className="project-card__action"
            type="button"
            onClick={() => onSelect(project.id)}
          >
            {actionLabel}
          </button>
        </div>
      </div>
    </article>
  )
}
