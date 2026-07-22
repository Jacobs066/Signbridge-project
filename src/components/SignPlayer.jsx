import { useEffect, useRef, useState } from 'react'
import { getCrossfadeMs } from '../utils/timing'

let layerSeq = 0

/**
 * Placeholder-only card (SIGNBRIDGE_PRD.md Phase 3 exit criterion: the
 * queue plays through via a duration_ms timer before any clip is
 * recorded). Recorded clips never use this -- see the two persistent
 * <video> elements in SignPlayer below.
 */
function PlaceholderCard({ clip, isPlaying, onEnded, speed, onStarted }) {
  const [mounted, setMounted] = useState(false)
  const remainingRef = useRef(clip.duration_ms ?? 1000)
  const startedAtRef = useRef(null)
  const timerRef = useRef(null)
  const startedFiredRef = useRef(false)
  const fadeMs = getCrossfadeMs(clip.type)

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(id)
  }, [])

  useEffect(() => {
    if (isPlaying) {
      startedAtRef.current = Date.now()
      if (!startedFiredRef.current) {
        startedFiredRef.current = true
        onStarted?.(clip)
      }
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, speed])

  return (
    <div
      className="absolute inset-0 flex items-center justify-center transition-opacity ease-linear"
      style={{ opacity: mounted ? 1 : 0, transitionDuration: `${fadeMs}ms` }}
    >
      <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-surface">
        <span className="text-4xl font-semibold text-accent tracking-wide">{clip.gloss}</span>
        <span className="text-xs uppercase tracking-widest text-secondary font-mono">
          Placeholder · not yet recorded
        </span>
      </div>
    </div>
  )
}

/**
 * Two persistent <video> elements ping-pong between "active" (playing, on
 * top) and "standby" (silently loading the upcoming clip). Advancing to
 * the next clip is just flipping which element is active -- no new
 * element is created and no fresh fetch/decode happens on the critical
 * path, which is what actually removes the stall between clips. The
 * previous approach recreated a fresh <video> per clip and preloaded into
 * a third, disconnected hidden element, so the preload never benefited
 * the element that actually played -- every clip transition re-fetched
 * and re-decoded from scratch.
 */
