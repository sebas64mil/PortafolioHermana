import type { CSSProperties } from 'react'
import {
  FaBehance,
  FaEnvelope,
  FaLink,
  FaInstagram,
  FaLinkedinIn,
  FaPhone,
} from 'react-icons/fa6'
import type { IconType } from 'react-icons'
import type { ContactContent } from '../../types/content'

interface SocialLinksProps {
  items: ContactContent['items']
}

const socialIcons: Record<string, IconType> = {
  instagram: FaInstagram,
  linkedin: FaLinkedinIn,
  behance: FaBehance,
}

export function SocialLinks({ items }: SocialLinksProps) {
  const activeItems = items.filter((item) => item.href.trim() !== '')
  if (activeItems.length === 0) return null
  const size = 240

  return (
    <div
      className={`social-links social-links--${activeItems.length}`}
      role="group"
      aria-label="Redes sociales y correo"
    >
      {activeItems.map((item, index) => {
        const Icon =
          socialIcons[item.id] ??
          (item.href.startsWith('mailto:')
            ? FaEnvelope
            : item.href.startsWith('tel:')
              ? FaPhone
              : FaLink)
        const iconPosition =
          activeItems.length === 4
            ? undefined
            : getIconPosition(index, activeItems.length, size)
        const style: CSSProperties =
          activeItems.length === 4
            ? {}
            : { clipPath: getSectorClipPath(index, activeItems.length, size) }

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

function getIconPosition(
  index: number,
  count: number,
  size: number,
): CSSProperties {
  if (count === 1) {
    return { left: size / 2, top: size / 2 }
  }
  const startAngle = count === 2 ? 90 : -90
  const angle = ((startAngle + (index + 0.5) * (360 / count)) * Math.PI) / 180
  const radius = size * 0.29

  return {
    left: size / 2 + Math.cos(angle) * radius,
    top: size / 2 + Math.sin(angle) * radius,
  }
}

function getSectorClipPath(index: number, count: number, size: number): string {
  if (count === 1) return 'circle(50% at 50% 50%)'

  const center = size / 2
  const startAngle = count === 2 ? 90 : -90
  const segment = 360 / count
  const gap = count > 4 ? 1 : 1.5
  const start = ((startAngle + index * segment + gap / 2) * Math.PI) / 180
  const end = ((startAngle + (index + 1) * segment - gap / 2) * Math.PI) / 180
  const startX = center + Math.cos(start) * center
  const startY = center + Math.sin(start) * center
  const endX = center + Math.cos(end) * center
  const endY = center + Math.sin(end) * center
  const largeArc = segment > 180 ? 1 : 0

  return `path("M ${center} ${center} L ${startX.toFixed(2)} ${startY.toFixed(2)} A ${center} ${center} 0 ${largeArc} 1 ${endX.toFixed(2)} ${endY.toFixed(2)} Z")`
}
