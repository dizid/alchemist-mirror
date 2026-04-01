<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { useScalePhysics } from '../composables/useScalePhysics'

// ─── Props ────────────────────────────────────────────────────────────────────

const props = defineProps<{
  /** 0–1: how much the scale is pre-tilted toward King (corruption) */
  corruption: number
}>()

// ─── Emits ───────────────────────────────────────────────────────────────────

const emit = defineEmits<{
  crack: []
}>()

// ─── Physics ─────────────────────────────────────────────────────────────────

const physics = useScalePhysics({
  stiffness: 8,
  damping: 3,
  maxAngle: Math.PI / 4,
  onCrack: () => emit('crack'),
})

// ─── Exposed API (called by parent game loop) ─────────────────────────────────

defineExpose({
  applyImpulse: (weight: number) => physics.applyImpulse(weight),
  getResult: () => physics.getResult(),
  start: () => physics.start(props.corruption),
  stop: () => physics.stop(),
})

// ─── Derived display values ───────────────────────────────────────────────────

/** Beam rotation in degrees — capped at ±45° by physics */
const beamDeg = computed(() => {
  const radians = physics.state.value.angle
  return (radians * 180) / Math.PI
})

/** 0-1 score of how far off balance */
const score = computed(() => physics.balanceScore.value)

/** Needle angle: spans ±60° across the arc indicator */
const needleDeg = computed(() => beamDeg.value * (60 / 45))

/**
 * Pan offsets: each pan drops on the heavy side.
 * King pan (left) drops when angle > 0, rises when angle < 0.
 * Queen pan (right) is the mirror.
 */
const kingPanOffsetY = computed(() => {
  const tilt = physics.state.value.angle
  // Pan arm length in SVG units (~80px half-beam) projected: sin(angle) * arm
  return Math.sin(tilt) * 40
})
const queenPanOffsetY = computed(() => -kingPanOffsetY.value)

/** Beam glow color based on tilt direction */
const beamColor = computed(() => {
  const angle = physics.state.value.angle
  const threshold = 0.08 // ~5 degrees — ignore micro wobble

  if (Math.abs(angle) < threshold) return '#ffffff' // balanced — white
  if (angle > 0) return '#d4af37'  // King heavy — gold
  return '#8ba8b8'                  // Queen heavy — silver
})

/** Outer glow intensity based on imbalance */
const glowOpacity = computed(() => Math.min(1, score.value * 1.4))

/** Pan fill colors */
const kingPanColor = computed(() => {
  const a = physics.state.value.angle
  return a > 0.08 ? '#d4af37' : 'rgba(212,175,55,0.25)'
})
const queenPanColor = computed(() => {
  const a = physics.state.value.angle
  return a < -0.08 ? '#8ba8b8' : 'rgba(139,168,184,0.25)'
})

// ─── Lifecycle ────────────────────────────────────────────────────────────────

onMounted(() => {
  // Auto-start when mounted so the scale is alive immediately
  physics.start(props.corruption)
})

onUnmounted(() => {
  physics.stop()
})
</script>

