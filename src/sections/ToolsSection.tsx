import type { ToolsContent } from '../types/content'
import { FaFileExcel, FaFileWord } from 'react-icons/fa6'
import type { IconType } from 'react-icons'
import { SiDavinciresolve, SiProtools } from 'react-icons/si'
import { TbBrandAdobePremiere } from 'react-icons/tb'
import { SectionHeading } from '../components/ui/SectionHeading'

const toolIcons: Record<ToolsContent['items'][number]['symbol'], IconType> = {
  davinciResolve: SiDavinciresolve,
  premierePro: TbBrandAdobePremiere,
  proTools: SiProtools,
  word: FaFileWord,
  excel: FaFileExcel,
}

interface ToolsSectionProps {
  data: ToolsContent
}

export function ToolsSection({ data }: ToolsSectionProps) {
  return (
    <section className="page-section tools-section" id="herramientas">
      <SectionHeading
        title={data.title}
        description={data.description}
      />
      <div className="tools-grid">
        {data.items.map((item) => {
          const Icon = toolIcons[item.symbol]
          return (
            <div className="tool-item" key={item.name}>
              {item.logo ? (
                <img className="tool-item__icon" src={item.logo} alt="" />
              ) : (
                <Icon
                  className="tool-item__icon"
                  aria-hidden="true"
                  focusable="false"
                />
              )}
              <span>{item.name}</span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
