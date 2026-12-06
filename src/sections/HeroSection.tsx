import { useEffect, useState } from 'react'
import type { HeroContent } from '../types/content'
import { CinematicOverlay } from '../components/graphics/CinematicOverlay'
import { Button } from '../components/ui/Button'

interface HeroSectionProps {
  data: HeroContent
}

export function HeroSection({ data }: HeroSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [previousIndex, setPreviousIndex] = useState<number | null>(null)
  const images = data.backgroundImages

  useEffect(() => {
    if (
      images.length < 2 ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }

    let active = 0
    let transitionTimeout = 0
    const interval = window.setInterval(() => {
      const next = (active + 1) % images.length
      setPreviousIndex(active)
      setActiveIndex(next)
      active = next
      window.clearTimeout(transitionTimeout)
      transitionTimeout = window.setTimeout(() => setPreviousIndex(null), 1200)
    }, 7500)

    return () => {
      window.clearInterval(interval)
      window.clearTimeout(transitionTimeout)
    }
  }, [images])

  const activeImage = images[activeIndex] ?? images[0] ?? ''
  const previousImage =
    previousIndex === null ? undefined : images[previousIndex]

  return (
    <section className="hero-section" id="inicio">
      <img
        key={activeImage}
        className="hero-section__image hero-section__image--current"
        src={activeImage}
        alt=""
        fetchPriority="high"
      />
      {previousImage && (
        <img
          key={`previous-${previousImage}`}
          className="hero-section__image hero-section__image--previous"
          src={previousImage}
          alt=""
          aria-hidden="true"
        />
      )}
      <CinematicOverlay />
      <div className="hero-section__content">
        <h1>{data.name}</h1>
        <p className="hero-section__discipline">{data.discipline}</p>
        {data.description && (
          <p className="hero-section__description">{data.description}</p>
        )}
        <div className="hero-section__actions">
          {data.buttons.map((button) => (
            <Button
              href={`#${button.target}`}
              variant={button.variant}
              key={button.target}
            >
              {button.label}
            </Button>
          ))}
        </div>
      </div>
    </section>
  )
}
