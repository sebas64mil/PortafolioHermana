import { useRef, useState } from 'react'
import gsap from 'gsap'
import { Link } from 'react-router-dom'
import { useScrollAnimation } from '../animations/useScrollAnimation'
import type { ScrollSetup } from '../animations/useScrollAnimation'
import { Button } from '../components/ui/Button'
import type { ProjectsContent } from '../types/content'
import { getProjectEmbedUrl } from '../utils/videoEmbed'
import '../styles/projects.css'

const cameraImage = '/images/Effects/Camera_side_view_studio_lighting_3abded81.png'

interface FeaturedProjectsSectionProps {
  data: ProjectsContent
  onSelect: (projectId: string) => void
}

/**
 * Oscuridad → cámaras y título → permanencia → las cámaras se retiran →
 * difuminado hacia el cine → permanencia → salida.
 */
const animateProjects: ScrollSetup = (root) => {
  const scene = root.closest('.scene') ?? root
  const shade = scene.querySelector('.scene__shade')
  const left = '.projects-header__camera--left'
  const right = '.projects-header__camera--right'

  gsap
    .timeline({
      defaults: { ease: 'power1.inOut' },
      scrollTrigger: {
        trigger: scene,
        start: 'top 40%',
        end: 'bottom bottom',
        scrub: 1,
      },
    })
    .fromTo(shade, { opacity: 1 }, { opacity: 0, duration: 0.8 }, 0)
    .fromTo(left, { xPercent: -100 }, { xPercent: 0, duration: 1.5 }, 0.3)
    .fromTo(right, { xPercent: 100 }, { xPercent: 0, duration: 1.5 }, 0.3)
    .fromTo(
      '.projects-header__title',
      { autoAlpha: 0, y: 70, filter: 'blur(10px)' },
      { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.4 },
      0.8,
    )
    // Permanencia del encabezado entre 2.2 y 3.8.
    .to(left, { xPercent: -100, duration: 1 }, 3.8)
    .to(right, { xPercent: 100, duration: 1 }, 3.8)
    .to('.projects-header', { autoAlpha: 0, filter: 'blur(18px)', duration: 1.2 }, 4.8)
    .fromTo('.cinema', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2 }, 4.8)
    .fromTo(
      '.cinema__background',
      { filter: 'blur(24px)', scale: 1.08 },
      { filter: 'blur(0px)', scale: 1, duration: 1.4 },
      4.8,
    )
    .fromTo('.cinema__shade', { opacity: 0 }, { opacity: 1, duration: 0.8 }, 5.8)
    .fromTo(
      '.cinema__controls',
      { autoAlpha: 0, y: 40 },
      { autoAlpha: 1, y: 0, duration: 0.8 },
      5.8,
    )
    // Permanencia del cine entre 6.6 y 8.8.
    .fromTo(
      shade,
      { opacity: 0 },
      { opacity: 1, duration: 0.8, immediateRender: false },
      8.8,
    )
}

export function FeaturedProjectsSection({
  data,
  onSelect,
}: FeaturedProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const [selectedId, setSelectedId] = useState<string>()
  useScrollAnimation(sectionRef, animateProjects)

  const featured = data.projects.slice(0, 4)
  const selected = featured.find((project) => project.id === selectedId) ?? featured[0]
  const embedUrl = selected?.videoUrl ? getProjectEmbedUrl(selected.videoUrl) : null

  return (
    <section className="projects" ref={sectionRef} aria-label={data.title}>
      <div className="projects-header">
        <div className="projects-header__frame">
          <span className="projects-header__camera projects-header__camera--left">
            <img src={cameraImage} alt="" />
          </span>
          <span className="projects-header__camera projects-header__camera--right">
            <img src={cameraImage} alt="" />
          </span>
          <h2 className="projects-header__title">{data.title}</h2>
        </div>
      </div>

      <div className="cinema">
        <div className="cinema__canvas">
          <picture>
            <source
              media="(max-width: 760px)"
              srcSet="/images/backgrounds/BackgroundCineMobile.jpg"
            />
            <img
              className="cinema__background"
              src="/images/backgrounds/BackgroundCine.jpg"
              alt=""
            />
          </picture>
          <span className="cinema__shade" aria-hidden="true" />

          {selected && (
            <div className="cinema__screen" key={selected.id}>
              {embedUrl ? (
                <iframe
                  src={embedUrl}
                  title={`Video del proyecto ${selected.title}`}
                  loading="lazy"
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              ) : (
                <img src={selected.image} alt={selected.imageAlt} />
              )}
            </div>
          )}
        </div>

        <div className="cinema__controls">
          <div className="cinema__selector" role="group" aria-label="Elegir proyecto">
            {featured.map((project) => (
              <button
                type="button"
                className="cinema__thumb"
                aria-pressed={project.id === selected?.id}
                aria-label={project.title}
                title={project.title}
                onClick={() => setSelectedId(project.id)}
                key={project.id}
              >
                <img src={project.image} alt="" loading="lazy" />
              </button>
            ))}
          </div>

          <div className="cinema__actions">
            <Link className="button button--primary" to="/proyectos">
              {data.archiveButtonLabel} <span aria-hidden="true">→</span>
            </Link>
            {selected && (
              <Button variant="secondary" onClick={() => onSelect(selected.id)}>
                {data.cardActionLabel}
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
