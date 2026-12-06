import type { SiteContent } from '../../types/content'
import { useScrollDirection } from '../../hooks/useScrollDirection'

interface NavbarProps {
  site: SiteContent
}

export function Navbar({ site }: NavbarProps) {
  const { isAtTop, isVisible } = useScrollDirection()
  const stateClass = isAtTop ? 'is-at-top' : 'is-scrolled'

  return (
    <header
      className={`site-header ${stateClass} ${isVisible ? 'is-visible' : 'is-hidden'}`}
      aria-hidden={!isVisible && !isAtTop}
      inert={!isVisible && !isAtTop}
    >
      <a className="brand" href="#inicio" aria-label={site.name}>
        <span className="brand__monogram">{site.monogram}</span>
        <span className="brand__name">{site.wordmark}</span>
      </a>
      <nav className="site-nav" aria-label={site.navigationLabel}>
        {site.navigation.map((item) => (
          <a className="site-nav__link" href={`#${item.target}`} key={item.target}>
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  )
}
