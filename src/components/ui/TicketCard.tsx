import type { ReactNode } from 'react'

interface TicketCardProps {
  name: string
  /** Lado del talón donde va el logo. */
  side: 'left' | 'right'
  /** Copia de relleno para el desplazamiento; se oculta sin animación. */
  repeated: boolean
  children: ReactNode
}

export function TicketCard({ name, side, repeated, children }: TicketCardProps) {
  const art = side === 'right' ? 'TikectRight' : 'TikectLeft'

  return (
    <div className={`ticket ticket--${side}${repeated ? ' ticket--repeated' : ''}`}>
      <picture>
        <source media="(max-width: 760px)" srcSet={`/images/Effects/${art}small.png`} />
        <img className="ticket__art" src={`/images/Effects/${art}Big.png`} alt="" />
      </picture>
      <span className="ticket__name">{name}</span>
      <span className="ticket__logo">{children}</span>
    </div>
  )
}
