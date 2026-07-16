import { useState, useCallback } from 'react'

/**
 * Manages the ordered queue of sign clips and tracks playback position.
 */
export function useSignQueue() {
  const [queue, setQueue]               = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying]       = useState(false)
  const [isDone, setIsDone]             = useState(false)

  /** Load a new queue of clips and start playback from the beginning */
  const loadQueue = useCallback((clips) => {
    if (!clips || clips.length === 0) return
    setQueue(clips)
    setCurrentIndex(0)
    setIsPlaying(true)
    setIsDone(false)
  }, [])

  /** Called by SignPlayer when the current video ends */
  const handleEnded = useCallback(() => {
    setCurrentIndex(prev => {
      const next = prev + 1
      if (next >= queue.length) {
        setIsPlaying(false)
        setIsDone(true)
        return prev
      }
      return next
    })
  }, [queue.length])

  /** Replay from the start */
  const replay = useCallback(() => {
    setCurrentIndex(0)
    setIsPlaying(true)
    setIsDone(false)
  }, [])

  /** Pause / resume */
  const togglePlay = useCallback(() => {
    setIsPlaying(prev => !prev)
  }, [])

  const currentClip = queue[currentIndex] ?? null

  return {
    queue,
    currentIndex,
    currentClip,
    isPlaying,
    isDone,
    loadQueue,
    handleEnded,
    replay,
    togglePlay,
  }
}
