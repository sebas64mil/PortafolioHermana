import { useEffect } from 'react'
import type { RefObject } from 'react'

export function useScrollReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const sections = root.current?.querySelectorAll<HTMLElement>('.page-section')
    if (!sections?.length) return

    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    ) {
      sections.forEach((section) => section.classList.add('is-revealed'))
      return
    }

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-revealed')
          currentObserver.unobserve(entry.target)
        })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [root])
}
