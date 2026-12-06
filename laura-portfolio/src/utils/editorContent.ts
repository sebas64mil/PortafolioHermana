import type { PortfolioContent } from '../types/content'

export type ContentSectionKey = keyof PortfolioContent
export type ContentPath = Array<string | number>

export const contentSections: Array<{
  key: ContentSectionKey
  label: string
}> = [
  { key: 'site', label: 'Información general' },
  { key: 'hero', label: 'Hero' },
  { key: 'about', label: 'Sobre mí' },
  { key: 'projects', label: 'Proyectos destacados y todos los proyectos' },
  { key: 'tools', label: 'Herramientas y software' },
  { key: 'experience', label: 'Experiencia laboral' },
  { key: 'education', label: 'Formación académica' },
  { key: 'contact', label: 'Contacto y redes sociales' },
]

const fieldLabels: Record<string, string> = {
  name: 'Nombre',
  metaTitle: 'Título SEO',
  description: 'Descripción',
  language: 'Idioma',
  monogram: 'Monograma',
  wordmark: 'Firma',
  navigationLabel: 'Etiqueta de navegación',
  closeLabel: 'Etiqueta de cierre',
  editorLabel: 'Acceso al editor',
  editorPath: 'Ruta del editor',
  navigation: 'Navegación',
  label: 'Etiqueta',
  target: 'Destino',
  eyebrow: 'Rótulo de sección',
  discipline: 'Disciplina',
  frameCaption: 'Texto de encuadre',
  backgroundImage: 'Imagen de fondo',
  buttons: 'Botones',
  variant: 'Estilo',
  title: 'Título',
  lead: 'Presentación',
  paragraphs: 'Párrafos',
  portrait: 'Fotografía',
  portraitAlt: 'Texto alternativo',
  caption: 'Pie de foto',
  projects: 'Proyectos',
  number: 'Orden',
  category: 'Categoría',
  shortDescription: 'Descripción breve',
  image: 'Imagen de portada',
  imageAlt: 'Texto alternativo de imagen',
  concept: 'Es un concepto',
  conceptNotice: 'Aviso de conceptos',
  conceptLabel: 'Etiqueta de concepto',
  cardActionLabel: 'Acción de tarjeta',
  archiveButtonLabel: 'Acceso a proyectos',
  items: 'Elementos',
  organization: 'Institución o empresa',
  location: 'Ubicación',
  period: 'Fechas o periodo',
  typeLabel: 'Tipo de trayectoria',
  id: 'Identificador',
  value: 'Valor o usuario',
  href: 'Enlace',
  icon: 'Icono',
  group: 'Grupo',
  unavailableLinkLabel: 'Etiqueta de enlace sin configurar',
  logo: 'Logo',
  footer: 'Texto de pie de página',
  backToTop: 'Enlace de inicio',
}

const blankEntries: Record<string, unknown> = {
  'site.navigation': { label: '', target: '' },
  'hero.buttons': { label: '', target: '', variant: 'primary' },
  'about.paragraphs': '',
  'projects.projects': {
    id: '',
    number: '',
    title: '',
    category: '',
    shortDescription: '',
    description: '',
    image: '',
    imageAlt: '',
    concept: false,
  },
  'tools.items': { name: '', logo: '' },
  'experience.items': {
    title: '',
    organization: '',
    location: '',
    period: '',
    description: '',
    typeLabel: '',
  },
  'education.items': {
    title: '',
    organization: '',
    period: '',
    description: '',
    typeLabel: '',
  },
  'contact.items': {
    id: '',
    label: '',
    value: '',
    href: '',
    icon: '',
    group: 'direct',
  },
}

export function getFieldLabel(key: string): string {
  return (
    fieldLabels[key] ??
    key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (value) => value.toUpperCase())
  )
}

export function getValueAtPath(source: unknown, path: ContentPath): unknown {
  return path.reduce<unknown>((value, segment) => {
    if (Array.isArray(value) && typeof segment === 'number') return value[segment]
    if (isRecord(value) && typeof segment === 'string') return value[segment]
    return undefined
  }, source)
}

export function updateValueAtPath<T>(
  source: T,
  path: ContentPath,
  nextValue: unknown,
): T {
  function update(value: unknown, index: number): unknown {
    if (index === path.length) return nextValue
    const segment = path[index]
    if (Array.isArray(value) && typeof segment === 'number') {
      return value.map((item, itemIndex) =>
        itemIndex === segment ? update(item, index + 1) : item,
      )
    }
    if (isRecord(value) && typeof segment === 'string') {
      return { ...value, [segment]: update(value[segment], index + 1) }
    }
    throw new Error('No se pudo actualizar este campo.')
  }

  return update(source, 0) as T
}

export function createBlankArrayEntry(path: ContentPath, value: unknown[]): unknown {
  const key = path.join('.')
  if (key in blankEntries) return structuredClone(blankEntries[key])
  if (value.length > 0) return makeBlank(value[0])
  return ''
}

export function inferImageBucket(
  path: ContentPath,
  currentValue: string,
): string {
  if (currentValue.startsWith('/logos/social/')) return 'logos/social'
  if (currentValue.startsWith('/logos/tools/')) return 'logos/tools'
  if (currentValue.startsWith('/icons/')) return 'icons'

  const field = path[path.length - 1]
  if (field === 'backgroundImage') return 'images/hero'
  if (field === 'portrait') return 'images/profile'
  if (field === 'image') return 'images/projects'
  if (field === 'logo') return 'logos/tools'
  if (field === 'icon') return 'icons'
  return 'images/backgrounds'
}

function makeBlank(value: unknown): unknown {
  if (Array.isArray(value)) return []
  if (isRecord(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, child]) => [key, makeBlank(child)]),
    )
  }
  if (typeof value === 'boolean') return false
  if (typeof value === 'number') return ''
  return ''
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
