import { useEffect, useState } from 'react'
import { ProjectDialog } from '../components/ui/ProjectDialog'
import { ProjectCard } from '../components/ui/ProjectCard'
import { BackgroundPattern } from '../components/graphics/BackgroundPattern'
import { portfolioContent } from '../data/portfolioContent'
import { useProjectDialog } from '../hooks/useProjectDialog'
import { PortfolioLayout } from '../layouts/PortfolioLayout'

export function ProjectsPage() {
  const dialog = useProjectDialog()
  const [query, setQuery] = useState('')
  const searchWords = normalizeSearch(query)
  const projects = portfolioContent.projects.projects.filter((project) => {
    const projectWords = normalizeSearch(
      [
        project.number,
        project.title,
        project.category,
        project.role,
        project.shortDescription,
        project.description,
      ].join(' '),
    )
    return searchWords.every((word) => projectWords.some((projectWord) => projectWord.startsWith(word)))
  })
  const activeProject = portfolioContent.projects.projects.find(
    (project) => project.id === dialog.activeProjectId,
  )

  useEffect(() => {
    document.title = `Todos los proyectos — ${portfolioContent.site.name}`
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', portfolioContent.projects.description)
  }, [])

  return (
    <PortfolioLayout
      site={portfolioContent.site}
      contact={portfolioContent.contact}
    >
      <section
        className="page-section all-projects-section"
        aria-labelledby="all-projects-title"
      >
        <BackgroundPattern />
        <div className="all-projects-section__heading">
          <h1 id="all-projects-title">Todos los proyectos</h1>
          <p>{portfolioContent.projects.description}</p>
        </div>
        <label className="project-search" htmlFor="project-search">
          <span>Buscar proyectos</span>
          <input
            id="project-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Busca una o más palabras"
            aria-controls="all-projects-list"
            aria-describedby="project-search-help"
          />
          <small id="project-search-help">
            Busca por nombre, categoría, descripción o cargo.
          </small>
        </label>
        <p className="project-search__status" aria-live="polite" aria-atomic="true">
          {projects.length === 1
            ? '1 proyecto encontrado'
            : `${projects.length} proyectos encontrados`}
        </p>
        <div className="project-search__results" id="all-projects-list">
          {projects.length > 0 ? (
            <div className="project-grid">
              {projects.map((project) => (
                <ProjectCard
                  project={project}
                  actionLabel={portfolioContent.projects.cardActionLabel}
                  animationDuration={portfolioContent.projects.cardAnimationDuration}
                  onSelect={dialog.openProject}
                  key={project.id}
                />
              ))}
            </div>
          ) : (
            <p className="project-search__empty">
              No encontramos proyectos que coincidan con esa búsqueda.
            </p>
          )}
        </div>
      </section>
      {activeProject && (
        <ProjectDialog
          project={activeProject}
          closeLabel={portfolioContent.site.closeLabel}
          onClose={dialog.close}
        />
      )}
    </PortfolioLayout>
  )
}

function normalizeSearch(value: string): string[] {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
}
