import type { ProjectsContent } from '../types/content'
import { ProjectCard } from '../components/ui/ProjectCard'
import { SectionHeading } from '../components/ui/SectionHeading'

interface FeaturedProjectsSectionProps {
  data: ProjectsContent
  onSelect: (projectId: string) => void
  onExplore: () => void
}

export function FeaturedProjectsSection({
  data,
  onSelect,
  onExplore,
}: FeaturedProjectsSectionProps) {
  return (
    <section className="page-section projects-section" id="proyectos">
      <SectionHeading
        eyebrow={data.eyebrow}
        title={data.title}
        description={data.description}
      />
      <div className="project-grid">
        {data.projects.map((project) => (
          <ProjectCard
            project={project}
            conceptLabel={data.conceptLabel}
            actionLabel={data.cardActionLabel}
            onSelect={onSelect}
            key={project.id}
          />
        ))}
      </div>
      <p className="projects-section__notice">{data.conceptNotice}</p>
      <button className="text-link text-link--secondary" type="button" onClick={onExplore}>
        {data.archiveButtonLabel}
      </button>
    </section>
  )
}
