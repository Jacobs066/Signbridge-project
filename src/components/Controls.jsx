import { motion, useReducedMotion } from 'framer-motion'

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5]

export default function Controls({ isPlaying, isDone, onTogglePlay, onReplay, speed, onSpeedChange, disabled }) {
  const prefersReducedMotion = useReducedMotion()
  const tap = prefersReducedMotion ? {} : { whileTap: { scale: 0.96 } }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Play / Pause */}
      <motion.button
        {...tap}
        onClick={onTogglePlay}
        disabled={disabled}
        className="flex items-center justify-center w-11 h-11 rounded-full bg-accent text-white disabled:opacity-30 disabled:cursor-not-allowed transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        title={isPlaying ? 'Pause' : 'Play'}
        aria-label={isPlaying ? 'Pause' : 'Play'}
      >
        {isPlaying ? (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 5v14M16 5v14" />
          </svg>
        ) : (
          <svg className="w-5 h-5 translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 5v14l11-7z" />
          </svg>
        )}
      </motion.button>

      {/* Replay */}
      <motion.button
        {...tap}
        onClick={onReplay}
        disabled={disabled}
        className="flex items-center justify-center w-11 h-11 rounded-full bg-bg border border-hairline text-primary disabled:opacity-30 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        title="Replay"
        aria-label="Replay"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      </motion.button>

      {/* Speed selector */}
      <div className="flex items-center gap-1 ml-1">
        {SPEEDS.map(s => (
          <motion.button
            key={s}
            {...tap}
            onClick={() => onSpeedChange(s)}
            className={`
              px-2.5 py-1 rounded-full text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent
              ${speed === s
                ? 'bg-accent text-white'
                : 'bg-bg border border-hairline text-secondary hover:text-primary'}
            `}
          >
            {s}×
          </motion.button>
        ))}
      </div>
    </div>
  )
}
