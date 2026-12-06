import { useState } from 'react'
import type { ReactNode } from 'react'
import { assertPortfolioContent } from '../data/schemas/portfolio.schema'
import { portfolioContent } from '../data/portfolioContent'
import type { PortfolioContent } from '../types/content'
import { browserContentStorageKey } from '../utils/browserContentStorage'
import { PortfolioContentContext } from './portfolioContentContext'

function getInitialContent(): {
  content: PortfolioContent
  storageWarning: string
} {
  if (import.meta.env.DEV || typeof window === 'undefined') {
    return { content: portfolioContent, storageWarning: '' }
  }

  try {
    const storedContent = window.localStorage.getItem(browserContentStorageKey)
    if (!storedContent) return { content: portfolioContent, storageWarning: '' }

    const content: unknown = JSON.parse(storedContent)
    assertPortfolioContent(content)
    return { content, storageWarning: '' }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Error desconocido de almacenamiento.'
    return {
      content: portfolioContent,
      storageWarning: `No se pudo leer el contenido guardado en este navegador: ${message}`,
    }
  }
}

export function PortfolioContentProvider({
  children,
}: {
  children: ReactNode
}) {
  const [initialContent] = useState(getInitialContent)
  const [content, setContent] = useState(initialContent.content)
  const [storageWarning, setStorageWarning] = useState(
    initialContent.storageWarning,
  )

  return (
    <PortfolioContentContext.Provider
      value={{ content, setContent, storageWarning, setStorageWarning }}
    >
      {children}
    </PortfolioContentContext.Provider>
  )
}
