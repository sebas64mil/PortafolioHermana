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
  editorLabel: string
  editorPath: string
  navigation: NavigationItem[]
  footer: string
  backToTop: string
}

export interface HeroContent {
  eyebrow: string
  name: string
  discipline: string
  frameCaption: string
  backgroundImage: string
  buttons: Array<{
    label: string
    target: string
    variant: 'primary' | 'secondary'
  }>
}

export interface AboutContent {
  eyebrow: string
  title: string
  lead: string
  paragraphs: string[]
  portrait: string
  portraitAlt: string
  caption: string
}

export interface PortfolioProject {
  id: string
  number: string
  title: string
  category: string
  shortDescription: string
  description: string
  image: string
  imageAlt: string
  concept: boolean
}

export interface ProjectsContent {
  eyebrow: string
  title: string
  description: string
  conceptNotice: string
  conceptLabel: string
  cardActionLabel: string
  archiveButtonLabel: string
  projects: PortfolioProject[]
}

export interface ToolsContent {
  eyebrow: string
  title: string
  description: string
  items: Array<{
    name: string
    logo: string
  }>
}

export interface ExperienceContent {
  eyebrow: string
  title: string
  description: string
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
  eyebrow: string
  title: string
  description: string
  unavailableLinkLabel: string
  items: Array<{
    id: string
    label: string
    value: string
    href: string
    icon: string
    group: 'social' | 'direct'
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
