import { useEffect, useRef, useState, useCallback } from 'react'
import * as faceapi from 'face-api.js'
import { getDominantEmotion, isLowConfidenceDetection, EMOTION_CONFIG } from '../utils/emotionUtils'
import { analyzeFaceShape, getSmoothedShape } from '../utils/faceShapeUtils'

const MODEL_URL = '/models'
const DETECTION_INTERVAL_MS = 250

export function useFaceDetection() {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const [modelsLoaded, setModelsLoaded] = useState(false)
  const [detectionResult, setDetectionResult] = useState(null)
  const [error, setError] = useState(null)
  const [isDetecting, setIsDetecting] = useState(false)
  const intervalRef = useRef(null)
  const isDetectingRef = useRef(false)

  useEffect(() => {
    async function loadModels() {
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
          // Use full 68-point model for accurate face shape analysis
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        ])
        setModelsLoaded(true)
      } catch (err) {
        setError('Failed to load AI models. Please refresh the page.')
        console.error('Model load error:', err)
      }
    }
    loadModels()
  }, [])

  const detect = useCallback(async () => {
    if (!isDetectingRef.current) return
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas || video.readyState < 2) return

    try {
      const detection = await faceapi
        .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ scoreThreshold: 0.4 }))
        .withFaceLandmarks()       // full 68-point landmarks
        .withFaceExpressions()

      const ctx = canvas.getContext('2d')
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      if (!detection) {
        setDetectionResult(prev => (prev ? { ...prev, noFace: true } : null))
        return
      }

      const { x, y, width, height } = detection.detection.box
      const score = detection.detection.score
      const { emotion, score: emotionScore } = getDominantEmotion(detection.expressions)
      const config = EMOTION_CONFIG[emotion] || { emoji: '', color: '#6B7C5C', label: emotion }

      // Analyze face shape from landmarks with smoothing
      const landmarkPoints = detection.landmarks.positions
      const rawShape = analyzeFaceShape(landmarkPoints)
      const faceShapeResult = getSmoothedShape(rawShape)

      // Draw bounding box
      ctx.strokeStyle = config.color
      ctx.lineWidth = 2.5
      ctx.strokeRect(x, y, width, height)

      // Emotion label above box
      ctx.fillStyle = config.color
      ctx.font = 'bold 14px Segoe UI, sans-serif'
      ctx.fillText(`${config.emoji} ${config.label}`, x + 2, y > 22 ? y - 8 : y + 20)

      // Draw landmark dots (subtle)
      ctx.fillStyle = 'rgba(139, 158, 120, 0.5)'
      landmarkPoints.forEach(pt => {
        ctx.beginPath()
        ctx.arc(pt.x, pt.y, 1.5, 0, 2 * Math.PI)
        ctx.fill()
      })

      setDetectionResult({
        expressions: detection.expressions,
        dominantEmotion: emotion,
        dominantScore: emotionScore,
        detectionScore: score,
        lowConfidence: isLowConfidenceDetection(score),
        noFace: false,
        box: { x, y, width, height },
        faceShape: faceShapeResult,
      })
    } catch (err) {
      console.error('Detection error:', err)
    }
  }, [])

  const startDetection = useCallback(() => {
    if (intervalRef.current) return
    isDetectingRef.current = true
    setIsDetecting(true)
    intervalRef.current = setInterval(detect, DETECTION_INTERVAL_MS)
  }, [detect])

  const stopDetection = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    isDetectingRef.current = false
    setIsDetecting(false)
    setDetectionResult(null)
    const canvas = canvasRef.current
    if (canvas) {
      const ctx = canvas.getContext('2d')
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
  }, [])

  useEffect(() => () => stopDetection(), [stopDetection])

  return { videoRef, canvasRef, modelsLoaded, detectionResult, error, isDetecting, startDetection, stopDetection }
}
