/**
 * Face shape analysis from 68 facial landmarks
 * Uses a scoring system across multiple measurements for accuracy
 *
 * Landmark map (68 points):
 *  0-16  : jaw contour
 *  17-21 : left eyebrow
 *  22-26 : right eyebrow
 *  27-35 : nose
 *  36-41 : left eye
 *  42-47 : right eye
 *  48-67 : mouth
 */

export const FACE_SHAPES = {
  oval: {
    label: 'Oval',
    emoji: '🥚',
    description: 'Balanced proportions, slightly wider cheekbones, forehead slightly wider than jaw.',
    modelingTip: 'Ideal for modeling — most versatile face shape. Suits almost all styles.',
    hairstyles: ['Side-swept', 'Textured crop', 'Slick back', 'Quiff', 'Undercut'],
    beardStyles: ['Short boxed beard', 'Stubble', 'Full beard', 'Goatee'],
    color: '#8A9E78',
  },
  round: {
    label: 'Round',
    emoji: '⭕',
    description: 'Similar width and length, soft jawline, full cheeks.',
    modelingTip: 'Great for commercial and lifestyle modeling. Friendly, approachable look.',
    hairstyles: ['High fade with volume on top', 'Pompadour', 'Faux hawk', 'Textured quiff'],
    beardStyles: ['Extended goatee', 'Chin strap', 'Short goatee — adds length'],
    color: '#6495ED',
  },
  square: {
    label: 'Square',
    emoji: '⬛',
    description: 'Strong angular jawline, broad forehead, similar width throughout.',
    modelingTip: 'Highly sought after in fashion & editorial modeling. Strong masculine look.',
    hairstyles: ['Crew cut', 'Ivy league', 'Side part', 'Textured fringe'],
    beardStyles: ['Light stubble', 'Short beard — softens jaw', 'Circle beard'],
    color: '#FF8C00',
  },
  heart: {
    label: 'Heart',
    emoji: '❤️',
    description: 'Wide forehead, prominent cheekbones, narrow pointed chin.',
    modelingTip: 'Very photogenic — popular in high fashion. Unique and striking look.',
    hairstyles: ['Side part', 'Curtains / middle part', 'Textured layers', 'Messy crop'],
    beardStyles: ['Full beard — balances narrow chin', 'Stubble', 'Mutton chops'],
    color: '#FF69B4',
  },
  oblong: {
    label: 'Oblong',
    emoji: '📏',
    description: 'Face is noticeably longer than wide, straight cheeks, elongated look.',
    modelingTip: 'Works well in editorial and print modeling. Distinguished, refined look.',
    hairstyles: ['Textured crop', 'Fringe / bangs', 'Waves', 'Medium length styles'],
    beardStyles: ['Full beard — adds width', 'Mutton chops', 'Avoid goatee (adds length)'],
    color: '#9370DB',
  },
  diamond: {
    label: 'Diamond',
    emoji: '💎',
    description: 'Narrow forehead and jaw, wide prominent cheekbones — rarest shape.',
    modelingTip: 'Extremely rare and striking — highly valued in high fashion modeling.',
    hairstyles: ['Volume at forehead', 'Side swept', 'Textured top', 'Pompadour'],
    beardStyles: ['Full beard — widens jaw', 'Short boxed beard', 'Light stubble'],
    color: '#FFD700',
  },
}

function dist(p1, p2) {
  return Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2)
}

function midpoint(p1, p2) {
  return { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 }
}

/**
 * Scoring-based face shape classifier.
 * Each shape gets a score based on how well the ratios match.
 * Returns the shape with the highest score.
 */
