<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/game'
import type { StageResult } from '../types/game'

const emit = defineEmits<{
  'select-stage': [stageNumber: number]
}>()

const store = useGameStore()

// Stage metadata matching stages.ts order
const stageLabels = [
  { name: 'Calcination',   symbol: '🪶' },
  { name: 'Dissolution',   symbol: '🐉' },
  { name: 'Separation',    symbol: '🦅' },
  { name: 'Conjunction',   symbol: '👑' },
  { name: 'Fermentation',  symbol: '🌱' },
  { name: 'Distillation',  symbol: '💧' },
  { name: 'Coagulation',   symbol: '🦄' },
]

// Returns [x, y] for the tip of heptagram point `index` (0–6)
// Placed in a 200×200 viewBox centered at (100,100)
function heptagramTip(index: number, radius = 78): [number, number] {
  const angle = (2 * Math.PI * index) / 7 - Math.PI / 2
  return [
    100 + radius * Math.cos(angle),
    100 + radius * Math.sin(angle),
  ]
}

// Label positions pushed further out from each tip
function labelPos(index: number): [number, number] {
  const angle = (2 * Math.PI * index) / 7 - Math.PI / 2
  const r = 95
  return [
    100 + r * Math.cos(angle),
    100 + r * Math.sin(angle),
  ]
}

// 7-pointed star path — alternating outer tips (r=78) and inner valleys (r=42)
const starPath = computed(() => {
  const outerR = 78
  const innerR = 42
  const totalPoints = 14

  const pts: string[] = []
  for (let i = 0; i < totalPoints; i++) {
    const angle = (2 * Math.PI * i) / totalPoints - Math.PI / 2
    const r = i % 2 === 0 ? outerR : innerR
    const x = (100 + r * Math.cos(angle)).toFixed(2)
    const y = (100 + r * Math.sin(angle)).toFixed(2)
    pts.push(`${i === 0 ? 'M' : 'L'} ${x} ${y}`)
  }
  return pts.join(' ') + ' Z'
})

// Stage state
function getStageState(stageNum: number): 'completed' | 'current' | 'locked' {
  const result = store.state.stageResults[stageNum - 1]
  if (result !== null) return 'completed'
  if (stageNum <= store.state.currentStage) return 'current'
  return 'locked'
}

function getStageResult(stageNum: number): StageResult | null {
  return store.state.stageResults[stageNum - 1]
}

function resultFill(result: StageResult | null, state: 'completed' | 'current' | 'locked'): string {
  if (state === 'locked') return 'rgba(74,74,74,0.35)'
  if (!result) return 'rgba(212,175,55,0.55)'
  const map: Record<StageResult, string> = {
    gold:   '#d4af37',
    silver: '#8ba8b8',
    copper: '#b87333',
    lead:   '#4a4a4a',
  }
  return map[result]
}

function resultGlowColor(result: StageResult | null): string {
  const map: Record<string, string> = {
    gold:   'rgba(212,175,55,0.5)',
    silver: 'rgba(139,168,184,0.5)',
    copper: 'rgba(184,115,51,0.5)',
    lead:   'rgba(74,74,74,0.2)',
  }
  return result ? (map[result] ?? 'rgba(212,175,55,0.3)') : 'rgba(212,175,55,0.3)'
}

// Crack lines on the Rebis center based on cracksRemaining
const crackLines = computed(() => {
  const remaining = store.state.cracksRemaining
  if (remaining >= 3) return []
  if (remaining === 2) return [
    { x1: 97, y1: 89, x2: 103, y2: 111 },
  ]
  if (remaining === 1) return [
    { x1: 97, y1: 89, x2: 103, y2: 111 },
    { x1: 101, y1: 87, x2: 94,  y2: 113 },
  ]
  // 0 = shattered
  return [
    { x1: 96,  y1: 87, x2: 105, y2: 113 },
    { x1: 103, y1: 85, x2: 92,  y2: 115 },
    { x1: 99,  y1: 90, x2: 109, y2: 108 },
    { x1: 91,  y1: 95, x2: 106, y2: 105 },
  ]
})

function handleStageClick(stageNum: number) {
  if (getStageState(stageNum) !== 'locked') {
    emit('select-stage', stageNum)
  }
}
</script>

