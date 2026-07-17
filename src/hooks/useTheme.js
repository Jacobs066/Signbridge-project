import { useCallback, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'

const STORAGE_KEY = 'signbridge-theme'

function getInitialTheme() {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-theme')
    if (attr === 'dark' || attr === 'light') return attr
  }
  return 'light'
}

/**
 * Theme state + persistence, plus a view-transition-driven toggle that
 * sweeps the new theme outward from a screen point (the toggle control's
 * own position) rather than swapping instantly. Falls back to an instant
 * swap when the View Transitions API isn't available or the user prefers
 * reduced motion.
 */
export function useTheme() {
  const [theme, setThemeState] = useState(getInitialTheme)

  // Keep the DOM attribute + storage in sync on mount and on any
  // non-transition theme change.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // localStorage unavailable (private mode, etc.) -- theme just won't persist.
    }
  }, [theme])

  const toggleTheme = useCallback((originX, originY) => {
    setThemeState((current) => {
      const next = current === 'light' ? 'dark' : 'light'
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      const applyTheme = () => {
        document.documentElement.setAttribute('data-theme', next)
      }

      if (!document.startViewTransition || prefersReducedMotion) {
        applyTheme()
        return next
      }

      const x = originX ?? window.innerWidth / 2
      const y = originY ?? window.innerHeight / 2
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      )

      const transition = document.startViewTransition(() => {
        flushSync(applyTheme)
      })

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 450,
              easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          )
        })
        .catch(() => {})

      return next
    })
  }, [])

  return { theme, toggleTheme }
}
