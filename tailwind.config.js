/** @type {import('tailwindcss').Config} */
export default {
  // `dark:` variants track our own data-theme attribute (set by useTheme),
  // not the OS `prefers-color-scheme` media query.
  darkMode: ['selector', '[data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // rgb(var(...) / <alpha-value>) format so opacity modifiers
        // (bg-accent/15, etc.) work against our CSS-variable-backed tokens.
        bg: 'rgb(var(--sb-bg) / <alpha-value>)',
        surface: 'rgb(var(--sb-surface) / <alpha-value>)',
        hairline: 'rgb(var(--sb-hairline) / <alpha-value>)',
        primary: 'rgb(var(--sb-text-primary) / <alpha-value>)',
        secondary: 'rgb(var(--sb-text-secondary) / <alpha-value>)',
        accent: 'rgb(var(--sb-accent) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Manrope', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        card: '18px',
      },
    },
  },
  plugins: [],
}
