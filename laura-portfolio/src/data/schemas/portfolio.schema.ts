import type { PortfolioContent } from '../../types/content.js'

type RecordValue = Record<string, unknown>

function isRecord(value: unknown): value is RecordValue {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasStrings(value: unknown, fields: string[]): value is RecordValue {
  return (
    isRecord(value) &&
    fields.every((field) => typeof value[field] === 'string')
  )
}

function hasStringArray(value: unknown, field: string): boolean {
  return (
    isRecord(value) &&
    Array.isArray(value[field]) &&
    value[field].every((item: unknown) => typeof item === 'string')
  )
}

function hasObjectArray(
  value: unknown,
  field: string,
  fields: string[],
): boolean {
  return (
    isRecord(value) &&
    Array.isArray(value[field]) &&
    value[field].every((item: unknown) => hasStrings(item, fields))
  )
}

function hasUniqueStringIds(value: unknown, field: string): boolean {
  if (!isRecord(value) || !Array.isArray(value[field])) return false
  const ids = value[field].map((item: unknown) =>
    isRecord(item) && typeof item.id === 'string' ? item.id.trim() : '',
  )
  return ids.every(Boolean) && new Set(ids).size === ids.length
}

function isValidPortfolioContent(value: unknown): value is PortfolioContent {
  if (!isRecord(value)) return false

  const { site, hero, about, projects, tools, experience, education, contact } =
    value

  return (
    hasStrings(site, [
      'name',
      'metaTitle',
      'description',
      'language',
      'monogram',
      'wordmark',
      'navigationLabel',
      'closeLabel',
      'footer',
    ]) &&
    hasObjectArray(site, 'navigation', ['label', 'target']) &&
    hasStrings(hero, ['name', 'discipline']) &&
    hasStringArray(hero, 'backgroundImages') &&
    isRecord(hero) &&
    Array.isArray(hero.backgroundImages) &&
    hero.backgroundImages.length > 0 &&
    hero.backgroundImages.every(
      (image: unknown) => typeof image === 'string' && image.trim() !== '',
    ) &&
    hasObjectArray(hero, 'buttons', ['label', 'target', 'variant']) &&
    isRecord(hero) &&
    Array.isArray(hero.buttons) &&
    hero.buttons.every(
      (button: unknown) =>
        isRecord(button) &&
        (button.variant === 'primary' || button.variant === 'secondary'),
    ) &&
    hasStrings(about, ['title', 'lead', 'portrait', 'portraitAlt']) &&
    hasStringArray(about, 'paragraphs') &&
    hasStrings(projects, [
      'title',
      'description',
      'cardAnimationDuration',
      'cardActionLabel',
      'archiveButtonLabel',
    ]) &&
    hasObjectArray(projects, 'projects', [
      'id',
      'number',
      'title',
      'category',
      'role',
      'shortDescription',
      'description',
      'image',
      'imageAlt',
    ]) &&
    isRecord(projects) &&
    Array.isArray(projects.projects) &&
    projects.projects.every(
      (project: unknown) =>
        isRecord(project) &&
        (project.videoUrl === undefined ||
          project.videoUrl === '' ||
          (typeof project.videoUrl === 'string' &&
            isSupportedProjectVideoUrl(project.videoUrl))),
    ) &&
    hasUniqueStringIds(projects, 'projects') &&
    isRecord(projects) &&
    ['500ms', '800ms', '1100ms', '1400ms'].includes(
      String(projects.cardAnimationDuration),
    ) &&
    hasStrings(tools, ['title', 'description']) &&
    hasObjectArray(tools, 'items', ['name', 'symbol']) &&
    isRecord(tools) &&
    Array.isArray(tools.items) &&
    tools.items.every(
      (item: unknown) =>
        isRecord(item) &&
        ['davinciResolve', 'premierePro', 'proTools', 'word', 'excel'].includes(
          String(item.symbol),
        ),
    ) &&
    hasStrings(experience, ['title', 'description']) &&
    hasObjectArray(experience, 'items', [
      'title',
      'organization',
      'location',
      'period',
      'description',
      'typeLabel',
    ]) &&
    hasObjectArray(education, 'items', [
      'title',
      'organization',
      'period',
      'description',
      'typeLabel',
    ]) &&
    hasStrings(contact, ['title', 'description']) &&
    hasObjectArray(contact, 'items', [
      'id',
      'label',
      'value',
      'href',
    ]) &&
    isRecord(contact) &&
    Array.isArray(contact.items) &&
    hasUniqueStringIds(contact, 'items')
  )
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

export function assertPortfolioContent(
  value: unknown,
): asserts value is PortfolioContent {
  if (!isValidPortfolioContent(value)) {
    throw new Error('Invalid portfolio content: check src/data/content/*.json')
  }
}
