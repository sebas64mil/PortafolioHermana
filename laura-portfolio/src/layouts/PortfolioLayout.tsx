import type { ReactNode } from 'react'
import type { SiteContent } from '../types/content'
import { Navbar } from '../components/ui/Navbar'

interface PortfolioLayoutProps {
  site: SiteContent
  children: ReactNode
}

export function PortfolioLayout({ site, children }: PortfolioLayoutProps) {
  return (
    <>
      <Navbar site={site} />
      <main>{children}</main>
      <footer className="site-footer">
        <p>{site.footer}</p>
        <a href="#inicio">{site.backToTop}<span aria-hidden="true"> ↑</span></a>
        {import.meta.env.DEV && (
          <a className="site-footer__editor" href={site.editorPath}>
            {site.editorLabel}
          </a>
        )}
        <small>© {site.name}</small>
      </footer>
    </>
  )
}
