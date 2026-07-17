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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4" onClick={onClose}>
      <div
        className="w-full max-w-md bg-surface border border-hairline rounded-card p-6 max-h-[85vh] overflow-y-auto shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-primary">Recording Progress</h2>
          <button onClick={onClose} className="text-secondary hover:text-primary text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded">Close</button>
        </div>

        <div className="space-y-3">
          {rows.map(row => (
            <div key={row.label}>
              <div className="flex justify-between text-xs text-secondary mb-1 font-mono uppercase tracking-wide">
                <span>{row.label}</span>
                <span>{row.recorded} / {row.total}</span>
              </div>
              <div className="w-full h-1.5 bg-bg rounded-full overflow-hidden">
                <div
                  className="h-full bg-accent rounded-full"
                  style={{ width: `${row.total ? (row.recorded / row.total) * 100 : 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-hairline flex justify-between text-xs text-secondary font-mono">
          <span>Overall</span>
          <span>{totalRecorded} / {totalCount} clips recorded</span>
        </div>

        {needsRecording.length > 0 && (
          <div className="mt-5 pt-4 border-t border-hairline">
            <p className="text-xs text-secondary mb-2 uppercase tracking-wider font-mono">
              Needs recording — fingerspelled this session ({needsRecording.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {needsRecording.map(word => (
                <span key={word} className="text-xs bg-bg text-accent border border-hairline rounded-full px-2 py-0.5 font-mono">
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
