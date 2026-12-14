import { useLayoutEffect } from 'react'
import type { RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export type ScrollSetup = (root: HTMLElement, isDesktop: boolean) => void

const queries = {
  desktop: '(min-width: 761px) and (prefers-reduced-motion: no-preference)',
  mobile: '(max-width: 760px) and (prefers-reduced-motion: no-preference)',
}

/**
 * Ejecuta `setup` dentro de un contexto de GSAP que se revierte al desmontar o
 * al cambiar entre escritorio y móvil. Con movimiento reducido no se ejecuta.
 */
export function useScrollAnimation(
  scope: RefObject<HTMLElement | null>,
  setup: ScrollSetup,
  revision = 0,
) {
  useLayoutEffect(() => {
    const root = scope.current
    if (!root) return

    const media = gsap.matchMedia(root)
    media.add(queries, (context) => {
      setup(root, Boolean(context.conditions?.desktop))
    })
    return () => media.revert()
  }, [scope, setup, revision])
}
