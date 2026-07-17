import { useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import TextInput from './TextInput'
import QueryBubble from './QueryBubble'

/**
 * Translation history as a chat-style panel: a static sidebar on desktop,
 * an iOS-Messages-style collapsible bottom sheet on mobile (drag handle
 * toggles between a peeked and expanded height).
 */
export default function ChatPanel({ queries, activeQueryId, isPlaying, isDone, onSubmit, onReplay }) {
  const [sheetOpen, setSheetOpen] = useState(true)
  const prefersReducedMotion = useReducedMotion()

  return (
    <aside
      aria-label="Translation history"
      className={`
        fixed inset-x-0 bottom-0 z-30 border-t rounded-t-card shadow-2xl
        md:static md:inset-auto md:z-auto md:border-t-0 md:border-l md:rounded-none md:shadow-none
        md:w-[320px] lg:w-[380px] md:shrink-0 md:h-full
        bg-surface border-hairline flex flex-col overflow-hidden
        transition-[height] duration-300 ease-out md:transition-none
        ${sheetOpen ? 'h-[480px]' : 'h-[104px]'}
      `}
    >
      {/* Drag handle -- mobile only */}
      <button
        onClick={() => setSheetOpen(o => !o)}
        className="md:hidden flex items-center justify-center py-2.5 shrink-0 focus-visible:outline-none"
        aria-label={sheetOpen ? 'Collapse translation history' : 'Expand translation history'}
        aria-expanded={sheetOpen}
      >
        <span className="w-9 h-1 rounded-full bg-hairline" />
      </button>

      <div className="hidden md:block px-4 pt-4 pb-2 shrink-0">
        <h2 className="text-sm font-semibold text-primary">History</h2>
      </div>

      <div
        className="flex-1 overflow-y-auto px-4 py-2 space-y-3"
        role="log"
        aria-live="polite"
        aria-relevant="additions text"
      >
        <div className="flex">
          <div className="max-w-[85%] bg-bg text-secondary text-sm rounded-[18px] rounded-bl-md px-4 py-2.5">
            Type or speak to translate into ASL.
          </div>
        </div>

        {queries.map(query => (
          <QueryBubble
            key={query.id}
            query={query}
            isActive={query.id === activeQueryId}
            isPlaying={isPlaying}
            isDone={isDone}
            onReplay={onReplay}
            prefersReducedMotion={prefersReducedMotion}
          />
        ))}
      </div>

      <div className="shrink-0 border-t border-hairline px-4 py-3">
        <TextInput onSubmit={onSubmit} />
      </div>
    </aside>
  )
}