<template>
  <div class="azoth-map">
    <!-- Top bar: essence counts -->
    <div class="essence-bar">
      <div class="essence-item essence-item--gold">
        <span class="essence-icon">☀</span>
        <span class="essence-value">{{ store.state.essence.gold }}</span>
        <span class="essence-label">Gold</span>
      </div>

      <div class="map-title">The Azoth Map</div>

      <div class="essence-item essence-item--silver">
        <span class="essence-label">Silver</span>
        <span class="essence-value">{{ store.state.essence.silver }}</span>
        <span class="essence-icon">☽</span>
      </div>
    </div>

    <!-- Mirror cracks indicator -->
    <div class="cracks-bar">
      <span class="cracks-label">Mirror</span>
      <span
        v-for="i in 3"
        :key="i"
        class="crack-icon"
        :class="{ 'crack-icon--broken': i > store.state.cracksRemaining }"
      >⬡</span>
    </div>

    <!-- SVG heptagram map -->
    <div class="star-container">
      <svg
        viewBox="-5 -10 210 220"
        class="star-svg"
        xmlns="http://www.w3.org/2000/svg"
      >
        <!-- Decorative outer rings -->
        <circle cx="100" cy="100" r="93" fill="none" stroke="rgba(212,175,55,0.07)" stroke-width="0.5" />
        <circle cx="100" cy="100" r="85" fill="none" stroke="rgba(212,175,55,0.04)" stroke-width="0.5" />

        <!-- Star background -->
        <path
          :d="starPath"
          fill="rgba(212,175,55,0.02)"
          stroke="rgba(212,175,55,0.14)"
          stroke-width="0.6"
          stroke-linejoin="round"
        />

        <!-- Per-stage elements -->
        <g
          v-for="i in 7"
          :key="i"
        >
          <!-- Pulse ring for active/current stage -->
          <circle
            v-if="getStageState(i) === 'current'"
            :cx="heptagramTip(i - 1)[0]"
            :cy="heptagramTip(i - 1)[1]"
            r="10"
            :fill="resultGlowColor(getStageResult(i))"
            class="pulse-ring"
          />

          <!-- Tap/click target (larger invisible area) -->
          <circle
            :cx="heptagramTip(i - 1)[0]"
            :cy="heptagramTip(i - 1)[1]"
            r="12"
            fill="transparent"
            :style="{ cursor: getStageState(i) === 'locked' ? 'default' : 'pointer' }"
            @click="handleStageClick(i)"
          />

          <!-- Stage dot -->
          <circle
            :cx="heptagramTip(i - 1)[0]"
            :cy="heptagramTip(i - 1)[1]"
            r="6.5"
            :fill="resultFill(getStageResult(i), getStageState(i))"
            stroke="rgba(26,26,26,0.5)"
            stroke-width="0.4"
            :class="{
              'dot-breathe': getStageState(i) === 'current',
            }"
            style="pointer-events: none"
          />

          <!-- Stage number -->
          <text
            :x="heptagramTip(i - 1)[0]"
            :y="heptagramTip(i - 1)[1] + 0.5"
            text-anchor="middle"
            dominant-baseline="middle"
            font-size="5"
            fill="#1a1a1a"
            font-weight="700"
            :opacity="getStageState(i) === 'locked' ? 0.3 : 1"
            style="pointer-events: none"
          >{{ i }}</text>

          <!-- Stage name label -->
          <text
            :x="labelPos(i - 1)[0]"
            :y="labelPos(i - 1)[1]"
            text-anchor="middle"
            dominant-baseline="middle"
            font-size="4.2"
            :fill="getStageState(i) === 'locked' ? 'rgba(200,190,170,0.2)' : 'rgba(244,236,216,0.65)'"
            style="pointer-events: none; font-family: var(--font-ui)"
          >{{ stageLabels[i - 1].name }}</text>
        </g>

        <!-- Rebis center circle -->
        <circle
          cx="100"
          cy="100"
          r="17"
          fill="rgba(26,26,26,0.95)"
          stroke="rgba(212,175,55,0.25)"
          stroke-width="0.8"
        />

        <!-- Rebis alchemical symbol -->
        <text
          x="100"
          y="100.8"
          text-anchor="middle"
          dominant-baseline="middle"
          font-size="13"
          fill="rgba(212,175,55,0.75)"
          style="font-family: var(--font-narrative)"
        >☿</text>

        <!-- Mirror crack lines -->
        <line
          v-for="(crack, ci) in crackLines"
          :key="ci"
          :x1="crack.x1"
          :y1="crack.y1"
          :x2="crack.x2"
          :y2="crack.y2"
          stroke="#8b0000"
          stroke-width="0.8"
          opacity="0.85"
        />
      </svg>
    </div>

    <!-- Stage list legend -->
    <div class="stage-legend">
      <div
        v-for="i in 7"
        :key="i"
        class="legend-item"
        :class="{
          'legend-item--locked': getStageState(i) === 'locked',
          'legend-item--current': getStageState(i) === 'current',
        }"
        @click="handleStageClick(i)"
      >
        <span class="legend-symbol">{{ stageLabels[i - 1].symbol }}</span>
        <span class="legend-name">{{ stageLabels[i - 1].name }}</span>
        <span
          v-if="getStageResult(i)"
          class="legend-result"
          :style="{ color: resultFill(getStageResult(i), 'completed') }"
        >{{ getStageResult(i) }}</span>
        <span
          v-else-if="getStageState(i) === 'current'"
          class="legend-result legend-result--ready"
        >ready</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.azoth-map {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  background-color: var(--color-charcoal);
  background-image: radial-gradient(ellipse at 50% 40%, rgba(212, 175, 55, 0.05) 0%, transparent 65%);
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  padding-bottom: calc(1.5rem + var(--spacing-safe-bottom));
}

