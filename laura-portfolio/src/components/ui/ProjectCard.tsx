import type { PortfolioProject } from '../../types/content'

interface ProjectCardProps {
  project: PortfolioProject
  conceptLabel: string
  actionLabel: string
  onSelect: (projectId: string) => void
}

export function ProjectCard({
  project,
  conceptLabel,
  actionLabel,
  onSelect,
}: ProjectCardProps) {
  return (
    <article className="project-card">
      <img
        className="project-card__image"
        src={project.image}
        alt={project.imageAlt}
        loading="lazy"
      />
      <div className="project-card__shade" aria-hidden="true" />
      <div className="project-card__content">
        <div className="project-card__topline">
          <span className="project-card__number">{project.number}</span>
          <span className="project-card__concept">{conceptLabel}</span>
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
