import { EMOTION_CONFIG, formatConfidence } from '../utils/emotionUtils'

export default function EmotionHistory({ history }) {
  if (!history.length) {
    return (
      <div className="text-nyanza/30 text-xs text-center py-4">
        No history yet — detections will appear here
      </div>
    )
  }

  // Count occurrences for analytics
  const counts = history.reduce((acc, { emotion }) => {
    acc[emotion] = (acc[emotion] || 0) + 1
    return acc
  }, {})

  const topEmotion = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]

  return (
    <div className="flex flex-col gap-3">
      {/* Quick analytics */}
      <div className="flex items-center gap-2 p-3 rounded-lg bg-black/30 border border-reseda/20 text-xs">
        <span className="text-nyanza/50">Most detected:</span>
        <span className="text-lg">{EMOTION_CONFIG[topEmotion[0]]?.emoji}</span>
        <span className="text-nyanza/80 font-medium capitalize">{EMOTION_CONFIG[topEmotion[0]]?.label}</span>
        <span className="ml-auto text-nyanza/40">{topEmotion[1]}x</span>
      </div>

      {/* History list */}
      <div className="flex flex-col gap-1 max-h-48 overflow-y-auto pr-1">
        {[...history].reverse().map((entry, i) => {
          const cfg = EMOTION_CONFIG[entry.emotion] || { emoji: '•', color: '#6B7C5C', label: entry.emotion }
          return (
            <div
              key={i}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/20 border border-reseda/10 text-xs"
            >
              <span>{cfg.emoji}</span>
              <span className="flex-1 capitalize" style={{ color: cfg.color }}>{cfg.label}</span>
              <span className="text-nyanza/40">{formatConfidence(entry.score)}</span>
              <span className="text-nyanza/30">{entry.time}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
