import { useEffect, useRef } from 'react'
import type { PortfolioProject } from '../../types/content'

interface ProjectDialogProps {
  project: PortfolioProject
  closeLabel: string
  conceptNotice: string
  onClose: () => void
}

export function ProjectDialog({
  project,
  closeLabel,
  conceptNotice,
  onClose,
}: ProjectDialogProps) {
  const dialogRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const previousFocus = document.activeElement
    dialogRef.current?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      if (previousFocus instanceof HTMLElement) previousFocus.focus()
    }
  }, [onClose])

  return (
    <div className="dialog-backdrop" onMouseDown={onClose}>
      <section
        className="project-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-dialog-title"
        tabIndex={-1}
        ref={dialogRef}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          className="dialog-close"
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
        >
          ×
        </button>
        <img className="project-dialog__image" src={project.image} alt={project.imageAlt} />
        <div className="project-dialog__body">
          <p className="project-dialog__category">{project.category}</p>
          <h2 id="project-dialog-title">{project.title}</h2>
          <p className="project-dialog__description">{project.description}</p>
          <p className="project-dialog__notice">{conceptNotice}</p>
        </div>
      </section>
    </div>
  )
}
