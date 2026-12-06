import { useEffect, useRef, useState } from 'react'
import type { PortfolioProject } from '../../types/content'

interface ProjectDialogProps {
  project: PortfolioProject
  closeLabel: string
  onClose: () => void
}

function getProjectEmbedUrl(videoUrl: string): string | null {
  try {
    const url = new URL(videoUrl)
    if (url.protocol !== 'https:') return null

    if (url.hostname === 'youtu.be') {
      const videoId = url.pathname.slice(1)
      return /^[\w-]{11}$/.test(videoId)
        ? `https://www.youtube-nocookie.com/embed/${videoId}`
        : null
    }

    if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)) {
      const videoId =
        url.searchParams.get('v') ?? url.pathname.match(/^\/embed\/([\w-]{11})$/)?.[1]
      return videoId && /^[\w-]{11}$/.test(videoId)
        ? `https://www.youtube-nocookie.com/embed/${videoId}`
        : null
    }

    if (url.hostname === 'www.instagram.com') {
      const match = url.pathname.match(/^\/(reel|p)\/([\w-]+)\/?$/)
      return match
        ? `https://www.instagram.com/${match[1]}/${match[2]}/embed`
        : null
    }
  } catch {
    return null
  }

  return null
}

export function ProjectDialog({
  project,
  closeLabel,
  onClose,
}: ProjectDialogProps) {
  const dialogRef = useRef<HTMLElement>(null)
  const [activeView, setActiveView] = useState<'description' | 'video'>(
    'description',
  )
  const embedUrl = project.videoUrl
    ? getProjectEmbedUrl(project.videoUrl)
    : null

  useEffect(() => {
    const previousFocus = document.activeElement
    const previousBodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialogRef.current?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousBodyOverflow
      if (previousFocus instanceof HTMLElement) previousFocus.focus()
    }
  }, [onClose])

  return (
    <div
      className="dialog-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className={`project-dialog${embedUrl ? ' project-dialog--with-video' : ''}${activeView === 'video' ? ' project-dialog--video-active' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-dialog-title"
        tabIndex={-1}
        ref={dialogRef}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          className="dialog-close"
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
        >
          ×
        </button>
        {embedUrl && (
          <div
            className="project-dialog__mobile-tabs"
            role="group"
            aria-label={`Contenido del proyecto ${project.title}`}
          >
            <button
              type="button"
              aria-pressed={activeView === 'description'}
              aria-controls="project-dialog-description"
              onClick={() => setActiveView('description')}
            >
              Descripción
            </button>
            <button
              type="button"
              aria-pressed={activeView === 'video'}
              aria-controls="project-dialog-video"
              onClick={() => setActiveView('video')}
            >
              Video
            </button>
          </div>
        )}
        <div
          className="project-dialog__details"
          id="project-dialog-description"
        >
          <img className="project-dialog__image" src={project.image} alt={project.imageAlt} />
          <div className="project-dialog__body">
            <p className="project-dialog__category">{project.category}</p>
            <h2 id="project-dialog-title">{project.title}</h2>
            <p className="project-dialog__role">
              {project.role.trim() || 'Cargo por definir'}
            </p>
            <p className="project-dialog__description">{project.description}</p>
          </div>
        </div>
        {embedUrl && (
          <div className="project-dialog__video" id="project-dialog-video">
            <iframe
              src={embedUrl}
              title={`Video del proyecto ${project.title}`}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
            <a href={project.videoUrl} target="_blank" rel="noreferrer">
              Ver video en su plataforma
            </a>
          </div>
        )}
      </section>
    </div>
  )
}
