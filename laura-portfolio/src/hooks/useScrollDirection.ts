import { useEffect, useState } from 'react'

interface ScrollDirectionState {
  isAtTop: boolean
  isVisible: boolean
}

export function useScrollDirection(): ScrollDirectionState {
  const [state, setState] = useState<ScrollDirectionState>(() => {
    const isAtTop = window.scrollY <= 24
    return { isAtTop, isVisible: true }
  })

  useEffect(() => {
    let lastScrollY = window.scrollY
    let animationFrame = 0

    function updateScrollState() {
      const currentScrollY = Math.max(0, window.scrollY)
      const isAtTop = currentScrollY <= 24

      if (isAtTop) {
        lastScrollY = currentScrollY
        setState({ isAtTop: true, isVisible: true })
        return
      }

      const difference = currentScrollY - lastScrollY
      if (Math.abs(difference) < 4) return

      lastScrollY = currentScrollY
      setState({
        isAtTop: false,
        isVisible: difference < 0,
      })
    }

    function handleScroll() {
      cancelAnimationFrame(animationFrame)
      animationFrame = requestAnimationFrame(updateScrollState)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      cancelAnimationFrame(animationFrame)
    }
  }, [])

  return state
}
