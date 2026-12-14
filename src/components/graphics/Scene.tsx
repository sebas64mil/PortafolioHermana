import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useScrollAnimation } from '../../animations/useScrollAnimation'
import type { ScrollSetup } from '../../animations/useScrollAnimation'
import '../../styles/scenes.css'

interface SceneProps {
  name: 'hero' | 'about' | 'projects' | 'tools' | 'journey' | 'contact'
  /** Destino de la navegación; queda donde la sección ya se ve completa. */
  id?: string
  /** La sección queda fija en pantalla durante su tiempo de permanencia. */
  pinned?: boolean
  children: ReactNode
}

/** Fundidos a negro de entrada y salida, y apariciones en móvil. */
const animateScene: ScrollSetup = (root, isDesktop) => {
  const name = root.dataset.scene
  const shade = root.querySelector('.scene__shade')

  // «Sobre mí» en escritorio y «Proyectos» controlan su propio oscurecimiento.
  const ownsShade = name === 'projects' || (name === 'about' && isDesktop)

  if (!ownsShade && name !== 'hero') {
    gsap.fromTo(
      shade,
      { opacity: 1 },
      {
        opacity: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'clamp(top 85%)',
          end: 'clamp(top 25%)',
          scrub: 1,
        },
      },
    )
  }

  if (!ownsShade && name !== 'contact') {
    const pinned = root.classList.contains('scene--pinned')
    gsap.fromTo(
      shade,
      { opacity: 0 },
      {
        opacity: 1,
        ease: 'none',
        immediateRender: name === 'hero',
        scrollTrigger: {
          trigger: root,
          start: name === 'hero' ? 'top top-=8%' : pinned ? 'bottom 140%' : 'bottom 60%',
          end: pinned ? 'bottom bottom' : 'bottom 5%',
          scrub: 1,
        },
      },
    )
  }

  if (isDesktop) return
  root.querySelectorAll('[data-reveal]').forEach((element) => {
    gsap.fromTo(
      element,
      { autoAlpha: 0, y: 48 },
      {
        autoAlpha: 1,
        y: 0,
        ease: 'power1.out',
        scrollTrigger: {
          trigger: element,
          start: 'clamp(top 94%)',
          end: 'clamp(top 66%)',
          scrub: 1,
        },
      },
    )
  })
}

export function Scene({ name, id, pinned = false, children }: SceneProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  useScrollAnimation(rootRef, animateScene)

  useEffect(() => {
    const root = rootRef.current
    const stage = stageRef.current
    if (!root || !stage) return

    let timeout = 0
    // Si la sección es más alta que la pantalla, se fija al llegar a su final.
    function measure() {
      if (!root || !stage) return
      const overflow = Math.min(0, window.innerHeight - stage.offsetHeight)
      root.style.setProperty('--scene-top', `${overflow}px`)
    }
    const observer = new ResizeObserver(() => {
      measure()
      window.clearTimeout(timeout)
      timeout = window.setTimeout(() => ScrollTrigger.refresh(true), 200)
    })
    observer.observe(stage)
    window.addEventListener('resize', measure)

    return () => {
      observer.disconnect()
      window.clearTimeout(timeout)
      window.removeEventListener('resize', measure)
    }
  }, [])

  return (
    <div
      className={`scene scene--${name}${pinned ? ' scene--pinned' : ''}`}
      data-scene={name}
      ref={rootRef}
    >
      {id && <span className="scene__anchor" id={id} />}
      <div className="scene__stage" ref={stageRef}>
        {children}
        <span className="scene__shade" aria-hidden="true" />
      </div>
      <div className="scene__hold" aria-hidden="true" />
    </div>
  )
}
