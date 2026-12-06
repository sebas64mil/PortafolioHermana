import type { ContactContent } from '../../types/content'

interface ContactCardProps {
  item: ContactContent['items'][number]
}

export function ContactCard({ item }: ContactCardProps) {
  return (
    <a className="contact-card" href={item.href}>
      <img className="contact-card__icon" src={item.icon} alt="" aria-hidden="true" />
      <span className="contact-card__copy">
        <span className="contact-card__label">{item.label}</span>
        <span className="contact-card__value">{item.value}</span>
      </span>
      <span className="contact-card__arrow" aria-hidden="true">↗</span>
    </a>
  )
}