<template>
  <!--
    AlchemicalScale — the heart of the game.
    SVG viewBox: 320 × 320. The scale is centered at (160, 200).
    Beam pivot at (160, 145). Pans hang 80px to each side.
  -->
  <div
    class="scale-wrapper"
    role="img"
    aria-label="Alchemical balance scale"
  >
    <!-- Outer glow overlay — intensifies as scale tips -->
    <div
      class="glow-overlay"
      :style="{
        background: `radial-gradient(ellipse 60% 40% at 50% 60%, ${beamColor}22 0%, transparent 70%)`,
        opacity: glowOpacity,
      }"
    />

    <svg
      viewBox="0 0 320 320"
      xmlns="http://www.w3.org/2000/svg"
      class="scale-svg"
      aria-hidden="true"
    >
      <defs>
        <!-- Gold pan gradient -->
        <radialGradient id="kingPanGrad" cx="50%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#f5d76e" stop-opacity="0.9" />
          <stop offset="100%" stop-color="#8a6d00" stop-opacity="0.8" />
        </radialGradient>

        <!-- Silver pan gradient -->
        <radialGradient id="queenPanGrad" cx="50%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#c8dde8" stop-opacity="0.9" />
          <stop offset="100%" stop-color="#3a5a6a" stop-opacity="0.8" />
        </radialGradient>

        <!-- Fulcrum gradient -->
        <linearGradient id="fulcrumGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#5a4a30" />
          <stop offset="50%" stop-color="#8a7040" />
          <stop offset="100%" stop-color="#3a2a10" />
        </linearGradient>

        <!-- Beam glow filter -->
        <filter id="beamGlow" x="-30%" y="-100%" width="160%" height="300%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <!-- Pan shadow filter -->
        <filter id="panShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity="0.5" />
        </filter>
      </defs>

      <!-- ── Balance arc indicator (top) ──────────────────────────────── -->
      <!-- Background arc track -->
      <path
        d="M 110 60 A 60 60 0 0 1 210 60"
        fill="none"
        stroke="#3a3a3a"
        stroke-width="4"
        stroke-linecap="round"
      />
      <!-- Active arc fill (shows degree of imbalance, color-coded) -->
      <path
        d="M 110 60 A 60 60 0 0 1 210 60"
        fill="none"
        :stroke="beamColor"
        stroke-width="4"
        stroke-linecap="round"
        :style="{
          opacity: 0.25 + score * 0.75,
          filter: `drop-shadow(0 0 4px ${beamColor}88)`,
        }"
      />

      <!-- Tick marks on the arc -->
      <line x1="110" y1="60" x2="115" y2="63" stroke="#6a6a6a" stroke-width="1.5" />
      <line x1="160" y1="0"  x2="160" y2="6"  stroke="#6a6a6a" stroke-width="1.5" transform="rotate(0,  160, 60)" />
      <line x1="210" y1="60" x2="205" y2="63" stroke="#6a6a6a" stroke-width="1.5" />
      <!-- Center tick (balanced) -->
      <line x1="160" y1="18" x2="160" y2="27" stroke="#8a8a8a" stroke-width="2" />

      <!-- Balance needle — pivots at center of arc -->
      <g :style="{ transform: `rotate(${needleDeg}deg)`, transformOrigin: '160px 60px', transition: 'transform 0.05s linear' }">
        <line
          x1="160" y1="60"
          x2="160" y2="22"
          :stroke="beamColor"
          stroke-width="2.5"
          stroke-linecap="round"
          :style="{ filter: `drop-shadow(0 0 3px ${beamColor})` }"
        />
        <!-- Needle tip diamond -->
        <polygon
          points="160,17 163,23 160,26 157,23"
          :fill="beamColor"
          :style="{ filter: `drop-shadow(0 0 3px ${beamColor})` }"
        />
      </g>

      <!-- Needle pivot dot -->
      <circle cx="160" cy="60" r="4" fill="#8a7040" stroke="#d4af37" stroke-width="1" />

      <!-- ── Fulcrum column ─────────────────────────────────────────────── -->
      <!-- Top ornament -->
      <polygon points="160,85 166,95 154,95" fill="url(#fulcrumGrad)" />
      <!-- Column shaft -->
      <rect
        x="154" y="94"
        width="12" height="130"
        fill="url(#fulcrumGrad)"
        rx="2"
      />
      <!-- Base platform -->
      <rect
        x="138" y="224"
        width="44" height="10"
        fill="url(#fulcrumGrad)"
        rx="3"
      />
      <!-- Base feet -->
      <rect x="130" y="232" width="60" height="8" fill="url(#fulcrumGrad)" rx="4" />

      <!-- Alchemical symbol on fulcrum -->
      <text
        x="160" y="170"
        text-anchor="middle"
        dominant-baseline="middle"
        font-size="14"
        fill="#d4af3788"
        font-family="serif"
      >⚖</text>

      <!-- ── Rotating beam group ────────────────────────────────────────── -->
      <g
        :style="{
          transform: `rotate(${beamDeg}deg)`,
          transformOrigin: '160px 145px',
          transition: 'transform 0.05s linear',
        }"
      >
        <!-- Beam shadow for depth -->
        <line
          x1="50" y1="148"
          x2="270" y2="148"
          stroke="#00000044"
          stroke-width="12"
          stroke-linecap="round"
          filter="url(#beamGlow)"
        />
        <!-- Main beam -->
        <line
          x1="50" y1="145"
          x2="270" y2="145"
          :stroke="beamColor"
          stroke-width="8"
          stroke-linecap="round"
          filter="url(#beamGlow)"
          :style="{
            filter: `drop-shadow(0 0 ${4 + score * 8}px ${beamColor})`,
            transition: 'stroke 0.3s ease',
          }"
        />
        <!-- Beam pivot accent ring -->
        <circle cx="160" cy="145" r="8" fill="#1a1a1a" stroke="#d4af37" stroke-width="2" />
        <circle cx="160" cy="145" r="3" fill="#d4af37" />

        <!-- ── King pan (left, gold) ─── -->
        <!-- Pan chain — left -->
        <line x1="75"  y1="145" x2="75"  y2="157" stroke="#8a7040" stroke-width="1.5" stroke-dasharray="3,2" />

        <g
          :style="{
            transform: `translateY(${kingPanOffsetY}px)`,
            transition: 'transform 0.05s linear',
          }"
        >
          <!-- Chain attachment -->
          <line x1="55"  y1="157" x2="75"  y2="157" stroke="#8a7040" stroke-width="1.5" />
          <line x1="75"  y1="157" x2="95"  y2="157" stroke="#8a7040" stroke-width="1.5" />
          <!-- Pan bowl -->
          <ellipse
            cx="75" cy="165"
            rx="28" ry="6"
            :fill="kingPanColor"
            stroke="#d4af37"
            stroke-width="1.5"
            filter="url(#panShadow)"
            :style="{ transition: 'fill 0.4s ease' }"
          />
          <!-- Pan rim highlight -->
          <ellipse
            cx="75" cy="162"
            rx="25" ry="4"
            fill="none"
            stroke="#f5d76e"
            stroke-width="0.8"
            stroke-opacity="0.5"
          />
          <!-- King crown label -->
          <text
            x="75" y="160"
            text-anchor="middle"
            dominant-baseline="middle"
            font-size="11"
            fill="#d4af37"
          >♛</text>
        </g>

        <!-- ── Queen pan (right, silver) ─── -->
        <!-- Pan chain — right -->
        <line x1="245" y1="145" x2="245" y2="157" stroke="#5a7a8a" stroke-width="1.5" stroke-dasharray="3,2" />

        <g
          :style="{
            transform: `translateY(${queenPanOffsetY}px)`,
            transition: 'transform 0.05s linear',
          }"
        >
          <!-- Chain attachment -->
          <line x1="225" y1="157" x2="245" y2="157" stroke="#5a7a8a" stroke-width="1.5" />
          <line x1="245" y1="157" x2="265" y2="157" stroke="#5a7a8a" stroke-width="1.5" />
          <!-- Pan bowl -->
          <ellipse
            cx="245" cy="165"
            rx="28" ry="6"
            :fill="queenPanColor"
            stroke="#8ba8b8"
            stroke-width="1.5"
            filter="url(#panShadow)"
            :style="{ transition: 'fill 0.4s ease' }"
          />
          <!-- Pan rim highlight -->
          <ellipse
            cx="245" cy="162"
            rx="25" ry="4"
            fill="none"
            stroke="#c8dde8"
            stroke-width="0.8"
            stroke-opacity="0.5"
          />
          <!-- Queen crown label -->
          <text
            x="245" y="160"
            text-anchor="middle"
            dominant-baseline="middle"
            font-size="11"
            fill="#8ba8b8"
          >♛</text>
        </g>
      </g>
      <!-- End beam group -->

      <!-- ── King / Queen labels ──────────────────────────────────────── -->
      <text
        x="75" y="210"
        text-anchor="middle"
        dominant-baseline="middle"
        font-size="10"
        letter-spacing="1"
        :fill="physics.state.value.angle > 0.08 ? '#d4af37' : '#6a6a6a'"
        font-family="Georgia, serif"
        :style="{ transition: 'fill 0.3s ease' }"
      >KING</text>

      <text
        x="245" y="210"
        text-anchor="middle"
        dominant-baseline="middle"
        font-size="10"
        letter-spacing="1"
        :fill="physics.state.value.angle < -0.08 ? '#8ba8b8' : '#6a6a6a'"
        font-family="Georgia, serif"
        :style="{ transition: 'fill 0.3s ease' }"
      >QUEEN</text>
    </svg>

    <!-- ── Balance score text indicator ──────────────────────────────────── -->
    <div class="balance-label">
      <span
        :style="{
          color: beamColor,
          textShadow: `0 0 8px ${beamColor}88`,
          transition: 'color 0.3s ease, text-shadow 0.3s ease',
        }"
      >
        {{ score < 0.15 ? 'BALANCED' : score < 0.35 ? 'WAVERING' : score < 0.6 ? 'UNSTEADY' : 'CRITICAL' }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.scale-wrapper {
  position: relative;
  width: 100%;
  max-width: 320px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.glow-overlay {
  position: absolute;
  inset: 0;
  pointer-events: none;
  border-radius: 50%;
  transition: opacity 0.4s ease;
}

.scale-svg {
  width: 100%;
  height: auto;
  display: block;
}

.balance-label {
  margin-top: -8px;
  font-family: var(--font-narrative);
  font-size: 0.75rem;
  letter-spacing: 0.2em;
  text-align: center;
  height: 20px;
}
</style>
