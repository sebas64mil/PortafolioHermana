import type { ToolsContent } from '../types/content'
import { SectionHeading } from '../components/ui/SectionHeading'

interface ToolsSectionProps {
  data: ToolsContent
}

export function ToolsSection({ data }: ToolsSectionProps) {
  return (
    <section className="page-section tools-section" id="herramientas">
      <SectionHeading
        eyebrow={data.eyebrow}
        title={data.title}
        description={data.description}
      />
      <div className="tools-grid">
        {data.items.map((item) => (
          <img
            className="tool-logo"
            src={item.logo}
            alt={item.name}
            loading="lazy"
            key={item.name}
          />
        ))}
      </div>
    </section>
  )
}
