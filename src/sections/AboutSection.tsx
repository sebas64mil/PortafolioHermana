import { useRef } from 'react'
import gsap from 'gsap'
import { useScrollAnimation } from '../animations/useScrollAnimation'
import type { ScrollSetup } from '../animations/useScrollAnimation'
import type { AboutContent } from '../types/content'
import '../styles/about.css'

const lensImage = '/images/Effects/Cámara_con_lente_oscuro_ed9f09a8.png'

interface AboutSectionProps {
  data: AboutContent
}

/**
 * Escritorio: oscuridad → lente → texto → fotografía → permanencia → salida.
 */
const animateDesktop = (root: HTMLElement, scene: Element) => {
  const shade = scene.querySelector('.scene__shade')
  const timeline = gsap.timeline({
    defaults: { ease: 'power1.out' },
    scrollTrigger: {
      trigger: scene,
      start: 'top 40%',
      end: 'bottom bottom',
      scrub: 1,
    },
  })

  timeline
    .fromTo(shade, { opacity: 1 }, { opacity: 0, duration: 0.6 }, 0)
    .fromTo(
      '.about__lens-motion',
      { autoAlpha: 0, xPercent: -45, scale: 0.8 },
      { autoAlpha: 1, xPercent: 0, scale: 1, duration: 1.2 },
      0,
    )
    .fromTo(
      root.querySelectorAll('.about__copy > *'),
      { autoAlpha: 0, y: 32 },
      { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.12 },
      1,
    )
    .fromTo(
      '.about__portrait',
      { autoAlpha: 0, xPercent: -18, clipPath: 'inset(0% 100% 0% 0%)' },
      { autoAlpha: 1, xPercent: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8 },
      1.55,
    )
    // Permanencia: entre 2.4 y 7.4 nada se mueve salvo el giro de la lente.
    .to('.about__lens-motion', { xPercent: -45, autoAlpha: 0, duration: 0.8 }, 7.4)
    .fromTo(
      shade,
      { opacity: 0 },
      { opacity: 1, duration: 0.8, immediateRender: false },
      7.4,
    )
}

/**
 * Móvil: lectura → el contenido sube hasta la lente → permanencia.
 * La lente solo gira: ella y la fotografía se mueven juntas con el
 * contenido para que nunca se descentren.
 */
const animateMobile = (root: HTMLElement, scene: Element) => {
  const inner = root.querySelector<HTMLElement>('.about__inner')
  if (!inner) return

  gsap
    .timeline({
      scrollTrigger: {
        trigger: scene,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1,
        invalidateOnRefresh: true,
      },
    })
    // Permanencia para leer entre 0 y 1.5.
    .to(
      inner,
      {
        y: () => -Math.max(0, inner.offsetHeight - root.offsetHeight),
        duration: 1,
        ease: 'power1.inOut',
      },
      1.5,
    )
    // Permanencia con la lente girando entre 2.5 y 4.8.
    .to({}, { duration: 2.3 }, 2.5)
}

const animateAbout: ScrollSetup = (root, isDesktop) => {
  const scene = root.closest('.scene') ?? root
  if (isDesktop) animateDesktop(root, scene)
  else animateMobile(root, scene)
}

export function AboutSection({ data }: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  useScrollAnimation(sectionRef, animateAbout, data.paragraphs.length)

  return (
    <section className="about" ref={sectionRef} aria-label={data.title}>
      <div className="about__inner">
        <div className="about__copy">
          <h2 className="about__title" data-reveal>{data.title}</h2>
          <p className="about__lead" data-reveal>{data.lead}</p>
          {data.paragraphs.map((paragraph) => (
            <p className="about__paragraph" data-reveal key={paragraph}>
              {paragraph}
            </p>
          ))}
        </div>
        <div className="about__stage">
          <div className="about__lens" aria-hidden="true">
            <div className="about__lens-motion">
              <img className="about__lens-image" src={lensImage} alt="" />
            </div>
          </div>
          <img
            className="about__portrait"
            src={data.portrait}
            alt={data.portraitAlt}
            decoding="async"
          />
        </div>
      </div>
    </section>
  )
}
