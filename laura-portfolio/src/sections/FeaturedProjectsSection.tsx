import type { ProjectsContent } from '../types/content'
import { Button } from '../components/ui/Button'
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
        title={data.title}
        description={data.description}
      />
      <div className="project-grid">
        {data.projects.map((project) => (
          <ProjectCard
            project={project}
            actionLabel={data.cardActionLabel}
            animationDuration={data.cardAnimationDuration}
            onSelect={onSelect}
            key={project.id}
          />
        ))}
      </div>
      <Button className="projects-section__explore" type="button" onClick={onExplore}>
        {data.archiveButtonLabel}
      </Button>
    </section>
  )
}
