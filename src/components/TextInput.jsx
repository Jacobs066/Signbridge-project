import { useState } from 'react'
import { useSpeechInput } from '../hooks/useSpeechInput'

export default function TextInput({ onSubmit }) {
  const [value, setValue] = useState('')

  const handleResult = (transcript) => {
    onSubmit(transcript)
    setValue('')
  }

  const { listening, isSupported, startListening, stopListening } = useSpeechInput(handleResult)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!value.trim()) return
    onSubmit(value.trim())
    setValue('')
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
               aria-label="Text to translate into ASL"
               className="w-full bg-bg border border-hairline rounded-2xl px-4 py-3 text-primary placeholder-secondary focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent text-base transition-colors"
             />
        </div>

        {/* Mic button */}
        {isSupported && (
             <button
               type="button"
               onClick={listening ? stopListening : startListening}
               title={listening ? 'Stop listening' : 'Speak'}
               aria-pressed={listening}
               aria-label={listening ? 'Stop speech input' : 'Start speech input'}
               className={`
                 flex items-center justify-center w-12 h-12 rounded-2xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent
                 ${listening
                   ? 'bg-red-500 text-white animate-pulse'
                   : 'bg-bg border border-hairline text-secondary hover:text-primary'}
               `}
             >
            {listening ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm-1-9c0-.55.45-1 1-1s1 .45 1 1v6c0 .55-.45 1-1 1s-1-.45-1-1V5z"/>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm-1-9c0-.55.45-1 1-1s1 .45 1 1v6c0 .55-.45 1-1 1s-1-.45-1-1V5z"/>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
              </svg>
            )}
          </button>
        )}

        {/* Translate button */}
         <button
           type="submit"
           disabled={!value.trim()}
           aria-label="Translate text to ASL"
           className="px-5 py-3 bg-accent text-white disabled:opacity-30 disabled:cursor-not-allowed rounded-2xl font-medium text-sm transition-opacity hover:opacity-90 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
         >
           Translate
         </button>
      </div>

      {listening && (
        <p className="mt-2 text-xs text-red-500 flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-red-500 inline-block animate-ping" />
          Listening… speak now
        </p>
      )}

      {!isSupported && (
        <p className="mt-2 text-xs text-secondary">
          Speech input requires Chrome or Edge.
        </p>
      )}
    </form>
  )
}
