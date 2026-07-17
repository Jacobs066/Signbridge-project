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
              font-mono text-xs uppercase tracking-widest transition-all duration-150 px-1.5 py-1 rounded-md
              ${status === 'active'  ? 'bg-accent/15 text-accent scale-105' : ''}
              ${status === 'done'    ? 'text-secondary/60' : ''}
              ${status === 'pending' ? 'text-secondary' : ''}
            `}
          >
            {item.label}
            {item.type === 'spell' && (
              <span className="text-accent ml-0.5 align-super">abc</span>
            )}
          </span>
        )
      })}
    </div>
  )
}
