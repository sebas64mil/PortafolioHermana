import { lazy, Suspense } from 'react'
import { HomePage } from './pages/HomePage'

const EditorPage = import.meta.env.DEV
  ? lazy(() =>
      import('./pages/EditorPage').then((module) => ({
        default: module.EditorPage,
      })),
    )
  : null

export default function App() {
  if (
    import.meta.env.DEV &&
    window.location.pathname === '/editor' &&
    EditorPage
  ) {
    return (
      <Suspense fallback={<div className="editor-loading">Cargando editor…</div>}>
        <EditorPage />
      </Suspense>
    )
  }

  return <HomePage />
}
