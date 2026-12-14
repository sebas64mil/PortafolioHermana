export interface NavigationItem {
  label: string
  target: string
}

export interface SiteContent {
  name: string
  metaTitle: string
  description: string
  language: string
  monogram: string
  wordmark: string
  navigationLabel: string
  closeLabel: string
  navigation: NavigationItem[]
  footer: string
}

export interface HeroContent {
  name: string
  discipline: string
  description: string
  backgroundImages: string[]
  buttons: Array<{
    label: string
    target: string
    variant: 'primary' | 'secondary'
  }>
}

export interface AboutContent {
  title: string
  lead: string
  paragraphs: string[]
  portrait: string
  portraitAlt: string
}

export interface PortfolioProject {
  id: string
  number: string
  title: string
  category: string
  role: string
  shortDescription: string
  description: string
  image: string
  imageAlt: string
  videoUrl?: string
}

export interface ProjectsContent {
  title: string
  description: string
  cardAnimationDuration: string
  cardActionLabel: string
  archiveButtonLabel: string
  projects: PortfolioProject[]
}

export interface ToolsContent {
  title: string
  description: string
  items: Array<{
    name: string
    symbol: ToolSymbol
    logo?: string
  }>
}

export type ToolSymbol =
  | 'davinciResolve'
  | 'premierePro'
  | 'proTools'
  | 'word'
  | 'excel'
  | 'powerpoint'
  | 'photoshop'
  | 'illustrator'
  | 'afterEffects'
  | 'figma'
  | 'blender'

export interface ExperienceContent {
  title: string
  description: string
  /** Fotos verticales de la columna fija en escritorio. */
  images?: string[]
  items: Array<{
    title: string
    organization: string
    location: string
    period: string
    description: string
    typeLabel: string
  }>
}

export interface EducationContent {
  items: Array<{
    title: string
    organization: string
    period: string
    description: string
    typeLabel: string
  }>
}

export interface ContactContent {
  title: string
  description: string
  items: Array<{
    id: string
    label: string
    value: string
    href: string
    /** Icono elegido; vacío o ausente se deduce del enlace. */
    network?: string
  }>
}

export interface PortfolioContent {
  site: SiteContent
  hero: HeroContent
  about: AboutContent
  projects: ProjectsContent
  tools: ToolsContent
  experience: ExperienceContent
  education: EducationContent
  contact: ContactContent
}
