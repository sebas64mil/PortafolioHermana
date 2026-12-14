import type { CSSProperties } from 'react'
import type { ContactContent } from '../../types/content'
import { getSocialIcon } from '../../utils/brandIcons'

interface SocialLinksProps {
  items: ContactContent['items']
}

/** Cada círculo admite como máximo cuatro redes; la quinta abre uno nuevo. */
const MAX_PER_CIRCLE = 4
const SIZE = 240

export function SocialLinks({ items }: SocialLinksProps) {
  const activeItems = items.filter((item) => item.href.trim() !== '')
  if (activeItems.length === 0) return null

  const circles = Array.from(
    { length: Math.ceil(activeItems.length / MAX_PER_CIRCLE) },
    (_, index) =>
      activeItems.slice(index * MAX_PER_CIRCLE, (index + 1) * MAX_PER_CIRCLE),
  )

  return (
    <div
      className="social-circles"
      role="group"
      aria-label="Redes sociales y correo"
    >
      {circles.map((circle) => (
        <SocialCircle items={circle} key={circle[0].id} />
      ))}
    </div>
  )
}

function SocialCircle({ items }: SocialLinksProps) {
  return (
    <div className={`social-links social-links--${items.length}`}>
      {items.map((item, index) => {
        const Icon = getSocialIcon(item)
        // Con cuatro redes la rejilla CSS forma los cuadrantes.
        const iconPosition =
          items.length === 4 ? undefined : getIconPosition(index, items.length)
        const style: CSSProperties =
          items.length === 4
            ? {}
            : { clipPath: getSectorClipPath(index, items.length) }

        return (
          <a
            className="social-links__button"
            style={style}
            href={item.href}
            target={item.href.startsWith('https://') ? '_blank' : undefined}
            rel={item.href.startsWith('https://') ? 'noopener noreferrer' : undefined}
            aria-label={`${item.label}: ${item.value || item.href}`}
            key={item.id}
          >
            <span className="social-links__icon" style={iconPosition}>
              <Icon aria-hidden="true" focusable="false" />
            </span>
          </a>
        )
      })}
    </div>
  )
}

function getIconPosition(index: number, count: number): CSSProperties {
  if (count === 1) {
    return { left: SIZE / 2, top: SIZE / 2 }
  }
  const startAngle = count === 2 ? 90 : -90
  const angle = ((startAngle + (index + 0.5) * (360 / count)) * Math.PI) / 180
  const radius = SIZE * 0.29

  return {
    left: SIZE / 2 + Math.cos(angle) * radius,
    top: SIZE / 2 + Math.sin(angle) * radius,
  }
}

function getSectorClipPath(index: number, count: number): string {
  if (count === 1) return 'circle(50% at 50% 50%)'

  const center = SIZE / 2
  const startAngle = count === 2 ? 90 : -90
  const segment = 360 / count
  const gap = 1.5
  const start = ((startAngle + index * segment + gap / 2) * Math.PI) / 180
  const end = ((startAngle + (index + 1) * segment - gap / 2) * Math.PI) / 180
  const startX = center + Math.cos(start) * center
  const startY = center + Math.sin(start) * center
  const endX = center + Math.cos(end) * center
  const endY = center + Math.sin(end) * center
  const largeArc = segment > 180 ? 1 : 0

  return `path("M ${center} ${center} L ${startX.toFixed(2)} ${startY.toFixed(2)} A ${center} ${center} 0 ${largeArc} 1 ${endX.toFixed(2)} ${endY.toFixed(2)} Z")`
}
