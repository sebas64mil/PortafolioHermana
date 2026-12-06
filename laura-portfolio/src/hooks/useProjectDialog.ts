import { useCallback, useState } from 'react'

export function useProjectDialog() {
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null)

  const openProject = useCallback((projectId: string) => {
    setActiveProjectId(projectId)
  }, [])

  const close = useCallback(() => {
    setActiveProjectId(null)
  }, [])

  return { activeProjectId, openProject, close }
}
