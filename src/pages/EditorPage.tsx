import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import { assertPortfolioContent } from '../data/schemas/portfolio.schema'
import type { PortfolioContent } from '../types/content'
import {
  contentSections,
  createBlankArrayEntry,
  getFieldLabel,
  inferImageBucket,
  updateValueAtPath,
} from '../utils/editorContent'
import type {
  ContentPath,
  ContentSectionKey,
} from '../utils/editorContent'
import '../styles/editor.css'

interface ApiResponse {
  content?: unknown
  id?: string
  token?: string
  error?: string
}

interface EditorPageProps {
  initialSection?: ContentSectionKey
}

const editableImageTypes = new Set([
  'image/gif',
  'image/jpeg',
  'image/png',
  'image/webp',
])

export function EditorPage({ initialSection = 'site' }: EditorPageProps) {
  const [section, setSection] = useState<ContentSectionKey>(initialSection)
  const [savedContent, setSavedContent] = useState<PortfolioContent | null>(null)
  const [draft, setDraft] = useState<PortfolioContent | null>(null)
  const [uploadIds, setUploadIds] = useState<string[]>([])
  const [previewUrls, setPreviewUrls] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const objectUrls = useRef(new Set<string>())

  const hasChanges =
    savedContent !== null &&
    draft !== null &&
    JSON.stringify(savedContent) !== JSON.stringify(draft)

  useEffect(() => {
    const controller = new AbortController()
    const urls = objectUrls.current
    void loadContent(controller.signal)
    return () => {
      controller.abort()
      urls.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [])

  async function loadContent(signal?: AbortSignal) {
    setLoading(true)
    setError('')
    try {
      const payload = await requestApi('/api/local-content', {
        method: 'GET',
        signal,
      })
      const content = requireContent(payload)
      setSavedContent(content)
      setDraft(content)
    } catch (loadError) {
      if (loadError instanceof DOMException && loadError.name === 'AbortError') {
        return
      }
      setError(
        getErrorMessage(loadError, 'No se pudo leer el contenido local.'),
      )
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }

  function updateField(path: ContentPath, value: unknown) {
    setDraft((current) =>
      current ? updateValueAtPath(current, path, value) : current,
    )
    setStatus('')
    setError('')
  }

  async function uploadImage(file: File, path: ContentPath, current: string) {
    if (!editableImageTypes.has(file.type)) {
      setError('Selecciona una imagen PNG, JPG, WebP o GIF.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('La imagen debe pesar 10 MB o menos.')
      return
    }

    setError('')
    setStatus('Subiendo imagen al área temporal local…')
    try {
      const response = await requestApi(
        `/api/local-content/image?bucket=${encodeURIComponent(
          inferImageBucket(path, current),
        )}`,
        {
          method: 'PUT',
          headers: {
            'content-type': file.type,
            'x-file-name': encodeURIComponent(file.name),
          },
          body: file,
        },
      )
      if (!response.id || !response.token) {
        throw new Error('El servidor no devolvió los datos de la imagen.')
      }

      const previewUrl = URL.createObjectURL(file)
      objectUrls.current.add(previewUrl)
      setPreviewUrls((currentUrls) => ({
        ...currentUrls,
        [response.token as string]: previewUrl,
      }))
      setUploadIds((currentIds) => [...currentIds, response.id as string])
      updateField(path, response.token)
      setStatus('Imagen lista para guardar con el contenido.')
    } catch (uploadError) {
      setError(
        getErrorMessage(uploadError, 'No se pudo cargar la imagen local.'),
      )
    }
  }

  function clearPreviews() {
    objectUrls.current.forEach((url) => URL.revokeObjectURL(url))
    objectUrls.current.clear()
    setPreviewUrls({})
  }

  async function discardChanges() {
    if (hasChanges && !window.confirm('¿Cancelar todos los cambios sin guardar?')) {
      return
    }
    setError('')
    setStatus('')
    try {
      if (uploadIds.length > 0) {
        await requestApi('/api/local-content/discard', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ uploadIds }),
        })
      }
      setDraft(savedContent)
      setUploadIds([])
      clearPreviews()
      setStatus('Cambios sin guardar descartados.')
    } catch (discardError) {
      setError(
        getErrorMessage(discardError, 'No se pudieron descartar los cambios locales.'),
      )
    }
  }

  async function saveChanges(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft || saving) return

    setSaving(true)
    setError('')
    setStatus('')
    try {
      const payload = await requestApi('/api/local-content/save', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ content: draft, uploadIds }),
      })
      const content = requireContent(payload)
      setSavedContent(content)
      setDraft(content)
      setUploadIds([])
      clearPreviews()
      setStatus('Cambios guardados en los archivos locales del proyecto.')
    } catch (saveError) {
      setError(getErrorMessage(saveError, 'No se pudo guardar el contenido.'))
    } finally {
      setSaving(false)
    }
  }

  async function restoreOriginal() {
    if (
      !window.confirm(
        '¿Restaurar el contenido original? Esta acción reemplazará los JSON guardados actualmente.',
      )
    ) {
      return
    }
    setSaving(true)
    setError('')
    setStatus('')
    try {
      const payload = await requestApi('/api/local-content/reset', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ uploadIds }),
      })
      const content = requireContent(payload)
      setSavedContent(content)
      setDraft(content)
      setUploadIds([])
      clearPreviews()
      setStatus('Contenido original restaurado.')
    } catch (restoreError) {
      setError(
        getErrorMessage(restoreError, 'No se pudo restaurar el contenido original.'),
      )
    } finally {
      setSaving(false)
    }
  }

  function deleteArrayItem(path: ContentPath, value: unknown[], index: number) {
    if (!window.confirm('¿Eliminar este elemento del borrador?')) return
    updateField(
      path,
      value.filter((_, itemIndex) => itemIndex !== index),
    )
  }

  function addArrayItem(path: ContentPath, value: unknown[]) {
    updateField(path, [...value, createBlankArrayEntry(path, value)])
  }

  function renderField(
    value: unknown,
    path: ContentPath,
    label: string,
    key: string,
  ): ReactNode {
    if (Array.isArray(value)) {
      return (
        <fieldset className="editor-array" key={key}>
          <legend>{label}</legend>
          <div className="editor-array__items">
            {value.map((item, index) => (
              <div className="editor-array__item" key={`${key}-${index}`}>
                {renderField(
                  item,
                  [...path, index],
                  `${label} ${index + 1}`,
                  `${key}-${index}-value`,
                )}
                <button
                  className="editor-button editor-button--quiet"
                  type="button"
                  onClick={() => deleteArrayItem(path, value, index)}
                >
                  Eliminar {label.toLowerCase()}
                </button>
              </div>
            ))}
          </div>
          <button
            className="editor-button editor-button--add"
            type="button"
            onClick={() => addArrayItem(path, value)}
          >
            + Añadir {label.toLowerCase()}
          </button>
        </fieldset>
      )
    }

    if (isRecord(value)) {
      return (
        <fieldset className="editor-object" key={key}>
          <legend>{label}</legend>
          <div className="editor-field-grid">
            {Object.entries(value).map(([field, child]) =>
              renderField(
                child,
                [...path, field],
                getFieldLabel(field),
                `${key}-${field}`,
              ),
            )}
          </div>
        </fieldset>
      )
    }

    const pathField = path[path.length - 1]
    const field =
      typeof pathField === 'string'
        ? pathField
        : String(path[path.length - 2] ?? '')
    const currentValue = typeof value === 'string' ? value : ''
    const inputId = `field-${path.join('-')}`

    if (typeof value === 'boolean') {
      return (
        <label className="editor-checkbox" htmlFor={inputId} key={key}>
          <input
            id={inputId}
            type="checkbox"
            checked={value}
            onChange={(event) => updateField(path, event.target.checked)}
          />
          <span>{label}</span>
        </label>
      )
    }

    if (
      field === 'variant' ||
      field === 'symbol' ||
      field === 'cardAnimationDuration'
    ) {
      const options =
        field === 'variant'
          ? [
              ['primary', 'Principal'],
              ['secondary', 'Secundario'],
            ]
          : field === 'symbol'
            ? [
              ['davinciResolve', 'DaVinci Resolve'],
              ['premierePro', 'Adobe Premiere Pro'],
              ['proTools', 'Pro Tools'],
              ['word', 'Microsoft Word'],
              ['excel', 'Microsoft Excel'],
            ]
            : [
                ['500ms', 'Rápida · 0,5 s'],
                ['800ms', 'Elegante · 0,8 s'],
                ['1100ms', 'Lenta · 1,1 s'],
                ['1400ms', 'Muy lenta · 1,4 s'],
              ]
      return (
        <label className="editor-field" htmlFor={inputId} key={key}>
          <span>{label}</span>
          <select
            id={inputId}
            value={currentValue}
            onChange={(event) => updateField(path, event.target.value)}
          >
            {options.map(([option, optionLabel]) => (
              <option value={option} key={option}>
                {optionLabel}
              </option>
            ))}
          </select>
        </label>
      )
    }

    const isImage = [
      'backgroundImages',
      'portrait',
      'image',
    ].includes(field)
    const preview = previewUrls[currentValue] ?? currentValue
    const multiline = [
      'description',
      'lead',
      'paragraphs',
      'shortDescription',
    ].includes(field)

    return (
      <div className="editor-field" key={key}>
        <label htmlFor={inputId}>{label}</label>
        {multiline ? (
          <textarea
            id={inputId}
            value={currentValue}
            rows={3}
            onChange={(event) => updateField(path, event.target.value)}
          />
        ) : (
          <input
            id={inputId}
            type="text"
            value={currentValue}
            onChange={(event) => updateField(path, event.target.value)}
          />
        )}
        {isImage && (
          <div className="editor-image">
            {currentValue && (
              <img src={preview} alt={`Vista previa: ${label.toLowerCase()}`} />
            )}
            <label className="editor-button editor-button--upload">
              Elegir imagen
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={(event) =>
                  void handleImageChange(event, path, currentValue)
                }
              />
            </label>
            <small>
              La imagen se guarda en una carpeta de public/ al guardar el contenido.
            </small>
          </div>
        )}
      </div>
    )
  }

  async function handleImageChange(
    event: ChangeEvent<HTMLInputElement>,
    path: ContentPath,
    currentValue: string,
  ) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) await uploadImage(file, path, currentValue)
  }

  if (loading) {
    return <main className="editor-loading">Cargando contenido local…</main>
  }

  if (!draft || !savedContent) {
    return (
      <main className="editor-shell">
        <div className="editor-error-panel" role="alert">
          <p>{error || 'No se pudo abrir el editor local.'}</p>
          <button
            className="editor-button editor-button--primary"
            type="button"
            onClick={() => void loadContent()}
          >
            Reintentar
          </button>
          <a href="/">Volver al portafolio</a>
        </div>
      </main>
    )
  }

  const selectedSection = contentSections.find(
    (item) => item.key === section,
  )

  return (
    <main className="editor-shell">
      <header className="editor-header">
        <div>
          <a className="editor-back-link" href="/">
            ← Volver al portafolio
          </a>
          <p className="editor-kicker">ADMINISTRACIÓN LOCAL</p>
          <h1>Editor de contenido</h1>
          <p className="editor-intro">
            Edita y guarda la información directamente en los JSON del proyecto.
            Este editor solo funciona durante el desarrollo local.
          </p>
        </div>
        <div className={`editor-save-state${hasChanges ? ' is-dirty' : ''}`}>
          <span aria-hidden="true">{hasChanges ? '●' : '✓'}</span>
          {hasChanges ? 'Cambios sin guardar' : 'Contenido guardado'}
        </div>
      </header>

      {(status || error) && (
        <p
          className={`editor-message${error ? ' is-error' : ''}`}
          role={error ? 'alert' : 'status'}
          aria-live="polite"
        >
          {error || status}
        </p>
      )}

      <div className="editor-layout">
        <nav className="editor-nav" aria-label="Secciones de contenido">
          {contentSections.map((item) => (
            <button
              type="button"
              className={item.key === section ? 'is-active' : ''}
              aria-current={item.key === section ? 'page' : undefined}
              key={item.key}
              onClick={() => setSection(item.key)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <form className="editor-form" onSubmit={(event) => void saveChanges(event)}>
          <div className="editor-form__heading">
            <div>
              <p className="editor-kicker">CONTENIDO DEL PORTAFOLIO</p>
              <h2>{selectedSection?.label}</h2>
            </div>
            <span>{section}.json</span>
          </div>

          <div className="editor-fields">
            {Object.entries(draft[section]).map(([field, value]) =>
              renderField(
                value,
                [section, field],
                getFieldLabel(field),
                `${section}-${field}`,
              ),
            )}
          </div>

          <div className="editor-actions">
            <button
              className="editor-button editor-button--quiet"
              type="button"
              onClick={() => void discardChanges()}
              disabled={saving}
            >
              Cancelar cambios
            </button>
            <button
              className="editor-button editor-button--quiet"
              type="button"
              onClick={() => void restoreOriginal()}
              disabled={saving}
            >
              Restaurar original
            </button>
            <button
              className="editor-button editor-button--primary"
              type="submit"
              disabled={saving || !hasChanges}
            >
              {saving ? 'Guardando…' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </div>
    </main>
  )
}

async function requestApi(
  path: string,
  init: RequestInit,
): Promise<ApiResponse> {
  const response = await fetch(path, init)
  const payload: unknown = await response.json()
  if (!isRecord(payload)) {
    throw new Error('El servidor devolvió una respuesta no válida.')
  }
  if (!response.ok) {
    throw new Error(
      typeof payload.error === 'string'
        ? payload.error
        : 'No se pudo completar la solicitud local.',
    )
  }
  return payload
}

function requireContent(payload: ApiResponse): PortfolioContent {
  assertPortfolioContent(payload.content)
  return payload.content
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
