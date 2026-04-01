import { FACE_SHAPES } from '../utils/faceShapeUtils'

export default function FaceShapePanel({ faceShape }) {
  if (!faceShape) {
    return (
      <div className="text-nyanza/30 text-xs text-center py-6 flex flex-col items-center gap-2">
        <span className="text-3xl">👤</span>
        <span>Face shape will appear after detection starts</span>
      </div>
    )
  }

  const { shape, measurements, scores } = faceShape
  const info = FACE_SHAPES[shape] || FACE_SHAPES.oval

  // Sort scores for confidence display
  const sortedScores = scores
    ? Object.entries(scores).sort((a, b) => b[1] - a[1])
    : []
  const maxScore = sortedScores[0]?.[1] || 1

  return (
    <div className="flex flex-col gap-4">
      {/* Shape header */}
      <div
        className="flex items-center gap-3 p-3 rounded-xl border"
        style={{ borderColor: info.color + '50', backgroundColor: info.color + '12' }}
      >
        <span className="text-5xl">{info.emoji}</span>
        <div>
          <div className="font-bold text-xl" style={{ color: info.color }}>
            {info.label} Face
          </div>
          <div className="text-nyanza/50 text-xs mt-0.5 leading-relaxed">{info.description}</div>
        </div>
      </div>

      {/* Shape confidence scores */}
      {sortedScores.length > 0 && (
        <div className="bg-black/20 rounded-xl p-3 border border-reseda/10">
          <div className="text-xs text-nyanza/40 font-semibold mb-2">📊 Shape Match Scores</div>
          <div className="flex flex-col gap-1">
            {sortedScores.map(([s, score]) => {
              const cfg = FACE_SHAPES[s]
              const pct = Math.round((score / maxScore) * 100)
              return (
                <div key={s} className="flex items-center gap-2 text-xs">
                  <span className="w-4 text-center">{cfg?.emoji}</span>
                  <span className="w-16 text-nyanza/50">{cfg?.label}</span>
                  <div className="flex-1 h-1.5 bg-black/40 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: cfg?.color || '#6B7C5C',
                        opacity: s === shape ? 1 : 0.4,
                      }}
                    />
                  </div>
                  <span className="w-6 text-right text-nyanza/40">{score}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Modeling tip */}
      <div className="bg-black/30 border border-reseda/20 rounded-xl p-3">
        <div className="text-xs text-reseda-light font-semibold mb-1">🎬 Modeling Potential</div>
        <div className="text-nyanza/70 text-xs leading-relaxed">{info.modelingTip}</div>
      </div>

      {/* Hairstyles */}
      <div className="bg-black/20 rounded-xl p-3 border border-reseda/10">
        <div className="text-xs text-nyanza/50 font-semibold mb-2">💇 Best Hairstyles</div>
        <div className="flex flex-wrap gap-1.5">
          {info.hairstyles.map((h, i) => (
            <span
              key={i}
              className="text-xs px-2 py-0.5 rounded-full border"
              style={{ borderColor: info.color + '60', color: info.color, backgroundColor: info.color + '15' }}
            >
              {h}
            </span>
          ))}
        </div>
      </div>

      {/* Beard styles */}
      <div className="bg-black/20 rounded-xl p-3 border border-reseda/10">
        <div className="text-xs text-nyanza/50 font-semibold mb-2">🧔 Best Beard Styles</div>
        <div className="flex flex-wrap gap-1.5">
          {info.beardStyles.map((b, i) => (
            <span
              key={i}
              className="text-xs px-2 py-0.5 rounded-full border border-reseda/30 text-nyanza/60"
            >
              {b}
            </span>
          ))}
        </div>
      </div>

      {/* Raw measurements */}
      <details className="text-xs text-nyanza/30 cursor-pointer">
        <summary className="hover:text-nyanza/50 transition-colors select-none">📐 Raw measurements</summary>
        <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 pl-2">
          {Object.entries(measurements).map(([k, v]) => (
            <><span key={k + 'k'} className="text-nyanza/30">{k}:</span>
            <span key={k + 'v'} className="text-nyanza/50">{v}</span></>
          ))}
        </div>
      </details>
    </div>
  )
}
