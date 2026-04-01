<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useGameStore } from '../stores/game'

const emit = defineEmits<{
  'try-again': []
}>()

const store = useGameStore()
const visible = ref(false)

// Determine which imbalance destroyed the player
// Based on last completed stage result and the direction the scale tipped
const lastCompletedStageIndex = (() => {
  for (let i = store.state.stageResults.length - 1; i >= 0; i--) {
    if (store.state.stageResults[i] !== null) return i
  }
  return -1
})()

const lastResult = lastCompletedStageIndex >= 0
  ? store.state.stageResults[lastCompletedStageIndex]
  : null

// Cards played in the last stage can hint at the direction of imbalance
const lastStageId = store.state.currentStage
const lastStageCards = store.state.cardsPlayed.filter(c => c.stageId === lastStageId && c.action === 'play')

const kingWeight = lastStageCards.filter(c => c.card.type === 'king').length
const queenWeight = lastStageCards.filter(c => c.card.type === 'queen').length

const imbalanceDirection = kingWeight >= queenWeight ? 'king' : 'queen'

const imbalanceText = imbalanceDirection === 'king'
  ? 'The King\'s logic consumed all. Reason without feeling becomes cold control.'
  : 'The Queen\'s emotion flooded all. Feeling without reason becomes chaos.'

onMounted(() => {
  setTimeout(() => { visible.value = true }, 80)
})

function tryAgain() {
  store.resetGame()
  emit('try-again')
}
</script>

<template>
  <div
    class="game-over-screen"
    :class="{ 'is-visible': visible }"
  >
    <!-- Shatter overlay -->
    <div class="shatter-bg" />

    <!-- Crack lines CSS -->
    <div class="crack crack-1" />
    <div class="crack crack-2" />
    <div class="crack crack-3" />
    <div class="crack crack-4" />
    <div class="crack crack-5" />

    <div class="game-over-content">
      <!-- Symbol -->
      <div class="over-symbol">⬡</div>

      <!-- Title -->
      <h1 class="over-title">The Mirror Shatters</h1>

      <!-- Stage number reached -->
      <p class="over-stage">
        Fallen at Stage {{ store.state.currentStage }} of 7
      </p>

      <!-- Divider -->
      <div class="over-divider">
        <span class="divider-line" />
        <span class="divider-glyph">✦</span>
        <span class="divider-line" />
      </div>

      <!-- Imbalance cause -->
      <p class="over-imbalance-label">The imbalance that shattered you:</p>
      <p class="over-imbalance-text">{{ imbalanceText }}</p>

      <!-- Last result if available -->
      <div
        v-if="lastResult"
        class="over-last-result"
      >
        <span class="over-last-result-label">Final result</span>
        <span
          class="over-last-result-value"
          :class="`result-color--${lastResult}`"
        >{{ lastResult }}</span>
      </div>

      <!-- Try again button -->
      <button
        class="btn-try-again"
        @click="tryAgain"
      >
        Try Again
      </button>

      <p class="over-quote">
        "The mirror does not lie. It only shows what is."
      </p>
    </div>
  </div>
</template>

<style scoped>
.game-over-screen {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #0d0a0a;
  overflow: hidden;
  opacity: 0;
  transition: opacity 0.8s ease;
}

.game-over-screen.is-visible {
  opacity: 1;
}

/* Dark crimson radial bg */
.shatter-bg {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 50% 40%, rgba(139, 0, 0, 0.2) 0%, transparent 65%),
    radial-gradient(ellipse at 30% 70%, rgba(139, 0, 0, 0.1) 0%, transparent 50%);
  pointer-events: none;
}

/* CSS crack lines radiating from center */
.crack {
  position: absolute;
  top: 50%;
  left: 50%;
  height: 1px;
  background: linear-gradient(to right, rgba(139, 0, 0, 0.7), transparent);
  transform-origin: left center;
  pointer-events: none;
}

.crack-1 { width: 45vw; transform: rotate(-15deg);  opacity: 0.6; }
.crack-2 { width: 38vw; transform: rotate(62deg);   opacity: 0.5; }
.crack-3 { width: 50vw; transform: rotate(130deg);  opacity: 0.7; }
.crack-4 { width: 30vw; transform: rotate(195deg);  opacity: 0.4; }
.crack-5 { width: 42vw; transform: rotate(260deg);  opacity: 0.55; }

/* Content */
.game-over-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 2rem 1.75rem calc(2rem + var(--spacing-safe-bottom));
  max-width: 400px;
  width: 100%;
  text-align: center;
  animation: shatter-in 0.9s ease 0.2s both;
}

@keyframes shatter-in {
  0%  { opacity: 0; transform: scale(1.06); }
  100% { opacity: 1; transform: scale(1); }
}

.over-symbol {
  font-size: 2.5rem;
  color: var(--color-crimson);
  opacity: 0.7;
  animation: pulse-crack 2s ease-in-out infinite;
}

@keyframes pulse-crack {
  0%, 100% { opacity: 0.5; }
  50%       { opacity: 0.85; }
}

.over-title {
  font-family: var(--font-narrative);
  font-size: clamp(1.8rem, 8vw, 2.6rem);
  font-weight: 500;
  color: var(--color-crimson);
  text-shadow: 0 0 20px rgba(139, 0, 0, 0.7), 0 0 40px rgba(139, 0, 0, 0.3);
  margin: 0;
  letter-spacing: 0.02em;
}

.over-stage {
  font-family: var(--font-ui);
  font-size: 0.78rem;
  color: rgba(244, 236, 216, 0.35);
  text-transform: uppercase;
  letter-spacing: 0.12em;
  margin: 0;
}

.over-divider {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  max-width: 200px;
}

.divider-line {
  flex: 1;
  height: 1px;
  background: rgba(139, 0, 0, 0.3);
}

.divider-glyph {
  color: var(--color-crimson);
  opacity: 0.45;
  font-size: 0.6rem;
}

.over-imbalance-label {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: rgba(244, 236, 216, 0.28);
  margin: 0;
  font-family: var(--font-ui);
}

.over-imbalance-text {
  font-family: var(--font-narrative);
  font-size: 1rem;
  font-style: italic;
  color: rgba(244, 236, 216, 0.6);
  line-height: 1.6;
  margin: 0;
  max-width: 300px;
}

/* Last result chip */
.over-last-result {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.over-last-result-label {
  font-size: 0.72rem;
  color: rgba(244, 236, 216, 0.3);
  font-family: var(--font-ui);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.over-last-result-value {
  font-family: var(--font-narrative);
  font-size: 1rem;
  text-transform: capitalize;
  font-weight: 500;
}

.result-color--gold   { color: var(--color-gold); }
.result-color--silver { color: var(--color-silver); }
.result-color--copper { color: var(--color-copper); }
.result-color--lead   { color: #6a6a6a; }

/* Try again button */
.btn-try-again {
  font-family: var(--font-narrative);
  font-size: 1.1rem;
  color: var(--color-parchment);
  background: transparent;
  border: 1px solid rgba(139, 0, 0, 0.5);
  border-radius: 4px;
  padding: 0.85rem 2.5rem;
  cursor: pointer;
  letter-spacing: 0.04em;
  margin-top: 0.5rem;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.btn-try-again:active {
  background: rgba(139, 0, 0, 0.12);
  border-color: rgba(139, 0, 0, 0.8);
}

.over-quote {
  font-family: var(--font-narrative);
  font-size: 0.85rem;
  font-style: italic;
  color: rgba(244, 236, 216, 0.22);
  margin: 0.25rem 0 0;
  line-height: 1.5;
}
</style>
