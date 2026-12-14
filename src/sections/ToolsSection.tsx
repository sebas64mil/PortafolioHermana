import type { CSSProperties } from 'react'
import { TicketCard } from '../components/ui/TicketCard'
import type { ToolsContent } from '../types/content'
import { toolIcons } from '../utils/brandIcons'
import '../styles/tools.css'

interface ToolsSectionProps {
  data: ToolsContent
}

export function ToolsSection({ data }: ToolsSectionProps) {
  const count = data.items.length
  // Copias suficientes para que el recorrido continuo no deje huecos.
  const copies = Math.max(3, Math.ceil(8 / Math.max(count, 1)))

  // La segunda fila empieza a mitad de la lista para no repetir a la primera.
  const offset = Math.ceil(count / 2)
  const rows = [
    { side: 'right' as const, items: data.items },
    {
      side: 'left' as const,
      items: [...data.items.slice(offset), ...data.items.slice(0, offset)],
    },
  ]

  const rowStyle = { '--copies': copies, '--count': count } as CSSProperties

  return (
    <section className="tools" aria-labelledby="tools-title">
      <h2 className="tools__title" id="tools-title" data-reveal>
        {data.title}
      </h2>
      {/* Degradado de los botones principales, compartido por los iconos. */}
      <svg className="tools__defs" aria-hidden="true" focusable="false">
        <linearGradient
          id="tools-icon-gradient"
          gradientUnits="userSpaceOnUse"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop offset="0%" stopColor="var(--color-primary-200)" />
          <stop offset="100%" stopColor="var(--color-primary-400)" />
        </linearGradient>
      </svg>
      <ul className="visually-hidden">
        {data.items.map((item) => (
          <li key={item.name}>{item.name}</li>
        ))}
      </ul>
      {count > 0 &&
        rows.map((row) => (
          <div
            className={`tools__row tools__row--${row.side}`}
            aria-hidden="true"
            style={rowStyle}
            key={row.side}
          >
            {Array.from({ length: copies }, (_, copy) =>
              row.items.map((item) => {
                const { Icon } = toolIcons[item.symbol]
                return (
                  <TicketCard
                    name={item.name}
                    side={row.side}
                    repeated={copy > 0}
                    key={`${copy}-${item.name}`}
                  >
                    {item.logo ? (
                      <img src={item.logo} alt="" />
                    ) : (
                      <Icon focusable="false" />
                    )}
                  </TicketCard>
                )
              }),
            )}
          </div>
        ))}
    </section>
  )
}
