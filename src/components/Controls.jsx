const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5]

export default function Controls({ isPlaying, isDone, onTogglePlay, onReplay, speed, onSpeedChange, disabled }) {
  return (
    <div className="flex items-center gap-3">
      {/* Play / Pause */}
      <button
        onClick={onTogglePlay}
        disabled={disabled}
        className="flex items-center justify-center w-11 h-11 rounded-full bg-blue-600 hover:bg-blue-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        title={isPlaying ? 'Pause' : 'Play'}
      >
        {isPlaying ? (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
          </svg>
        ) : (
          <svg className="w-5 h-5 translate-x-0.5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
      </button>

      {/* Replay */}
      <button
        onClick={onReplay}
        disabled={disabled}
        className="flex items-center justify-center w-11 h-11 rounded-full bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        title="Replay"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      </button>

      {/* Speed selector */}
      <div className="flex items-center gap-1 ml-1">
        {SPEEDS.map(s => (
          <button
            key={s}
            onClick={() => onSpeedChange(s)}
            className={`
              px-2.5 py-1 rounded text-sm font-medium transition-colors
              ${speed === s
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'}
            `}
          >
            {s}×
          </button>
        ))}
      </div>
    </div>
  )
}
