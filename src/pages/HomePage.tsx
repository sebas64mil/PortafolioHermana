import { useEffect } from 'react'
import { usePortfolioContent } from '../hooks/usePortfolioContent'
import { ProjectDialog } from '../components/ui/ProjectDialog'
import { useProjectDialog } from '../hooks/useProjectDialog'
import { Scene } from '../components/graphics/Scene'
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
      <Scene name="hero" pinned>
        <HeroSection data={content.hero} />
      </Scene>
      <Scene name="about" id="sobre-mi" pinned>
        <AboutSection data={content.about} />
      </Scene>
      <Scene name="projects" id="proyectos" pinned>
        <FeaturedProjectsSection
          data={content.projects}
          onSelect={dialog.openProject}
        />
      </Scene>
      <Scene name="tools" id="herramientas" pinned>
        <ToolsSection data={content.tools} />
      </Scene>
      <Scene name="journey" id="trayectoria">
        <JourneySection
          education={content.education}
          experience={content.experience}
        />
      </Scene>
      <Scene name="contact" id="contacto">
        <ContactSection data={content.contact} />
      </Scene>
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
