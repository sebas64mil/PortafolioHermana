import { useEffect } from 'react'
import { usePortfolioContent } from '../hooks/usePortfolioContent'
import { ProjectDialog } from '../components/ui/ProjectDialog'
import { useProjectDialog } from '../hooks/useProjectDialog'
import { PortfolioLayout } from '../layouts/PortfolioLayout'
import { AboutSection } from '../sections/AboutSection'
import { ContactSection } from '../sections/ContactSection'
import { FeaturedProjectsSection } from '../sections/FeaturedProjectsSection'
import { HeroSection } from '../sections/HeroSection'
import { JourneySection } from '../sections/JourneySection'
import { ToolsSection } from '../sections/ToolsSection'

export function HomePage() {
  const dialog = useProjectDialog()
  const { content } = usePortfolioContent()
  useEffect(() => {
    document.title = content.site.metaTitle
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', content.site.description)
  }, [content.site.description, content.site.metaTitle])
  const activeProject = content.projects.projects.find(
    (project) => project.id === dialog.activeProjectId,
  )

  return (
    <PortfolioLayout
      site={content.site}
      contact={content.contact}
    >
      <HeroSection data={content.hero} />
      <AboutSection data={content.about} />
      <FeaturedProjectsSection
        data={content.projects}
        onSelect={dialog.openProject}
      />
      <ToolsSection data={content.tools} />
      <JourneySection
        education={content.education}
        experience={content.experience}
      />
      <ContactSection data={content.contact} />
      {activeProject && (
        <ProjectDialog
          project={activeProject}
          closeLabel={content.site.closeLabel}
          onClose={dialog.close}
        />
      )}
    </PortfolioLayout>
  )
}
