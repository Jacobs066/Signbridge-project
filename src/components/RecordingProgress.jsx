import wordsBank from '../data/words.json'
import phrasesBank from '../data/phrases.json'
import sentencesBank from '../data/sentences.json'
import lettersBank from '../data/letters.json'
import numbersBank from '../data/numbers.json'

const BANKS = [
  { label: 'Sentences', entries: sentencesBank.entries },
  { label: 'Phrases', entries: phrasesBank.entries },
  { label: 'Words', entries: wordsBank.entries },
  { label: 'Numbers', entries: numbersBank.entries },
  { label: 'Letters', entries: lettersBank.entries },
]

function countStatus(entries) {
  return { recorded: entries.filter(e => e.status === 'recorded').length, total: entries.length }
}

/** Recording-progress dashboard: recorded-vs-pending counts per bank, plus
 *  the session's fingerspell-fallback backlog (SIGNBRIDGE_PRD.md Phase 1/2). */
export default function RecordingProgress({ needsRecording, onClose }) {
  const rows = BANKS.map(bank => ({ label: bank.label, ...countStatus(bank.entries) }))
  const totalRecorded = rows.reduce((sum, r) => sum + r.recorded, 0)
  const totalCount = rows.reduce((sum, r) => sum + r.total, 0)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4" onClick={onClose}>
      <div
        className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 max-h-[85vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-white">Recording Progress</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white text-sm">Close</button>
        </div>

        <div className="space-y-3">
          {rows.map(row => (
            <div key={row.label}>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>{row.label}</span>
                <span>{row.recorded} / {row.total}</span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full"
                  style={{ width: `${row.total ? (row.recorded / row.total) * 100 : 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-slate-800 flex justify-between text-xs text-slate-500">
          <span>Overall</span>
          <span>{totalRecorded} / {totalCount} clips recorded</span>
        </div>

        {needsRecording.length > 0 && (
          <div className="mt-5 pt-4 border-t border-slate-800">
            <p className="text-xs text-slate-500 mb-2 uppercase tracking-wider">
              Needs recording — fingerspelled this session ({needsRecording.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {needsRecording.map(word => (
                <span key={word} className="text-xs bg-slate-800 text-blue-400 border border-slate-700 rounded px-2 py-0.5">
                  {word}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
