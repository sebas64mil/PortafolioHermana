import type { PortfolioContent } from '../../types/content'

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
      'backToTop',
    ]) &&
    hasObjectArray(site, 'navigation', ['label', 'target']) &&
    hasStrings(hero, ['eyebrow', 'name', 'discipline', 'frameCaption', 'backgroundImage']) &&
    hasObjectArray(hero, 'buttons', ['label', 'target', 'variant']) &&
    hasStrings(about, ['eyebrow', 'title', 'lead', 'portrait', 'portraitAlt', 'caption']) &&
    hasStringArray(about, 'paragraphs') &&
    hasStrings(projects, [
      'eyebrow',
      'title',
      'description',
      'conceptNotice',
      'conceptLabel',
      'cardActionLabel',
      'archiveButtonLabel',
    ]) &&
    hasObjectArray(projects, 'projects', [
      'id',
      'number',
      'title',
      'category',
      'shortDescription',
      'description',
      'image',
      'imageAlt',
    ]) &&
    hasStrings(tools, ['eyebrow', 'title', 'description']) &&
    hasObjectArray(tools, 'items', ['name', 'logo']) &&
    hasStrings(experience, ['eyebrow', 'title', 'description']) &&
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
    hasStrings(contact, ['eyebrow', 'title', 'description']) &&
    hasObjectArray(contact, 'items', [
      'id',
      'label',
      'value',
      'href',
      'icon',
    ])
  )
}

export function assertPortfolioContent(
  value: unknown,
): asserts value is PortfolioContent {
  if (!isValidPortfolioContent(value)) {
    throw new Error('Invalid portfolio content: check src/data/content/*.json')
  }
}
