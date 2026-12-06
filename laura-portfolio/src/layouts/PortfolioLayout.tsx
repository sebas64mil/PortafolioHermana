import type { ReactNode } from 'react'
import type { ContactContent, SiteContent } from '../types/content'
import { Navbar } from '../components/ui/Navbar'

interface PortfolioLayoutProps {
  site: SiteContent
  contact: ContactContent
  children: ReactNode
}

export function PortfolioLayout({ site, contact, children }: PortfolioLayoutProps) {
  const instagram = contact.items.find((item) => item.id === 'instagram')

  return (
    <>
      <Navbar site={site} />
      <main>{children}</main>
      <footer className="site-footer">
        {instagram?.value && instagram.href && (
          <a href={instagram.href} target="_blank" rel="noopener noreferrer">
            {instagram.value}
          </a>
        )}
        <p>{site.footer}</p>
      </footer>
    </>
  )
}
