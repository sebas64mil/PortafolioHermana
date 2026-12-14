import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import {
  assertPortfolioContent,
  getPortfolioContentValidationErrors,
} from '../data/schemas/portfolio.schema'
import { portfolioContent } from '../data/portfolioContent'
import { usePortfolioContent } from '../hooks/usePortfolioContent'
import { browserContentStorageKey } from '../utils/browserContentStorage'
import type { PortfolioContent } from '../types/content'
import {
  contentSections,
  createBlankArrayEntry,
  getFieldLabel,
  inferImageBucket,
  updateValueAtPath,
  withEditorFields,
} from '../utils/editorContent'
import type {
  ContentPath,
  ContentSectionKey,
} from '../utils/editorContent'
import { socialIcons, toolIcons } from '../utils/brandIcons'
import '../styles/editor.css'

interface ApiResponse {
  content?: unknown
  images?: unknown
  id?: string
  token?: string
  error?: string
}

interface EditorPageProps {
  initialSection?: ContentSectionKey
}

const selectOptions: Record<string, Array<[string, string]>> = {
  variant: [
    ['primary', 'Principal'],
    ['secondary', 'Secundario'],
  ],
  symbol: Object.entries(toolIcons).map(([key, { label }]) => [key, label]),
  network: [
    ['', 'Automático (según el enlace)'],
    ...Object.entries(socialIcons).map(
      ([key, { label }]): [string, string] => [key, label],
    ),
  ],
  cardAnimationDuration: [
    ['500ms', 'Rápida · 0,5 s'],
    ['800ms', 'Elegante · 0,8 s'],
    ['1100ms', 'Lenta · 1,1 s'],
    ['1400ms', 'Muy lenta · 1,4 s'],
  ],
}

const editableImageTypes = new Set([
  'image/gif',
  'image/jpeg',
  'image/png',
  'image/webp',
])

