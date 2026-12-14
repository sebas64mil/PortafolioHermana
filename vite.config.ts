import { randomUUID } from 'node:crypto'
import {
  copyFile,
  mkdir,
  readdir,
  readFile,
  rename,
  unlink,
  writeFile,
} from 'node:fs/promises'
import { constants as fsConstants } from 'node:fs'
import { basename, extname, join, parse, relative, resolve, sep } from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { assertPortfolioContent } from './src/data/schemas/portfolio.schema.js'
import type { PortfolioContent } from './src/types/content.js'

const projectRoot = process.cwd()
const contentDirectory = resolve(projectRoot, 'src', 'data', 'content')
const backupDirectory = resolve(projectRoot, '.local-content-backup')
const stagingDirectory = resolve(projectRoot, '.local-content-staging')
const contentSections = [
  'site',
  'hero',
  'about',
  'projects',
  'tools',
  'experience',
  'education',
  'contact',
] as const
const imageBuckets = [
  'images/hero',
  'images/profile',
  'images/projects',
  'images/backgrounds',
  'logos/tools',
  'logos/social',
  'icons',
] as const
const imageExtensions: Record<string, string> = {
  'image/gif': '.gif',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
}
const selectableImageExtensions = new Set([
  '.gif',
  '.jpeg',
  '.jpg',
  '.png',
  '.svg',
  '.webp',
])
const imageFields = new Set([
  'backgroundImages',
  'backgroundImage',
  'images',
  'portrait',
  'image',
  'logo',
  'icon',
])
const uploadTokenPattern =
  /^local-upload:([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const maxJsonBytes = 2 * 1024 * 1024
const maxImageBytes = 10 * 1024 * 1024

type ImageBucket = (typeof imageBuckets)[number]

interface StagedImage {
  id: string
  bucket: ImageBucket
  fileName: string
  sourcePath: string
  publicPath: string
  targetPath: string
}

class LocalApiError extends Error {
  readonly statusCode: number

  constructor(
    message: string,
    statusCode: number,
  ) {
    super(message)
    this.statusCode = statusCode
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function sendJson(
  response: ServerResponse,
  statusCode: number,
  payload: unknown,
) {
  response.statusCode = statusCode
  response.setHeader('content-type', 'application/json; charset=utf-8')
  response.setHeader('cache-control', 'no-store')
  response.end(JSON.stringify(payload))
}

function assertValidPortfolioContent(
  value: unknown,
): asserts value is PortfolioContent {
  try {
    assertPortfolioContent(value)
  } catch (error) {
    throw new LocalApiError(
      error instanceof Error
        ? error.message
        : 'La estructura del contenido no es válida. Revisa los campos obligatorios.',
      400,
    )
  }
}

function hasValidImageSignature(buffer: Buffer, contentType: string): boolean {
  if (contentType === 'image/png') {
    return buffer.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    )
  }
  if (contentType === 'image/jpeg') {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
  }
  if (contentType === 'image/gif') {
    const signature = buffer.subarray(0, 6).toString('ascii')
    return signature === 'GIF87a' || signature === 'GIF89a'
  }
  if (contentType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    )
  }
  return false
}

function isLocalRequest(request: IncomingMessage): boolean {
  const host = request.headers.host
  const remoteAddress = request.socket.remoteAddress
  if (!host || !remoteAddress) return false

  try {
    const normalizedRemoteAddress = remoteAddress.replace(/^::ffff:/, '')
    if (!['localhost', '127.0.0.1', '::1'].includes(normalizedRemoteAddress)) {
      return false
    }
    const hostname = new URL(`http://${host}`).hostname.replace(/^\[|\]$/g, '')
    if (!['localhost', '127.0.0.1', '::1'].includes(hostname)) return false

    const origin = request.headers.origin
    return !origin || new URL(origin).host === host
  } catch {
    return false
  }
}

async function readBody(
  request: IncomingMessage,
  maxBytes: number,
): Promise<Buffer> {
  const chunks: Buffer[] = []
  let totalBytes = 0

  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    totalBytes += buffer.length
    if (totalBytes > maxBytes) {
      throw new LocalApiError('El archivo o contenido supera el límite permitido.', 413)
    }
    chunks.push(buffer)
  }

  return Buffer.concat(chunks)
}

async function readJsonBody(
  request: IncomingMessage,
  maxBytes = maxJsonBytes,
): Promise<unknown> {
  const buffer = await readBody(request, maxBytes)
  try {
    return JSON.parse(buffer.toString('utf8')) as unknown
  } catch {
    throw new LocalApiError('El cuerpo de la solicitud no es JSON válido.', 400)
  }
}

async function readContent(): Promise<PortfolioContent> {
  const entries = await Promise.all(
    contentSections.map(async (section) => {
      const source = await readFile(join(contentDirectory, `${section}.json`), 'utf8')
      return [section, JSON.parse(source) as unknown] as const
    }),
  )
  const content: unknown = Object.fromEntries(entries)
  assertPortfolioContent(content)
  return content
}

async function listPublicImages(): Promise<string[]> {
  const imagePaths: string[] = []

  async function visitDirectory(directory: string): Promise<void> {
    let entries
    try {
      entries = await readdir(directory, { withFileTypes: true })
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return
      throw error
    }

    for (const entry of entries) {
      const filePath = join(directory, entry.name)
      if (entry.isDirectory()) {
        await visitDirectory(filePath)
      } else if (
        entry.isFile() &&
        selectableImageExtensions.has(extname(entry.name).toLowerCase())
      ) {
        const publicPath = relative(resolve(projectRoot, 'public'), filePath)
          .split(sep)
          .join('/')
        imagePaths.push(`/${publicPath}`)
      }
    }
  }

  for (const bucket of ['images', 'logos', 'icons']) {
    await visitDirectory(resolve(projectRoot, 'public', bucket))
  }

  return imagePaths.sort((left, right) => left.localeCompare(right))
}

function validateContentReferences(value: unknown, key = ''): void {
  if (Array.isArray(value)) {
    value.forEach((item) => validateContentReferences(item, key))
    return
  }
  if (!isRecord(value)) {
    if (typeof value !== 'string') return

    if (key === 'href' && value !== '') {
      if (!/^(https:\/\/|mailto:|tel:)/i.test(value)) {
        throw new LocalApiError('Los enlaces deben usar HTTPS, mailto: o tel:.', 400)
      }
    }
    if (key === 'target' && value !== '') {
      if (!/^(#?[a-z0-9_-]+|https:\/\/|mailto:|tel:)/i.test(value)) {
        throw new LocalApiError(
          'Los destinos deben ser anclas locales o enlaces seguros.',
          400,
        )
      }
    }

    if (imageFields.has(key) && value !== '') {
      if (uploadTokenPattern.test(value)) return
      const pieces = value.split('/').filter(Boolean)
      if (
        !value.startsWith('/') ||
        !['images', 'logos', 'icons'].includes(pieces[0] ?? '') ||
        pieces.some((piece) => piece === '.' || piece === '..')
      ) {
        throw new LocalApiError('Las imágenes deben usar rutas locales de public/.', 400)
      }
    }
    return
  }

  for (const [field, child] of Object.entries(value)) {
    validateContentReferences(child, field)
  }
}

function sanitizeBaseName(originalName: string): string {
  const base = parse(basename(originalName)).name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
  return base || 'imagen'
}

async function listUploadIds(value: unknown): Promise<string[]> {
  if (!isRecord(value) || !Array.isArray(value.uploadIds)) {
    throw new LocalApiError('Falta la lista de imágenes temporales.', 400)
  }
  if (value.uploadIds.length > 50) {
    throw new LocalApiError('Se permiten hasta 50 imágenes por guardado.', 400)
  }

  const ids = value.uploadIds
  if (!ids.every((id): id is string => typeof id === 'string' && uuidPattern.test(id))) {
    throw new LocalApiError('La lista de imágenes contiene identificadores no válidos.', 400)
  }
  return [...new Set(ids)]
}

async function getStagedImage(id: string): Promise<StagedImage> {
  let metadata: unknown
  try {
    metadata = JSON.parse(
      await readFile(join(stagingDirectory, `${id}.json`), 'utf8'),
    ) as unknown
  } catch {
    throw new LocalApiError('Una imagen temporal ya no está disponible. Vuelve a seleccionarla.', 400)
  }
  if (
    !isRecord(metadata) ||
    metadata.id !== id ||
    typeof metadata.bucket !== 'string' ||
    !imageBuckets.includes(metadata.bucket as ImageBucket) ||
    typeof metadata.fileName !== 'string' ||
    !/^[a-z0-9_-]+-[0-9a-f]{8}\.(gif|jpe?g|png|webp)$/i.test(metadata.fileName)
  ) {
    throw new LocalApiError('Los datos de una imagen temporal no son válidos.', 400)
  }

  const bucket = metadata.bucket as ImageBucket
  return {
    id,
    bucket,
    fileName: metadata.fileName,
    sourcePath: join(stagingDirectory, `${id}.bin`),
    publicPath: `/${bucket}/${metadata.fileName}`,
    targetPath: resolve(projectRoot, 'public', bucket, metadata.fileName),
  }
}

async function resolveUploadTokens(
  value: unknown,
  uploads: Map<string, StagedImage>,
  usedIds: Set<string>,
): Promise<unknown> {
  if (typeof value === 'string') {
    const match = uploadTokenPattern.exec(value)
    if (!match) return value

    const image = uploads.get(match[1])
    if (!image) {
      throw new LocalApiError('Una imagen del borrador no está en la lista de guardado.', 400)
    }
    usedIds.add(image.id)
    return image.publicPath
  }
  if (Array.isArray(value)) {
    return Promise.all(
      value.map((item) => resolveUploadTokens(item, uploads, usedIds)),
    )
  }
  if (isRecord(value)) {
    const entries = await Promise.all(
      Object.entries(value).map(async ([key, item]) => [
        key,
        await resolveUploadTokens(item, uploads, usedIds),
      ] as const),
    )
    return Object.fromEntries(entries)
  }
  return value
}

async function replaceContentFiles(
  sections: PortfolioContent,
): Promise<void> {
  const previous = new Map<string, Buffer>()
  const stagedWrites: Array<{ temporary: string; target: string }> = []
  const committed: string[] = []

  try {
    for (const section of contentSections) {
      const target = join(contentDirectory, `${section}.json`)
      previous.set(section, await readFile(target))
      const temporary = join(contentDirectory, `.local-${section}-${randomUUID()}.tmp`)
      await writeFile(
        temporary,
        `${JSON.stringify(sections[section], null, 2)}\n`,
        { flag: 'wx' },
      )
      stagedWrites.push({ temporary, target })
    }

    for (const file of stagedWrites) {
      await rename(file.temporary, file.target)
      committed.push(file.target)
    }
  } catch (error) {
    await Promise.all(
      stagedWrites.map(({ temporary }) => unlink(temporary).catch(() => undefined)),
    )
    for (const target of committed) {
      const section = contentSections.find(
        (key) => join(contentDirectory, `${key}.json`) === target,
      )
      const original = section ? previous.get(section) : undefined
      if (original) await writeFile(target, original).catch(() => undefined)
    }
    throw error
  }
}

async function removeStagedUploads(ids: string[]): Promise<void> {
  await Promise.all(
    ids.flatMap((id) => [
      unlink(join(stagingDirectory, `${id}.bin`)).catch((error: NodeJS.ErrnoException) => {
        if (error.code !== 'ENOENT') throw error
      }),
      unlink(join(stagingDirectory, `${id}.json`)).catch((error: NodeJS.ErrnoException) => {
        if (error.code !== 'ENOENT') throw error
      }),
    ]),
  )
}

async function ensureOriginalBackup(): Promise<void> {
  await mkdir(backupDirectory, { recursive: true })
  await mkdir(stagingDirectory, { recursive: true })
  for (const section of contentSections) {
    const backup = join(backupDirectory, `${section}.json`)
    try {
      await readFile(backup)
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
      await copyFile(join(contentDirectory, `${section}.json`), backup)
    }
  }
}

async function restoreOriginalContent(): Promise<PortfolioContent> {
  const entries = await Promise.all(
    contentSections.map(async (section) => [
      section,
      JSON.parse(await readFile(join(backupDirectory, `${section}.json`), 'utf8')) as unknown,
    ] as const),
  )
  const content: unknown = Object.fromEntries(entries)
  assertPortfolioContent(content)
  await replaceContentFiles(content)
  return content
}

function localContentEditorPlugin(): Plugin {
  return {
    name: 'local-content-editor',
    apply: 'serve',
    async configureServer(server) {
      await ensureOriginalBackup()

      server.middlewares.use((request, response, next) => {
        const pathname = new URL(request.url ?? '/', 'http://localhost').pathname
        if (
          pathname !== '/api/local-content' &&
          !pathname.startsWith('/api/local-content/')
        ) {
          next()
          return
        }
        void handleLocalContentRequest(request, response, next).catch((error: unknown) => {
          if (error instanceof LocalApiError) {
            sendJson(response, error.statusCode, { error: error.message })
            return
          }
          console.error('[local-content-editor] Request failed.', error)
          sendJson(response, 500, { error: 'No se pudo completar la operación local.' })
        })
      })
    },
  }
}

async function handleLocalContentRequest(
  request: IncomingMessage,
  response: ServerResponse,
  next: () => void,
): Promise<void> {
  if (!isLocalRequest(request)) {
    sendJson(response, 403, { error: 'El editor solo está disponible desde este equipo.' })
    return
  }

  const url = new URL(request.url ?? '/', 'http://localhost')
  const routePath =
    url.pathname.replace(/^\/api\/local-content(?=\/|$)/, '') || '/'
  const method = request.method ?? 'GET'

  if (routePath === '/' && method === 'GET') {
    sendJson(response, 200, { content: await readContent() })
    return
  }

  if (routePath === '/images' && method === 'GET') {
    sendJson(response, 200, { images: await listPublicImages() })
    return
  }

  if (routePath === '/image' && method === 'PUT') {
    const bucket = url.searchParams.get('bucket')
    const contentType = request.headers['content-type']?.split(';')[0]?.toLowerCase()
    const extension = contentType ? imageExtensions[contentType] : undefined
    const encodedName = request.headers['x-file-name']
    if (
      !bucket ||
      !imageBuckets.includes(bucket as ImageBucket) ||
      !extension ||
      typeof encodedName !== 'string'
    ) {
      throw new LocalApiError('Tipo o destino de imagen no permitido.', 400)
    }

    let originalName: string
    try {
      originalName = decodeURIComponent(encodedName)
    } catch {
      throw new LocalApiError('El nombre del archivo no es válido.', 400)
    }
    const buffer = await readBody(request, maxImageBytes)
    if (buffer.length === 0) {
      throw new LocalApiError('El archivo está vacío.', 400)
    }
    if (!contentType || !hasValidImageSignature(buffer, contentType)) {
      throw new LocalApiError('El contenido del archivo no coincide con su formato de imagen.', 400)
    }

    const id = randomUUID()
    const fileName = `${sanitizeBaseName(originalName)}-${id.slice(0, 8)}${extension}`
    await mkdir(stagingDirectory, { recursive: true })
    await writeFile(join(stagingDirectory, `${id}.bin`), buffer, { flag: 'wx' })
    await writeFile(
      join(stagingDirectory, `${id}.json`),
      JSON.stringify({ id, bucket, fileName }),
      { flag: 'wx' },
    )
    sendJson(response, 201, { id, token: `local-upload:${id}` })
    return
  }

  if (routePath === '/save' && method === 'POST') {
    const body = await readJsonBody(request)
    if (!isRecord(body) || !isRecord(body.content)) {
      throw new LocalApiError('Falta el contenido que se quiere guardar.', 400)
    }
    assertValidPortfolioContent(body.content)
    validateContentReferences(body.content)
    const uploadIds = await listUploadIds(body)
    const uploads = new Map<string, StagedImage>()
    for (const id of uploadIds) uploads.set(id, await getStagedImage(id))

    const usedIds = new Set<string>()
    const resolved: unknown = await resolveUploadTokens(
      body.content,
      uploads,
      usedIds,
    )
    assertValidPortfolioContent(resolved)
    validateContentReferences(resolved)
    const content = resolved
    const createdAssets: string[] = []
    try {
      for (const id of usedIds) {
        const image = uploads.get(id)
        if (!image) continue
        await mkdir(resolve(projectRoot, 'public', image.bucket), { recursive: true })
        await copyFile(image.sourcePath, image.targetPath, fsConstants.COPYFILE_EXCL)
        createdAssets.push(image.targetPath)
      }
      await replaceContentFiles(content)
    } catch (error) {
      await Promise.all(createdAssets.map((file) => unlink(file).catch(() => undefined)))
      throw error
    }
    await removeStagedUploads(uploadIds)
    sendJson(response, 200, { content })
    return
  }

  if (
    (routePath === '/discard' || routePath === '/reset') &&
    method === 'POST'
  ) {
    const body = await readJsonBody(request)
    const uploadIds = await listUploadIds(body)
    if (routePath === '/reset') {
      const content = await restoreOriginalContent()
      await removeStagedUploads(uploadIds)
      sendJson(response, 200, { content })
      return
    }
    await removeStagedUploads(uploadIds)
    sendJson(response, 200, { discarded: uploadIds.length })
    return
  }

  next()
}

function spaRouteFallbackPlugin(): Plugin {
  let outputDirectory = resolve(projectRoot, 'dist')

  return {
    name: 'spa-route-fallback',
    apply: 'build',
    configResolved(config) {
      outputDirectory = resolve(config.root, config.build.outDir)
    },
    async closeBundle() {
      for (const route of ['proyectos', 'editor']) {
        const routeDirectory = join(outputDirectory, route)
        await mkdir(routeDirectory, { recursive: true })
        await copyFile(
          join(outputDirectory, 'index.html'),
          join(routeDirectory, 'index.html'),
        )
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), localContentEditorPlugin(), spaRouteFallbackPlugin()],
})
