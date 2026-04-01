export const EMOTION_CONFIG = {
  happy:     { emoji: '😄', color: '#FFD700', label: 'Happy' },
  sad:       { emoji: '😢', color: '#6495ED', label: 'Sad' },
  angry:     { emoji: '😠', color: '#FF4500', label: 'Angry' },
  surprised: { emoji: '😲', color: '#FF69B4', label: 'Surprised' },
  neutral:   { emoji: '😐', color: '#8A9E78', label: 'Neutral' },
  fearful:   { emoji: '😨', color: '#9370DB', label: 'Fearful' },
  disgusted: { emoji: '🤢', color: '#32CD32', label: 'Disgusted' },
}

/**
 * Returns the dominant emotion from face-api.js expressions object
 * @param {Object} expressions - { happy: 0.9, sad: 0.01, ... }
 * @returns {{ emotion: string, score: number }}
 */
export function getDominantEmotion(expressions) {
  const entries = Object.entries(expressions)
  const [emotion, score] = entries.reduce((a, b) => (b[1] > a[1] ? b : a))
  return { emotion, score }
}

/**
 * Formats confidence score as percentage string
 */
export function formatConfidence(score) {
  return `${Math.round(score * 100)}%`
}

/**
 * Returns sorted emotions array for display
 */
export function getSortedEmotions(expressions) {
  return Object.entries(expressions)
    .map(([emotion, score]) => ({ emotion, score }))
    .sort((a, b) => b.score - a.score)
}

/**
 * Checks if lighting might be poor based on detection score
 */
export function isLowConfidenceDetection(score) {
  return score < 0.5
}
