/**
 * Renders the tokenized sentence with each word colour-coded
 * based on its playback status: done / active / pending.
 */
export default function WordHighlight({ queue, currentIndex, isDone }) {
  if (!queue || queue.length === 0) return null

  // Collapse letter clips back to their parent word for display
  const displayItems = []
  let i = 0
  while (i < queue.length) {
    const clip = queue[i]
    if (clip.type !== 'letter') {
      displayItems.push({ label: clip.label, indices: [i], type: clip.type })
      i++
    } else {
      // Group consecutive letters that share a parentWord
      const parent = clip.parentWord
      const group = []
      while (i < queue.length && queue[i].type === 'letter' && queue[i].parentWord === parent) {
        group.push(i)
        i++
      }
      displayItems.push({ label: parent, indices: group, type: 'spell' })
    }
  }

  return (
    <div className="flex flex-wrap gap-x-2 gap-y-1 min-h-[2rem]">
      {displayItems.map((item, idx) => {
        const minIndex = Math.min(...item.indices)
        const maxIndex = Math.max(...item.indices)

        let status = 'pending'
        if (isDone || currentIndex > maxIndex) status = 'done'
        else if (currentIndex >= minIndex && currentIndex <= maxIndex) status = 'active'

        return (
          <span
            key={idx}
            className={`
              text-lg font-medium transition-all duration-150 px-1 rounded
              ${status === 'active'  ? 'bg-blue-500/20 text-blue-300 scale-105' : ''}
              ${status === 'done'    ? 'text-slate-500' : ''}
              ${status === 'pending' ? 'text-slate-200' : ''}
            `}
          >
            {item.label}
            {item.type === 'spell' && (
              <span className="text-xs text-blue-400 ml-0.5 align-super">abc</span>
            )}
          </span>
        )
      })}
    </div>
  )
}
