<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useGameStore } from '../stores/game'
import { stages } from '../data/stages'
import type { StageResult } from '../types/game'

const emit = defineEmits<{
  'begin-again': []
}>()

const store = useGameStore()
const visible = ref(false)

onMounted(() => {
  setTimeout(() => { visible.value = true }, 80)
})

// Alchemical grade from store
const grade = computed(() => store.alchemicalGrade)

const gradeConfig = computed(() => {
  const map = {
    'magnum-opus': {
      label: 'Magnum Opus',
      subtitle: 'The Great Work is complete.',
      color: '#d4af37',
      glowColor: 'rgba(212,175,55,0.65)',
      borderColor: 'rgba(212,175,55,0.5)',
    },
    'adept': {
      label: 'Adept',
      subtitle: 'You have mastered the inner work.',
      color: '#8ba8b8',
      glowColor: 'rgba(139,168,184,0.55)',
      borderColor: 'rgba(139,168,184,0.4)',
    },
    'apprentice': {
      label: 'Apprentice',
      subtitle: 'The work continues. Return to the flame.',
      color: '#b87333',
      glowColor: 'rgba(184,115,51,0.5)',
      borderColor: 'rgba(184,115,51,0.4)',
    },
  }
  return map[grade.value]
})

// Result color per stage result
function resultColor(result: StageResult | null): string {
  if (!result) return '#4a4a4a'
  const map: Record<StageResult, string> = {
    gold:   '#d4af37',
    silver: '#8ba8b8',
    copper: '#b87333',
    lead:   '#6a6a6a',
  }
  return map[result]
}

function beginAgain() {
  store.resetGame()
  emit('begin-again')
}
</script>

<template>
  <div
    class="victory-screen"
    :class="{ 'is-visible': visible }"
  >
    <!-- Animated background glow -->
    <div
      class="victory-glow"
      :style="{ background: `radial-gradient(ellipse at 50% 30%, ${gradeConfig.glowColor} 0%, transparent 60%)` }"
    />

    <!-- Particle-like decorative rings -->
    <div class="deco-ring deco-ring--1" :style="{ borderColor: gradeConfig.borderColor }" />
    <div class="deco-ring deco-ring--2" :style="{ borderColor: gradeConfig.borderColor }" />

    <div class="victory-content">
      <!-- Grade badge -->
      <div
        class="grade-badge"
        :style="{
          color: gradeConfig.color,
          borderColor: gradeConfig.borderColor,
          boxShadow: `0 0 30px ${gradeConfig.glowColor}`,
        }"
      >
        <span class="grade-symbol">✦</span>
        <span class="grade-label">{{ gradeConfig.label }}</span>
        <span class="grade-symbol">✦</span>
      </div>

      <p class="grade-subtitle">{{ gradeConfig.subtitle }}</p>

      <!-- Divider -->
      <div class="victory-divider">
        <span class="divider-line" :style="{ background: gradeConfig.borderColor }" />
        <span class="divider-glyph" :style="{ color: gradeConfig.color }">☿</span>
        <span class="divider-line" :style="{ background: gradeConfig.borderColor }" />
      </div>

      <!-- Stage summary -->
      <div class="stages-summary">
        <div
          v-for="(stage, idx) in stages"
          :key="stage.id"
          class="stage-summary-row"
        >
          <span class="summary-symbol">{{ stage.symbol }}</span>
          <span class="summary-name">{{ stage.name }}</span>
          <span
            class="summary-sigil"
            :style="{ color: resultColor(store.state.stageResults[idx]) }"
          >
            {{ store.state.stageResults[idx] ? stage.sigil.name : '—' }}
          </span>
          <span
            class="summary-result"
            :style="{ color: resultColor(store.state.stageResults[idx]) }"
          >
            {{ store.state.stageResults[idx] ?? '—' }}
          </span>
        </div>
      </div>

      <!-- Final quote -->
      <div class="final-quote">
        <p class="quote-text">
          "You didn't find the stone; you became the stone."
        </p>
        <p class="quote-attribution">— The Alchemist's Mirror</p>
      </div>

      <!-- Begin again button -->
      <button
        class="btn-begin-again"
        :style="{
          background: `linear-gradient(135deg, ${gradeConfig.color} 0%, ${gradeConfig.color}cc 100%)`,
        }"
        @click="beginAgain"
      >
        Begin Again
      </button>
    </div>
  </div>
