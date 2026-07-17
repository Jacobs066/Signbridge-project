import { useState } from 'react'
import TopBar from './components/TopBar'
import ChatPanel from './components/ChatPanel'
import VideoStage from './components/VideoStage'
import RecordingProgress from './components/RecordingProgress'
import Splash from './components/Splash'
import { useSignQueue } from './hooks/useSignQueue'
import { resolveSentence, getNeedsRecordingLog } from './utils/resolver'

let queryIdCounter = 1

export default function App() {
  const [showSplash, setShowSplash] = useState(true)
  const [showProgress, setShowProgress] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [fingerspelled, setFingerspelled] = useState([])
  const [needsRecording, setNeedsRecording] = useState([])
  const [queries, setQueries] = useState([])
  const [activeQueryId, setActiveQueryId] = useState(null)

  const {
    queue,
    currentIndex,
    currentClip,
    isPlaying,
    isDone,
    loadQueue,
    handleEnded,
    replay,
    togglePlay,
  } = useSignQueue()

  const translate = (text) => {
    const clips = resolveSentence(text)
    loadQueue(clips)

    const spelt = [...new Set(
      clips.filter(c => c.type === 'letter').map(c => c.parentWord)
    )]
    setFingerspelled(spelt)
    setNeedsRecording(getNeedsRecordingLog())

    return clips
  }

  const handleSubmit = (text) => {
    const clips = translate(text)
    const id = queryIdCounter++
    setQueries(q => [...q, { id, text, clipCount: clips.length }])
    setActiveQueryId(id)
  }

  const handleReplay = (query) => {
    translate(query.text)
    setActiveQueryId(query.id)
  }

  const nextClip = queue[currentIndex + 1] ?? null

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-bg">
      <TopBar onOpenProgress={() => setShowProgress(true)} />

      {showProgress && (
        <RecordingProgress needsRecording={needsRecording} onClose={() => setShowProgress(false)} />
      )}

      {showSplash && (
        <Splash onClose={() => setShowSplash(false)} />
      )}

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 overflow-y-auto pb-28 md:pb-0">
          <VideoStage
            currentClip={currentClip}
            nextClip={nextClip}
            isPlaying={isPlaying}
            onEnded={handleEnded}
            speed={speed}
            onSpeedChange={setSpeed}
            queue={queue}
            currentIndex={currentIndex}
            isDone={isDone}
            onTogglePlay={togglePlay}
            onReplay={replay}
            fingerspelled={fingerspelled}
          />
        </div>

        <ChatPanel
          queries={queries}
          activeQueryId={activeQueryId}
          isPlaying={isPlaying}
          isDone={isDone}
          onSubmit={handleSubmit}
          onReplay={handleReplay}
        />
      </div>
    </div>
  )
}
