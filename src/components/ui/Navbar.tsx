import type { SiteContent } from '../../types/content'
import { useScrollDirection } from '../../hooks/useScrollDirection'
import { Link, useMatch } from 'react-router-dom'

interface NavbarProps {
  site: SiteContent
}

export function Navbar({ site }: NavbarProps) {
  const { isAtTop, isVisible } = useScrollDirection()
  const isProjectsPage = useMatch('/proyectos') !== null
  const stateClass = isAtTop ? 'is-at-top' : 'is-scrolled'

  return (
    <header
      className={`site-header ${stateClass} ${isVisible ? 'is-visible' : 'is-hidden'}`}
      aria-hidden={!isVisible && !isAtTop}
      inert={!isVisible && !isAtTop}
    >
      <Link
        className="brand"
        to={isProjectsPage ? '/' : '/#inicio'}
        aria-label={site.name}
      >
        <img
          className="brand__logo"
          src="/images/profile/LogoHermana.png"
          alt=""
        />
      </Link>
      {isProjectsPage ? (
        <Link className="button button--primary navbar__projects-button" to="/">
          Volver a la landing
        </Link>
      ) : (
        <nav className="site-nav" aria-label={site.navigationLabel}>
          {site.navigation
            .filter((item) => item.target !== 'proyectos')
            .map((item) => (
              <a className="site-nav__link" href={`#${item.target}`} key={item.target}>
                {item.label}
              </a>
            ))}
          <Link className="button button--primary navbar__projects-button" to="/proyectos">
            Ver proyectos
          </Link>
        </nav>
      )}
    </header>
  )
}