.essence-bar {
  width: 100%;
  max-width: 420px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.25rem 0.5rem;
}

.map-title {
  font-family: var(--font-narrative);
  font-size: 0.95rem;
  color: var(--color-gold);
  opacity: 0.55;
  letter-spacing: 0.06em;
}

.essence-item {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.essence-icon {
  font-size: 0.95rem;
}

.essence-item--gold .essence-icon,
.essence-item--gold .essence-value { color: var(--color-gold); }
.essence-item--silver .essence-icon,
.essence-item--silver .essence-value { color: var(--color-silver); }

.essence-value {
  font-weight: 700;
  font-size: 1rem;
  font-family: var(--font-ui);
}

.essence-label {
  font-size: 0.68rem;
  color: rgba(244, 236, 216, 0.35);
  font-family: var(--font-ui);
}

.cracks-bar {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  margin-bottom: 0.1rem;
}

.cracks-label {
  font-size: 0.68rem;
  color: rgba(244, 236, 216, 0.3);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-family: var(--font-ui);
}

.crack-icon {
  font-size: 0.85rem;
  color: var(--color-gold);
  opacity: 0.65;
  transition: color 0.4s ease, opacity 0.4s ease;
}

.crack-icon--broken {
  color: var(--color-crimson);
  opacity: 0.45;
}

.star-container {
  width: 100%;
  max-width: 370px;
  padding: 0 0.5rem;
  flex-shrink: 0;
}

.star-svg {
  width: 100%;
  height: auto;
  display: block;
  overflow: visible;
}

/* Animations */
.dot-breathe {
  animation: breathe-dot 3.5s ease-in-out infinite;
}

@keyframes breathe-dot {
  0%, 100% { r: 6.5; }
  50%       { r: 8; }
}

.pulse-ring {
  animation: pulse-ring 3.5s ease-in-out infinite;
  transform-origin: center;
}

@keyframes pulse-ring {
  0%, 100% { opacity: 0.1; r: 9; }
  50%       { opacity: 0.35; r: 13; }
}

/* Stage legend */
.stage-legend {
  width: 100%;
  max-width: 370px;
  padding: 0 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.5rem 0.75rem;
  border-radius: 4px;
  border: 1px solid rgba(212, 175, 55, 0.07);
  background: rgba(255, 255, 255, 0.015);
  cursor: pointer;
  transition: background 0.12s ease;
}

.legend-item--locked {
  opacity: 0.3;
  cursor: default;
}

.legend-item--current {
  border-color: rgba(212, 175, 55, 0.28);
  background: rgba(212, 175, 55, 0.04);
}

.legend-item:not(.legend-item--locked):active {
  background: rgba(212, 175, 55, 0.08);
}

.legend-symbol {
  font-size: 1rem;
  width: 1.4rem;
  text-align: center;
}

.legend-name {
  font-family: var(--font-narrative);
  font-size: 0.95rem;
  color: var(--color-parchment);
  flex: 1;
}

.legend-result {
  font-size: 0.68rem;
  font-family: var(--font-ui);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.legend-result--ready {
  color: rgba(212, 175, 55, 0.5);
}
</style>
