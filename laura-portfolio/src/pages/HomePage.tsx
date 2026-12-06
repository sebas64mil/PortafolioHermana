import { useEffect } from 'react'
import { ProjectArchiveDialog } from '../components/ui/ProjectArchiveDialog'
import { ProjectDialog } from '../components/ui/ProjectDialog'
import { portfolioContent } from '../data/portfolioContent'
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
  useEffect(() => {
    document.title = portfolioContent.site.metaTitle
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', portfolioContent.site.description)
  }, [])
  const activeProject = portfolioContent.projects.projects.find(
    (project) => project.id === dialog.activeProjectId,
  )

  return (
    <PortfolioLayout site={portfolioContent.site}>
      <HeroSection data={portfolioContent.hero} />
      <AboutSection data={portfolioContent.about} />
      <FeaturedProjectsSection
        data={portfolioContent.projects}
        onSelect={dialog.openProject}
        onExplore={dialog.openArchive}
      />
      <ToolsSection data={portfolioContent.tools} />
      <JourneySection
        education={portfolioContent.education}
        experience={portfolioContent.experience}
      />
      <ContactSection data={portfolioContent.contact} />
      {activeProject && (
        <ProjectDialog
          project={activeProject}
          closeLabel={portfolioContent.site.closeLabel}
          conceptNotice={portfolioContent.projects.conceptNotice}
          onClose={dialog.close}
        />
      )}
      {dialog.isArchiveOpen && (
        <ProjectArchiveDialog
          projects={portfolioContent.projects.projects}
          title={portfolioContent.projects.archiveButtonLabel}
          closeLabel={portfolioContent.site.closeLabel}
          actionLabel={portfolioContent.projects.cardActionLabel}
          onClose={dialog.close}
          onSelect={dialog.openProject}
        />
      )}
    </PortfolioLayout>
  )
}
