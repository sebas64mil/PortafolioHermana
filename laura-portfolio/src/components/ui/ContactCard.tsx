import type { ContactContent } from '../../types/content'
import { FaEnvelope, FaLink, FaPhone } from 'react-icons/fa6'

interface ContactCardProps {
  item: ContactContent['items'][number]
}

export function ContactCard({ item }: ContactCardProps) {
  const Icon = item.href.startsWith('mailto:')
    ? FaEnvelope
    : item.href.startsWith('tel:')
      ? FaPhone
      : FaLink

  return (
    <a
      className="contact-card"
      href={item.href}
      target={item.href.startsWith('https://') ? '_blank' : undefined}
      rel={item.href.startsWith('https://') ? 'noopener noreferrer' : undefined}
    >
      <Icon className="contact-card__icon" aria-hidden="true" />
      <span className="contact-card__copy">
        <span className="contact-card__label">{item.label}</span>
        <span className="contact-card__value">{item.value}</span>
      </span>
      <span className="contact-card__arrow" aria-hidden="true">↗</span>
    </a>
  )
}
