import { useEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { FiMenu, FiX } from 'react-icons/fi'
import type { SiteContent } from '../../types/content'
import { useScrollDirection } from '../../hooks/useScrollDirection'
import { Link, useMatch, useNavigate } from 'react-router-dom'

interface NavbarProps {
  site: SiteContent
}

export function Navbar({ site }: NavbarProps) {
  const { isAtTop, isVisible } = useScrollDirection()
  const isProjectsPage = useMatch('/proyectos') !== null
  const navigate = useNavigate()
  const stateClass = isAtTop ? 'is-at-top' : 'is-scrolled'
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [pendingTarget, setPendingTarget] = useState<string | null>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const navigationTimer = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (navigationTimer.current !== null) {
        window.clearTimeout(navigationTimer.current)
      }
    },
    [],
  )

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 760px)')
    if (!isMenuOpen || !mobileQuery.matches) return

    const previousBodyOverflow = document.body.style.overflow
    const previousRootOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'

    function handleViewportChange() {
      if (!mobileQuery.matches) setIsMenuOpen(false)
    }

    mobileQuery.addEventListener('change', handleViewportChange)
    return () => {
      mobileQuery.removeEventListener('change', handleViewportChange)
      document.body.style.overflow = previousBodyOverflow
      document.documentElement.style.overflow = previousRootOverflow
    }
  }, [isMenuOpen])

  function closeMenu() {
    cancelPendingNavigation()
    setIsMenuOpen(false)
  }

  function cancelPendingNavigation() {
    if (navigationTimer.current !== null) {
      window.clearTimeout(navigationTimer.current)
      navigationTimer.current = null
    }
    setPendingTarget(null)
  }

  function handleDelayedNavigation(
    event: MouseEvent<HTMLAnchorElement>,
    target: string,
    action: () => void,
  ) {
    if (!window.matchMedia('(max-width: 760px)').matches) {
      setIsMenuOpen(false)
      return
    }

    event.preventDefault()
    cancelPendingNavigation()
    setPendingTarget(target)
    navigationTimer.current = window.setTimeout(() => {
      setPendingTarget(null)
      setIsMenuOpen(false)
      navigationTimer.current = null
      window.setTimeout(action, 0)
    }, 1000)
  }

  return (
    <>
      {isMenuOpen && !isProjectsPage && (
        <button
          className="navbar-backdrop"
          type="button"
          aria-label={site.closeLabel}
          tabIndex={-1}
          onClick={closeMenu}
        />
      )}
      <header
        className={`site-header ${stateClass} ${isVisible ? 'is-visible' : 'is-hidden'}`}
        aria-hidden={!isVisible && !isAtTop}
        inert={!isVisible && !isAtTop}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && isMenuOpen) {
            closeMenu()
            menuButtonRef.current?.focus()
          }
        }}
      >
        <Link
          className="brand"
          to={isProjectsPage ? '/' : '/#inicio'}
          aria-label={site.name}
          onClick={closeMenu}
        >
          <img
            className="brand__logo"
            src="/images/profile/LogoHermana.png"
            alt=""
          />
        </Link>
        {!isProjectsPage && (
          <button
            ref={menuButtonRef}
            className="button button--primary navbar__menu-button"
            type="button"
            aria-label={isMenuOpen ? site.closeLabel : site.navigationLabel}
            aria-expanded={isMenuOpen}
            aria-controls="primary-site-navigation"
            onClick={() => {
              if (isMenuOpen) {
                closeMenu()
              } else {
                setIsMenuOpen(true)
              }
            }}
          >
            {isMenuOpen ? (
              <FiX
                aria-hidden="true"
                color="#060606"
                focusable="false"
                size={24}
                style={{ display: 'block', position: 'relative', zIndex: 1 }}
              />
            ) : (
              <FiMenu
                aria-hidden="true"
                color="#060606"
                focusable="false"
                size={24}
                style={{ display: 'block', position: 'relative', zIndex: 1 }}
              />
            )}
          </button>
        )}
        {isProjectsPage ? (
          <Link className="button button--primary navbar__projects-button" to="/">
            Volver a la landing
          </Link>
        ) : (
          <nav
            className={`site-nav${isMenuOpen ? ' is-open' : ''}`}
            id="primary-site-navigation"
            aria-label={site.navigationLabel}
          >
            {site.navigation
              .filter((item) => item.target !== 'proyectos')
              .map((item) => (
                <a
                  className={`site-nav__link${pendingTarget === item.target ? ' is-pending' : ''}`}
                  href={`#${item.target}`}
                  key={item.target}
                  onClick={(event) =>
                    handleDelayedNavigation(
                      event,
                      item.target,
                      () => {
                        window.location.hash = item.target
                      },
                    )
                  }
                >
                  {item.label}
                </a>
              ))}
            <Link
              className={`button button--primary navbar__projects-button${pendingTarget === 'proyectos' ? ' is-pending' : ''}`}
              to="/proyectos"
              onClick={(event) =>
                handleDelayedNavigation(event, 'proyectos', () =>
                  navigate('/proyectos'),
                )
              }
            >
              Ver proyectos
            </Link>
          </nav>
        )}
      </header>
    </>
  )
}