</template>

<style scoped>
.victory-screen {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  background-color: var(--color-charcoal);
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  opacity: 0;
  transition: opacity 0.8s ease;
}

.victory-screen.is-visible {
  opacity: 1;
}

.victory-glow {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 50%;
  pointer-events: none;
  z-index: 0;
}

/* Decorative rings */
.deco-ring {
  position: fixed;
  top: 50%;
  left: 50%;
  border-radius: 50%;
  border: 1px solid;
  transform: translate(-50%, -50%);
  pointer-events: none;
  opacity: 0.06;
  z-index: 0;
}

.deco-ring--1 {
  width: min(500px, 130vw);
  height: min(500px, 130vw);
}

.deco-ring--2 {
  width: min(360px, 94vw);
  height: min(360px, 94vw);
}

.victory-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.15rem;
  padding: 2rem 1.5rem calc(2.5rem + var(--spacing-safe-bottom));
  max-width: 420px;
  width: 100%;
  text-align: center;
  animation: victory-rise 0.9s ease 0.15s both;
}

@keyframes victory-rise {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* Grade badge */
.grade-badge {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  border: 2px solid;
  border-radius: 8px;
  padding: 0.8rem 1.75rem;
}

.grade-label {
  font-family: var(--font-narrative);
  font-size: clamp(1.9rem, 9vw, 2.8rem);
  font-weight: 500;
  letter-spacing: 0.04em;
  text-shadow: 0 0 20px currentColor;
}

.grade-symbol {
  font-size: 0.8rem;
  opacity: 0.65;
}

.grade-subtitle {
  font-family: var(--font-narrative);
  font-size: 0.95rem;
  font-style: italic;
  color: rgba(244, 236, 216, 0.55);
  margin: 0;
}

/* Divider */
.victory-divider {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  max-width: 220px;
}

.divider-line {
  flex: 1;
  height: 1px;
  opacity: 0.25;
}

.divider-glyph {
  font-size: 0.9rem;
  opacity: 0.5;
}

/* Stages summary */
.stages-summary {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.stage-summary-row {
  display: grid;
  grid-template-columns: 1.6rem 1fr auto auto;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.7rem;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(212, 175, 55, 0.06);
}

.summary-symbol {
  font-size: 0.9rem;
  text-align: center;
}

.summary-name {
  font-family: var(--font-narrative);
  font-size: 0.9rem;
  color: rgba(244, 236, 216, 0.65);
  text-align: left;
}

.summary-sigil {
  font-family: var(--font-narrative);
  font-size: 0.75rem;
  font-style: italic;
  opacity: 0.75;
  max-width: 120px;
  text-align: right;
  line-height: 1.2;
}

.summary-result {
  font-family: var(--font-ui);
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-weight: 600;
  min-width: 2.5rem;
  text-align: right;
}

/* Final quote */
.final-quote {
  background: rgba(212, 175, 55, 0.03);
  border: 1px solid rgba(212, 175, 55, 0.1);
  border-radius: 6px;
  padding: 1rem 1.25rem;
  width: 100%;
}

.quote-text {
  font-family: var(--font-narrative);
  font-size: 1.05rem;
  font-style: italic;
  color: var(--color-parchment);
  opacity: 0.8;
  margin: 0 0 0.35rem;
  line-height: 1.6;
}

.quote-attribution {
  font-family: var(--font-ui);
  font-size: 0.7rem;
  color: rgba(244, 236, 216, 0.3);
  margin: 0;
  letter-spacing: 0.08em;
}

/* Begin again */
.btn-begin-again {
  font-family: var(--font-narrative);
  font-size: 1.05rem;
  font-weight: 500;
  color: var(--color-charcoal);
  border: none;
  border-radius: 4px;
  padding: 0.9rem 2.5rem;
  width: 100%;
  cursor: pointer;
  letter-spacing: 0.04em;
  box-shadow: 0 2px 16px rgba(212, 175, 55, 0.3);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.btn-begin-again:active {
  transform: scale(0.98);
  box-shadow: 0 1px 8px rgba(212, 175, 55, 0.2);
}
</style>
