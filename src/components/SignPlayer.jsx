import { useEffect, useRef, useState } from 'react'
import { getCrossfadeMs } from '../utils/timing'

let layerSeq = 0

/**
 * Renders one clip: a real <video> when recorded, or a text card showing
 * the gloss when the sign is still `status: "pending"`. Placeholder cards
 * self-advance via a duration_ms timer so the queue plays through even
 * before any clip is recorded (SIGNBRIDGE_PRD.md Phase 3 exit criterion).
 * Only the active (topmost) layer drives playback/onEnded -- the outgoing
 * layer underneath is purely a fading-out visual.
 */
function ClipLayer({ clip, active, isPlaying, onEnded, speed }) {
  const [mounted, setMounted] = useState(false)
  const videoRef = useRef(null)
  const timerRef = useRef(null)
  const remainingRef = useRef(clip.duration_ms ?? 1000)
  const startedAtRef = useRef(null)
  const isVideo = clip.status === 'recorded'
  const fadeMs = getCrossfadeMs(clip.type)

  // Trigger the opacity transition on next paint after mount.
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(id)
  }, [])

  useEffect(() => {
    if (!isVideo || !active) return
    const video = videoRef.current
    if (!video) return
    video.src = clip.src
    video.playbackRate = speed
    video.load()
    if (isPlaying) video.play().catch(() => {})
  }, [clip.id, isVideo, active])

  useEffect(() => {
    if (!isVideo || !active) return
    const video = videoRef.current
    if (!video) return
    if (isPlaying) video.play().catch(() => {})
    else video.pause()
  }, [isPlaying, isVideo, active])

  useEffect(() => {
    if (!isVideo || !active) return
    if (videoRef.current) videoRef.current.playbackRate = speed
  }, [speed, isVideo, active])

  // Placeholder timer: tracks remaining time across pause/resume so
  // toggling play/pause doesn't reset or skip the "clip".
  useEffect(() => {
    if (isVideo || !active) return
    if (isPlaying) {
      startedAtRef.current = Date.now()
      timerRef.current = setTimeout(onEnded, remainingRef.current / speed)
    }
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
        if (startedAtRef.current) {
          const elapsedReal = Date.now() - startedAtRef.current
          remainingRef.current = Math.max(0, remainingRef.current - elapsedReal * speed)
        }
      }
    }
  }, [isPlaying, isVideo, active, speed])

  return (
    <div
      className="absolute inset-0 flex items-center justify-center transition-opacity ease-linear"
      style={{ opacity: mounted ? 1 : 0, transitionDuration: `${fadeMs}ms` }}
    >
      {isVideo ? (
        <video
          ref={videoRef}
          className="w-full h-full object-contain"
          onEnded={active ? onEnded : undefined}
          playsInline
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-slate-900">
          <span className="text-4xl font-bold text-blue-300 tracking-wide">{clip.gloss}</span>
          <span className="text-xs uppercase tracking-widest text-slate-500">
            Placeholder · not yet recorded
          </span>
        </div>
      )}
    </div>
  )
}

export default function SignPlayer({ currentClip, nextClip, isPlaying, onEnded, speed = 1 }) {
  const [current, setCurrent] = useState(null)
  const [previous, setPrevious] = useState(null)
  const removeTimerRef = useRef(null)
  const preloadRef = useRef(null)

  // Demote the outgoing clip to `previous` (kept mounted underneath while
  // it fades) and promote the new one to `current`.
  useEffect(() => {
    if (removeTimerRef.current) clearTimeout(removeTimerRef.current)

    setPrevious(current)
    setCurrent(currentClip ? { key: `${currentClip.id}-${layerSeq++}`, clip: currentClip } : null)

    const fadeMs = getCrossfadeMs(currentClip?.type)
    removeTimerRef.current = setTimeout(() => setPrevious(null), fadeMs)

    // Only currentClip should retrigger this -- current/previous are set by this effect itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentClip])

  useEffect(() => {
    if (nextClip?.status === 'recorded' && preloadRef.current) {
      preloadRef.current.src = nextClip.src
      preloadRef.current.load()
    }
  }, [nextClip])

  const showEmptyState = !current && !previous

  return (
    <div className="relative w-full aspect-video bg-slate-900 rounded-2xl overflow-hidden flex items-center justify-center">
      {previous && (
        <ClipLayer
          key={previous.key}
          clip={previous.clip}
          active={false}
          isPlaying={false}
          onEnded={() => {}}
          speed={speed}
        />
      )}
      {current && (
        <ClipLayer
          key={current.key}
          clip={current.clip}
          active
          isPlaying={isPlaying}
          onEnded={onEnded}
          speed={speed}
        />
      )}

      {nextClip?.status === 'recorded' && (
        <video ref={preloadRef} preload="auto" className="hidden" muted />
      )}

      {showEmptyState && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 gap-3">
          <svg className="w-16 h-16 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
              d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
          </svg>
          <p className="text-sm">Signs will appear here</p>
        </div>
      )}
    </div>
  )
}
