import { useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useTheme } from '../hooks/useTheme'

/** Physical-feeling pill switch: spring knob slide + sun/moon icon crossfade on tap. */
export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const btnRef = useRef(null)
  const isDark = theme === 'dark'
  const prefersReducedMotion = useReducedMotion()

  const handleClick = () => {
    const rect = btnRef.current?.getBoundingClientRect()
    const x = rect ? rect.left + rect.width / 2 : undefined
    const y = rect ? rect.top + rect.height / 2 : undefined
    toggleTheme(x, y)
  }

  return (
    <motion.button
      ref={btnRef}
      onClick={handleClick}
      whileTap={{ scale: 0.96 }}
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="relative w-14 h-8 rounded-full bg-bg border border-hairline flex items-center px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <motion.span
        className="flex items-center justify-center w-6 h-6 rounded-full bg-accent text-white"
        animate={{ x: isDark ? 24 : 0 }}
        transition={prefersReducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 30 }}
      >
        {isDark ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="4" />
            <path strokeLinecap="round" d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
          </svg>
        )}
      </motion.span>
    </motion.button>
  )
}
