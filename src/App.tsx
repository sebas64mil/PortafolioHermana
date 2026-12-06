import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { PortfolioContentProvider } from './context/PortfolioContentProvider'
import { HomePage } from './pages/HomePage'
import { isLocalEditorHost } from './utils/localEditorAccess'

const ProjectsPage = lazy(() =>
  import('./pages/ProjectsPage').then((module) => ({
    default: module.ProjectsPage,
  })),
)

const EditorPage = import.meta.env.DEV
  ? lazy(() =>
      import('./pages/EditorPage').then((module) => ({
        default: module.EditorPage,
      })),
    )
  : null
const showEditorRoute = import.meta.env.DEV && isLocalEditorHost()

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

export default function App() {
  return (
    <PortfolioContentProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/proyectos"
            element={
              <Suspense fallback={<div className="route-loading">Cargando proyectos…</div>}>
                <ProjectsPage />
              </Suspense>
            }
          />
          {showEditorRoute && EditorPage && (
            <Route
              path="/editor"
              element={
                <Suspense fallback={<div className="route-loading">Cargando editor…</div>}>
                  <EditorPage />
                </Suspense>
              }
            />
          )}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </PortfolioContentProvider>
  )
}
