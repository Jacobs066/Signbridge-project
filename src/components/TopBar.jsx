import ThemeToggle from './ThemeToggle'

export default function TopBar({ onOpenProgress }) {
  return (
    <header className="h-16 shrink-0 border-b border-hairline bg-surface/80 backdrop-blur-sm px-6 flex items-center gap-3">
      <div className="w-8 h-8 rounded-[10px] bg-accent flex items-center justify-center shrink-0">
        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round"
            d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
        </svg>
      </div>
      <span className="font-semibold text-primary tracking-tight">SignBridge</span>

      <div className="ml-auto flex items-center gap-3">
        <button
          onClick={onOpenProgress}
          className="text-sm text-secondary hover:text-primary border border-hairline rounded-full px-3 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Progress
        </button>
        <ThemeToggle />
      </div>
    </header>
  )
}
