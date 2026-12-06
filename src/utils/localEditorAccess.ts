export function isLocalEditorHost(): boolean {
  if (typeof window === 'undefined') return false

  const hostname = window.location.hostname.toLowerCase()
  return ['localhost', '127.0.0.1', '::1', '[::1]'].includes(hostname)
}
