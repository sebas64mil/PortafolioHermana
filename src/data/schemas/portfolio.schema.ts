import type { PortfolioContent } from '../../types/content.js'

type RecordValue = Record<string, unknown>

const sectionNames = [
  'site',
  'hero',
  'about',
  'projects',
  'tools',
  'experience',
  'education',
  'contact',
] as const

const toolSymbols = [
  'davinciResolve',
  'premierePro',
  'proTools',
  'word',
  'excel',
  'powerpoint',
  'photoshop',
  'illustrator',
  'afterEffects',
  'figma',
  'blender',
]

const imageFields = new Set([
  'backgroundImages',
  'backgroundImage',
  'images',
  'portrait',
  'image',
  'logo',
  'icon',
])

function isRecord(value: unknown): value is RecordValue {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function validateObject(
  value: unknown,
  path: string,
  fields: string[],
  errors: string[],
): RecordValue | null {
  if (!isRecord(value)) {
    errors.push(`${path}: debe ser un objeto.`)
    return null
  }

  for (const field of fields) {
    if (typeof value[field] !== 'string') {
      errors.push(`${path}.${field}: falta este campo de texto obligatorio.`)
    }
  }
  return value
}

function validateStringArray(
  value: unknown,
  path: string,
  errors: string[],
): string[] | null {
  if (!Array.isArray(value) || !value.every((item) => typeof item === 'string')) {
    errors.push(`${path}: debe ser una lista de textos.`)
    return null
  }
  return value
}

function validateObjectArray(
  value: unknown,
  path: string,
  fields: string[],
  errors: string[],
): RecordValue[] | null {
  if (!Array.isArray(value)) {
    errors.push(`${path}: debe ser una lista.`)
    return null
  }

  return value.map((item, index) =>
    validateObject(item, `${path}[${index}]`, fields, errors),
  ).filter((item): item is RecordValue => item !== null)
}

function validateUniqueIds(
  items: RecordValue[] | null,
  path: string,
  errors: string[],
): void {
  if (!items) return
  const ids = items.map((item) =>
    typeof item.id === 'string' ? item.id.trim() : '',
  )
  if (ids.some((id) => !id)) {
    errors.push(`${path}: cada elemento necesita un identificador.`)
  } else if (new Set(ids).size !== ids.length) {
    errors.push(`${path}: los identificadores no pueden repetirse.`)
  }
}

function isSupportedProjectVideoUrl(value: string): boolean {
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:') return false

    if (url.hostname === 'youtu.be') {
      return /^[\w-]{11}$/.test(url.pathname.slice(1))
    }

    if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)) {
      const videoId =
        url.searchParams.get('v') ?? url.pathname.match(/^\/embed\/([\w-]{11})$/)?.[1]
      return videoId !== undefined && /^[\w-]{11}$/.test(videoId)
    }

    return (
      url.hostname === 'www.instagram.com' &&
      /^\/(reel|p)\/[\w-]+\/?$/.test(url.pathname)
    )
  } catch {
    return false
  }
}

