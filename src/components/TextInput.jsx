import { useState } from 'react'
import { useSpeechInput } from '../hooks/useSpeechInput'

export default function TextInput({ onSubmit }) {
  const [value, setValue] = useState('')

  const handleResult = (transcript) => {
    setValue(transcript)
    onSubmit(transcript)
  }

  const { listening, isSupported, startListening, stopListening } = useSpeechInput(handleResult)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (value.trim()) onSubmit(value.trim())
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex gap-2">
        {/* Text field */}
        <div className="relative flex-1">
          <input
            type="text"
            value={value}
            onChange={e => setValue(e.target.value)}
            placeholder="Type a word or sentence…"
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base transition-colors"
          />
        </div>

        {/* Mic button */}
        {isSupported && (
          <button
            type="button"
            onClick={listening ? stopListening : startListening}
            title={listening ? 'Stop listening' : 'Speak'}
            className={`
              flex items-center justify-center w-12 h-12 rounded-xl transition-all
              ${listening
                ? 'bg-red-500 hover:bg-red-400 animate-pulse'
                : 'bg-slate-800 hover:bg-slate-700 border border-slate-700'}
            `}
          >
            {listening ? (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm-1-9c0-.55.45-1 1-1s1 .45 1 1v6c0 .55-.45 1-1 1s-1-.45-1-1V5z"/>
                <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
              </svg>
            ) : (
              <svg className="w-5 h-5 text-slate-400" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm-1-9c0-.55.45-1 1-1s1 .45 1 1v6c0 .55-.45 1-1 1s-1-.45-1-1V5z"/>
                <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
              </svg>
            )}
          </button>
        )}

        {/* Translate button */}
        <button
          type="submit"
          disabled={!value.trim()}
          className="px-5 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-30 disabled:cursor-not-allowed rounded-xl font-semibold text-sm transition-colors whitespace-nowrap"
        >
          Translate
        </button>
      </div>

      {listening && (
        <p className="mt-2 text-xs text-red-400 flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-red-400 inline-block animate-ping" />
          Listening… speak now
        </p>
      )}

      {!isSupported && (
        <p className="mt-2 text-xs text-slate-500">
          Speech input requires Chrome or Edge.
        </p>
      )}
    </form>
  )
}
