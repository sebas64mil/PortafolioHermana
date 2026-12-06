import { useRef } from 'react'
import type { ReactNode } from 'react'
import type { ContactContent, SiteContent } from '../types/content'
import { Navbar } from '../components/ui/Navbar'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { Link } from 'react-router-dom'
import { isLocalEditorHost } from '../utils/localEditorAccess'

interface PortfolioLayoutProps {
  site: SiteContent
  contact: ContactContent
  children: ReactNode
}

export function PortfolioLayout({ site, contact, children }: PortfolioLayoutProps) {
  const mainRef = useRef<HTMLElement>(null)
  const instagram = contact.items.find((item) => item.id === 'instagram')
  useScrollReveal(mainRef)

  return (
    <>
      <Navbar site={site} />
      <main ref={mainRef}>{children}</main>
      <footer className="site-footer">
        {instagram?.value && instagram.href && (
          <a href={instagram.href} target="_blank" rel="noopener noreferrer">
            {instagram.value}
          </a>
        )}
        <p>{site.footer}</p>
        {import.meta.env.DEV && isLocalEditorHost() && (
          <Link to="/editor">Editar contenido</Link>
        )}
      </footer>
    </>
  )
}
