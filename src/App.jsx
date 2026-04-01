import { useState, useEffect } from 'react'
import VideoStream from './components/VideoStream'
import EmotionDisplay from './components/EmotionDisplay'
import EmotionHistory from './components/EmotionHistory'
import FaceShapePanel from './components/FaceShapePanel'
import ErrorBanner from './components/ErrorBanner'
import { useFaceDetection } from './hooks/useFaceDetection'

const MAX_HISTORY = 50

export default function App() {
  const [cameraError, setCameraError] = useState(null)
  const [cameraReady, setCameraReady] = useState(false)
  const [history, setHistory] = useState([])
  const [activeTab, setActiveTab] = useState('emotion') // 'emotion' | 'face' | 'history'

  const {
    videoRef,
    canvasRef,
    modelsLoaded,
    detectionResult,
    error: modelError,
    isDetecting,
    startDetection,
    stopDetection,
  } = useFaceDetection()

  useEffect(() => {
    if (!detectionResult || detectionResult.noFace) return
    const { dominantEmotion, dominantScore } = detectionResult
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    setHistory(prev => {
      const last = prev[prev.length - 1]
      if (last && last.emotion === dominantEmotion) return prev
      const next = [...prev, { emotion: dominantEmotion, score: dominantScore, time }]
      return next.length > MAX_HISTORY ? next.slice(-MAX_HISTORY) : next
    })
  }, [detectionResult?.dominantEmotion])

  const anyError = cameraError || modelError

  const tabs = [
    { id: 'emotion', label: '😄 Emotion' },
    { id: 'face',    label: '👤 Face Shape' },
    { id: 'history', label: '📋 History' },
  ]

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-nyanza p-4 md:p-8">
      {/* Header */}
      <header className="text-center mb-8">
        <h1 className="text-3xl font-bold text-reseda-light tracking-tight">
          🧠 AI Face Expression Recognition
        </h1>
        <p className="text-nyanza/50 text-sm mt-1">
          Real-time emotion detection · Face shape analysis · Style recommendations
        </p>
      </header>

      <ErrorBanner message={anyError} />

      <div className="mt-4 flex flex-col lg:flex-row gap-6 max-w-5xl mx-auto">
        {/* Left: Video */}
        <div className="flex flex-col gap-4 flex-1">
          <VideoStream
            videoRef={videoRef}
            canvasRef={canvasRef}
            onStreamReady={() => setCameraReady(true)}
            onError={setCameraError}
          />

          {/* Controls */}
          <div className="flex items-center gap-3">
            {!isDetecting ? (
              <button
                onClick={startDetection}
                disabled={!cameraReady || !modelsLoaded || !!cameraError}
                className="flex-1 py-2.5 rounded-xl font-semibold text-sm bg-reseda hover:bg-reseda-light disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-nyanza"
              >
                {!modelsLoaded ? '⏳ Loading Models...' : '▶ Start Detection'}
              </button>
            ) : (
              <button
                onClick={stopDetection}
                className="flex-1 py-2.5 rounded-xl font-semibold text-sm bg-red-800/60 hover:bg-red-700/60 transition-colors text-nyanza"
              >
                ⏹ Stop Detection
              </button>
            )}

            {isDetecting && (
              <div className="flex items-center gap-1.5 text-xs text-nyanza/60">
                <span className="w-2 h-2 rounded-full bg-reseda-light live-dot inline-block" />
                LIVE
              </div>
            )}

            {history.length > 0 && (
              <button
                onClick={() => setHistory([])}
                className="text-xs text-nyanza/30 hover:text-nyanza/60 transition-colors px-2"
              >
                Clear
              </button>
            )}
          </div>

          {!modelsLoaded && !modelError && (
            <div className="text-xs text-nyanza/40 text-center animate-pulse">⏳ Loading AI models...</div>
          )}
          {modelsLoaded && !isDetecting && cameraReady && (
            <div className="text-xs text-reseda-light/60 text-center">✓ Models ready — press Start Detection</div>
          )}
        </div>

        {/* Right: Tabbed panel */}
        <div className="flex flex-col gap-0 w-full lg:w-80">
          {/* Tabs */}
          <div className="flex rounded-t-2xl overflow-hidden border border-reseda/30 border-b-0">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-2.5 text-xs font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-reseda/30 text-nyanza'
                    : 'bg-[#111] text-nyanza/40 hover:text-nyanza/60'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Panel content */}
          <div className="rounded-b-2xl border border-reseda/30 bg-[#111] p-4 min-h-[300px]">
            {activeTab === 'emotion' && (
              <EmotionDisplay detectionResult={detectionResult} isDetecting={isDetecting} />
            )}
            {activeTab === 'face' && (
              <FaceShapePanel faceShape={detectionResult?.faceShape ?? null} />
            )}
            {activeTab === 'history' && (
              <>
                <div className="text-xs text-nyanza/40 uppercase tracking-widest mb-3">
                  Detection History
                  {history.length > 0 && <span className="ml-2 text-reseda-light">{history.length}</span>}
                </div>
                <EmotionHistory history={history} />
              </>
            )}
          </div>
        </div>
      </div>

      <footer className="text-center text-nyanza/20 text-xs mt-10">
        Runs entirely in your browser — no data is sent to any server
      </footer>
    </div>
  )
}