export function analyzeFaceShape(landmarks) {
  if (!landmarks || landmarks.length < 68) return null

  const pts = landmarks

  // ── Core measurements ──────────────────────────────────────────
  // Jaw width: outermost jaw points
  const jawWidth = dist(pts[0], pts[16])

  // Cheekbone width: pts 2–14 area (wider than jaw line)
  const cheekWidth = dist(pts[2], pts[14])

  // Forehead width: outer brow corners (17 & 26)
  const foreheadWidth = dist(pts[17], pts[26])

  // Face height: chin tip (8) → top of nose bridge (27) extended to forehead
  // Use eyebrow midpoints as forehead proxy
  const leftBrowMid  = midpoint(pts[17], pts[21])
  const rightBrowMid = midpoint(pts[22], pts[26])
  const browMid      = midpoint(leftBrowMid, rightBrowMid)
  const faceHeight   = dist(pts[8], browMid)

  // Jaw sharpness: how angular the jaw is
  // Compare jaw corner distance to chin vs cheek width
  const leftJawCorner  = pts[4]
  const rightJawCorner = pts[12]
  const jawCornerWidth = dist(leftJawCorner, rightJawCorner)

  // Chin width: pts 6–10
  const chinWidth = dist(pts[6], pts[10])

  // ── Ratios ─────────────────────────────────────────────────────
  const faceRatio        = faceHeight / cheekWidth        // > 1 = long, < 1 = wide
  const jawToCheek       = jawWidth   / cheekWidth        // high = square/round
  const foreheadToCheek  = foreheadWidth / cheekWidth     // high = heart, low = diamond
  const chinToCheek      = chinWidth  / cheekWidth        // low = heart/diamond
  const jawCornerToCheek = jawCornerWidth / cheekWidth    // high = square

  // ── Score each shape ───────────────────────────────────────────
  const scores = {
    oval:    0,
    round:   0,
    square:  0,
    heart:   0,
    oblong:  0,
    diamond: 0,
  }

  // OVAL: faceRatio ~1.3–1.5, cheek widest, jaw slightly narrower than forehead
  if (faceRatio > 1.2 && faceRatio < 1.6)          scores.oval    += 3
  if (foreheadToCheek > 0.85 && foreheadToCheek < 1.05) scores.oval += 2
  if (jawToCheek > 0.70 && jawToCheek < 0.90)      scores.oval    += 2
  if (chinToCheek > 0.45 && chinToCheek < 0.65)    scores.oval    += 1

  // ROUND: faceRatio ~1.0–1.2, wide cheeks, soft jaw
  if (faceRatio > 0.9 && faceRatio < 1.25)         scores.round   += 3
  if (jawToCheek > 0.80 && jawToCheek < 0.95)      scores.round   += 2
  if (foreheadToCheek > 0.85 && foreheadToCheek < 1.05) scores.round += 1
  if (chinToCheek < 0.55)                           scores.round   += 1

  // SQUARE: faceRatio ~1.0–1.3, jaw nearly as wide as cheeks, angular
  if (faceRatio > 1.0 && faceRatio < 1.35)         scores.square  += 2
  if (jawToCheek > 0.88)                            scores.square  += 3
  if (jawCornerToCheek > 0.82)                      scores.square  += 2
  if (Math.abs(foreheadToCheek - 1.0) < 0.12)      scores.square  += 1

  // HEART: wide forehead, narrow chin, cheeks prominent
  if (foreheadToCheek > 1.0)                        scores.heart   += 3
  if (chinToCheek < 0.50)                           scores.heart   += 3
  if (jawToCheek < 0.80)                            scores.heart   += 1
  if (faceRatio > 1.1)                              scores.heart   += 1

  // OBLONG: faceRatio > 1.5, narrow cheeks relative to height
  if (faceRatio > 1.5)                              scores.oblong  += 4
  if (faceRatio > 1.65)                             scores.oblong  += 2
  if (Math.abs(foreheadToCheek - 1.0) < 0.15)      scores.oblong  += 1
  if (jawToCheek > 0.75 && jawToCheek < 0.92)      scores.oblong  += 1

  // DIAMOND: narrow forehead AND narrow jaw, wide cheeks
  if (foreheadToCheek < 0.88)                       scores.diamond += 3
  if (chinToCheek < 0.50)                           scores.diamond += 2
  if (jawToCheek < 0.78)                            scores.diamond += 2
  if (faceRatio > 1.2)                              scores.diamond += 1

  // Pick highest score
  const shape = Object.entries(scores).reduce((a, b) => b[1] > a[1] ? b : a)[0]

  return {
    shape,
    scores, // expose for debugging
    measurements: {
      jawWidth:       Math.round(jawWidth),
      cheekWidth:     Math.round(cheekWidth),
      foreheadWidth:  Math.round(foreheadWidth),
      faceHeight:     Math.round(faceHeight),
      faceRatio:      faceRatio.toFixed(2),
      jawToCheek:     jawToCheek.toFixed(2),
      foreheadToCheek: foreheadToCheek.toFixed(2),
      chinToCheek:    chinToCheek.toFixed(2),
    },
  }
}

// ── Smoothing buffer ────────────────────────────────────────────
// Keeps last N shape results and returns the most frequent one
// to avoid flickering between shapes
const SMOOTH_WINDOW = 8
const shapeBuffer = []

export function getSmoothedShape(rawResult) {
  if (!rawResult) return null
  shapeBuffer.push(rawResult.shape)
  if (shapeBuffer.length > SMOOTH_WINDOW) shapeBuffer.shift()

  // Majority vote
  const freq = {}
  shapeBuffer.forEach(s => { freq[s] = (freq[s] || 0) + 1 })
  const smoothedShape = Object.entries(freq).reduce((a, b) => b[1] > a[1] ? b : a)[0]

  return { ...rawResult, shape: smoothedShape }
}