export function EditorPage({ initialSection = 'site' }: EditorPageProps) {
  const {
    content: currentContent,
    setContent,
    storageWarning,
    setStorageWarning,
  } = usePortfolioContent()
  const [section, setSection] = useState<ContentSectionKey>(initialSection)
  const [savedContent, setSavedContent] = useState<PortfolioContent | null>(
    () => (import.meta.env.DEV ? null : withEditorFields(currentContent)),
  )
  const [draft, setDraft] = useState<PortfolioContent | null>(
    () => (import.meta.env.DEV ? null : withEditorFields(currentContent)),
  )
  const [jsonOverride, setJsonOverride] = useState<{
    section: ContentSectionKey
    source: string
  } | null>(null)
  const [uploadIds, setUploadIds] = useState<string[]>([])
  const [previewUrls, setPreviewUrls] = useState<Record<string, string>>({})
  const [availableImages, setAvailableImages] = useState<string[]>([])
  const [imagePickerPath, setImagePickerPath] = useState<ContentPath | null>(null)
  const [imageSearch, setImageSearch] = useState('')
  const [loading, setLoading] = useState(import.meta.env.DEV)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState(storageWarning)
  const objectUrls = useRef(new Set<string>())
  const jsonText =
    (jsonOverride?.section === section ? jsonOverride.source : null) ??
    (draft ? JSON.stringify(draft[section], null, 2) : '')

  const hasChanges =
    savedContent !== null &&
    draft !== null &&
    JSON.stringify(savedContent) !== JSON.stringify(draft)

  useEffect(() => {
    const urls = objectUrls.current
    if (!import.meta.env.DEV) {
      return () => urls.forEach((url) => URL.revokeObjectURL(url))
    }

    const controller = new AbortController()
    void requestApi('/api/local-content/images', {
      method: 'GET',
      signal: controller.signal,
    })
      .then((payload) => setAvailableImages(requireImageList(payload)))
      .catch((imageError: unknown) => {
        if (imageError instanceof DOMException && imageError.name === 'AbortError') {
          return
        }
        setError(
          getErrorMessage(
            imageError,
            'No se pudieron cargar las imágenes locales del proyecto.',
          ),
        )
      })

    void requestApi('/api/local-content', {
      method: 'GET',
      signal: controller.signal,
    })
      .then((payload) => {
        const content = requireContent(payload)
        setSavedContent(content)
        setDraft(content)
        setJsonOverride(null)
        setContent(content)
      })
      .catch((loadError: unknown) => {
        if (loadError instanceof DOMException && loadError.name === 'AbortError') {
          return
        }
        setError(
          getErrorMessage(loadError, 'No se pudo leer el contenido local.'),
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => {
      controller.abort()
      urls.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [setContent])

  async function loadContent(signal?: AbortSignal) {
    setLoading(true)
    setError(storageWarning)
    try {
      const content = import.meta.env.DEV
        ? requireContent(
            await requestApi('/api/local-content', {
              method: 'GET',
              signal,
            }),
          )
        : withEditorFields(currentContent)
      setSavedContent(content)
      setDraft(content)
      setJsonOverride(null)
      setContent(content)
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
    setJsonOverride((currentOverride) =>
      currentOverride?.section === path[0] ? null : currentOverride,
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
    if (!savedContent) return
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
      setJsonOverride(null)
      setContent(savedContent)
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
      const content = import.meta.env.DEV
        ? requireContent(
            await requestApi('/api/local-content/save', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ content: draft, uploadIds }),
            }),
          )
        : saveBrowserContent(draft)
      setSavedContent(content)
      setDraft(content)
      setJsonOverride(null)
      setContent(content)
      setStorageWarning('')
      setUploadIds([])
      clearPreviews()
      setStatus(
        import.meta.env.DEV
          ? 'Cambios guardados en los archivos JSON del proyecto.'
          : 'Cambios guardados en este navegador; no se modificaron los JSON del proyecto.',
      )
    } catch (saveError) {
      setError(getErrorMessage(saveError, 'No se pudo guardar el contenido.'))
    } finally {
      setSaving(false)
    }
  }

  async function restoreOriginal() {
    if (
      !window.confirm(
        import.meta.env.DEV
          ? '¿Restaurar el contenido original? Esta acción reemplazará los JSON guardados actualmente.'
          : '¿Restaurar el contenido original? Esta acción quitará los cambios guardados en este navegador.',
      )
    ) {
      return
    }
    setSaving(true)
    setError('')
    setStatus('')
    try {
      const content = import.meta.env.DEV
        ? requireContent(
            await requestApi('/api/local-content/reset', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ uploadIds }),
            }),
          )
        : restoreBrowserContent()
      setSavedContent(content)
      setDraft(content)
      setJsonOverride(null)
      setContent(content)
      setStorageWarning('')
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

  function moveArrayItem(
    path: ContentPath,
    value: unknown[],
    index: number,
    direction: -1 | 1,
  ) {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= value.length) return
    const nextValue = [...value]
    ;[nextValue[index], nextValue[targetIndex]] = [
      nextValue[targetIndex],
      nextValue[index],
    ]
    updateField(path, nextValue)
  }

  function applyJson(source: string) {
    let importedSection: unknown
    try {
      importedSection = JSON.parse(source) as unknown
    } catch (parseError) {
      setError(
        `El JSON no es válido: ${getErrorMessage(parseError, 'revisa la sintaxis.')}`,
      )
      setStatus('')
      return
    }

    if (!savedContent) return

    const importedContent: unknown = {
      ...savedContent,
      [section]: importedSection,
    }
    const validationErrors = getPortfolioContentValidationErrors(importedContent)
    if (validationErrors.length > 0) {
      setError(`No se aplicaron los cambios:\n${validationErrors.join('\n')}`)
      setStatus('')
      return
    }

    assertPortfolioContent(importedContent)
    setDraft((current) =>
      current ? { ...current, [section]: importedContent[section] } : current,
    )
    setJsonOverride(null)
    setError('')
    setStatus(
      `${section}.json validado y aplicado al borrador. Guarda para conservarlo.`,
    )
  }

  async function importJsonFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    try {
      const source = await file.text()
      setJsonOverride({ section, source })
      applyJson(source)
    } catch (importError) {
      setError(getErrorMessage(importError, 'No se pudo leer el archivo JSON.'))
      setStatus('')
    }
  }

  async function copyJson() {
    if (!draft) return
    try {
      await navigator.clipboard.writeText(
        JSON.stringify(draft[section], null, 2),
      )
      setError('')
      setStatus(`${section}.json copiado al portapapeles.`)
    } catch (copyError) {
      setError(
        getErrorMessage(
          copyError,
          'No se pudo copiar. Selecciona el texto del área JSON y cópialo manualmente.',
        ),
      )
      setStatus('')
    }
  }

  function exportJson() {
    if (!draft) return
    const blob = new Blob([JSON.stringify(draft[section], null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${section}.json`
    link.style.display = 'none'
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setError('')
    setStatus(`Archivo ${section}.json exportado.`)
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
                <div className="editor-array__controls">
                  <button
                    className="editor-button editor-button--quiet"
                    type="button"
                    aria-label={`Subir ${label.toLowerCase()} ${index + 1}`}
                    onClick={() => moveArrayItem(path, value, index, -1)}
                    disabled={index === 0}
                  >
                    ↑ Subir
                  </button>
                  <button
                    className="editor-button editor-button--quiet"
                    type="button"
                    aria-label={`Bajar ${label.toLowerCase()} ${index + 1}`}
                    onClick={() => moveArrayItem(path, value, index, 1)}
                    disabled={index === value.length - 1}
                  >
                    ↓ Bajar
                  </button>
                  <button
                    className="editor-button editor-button--quiet"
                    type="button"
                    onClick={() => deleteArrayItem(path, value, index)}
                  >
                    Eliminar {label.toLowerCase()}
                  </button>
                </div>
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

    const options = selectOptions[field]
    if (options) {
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
      'images',
      'portrait',
      'image',
      'logo',
    ].includes(field)
    const preview = previewUrls[currentValue] ?? currentValue
    const pickerIsOpen =
      imagePickerPath !== null &&
      JSON.stringify(imagePickerPath) === JSON.stringify(path)
    const filteredImages = availableImages.filter((image) =>
      image.toLowerCase().includes(imageSearch.trim().toLowerCase()),
    )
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
            {import.meta.env.DEV && (
              <>
                <button
                  className="editor-button editor-button--quiet"
                  type="button"
                  disabled={availableImages.length === 0}
                  aria-expanded={pickerIsOpen}
                  onClick={() => {
                    setImagePickerPath(pickerIsOpen ? null : path)
                    setImageSearch('')
                  }}
                >
                  Elegir imagen existente ({availableImages.length})
                </button>
                {pickerIsOpen && (
                  <div className="editor-image-picker">
                    <div className="editor-image-picker__heading">
                      <strong>Imágenes del proyecto</strong>
                      <button
                        className="editor-button editor-button--quiet"
                        type="button"
                        onClick={() => setImagePickerPath(null)}
                      >
                        Cerrar
                      </button>
                    </div>
                    <label className="editor-image-picker__search">
                      <span>Buscar por ruta o nombre</span>
                      <input
                        type="search"
                        value={imageSearch}
                        onChange={(event) => setImageSearch(event.target.value)}
                      />
                    </label>
                    <div className="editor-image-picker__grid">
                      {filteredImages.map((image) => (
                        <button
                          className="editor-image-picker__option"
                          type="button"
                          key={image}
                          aria-pressed={currentValue === image}
                          onClick={() => {
                            updateField(path, image)
                            setImagePickerPath(null)
                            setImageSearch('')
                          }}
                        >
                          <img src={image} alt="" loading="lazy" />
                          <span>{image}</span>
                        </button>
                      ))}
                      {filteredImages.length === 0 && (
                        <p className="editor-image-picker__empty">
                          No hay imágenes que coincidan con la búsqueda.
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
            {import.meta.env.DEV && (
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
            )}
            <small>
              {import.meta.env.DEV
                ? 'La imagen se guarda en una carpeta de public/ al guardar el contenido.'
                : 'En el navegador, escribe la ruta de una imagen disponible en public/.'}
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
            {import.meta.env.DEV
              ? 'Edita el contenido y guárdalo directamente en los JSON del proyecto.'
              : 'Los cambios se guardan solo en este navegador. Exporta el JSON para llevarlo al proyecto o a otro equipo.'}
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
            <div className="editor-form__file">
              <strong>Archivo: {section}.json</strong>
              <code>src/data/content/{section}.json</code>
            </div>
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

          <section className="editor-json" aria-labelledby="editor-json-title">
            <div className="editor-json__heading">
              <div>
                <p className="editor-kicker">IMPORTAR Y EXPORTAR</p>
                <h3 id="editor-json-title">JSON de {section}.json</h3>
              </div>
              <span>
                {import.meta.env.DEV
                  ? 'Fuente: archivos del proyecto'
                  : 'Guardado: almacenamiento del navegador'}
              </span>
            </div>
            <p className="editor-json__description">
              Edita, importa o copia solo el JSON de esta sección. Se validará
              antes de aplicarlo al borrador.
            </p>
            <textarea
              className="editor-json__textarea"
              aria-label={`JSON de ${section}.json`}
              spellCheck={false}
              value={jsonText}
              onChange={(event) =>
                setJsonOverride({ section, source: event.target.value })
              }
            />
            <div className="editor-json__actions">
              <label className="editor-button editor-button--upload">
                Importar {section}.json
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={(event) => void importJsonFile(event)}
                />
              </label>
              <button
                className="editor-button editor-button--quiet"
                type="button"
                onClick={() => applyJson(jsonText)}
              >
                Validar y aplicar
              </button>
              <button
                className="editor-button editor-button--quiet"
                type="button"
                onClick={() => void copyJson()}
              >
                Copiar {section}.json
              </button>
              <button
                className="editor-button editor-button--quiet"
                type="button"
                onClick={exportJson}
              >
                Descargar JSON
              </button>
            </div>
          </section>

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
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error(
      'El servidor local respondió con una página en vez del API. Reinicia npm run dev desde la carpeta laura-portfolio y vuelve a abrir /editor.',
    )
  }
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
  return withEditorFields(payload.content)
}

function requireImageList(payload: ApiResponse): string[] {
  if (
    !Array.isArray(payload.images) ||
    !payload.images.every(
      (image) =>
        typeof image === 'string' &&
        /^\/(images|logos|icons)\//.test(image),
    )
  ) {
    throw new Error('El servidor devolvió una lista de imágenes no válida.')
  }
  return payload.images
}

function saveBrowserContent(content: PortfolioContent): PortfolioContent {
  assertPortfolioContent(content)
  window.localStorage.setItem(
    browserContentStorageKey,
    JSON.stringify(content),
  )
  return content
}

function restoreBrowserContent(): PortfolioContent {
  window.localStorage.removeItem(browserContentStorageKey)
  return withEditorFields(portfolioContent)
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
