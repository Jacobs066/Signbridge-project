import { useState } from 'react'
import TextInput from './components/TextInput'
import SignPlayer from './components/SignPlayer'
import WordHighlight from './components/WordHighlight'
import Controls from './components/Controls'
import RecordingProgress from './components/RecordingProgress'
import { useSignQueue } from './hooks/useSignQueue'
import { resolveSentence, getNeedsRecordingLog } from './utils/resolver'

export default function App() {
  const [speed, setSpeed] = useState(1)
  const [fingerspelled, setFingerspelled] = useState([])
  const [needsRecording, setNeedsRecording] = useState([])
  const [showProgress, setShowProgress] = useState(false)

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

  const handleSubmit = (sentence) => {
    const clips = resolveSentence(sentence)
    loadQueue(clips)

    // Collect words that were fingerspelled for the badge
    const spelt = [...new Set(
      clips.filter(c => c.type === 'letter').map(c => c.parentWord)
    )]
    setFingerspelled(spelt)
    setNeedsRecording(getNeedsRecordingLog())
  }

  const nextClip = queue[currentIndex + 1] ?? null

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">

      {/* Header */}
      <header className="border-b border-slate-800 px-6 py-4 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
          </svg>
        </div>
        <div>
          <h1 className="text-lg font-bold leading-none">SignBridge</h1>
          <p className="text-xs text-slate-500 mt-0.5">ASL Text & Speech Translator</p>
        </div>
        <button
          onClick={() => setShowProgress(true)}
          className="ml-auto text-xs text-slate-400 hover:text-white border border-slate-800 rounded px-2 py-1 transition-colors"
        >
          Progress
        </button>
        <span className="text-xs text-slate-600 border border-slate-800 rounded px-2 py-1">
          ASL
        </span>
      </header>

      {showProgress && (
        <RecordingProgress needsRecording={needsRecording} onClose={() => setShowProgress(false)} />
      )}

      {/* Main */}
      <main className="flex-1 flex flex-col items-center px-4 py-8 gap-6 max-w-2xl mx-auto w-full">

        {/* Input */}
        <section className="w-full">
          <TextInput onSubmit={handleSubmit} />
        </section>

        {/* Video player */}
        <section className="w-full">
          <SignPlayer
            currentClip={currentClip}
            nextClip={nextClip}
            isPlaying={isPlaying}
            onEnded={handleEnded}
            speed={speed}
          />
        </section>

        {/* Word highlight */}
        {queue.length > 0 && (
          <section className="w-full bg-slate-900 rounded-xl px-4 py-3">
            <p className="text-xs text-slate-500 mb-2 uppercase tracking-wider">Signing</p>
            <WordHighlight queue={queue} currentIndex={currentIndex} isDone={isDone} />
          </section>
        )}

        {/* Fingerspell notice */}
        {fingerspelled.length > 0 && (
          <div className="w-full flex flex-wrap gap-2">
            <span className="text-xs text-slate-500">Fingerspelled:</span>
            {fingerspelled.map(w => (
              <span key={w} className="text-xs bg-slate-800 text-blue-400 border border-slate-700 rounded px-2 py-0.5">
                {w}
              </span>
            ))}
          </div>
        )}

        {/* Controls */}
        {queue.length > 0 && (
          <section className="w-full">
            <Controls
              isPlaying={isPlaying}
              isDone={isDone}
              onTogglePlay={togglePlay}
              onReplay={replay}
              speed={speed}
              onSpeedChange={setSpeed}
              disabled={queue.length === 0}
            />
          </section>
        )}

        {/* Progress */}
        {queue.length > 0 && (
          <div className="w-full">
            <div className="flex justify-between text-xs text-slate-500 mb-1">
              <span>Progress</span>
              <span>{Math.min(currentIndex + 1, queue.length)} / {queue.length} signs</span>
            </div>
            <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                style={{ width: `${((currentIndex + (isDone ? 1 : 0)) / queue.length) * 100}%` }}
              />
            </div>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 px-6 py-3 text-center text-xs text-slate-600">
        Self-recorded ASL dataset · Built with React + Vite
      </footer>

    </div>
  )
}
