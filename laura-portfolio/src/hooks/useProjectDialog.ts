import { useCallback, useState } from 'react'

export function useProjectDialog() {
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null)
  const [isArchiveOpen, setIsArchiveOpen] = useState(false)

  const openProject = useCallback((projectId: string) => {
    setIsArchiveOpen(false)
    setActiveProjectId(projectId)
  }, [])

  const openArchive = useCallback(() => {
    setActiveProjectId(null)
    setIsArchiveOpen(true)
  }, [])

  const close = useCallback(() => {
    setActiveProjectId(null)
    setIsArchiveOpen(false)
  }, [])

  return { activeProjectId, isArchiveOpen, openProject, openArchive, close }
}