function validateReferences(
  value: unknown,
  path: string,
  key: string,
  errors: string[],
): void {
  if (Array.isArray(value)) {
    value.forEach((item, index) =>
      validateReferences(item, `${path}[${index}]`, key, errors),
    )
    return
  }
  if (!isRecord(value)) {
    if (typeof value !== 'string') return

    if (key === 'href' && value !== '' && !/^(https:\/\/|mailto:|tel:)/i.test(value)) {
      errors.push(`${path}: usa un enlace HTTPS, mailto: o tel:.`)
    }
    if (key === 'target' && value !== '' && !/^(#?[a-z0-9_-]+|https:\/\/|mailto:|tel:)/i.test(value)) {
      errors.push(`${path}: usa un ancla local o un enlace seguro.`)
    }
    if (imageFields.has(key) && value !== '') {
      const pieces = value.split('/').filter(Boolean)
      const isTemporaryUpload = /^local-upload:[0-9a-f-]{36}$/i.test(value)
      if (
        !isTemporaryUpload &&
        (!value.startsWith('/') ||
          !['images', 'logos', 'icons'].includes(pieces[0] ?? '') ||
          pieces.some((piece) => piece === '.' || piece === '..'))
      ) {
        errors.push(`${path}: usa una ruta local dentro de public/.`)
      }
    }
    return
  }

  for (const [field, child] of Object.entries(value)) {
    validateReferences(child, path ? `${path}.${field}` : field, field, errors)
  }
}

export function getPortfolioContentValidationErrors(value: unknown): string[] {
  const errors: string[] = []
  if (!isRecord(value)) {
    return ['El JSON debe ser un objeto con las secciones del portafolio.']
  }

  for (const section of sectionNames) {
    if (!(section in value)) errors.push(`Falta la sección obligatoria "${section}".`)
  }

  const site = validateObject(
    value.site,
    'site',
    [
      'name',
      'metaTitle',
      'description',
      'language',
      'monogram',
      'wordmark',
      'navigationLabel',
      'closeLabel',
      'footer',
    ],
    errors,
  )
  if (site) {
    validateObjectArray(
      site.navigation,
      'site.navigation',
      ['label', 'target'],
      errors,
    )
  }

  const hero = validateObject(
    value.hero,
    'hero',
    ['name', 'discipline', 'description'],
    errors,
  )
  const backgroundImages = hero
    ? validateStringArray(hero.backgroundImages, 'hero.backgroundImages', errors)
    : null
  if (backgroundImages && (
    backgroundImages.length === 0 ||
    backgroundImages.some((image) => image.trim() === '')
  )) {
    errors.push('hero.backgroundImages: agrega al menos una imagen.')
  }
  const buttons = hero
    ? validateObjectArray(
        hero.buttons,
        'hero.buttons',
        ['label', 'target', 'variant'],
        errors,
      )
    : null
  buttons?.forEach((button, index) => {
    if (button.variant !== 'primary' && button.variant !== 'secondary') {
      errors.push(`hero.buttons[${index}].variant: selecciona Principal o Secundario.`)
    }
  })

  const about = validateObject(
    value.about,
    'about',
    ['title', 'lead', 'portrait', 'portraitAlt'],
    errors,
  )
  if (about) validateStringArray(about.paragraphs, 'about.paragraphs', errors)

  const projects = validateObject(
    value.projects,
    'projects',
    [
      'title',
      'description',
      'cardAnimationDuration',
      'cardActionLabel',
      'archiveButtonLabel',
    ],
    errors,
  )
  const projectItems = projects
    ? validateObjectArray(
        projects.projects,
        'projects.projects',
        [
          'id',
          'number',
          'title',
          'category',
          'role',
          'shortDescription',
          'description',
          'image',
          'imageAlt',
        ],
        errors,
      )
    : null
  validateUniqueIds(projectItems, 'projects.projects', errors)
  projectItems?.forEach((project, index) => {
    if (
      project.videoUrl !== undefined &&
      project.videoUrl !== '' &&
      (typeof project.videoUrl !== 'string' ||
        !isSupportedProjectVideoUrl(project.videoUrl))
    ) {
      errors.push(`projects.projects[${index}].videoUrl: el enlace de video no es válido.`)
    }
  })
  if (
    projects &&
    !['500ms', '800ms', '1100ms', '1400ms'].includes(
      String(projects.cardAnimationDuration),
    )
  ) {
    errors.push('projects.cardAnimationDuration: selecciona una duración válida.')
  }

  const tools = validateObject(value.tools, 'tools', ['title', 'description'], errors)
  const toolItems = tools
    ? validateObjectArray(tools.items, 'tools.items', ['name', 'symbol'], errors)
    : null
  toolItems?.forEach((item, index) => {
    if (!toolSymbols.includes(String(item.symbol))) {
      errors.push(`tools.items[${index}].symbol: selecciona un logo de herramienta válido.`)
    }
    if (item.logo !== undefined && typeof item.logo !== 'string') {
      errors.push(`tools.items[${index}].logo: debe ser una ruta de imagen.`)
    }
  })

  const experience = validateObject(
    value.experience,
    'experience',
    ['title', 'description'],
    errors,
  )
  if (experience) {
    if (experience.images !== undefined) {
      validateStringArray(experience.images, 'experience.images', errors)
    }
    validateObjectArray(
      experience.items,
      'experience.items',
      ['title', 'organization', 'location', 'period', 'description', 'typeLabel'],
      errors,
    )
  }

  const education = validateObject(value.education, 'education', [], errors)
  if (education) {
    validateObjectArray(
      education.items,
      'education.items',
      ['title', 'organization', 'period', 'description', 'typeLabel'],
      errors,
    )
  }

  const contact = validateObject(
    value.contact,
    'contact',
    ['title', 'description'],
    errors,
  )
  const contactItems = contact
    ? validateObjectArray(
        contact.items,
        'contact.items',
        ['id', 'label', 'value', 'href'],
        errors,
      )
    : null
  validateUniqueIds(contactItems, 'contact.items', errors)

  validateReferences(value, '', '', errors)
  return [...new Set(errors)]
}

export function assertPortfolioContent(
  value: unknown,
): asserts value is PortfolioContent {
  const errors = getPortfolioContentValidationErrors(value)
  if (errors.length > 0) {
    throw new Error(errors.join('\n'))
  }
}
