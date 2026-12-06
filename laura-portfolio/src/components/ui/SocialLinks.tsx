import {
  FaBehance,
  FaEnvelope,
  FaInstagram,
  FaLinkedinIn,
} from 'react-icons/fa6'
import type { IconType } from 'react-icons'
import type { ContactContent } from '../../types/content'

interface SocialLinksProps {
  items: ContactContent['items']
  unavailableLabel: string
}

const socialIcons: Record<string, IconType> = {
  instagram: FaInstagram,
  linkedin: FaLinkedinIn,
  behance: FaBehance,
  'email-main': FaEnvelope,
}

export function SocialLinks({ items, unavailableLabel }: SocialLinksProps) {
  return (
    <div
      className="social-links"
      role="group"
      aria-label="Redes sociales y correo"
    >
      {items.map((item) => {
        const Icon = socialIcons[item.id]
        if (!Icon) return null

        const label = item.href
          ? `${item.label}: ${item.value || item.href}`
          : `${item.label} — ${unavailableLabel}`

        return item.href ? (
          <a
            className={`social-links__button social-links__button--${item.id}`}
            href={item.href}
            target={item.href.startsWith('https://') ? '_blank' : undefined}
            rel={item.href.startsWith('https://') ? 'noopener noreferrer' : undefined}
            aria-label={label}
            key={item.id}
          >
            <Icon aria-hidden="true" focusable="false" />
          </a>
        ) : (
          <button
            className={`social-links__button social-links__button--${item.id}`}
            type="button"
            disabled
            aria-label={label}
            key={item.id}
          >
            <Icon aria-hidden="true" focusable="false" />
          </button>
        )
      })}
    </div>
  )
}