export default function SignPlayer({ currentClip, nextClip, isPlaying, onEnded, speed = 1, onClipEvent }) {
  const videoRefs = [useRef(null), useRef(null)]
  const [activeSlot, setActiveSlot] = useState(0)
  const loadedId = useRef([null, null])
  const startedForRef = useRef(null)

  const isCurrentVideo = currentClip?.status === 'recorded'

  // Advance the active slot to currentClip, and preload nextClip into
  // whichever slot ends up on standby -- all resolved atomically in one
  // updater so a same-commit nextClip change can't race the swap and
  // clobber the slot that's about to play (see PR discussion: separate
  // effects reading stale `activeSlot` mid-commit caused exactly that).
  useEffect(() => {
    setActiveSlot(prevActive => {
      let active = prevActive

      if (isCurrentVideo) {
        const standby = 1 - prevActive
        if (loadedId.current[standby] === currentClip.id) {
          loadedId.current[prevActive] = null
          active = standby
        } else {
          const el = videoRefs[standby].current
          if (el) {
            el.src = currentClip.src
            el.muted = false
            el.playbackRate = speed
            el.load()
            loadedId.current[standby] = currentClip.id
          }
          active = standby
        }
        if (onClipEvent) onClipEvent({ event: 'current', clip: currentClip })
      }

      if (nextClip?.status === 'recorded') {
        const newStandby = 1 - active
        if (loadedId.current[newStandby] !== nextClip.id) {
          const el = videoRefs[newStandby].current
          if (el) {
            el.src = nextClip.src
            el.muted = true
            const onLoaded = () => {
              if (onClipEvent) onClipEvent({ event: 'preloaded', clip: nextClip })
              el.removeEventListener('loadeddata', onLoaded)
            }
            el.addEventListener('loadeddata', onLoaded)
            el.load()
            loadedId.current[newStandby] = nextClip.id
          }
        }
      }

      return active
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentClip?.id, nextClip?.id, isCurrentVideo])

  // Drive play/pause/speed on whichever slot is active.
  useEffect(() => {
    if (!isCurrentVideo) return
    const el = videoRefs[activeSlot].current
    if (!el) return
    el.playbackRate = speed
    el.muted = false
    if (isPlaying) {
      el.play().catch(() => {})
      if (startedForRef.current !== currentClip.id) {
        startedForRef.current = currentClip.id
        if (onClipEvent) onClipEvent({ event: 'started', clip: currentClip })
      }
    } else {
      el.pause()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSlot, isPlaying, speed, isCurrentVideo, currentClip?.id])

  const handleVideoEnded = () => {
    if (onClipEvent) onClipEvent({ event: 'ended', clip: currentClip })
    if (onEnded) onEnded()
  }

  // Placeholder track: mirrors the old remount-per-clip crossfade, scoped
  // to pending clips only -- there's no loading latency to hide there, so
  // the simple approach is fine.
  const [phCurrent, setPhCurrent] = useState(null)
  const [phPrevious, setPhPrevious] = useState(null)
  const phRemoveTimerRef = useRef(null)

  useEffect(() => {
    if (isCurrentVideo || !currentClip) {
      if (phRemoveTimerRef.current) clearTimeout(phRemoveTimerRef.current)
      setPhPrevious(null)
      setPhCurrent(null)
      return
    }
    if (phRemoveTimerRef.current) clearTimeout(phRemoveTimerRef.current)
    setPhPrevious(phCurrent)
    setPhCurrent({ key: `${currentClip.id}-${layerSeq++}`, clip: currentClip })
    const fadeMs = getCrossfadeMs(currentClip.type)
    phRemoveTimerRef.current = setTimeout(() => setPhPrevious(null), fadeMs)
    if (onClipEvent) onClipEvent({ event: 'current', clip: currentClip })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentClip?.id, isCurrentVideo])

  const fadeMs = getCrossfadeMs(currentClip?.type)
  const showEmptyState = !currentClip

  return (
    <div className="relative w-full aspect-video bg-surface rounded-card overflow-hidden flex items-center justify-center shadow-xl shadow-black/5 dark:shadow-none dark:ring-1 dark:ring-hairline" role="region" aria-label="Sign player">
      <video
        ref={videoRefs[0]}
        className="absolute inset-0 w-full h-full object-contain transition-opacity ease-linear"
        style={{ opacity: isCurrentVideo && activeSlot === 0 ? 1 : 0, transitionDuration: `${fadeMs}ms` }}
        onEnded={activeSlot === 0 ? handleVideoEnded : undefined}
        playsInline
      />
      <video
        ref={videoRefs[1]}
        className="absolute inset-0 w-full h-full object-contain transition-opacity ease-linear"
        style={{ opacity: isCurrentVideo && activeSlot === 1 ? 1 : 0, transitionDuration: `${fadeMs}ms` }}
        onEnded={activeSlot === 1 ? handleVideoEnded : undefined}
        playsInline
      />

      {phPrevious && (
        <PlaceholderCard key={phPrevious.key} clip={phPrevious.clip} isPlaying={false} onEnded={() => {}} speed={speed} />
      )}
      {phCurrent && !isCurrentVideo && (
        <PlaceholderCard
          key={phCurrent.key}
          clip={phCurrent.clip}
          isPlaying={isPlaying}
          speed={speed}
          onStarted={() => { if (onClipEvent) onClipEvent({ event: 'started', clip: phCurrent.clip }) }}
          onEnded={() => {
            if (onClipEvent) onClipEvent({ event: 'ended', clip: phCurrent.clip })
            if (onEnded) onEnded()
          }}
        />
      )}

      {showEmptyState && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-secondary gap-3">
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
