import { useEffect, useRef } from 'react'
import type { PortfolioProject } from '../../types/content'

interface ProjectArchiveDialogProps {
  projects: PortfolioProject[]
  title: string
  closeLabel: string
  actionLabel: string
  onClose: () => void
  onSelect: (projectId: string) => void
}

export function ProjectArchiveDialog({
  projects,
  title,
  closeLabel,
  actionLabel,
  onClose,
  onSelect,
}: ProjectArchiveDialogProps) {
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
        className="archive-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="archive-dialog-title"
        tabIndex={-1}
        ref={dialogRef}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="archive-dialog__header">
          <h2 id="archive-dialog-title">{title}</h2>
          <button
            className="dialog-close"
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
          >
            ×
          </button>
        </div>
        <div className="archive-dialog__list">
          {projects.map((project) => (
            <button
              className="archive-item"
              type="button"
              key={project.id}
              onClick={() => onSelect(project.id)}
            >
              <span className="archive-item__number">{project.number}</span>
              <span className="archive-item__copy">
                <span className="archive-item__title">{project.title}</span>
                <span className="archive-item__category">{project.category}</span>
              </span>
              <span className="archive-item__action">{actionLabel}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
