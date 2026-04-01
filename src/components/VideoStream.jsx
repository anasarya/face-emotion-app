import { useEffect, useState } from 'react'

export default function VideoStream({ videoRef, canvasRef, onStreamReady, onError }) {
  const [streaming, setStreaming] = useState(false)

  useEffect(() => {
    let stream = null

    async function startCamera() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
          audio: false,
        })
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.onloadedmetadata = () => {
            videoRef.current.play()
            setStreaming(true)
            onStreamReady?.()
          }
        }
      } catch (err) {
        const msg =
          err.name === 'NotAllowedError'
            ? 'Camera permission denied. Please allow camera access and refresh.'
            : err.name === 'NotFoundError'
            ? 'No camera found on this device.'
            : `Camera error: ${err.message}`
        onError?.(msg)
      }
    }

    startCamera()

    return () => {
      stream?.getTracks().forEach(t => t.stop())
      setStreaming(false)
    }
  }, [])

  return (
    <div className="relative rounded-2xl overflow-hidden border-2 border-reseda/40 shadow-2xl bg-black">
      <video
        ref={videoRef}
        className="block w-full max-w-[640px]"
        muted
        playsInline
        style={{ transform: 'scaleX(-1)' }}
      />
      <canvas
        ref={canvasRef}
        className="absolute top-0 left-0 w-full h-full pointer-events-none"
        style={{ transform: 'scaleX(-1)' }}
      />
      {!streaming && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 min-h-[300px]">
          <div className="text-nyanza/60 text-sm flex flex-col items-center gap-2">
            <span className="text-3xl">📷</span>
            <span>Starting camera...</span>
          </div>
        </div>
      )}
    </div>
  )
}
