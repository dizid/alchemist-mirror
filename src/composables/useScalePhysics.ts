import { ref, onUnmounted } from 'vue'
import type { ScaleState } from '../types/game'

/** Spring-damper physics for the alchemical scale */
export function useScalePhysics(options: {
  /** Spring stiffness — higher = snappier return to center */
  stiffness?: number
  /** Damping — higher = less oscillation */
  damping?: number
  /** Max angle in radians before mirror cracks */
  maxAngle?: number
  /** Called when scale hits the edge */
  onCrack?: () => void
}) {
  const {
    stiffness = 8,
    damping = 3,
    maxAngle = Math.PI / 4, // 45 degrees
    onCrack,
  } = options

  const state = ref<ScaleState>({
    angle: 0,
    velocity: 0,
    restOffset: 0,
  })

  /** Balance score: 0 = perfect center, 1 = at the edge */
  const balanceScore = ref(0)

  let animFrameId: number | null = null
  let lastTime = 0
  let running = false

  function tick(now: number) {
    if (!running) return

    const dt = Math.min((now - lastTime) / 1000, 0.05) // Cap delta to prevent explosions
    lastTime = now

    const s = state.value
    const displacement = s.angle - s.restOffset

    // Spring force toward rest position + damping
    const springForce = -stiffness * displacement
    const dampingForce = -damping * s.velocity
    const acceleration = springForce + dampingForce

    s.velocity += acceleration * dt
    s.angle += s.velocity * dt

    // Update balance score (0-1 range)
    balanceScore.value = Math.min(1, Math.abs(s.angle) / maxAngle)

    // Check for mirror crack
    if (Math.abs(s.angle) >= maxAngle) {
      // Clamp and bounce
      s.angle = Math.sign(s.angle) * maxAngle * 0.85
      s.velocity = -s.velocity * 0.3
      onCrack?.()
    }

    animFrameId = requestAnimationFrame(tick)
  }

  function start(corruption: number = 0) {
    state.value.angle = corruption * maxAngle * 0.5 // Corruption offsets the starting angle
    state.value.velocity = 0
    state.value.restOffset = corruption * maxAngle * 0.3 // Corruption pulls the rest position
    running = true
    lastTime = performance.now()
    animFrameId = requestAnimationFrame(tick)
  }

  function stop() {
    running = false
    if (animFrameId !== null) {
      cancelAnimationFrame(animFrameId)
      animFrameId = null
    }
  }

  /** Apply an impulse force (from playing a card). Positive = King side, Negative = Queen side */
  function applyImpulse(weight: number) {
    // Scale the weight to a reasonable angular impulse
    const impulse = weight * 0.25
    state.value.velocity += impulse
  }

  /** Get the final balance result based on current angle */
  function getResult(): 'gold' | 'silver' | 'copper' | 'lead' {
    const score = balanceScore.value
    if (score < 0.15) return 'gold'
    if (score < 0.35) return 'silver'
    if (score < 0.6) return 'copper'
    return 'lead'
  }

  onUnmounted(stop)

  return {
    state,
    balanceScore,
    start,
    stop,
    applyImpulse,
    getResult,
  }
}
