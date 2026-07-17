import { motion } from 'framer-motion'

/**
 * One submitted translation, right-aligned per the brief. The chip beneath
 * the bubble is the "linked indicator" back to its generated clip sequence:
 * it doubles as the live status (playing/paused/done) while this query is
 * the one loaded into the player, and as a tap-to-replay control once a
 * newer query has taken over.
 */
export default function QueryBubble({ query, isActive, isPlaying, isDone, onReplay, prefersReducedMotion }) {
  const { text, clipCount } = query

  let label
  if (!isActive) label = 'Replay'
  else if (isDone) label = 'Done'
  else if (isPlaying) label = 'Playing…'
  else label = 'Paused'

  const chipActive = isActive && isPlaying

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={prefersReducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 30 }}
      className="flex flex-col items-end gap-1"
    >
      <div className="max-w-[85%] bg-accent text-white text-sm leading-snug rounded-[18px] rounded-br-md px-4 py-2.5">
        {text}
      </div>

      <motion.button
        whileTap={prefersReducedMotion ? {} : { scale: 0.96 }}
        onClick={() => onReplay(query)}
        className="flex items-center gap-1.5 pr-1 text-secondary hover:text-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-full"
      >
        <span
          className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 ${
            chipActive ? 'bg-accent text-white' : 'bg-bg border border-hairline text-secondary'
          }`}
        >
          <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
        <span className="font-mono text-[11px] uppercase tracking-wide">
          {label} · {clipCount} sign{clipCount !== 1 ? 's' : ''}
        </span>
      </motion.button>
    </motion.div>
  )
}
