import { EMOTION_CONFIG, getSortedEmotions, formatConfidence } from '../utils/emotionUtils'

export default function EmotionDisplay({ detectionResult, isDetecting }) {
  if (!isDetecting) {
    return (
      <div className="flex flex-col items-center justify-center h-40 text-nyanza/40 text-sm gap-2">
        <span className="text-4xl">🎭</span>
        <span>Start detection to analyze expressions</span>
      </div>
    )
  }

  if (!detectionResult || detectionResult.noFace) {
    return (
      <div className="flex flex-col items-center justify-center h-40 text-nyanza/50 text-sm gap-2">
        <span className="text-4xl">🔍</span>
        <span>No face detected — look at the camera</span>
        {detectionResult?.lowConfidence && (
          <span className="text-yellow-400/70 text-xs">⚡ Try improving lighting</span>
        )}
      </div>
    )
  }

  const { dominantEmotion, dominantScore, expressions, lowConfidence } = detectionResult
  const config = EMOTION_CONFIG[dominantEmotion] || { emoji: '🤔', color: '#8A9E78', label: dominantEmotion }
  const sorted = getSortedEmotions(expressions)

  return (
    <div className="flex flex-col gap-4">
      {/* Primary emotion */}
      <div className="flex items-center gap-4 p-4 rounded-xl bg-black/30 border border-reseda/30">
        <span className="text-6xl">{config.emoji}</span>
        <div className="flex-1">
          <div className="text-2xl font-bold" style={{ color: config.color }}>
            {config.label}
          </div>
          <div className="text-nyanza/60 text-sm mt-1">Confidence: {formatConfidence(dominantScore)}</div>
          {/* Confidence bar */}
          <div className="mt-2 h-2 bg-black/40 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full confidence-bar"
              style={{ width: formatConfidence(dominantScore), backgroundColor: config.color }}
            />
          </div>
        </div>
      </div>

      {lowConfidence && (
        <div className="text-yellow-400/70 text-xs text-center">⚡ Low detection confidence — check lighting</div>
      )}

      {/* All emotions breakdown */}
      <div className="grid grid-cols-1 gap-1.5">
        {sorted.map(({ emotion, score }) => {
          const cfg = EMOTION_CONFIG[emotion] || { emoji: '•', color: '#6B7C5C', label: emotion }
          const pct = Math.round(score * 100)
          return (
            <div key={emotion} className="flex items-center gap-2 text-xs">
              <span className="w-5 text-center">{cfg.emoji}</span>
              <span className="w-20 text-nyanza/60 capitalize">{cfg.label}</span>
              <div className="flex-1 h-1.5 bg-black/40 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full confidence-bar"
                  style={{ width: `${pct}%`, backgroundColor: cfg.color, opacity: 0.8 }}
                />
              </div>
              <span className="w-8 text-right text-nyanza/50">{pct}%</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
