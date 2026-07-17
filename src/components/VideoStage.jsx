import SignPlayer from './SignPlayer'
import WordHighlight from './WordHighlight'
import Controls from './Controls'

/** The pure playback surface: elevated video card, gloss caption strip, transport controls. */
export default function VideoStage({
  currentClip, nextClip, isPlaying, onEnded, speed, onSpeedChange,
  queue, currentIndex, isDone, onTogglePlay, onReplay, fingerspelled,
}) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-10 md:py-16">
      <div className="w-full max-w-2xl flex flex-col gap-6">
        <SignPlayer
          currentClip={currentClip}
          nextClip={nextClip}
          isPlaying={isPlaying}
          onEnded={onEnded}
          speed={speed}
        />

        {queue.length > 0 && (
          <div className="w-full">
            <p className="text-[11px] font-mono uppercase tracking-widest text-secondary mb-2">Gloss</p>
            <WordHighlight queue={queue} currentIndex={currentIndex} isDone={isDone} />
          </div>
        )}

        {fingerspelled.length > 0 && (
          <div className="w-full flex flex-wrap items-center gap-2">
            <span className="text-xs text-secondary font-mono uppercase tracking-wide">Fingerspelled</span>
            {fingerspelled.map(w => (
              <span key={w} className="text-xs bg-bg text-accent border border-hairline rounded-full px-2 py-0.5 font-mono">
                {w}
              </span>
            ))}
          </div>
        )}

        {queue.length > 0 && (
          <Controls
            isPlaying={isPlaying}
            isDone={isDone}
            onTogglePlay={onTogglePlay}
            onReplay={onReplay}
            speed={speed}
            onSpeedChange={onSpeedChange}
            disabled={queue.length === 0}
          />
        )}

        {queue.length > 0 && (
          <div className="w-full">
            <div className="flex justify-between text-[11px] font-mono uppercase tracking-wide text-secondary mb-1">
              <span>Progress</span>
              <span>{Math.min(currentIndex + 1, queue.length)} / {queue.length} signs</span>
            </div>
            <div className="w-full h-1 bg-bg rounded-full overflow-hidden">
              <div
                className="h-full bg-accent rounded-full transition-all duration-300"
                style={{ width: `${((currentIndex + (isDone ? 1 : 0)) / queue.length) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
