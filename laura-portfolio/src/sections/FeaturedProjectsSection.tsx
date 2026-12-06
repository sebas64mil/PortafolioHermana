import type { ProjectsContent } from '../types/content'
import { ProjectCard } from '../components/ui/ProjectCard'
import { SectionHeading } from '../components/ui/SectionHeading'
import { Link } from 'react-router-dom'

interface FeaturedProjectsSectionProps {
  data: ProjectsContent
  onSelect: (projectId: string) => void
}

export function FeaturedProjectsSection({
  data,
  onSelect,
}: FeaturedProjectsSectionProps) {
  return (
    <section className="page-section projects-section" id="proyectos">
      <SectionHeading
        title={data.title}
        description={data.description}
      />
      <div className="project-grid">
        {data.projects.slice(0, 3).map((project) => (
          <ProjectCard
            project={project}
            actionLabel={data.cardActionLabel}
            animationDuration={data.cardAnimationDuration}
            onSelect={onSelect}
            key={project.id}
          />
        ))}
      </div>
      <Link className="button button--primary projects-section__explore" to="/proyectos">
        {data.archiveButtonLabel}
      </Link>
    </section>
  )
}
