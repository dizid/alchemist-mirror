<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useGameStore } from '../stores/game'
import type { Stage, Card, StageResult } from '../types/game'
import AlchemicalScale from './AlchemicalScale.vue'
import CardDeck from './CardDeck.vue'

const props = defineProps<{
  stage: Stage
}>()

const emit = defineEmits<{
  complete: [result: StageResult, essenceEarned: { gold: number; silver: number }]
  crack: []
}>()

const store = useGameStore()

// --- Refs ---
const scaleRef = ref<InstanceType<typeof AlchemicalScale> | null>(null)
const discardCount = ref(0)
const timeLeft = ref<number | null>(props.stage.timeLimit)
const isFinishing = ref(false)
const showCrackFlash = ref(false)
const essenceEarned = ref({ gold: 0, silver: 0 })
const cardQueue = ref<Card[]>([])

// Shuffle a copy of the stage's cards
function shuffleCards(cards: Card[]): Card[] {
  const arr = [...cards]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

// Track any active chain bias
let chainBias: { type: 'king' | 'queen' | 'mixed'; remaining: number } | null = null

// Reorder the top of the queue based on active chain bias
function applyChainBias() {
  if (!chainBias || chainBias.remaining <= 0) {
    chainBias = null
    return
  }

  // Find the nearest card matching the bias type and bubble it to front
  const queue = cardQueue.value
  const targetIdx = queue.findIndex(c => c.type === chainBias!.type)
  if (targetIdx > 0 && targetIdx < queue.length) {
    const [biased] = queue.splice(targetIdx, 1)
    queue.unshift(biased)
  }

  chainBias.remaining--
  if (chainBias.remaining <= 0) chainBias = null
}

// --- Timer ---
let timerInterval: ReturnType<typeof setInterval> | null = null

function startTimer() {
  if (props.stage.timeLimit === null) return
  timerInterval = setInterval(() => {
    if (timeLeft.value === null) return
    timeLeft.value--
    if (timeLeft.value <= 0) {
      timeLeft.value = 0
      clearInterval(timerInterval!)
      timerInterval = null
      finishStage()
    }
  }, 1000)
}

function stopTimer() {
  if (timerInterval !== null) {
    clearInterval(timerInterval)
    timerInterval = null
  }
}

// Timer progress (1.0 = full, 0.0 = empty)
const timerProgress = computed(() => {
  if (props.stage.timeLimit === null || timeLeft.value === null) return 1
  return timeLeft.value / props.stage.timeLimit
})

const timerColor = computed(() => {
  const p = timerProgress.value
  if (p > 0.5) return 'var(--color-gold)'
  if (p > 0.25) return 'var(--color-copper)'
  return 'var(--color-crimson)'
})

// Circular timer SVG arc
const timerArc = computed(() => {
  const r = 22
  const circumference = 2 * Math.PI * r
  const progress = timerProgress.value
  const dash = circumference * progress
  const gap = circumference * (1 - progress)
  return `${dash.toFixed(2)} ${gap.toFixed(2)}`
})

// --- Card discard status ---
const discardLimitReached = computed(() => {
  if (props.stage.discardLimit === null) return false
  return discardCount.value >= props.stage.discardLimit
})

// --- Mirror crack display ---
const cracksRemaining = computed(() => store.state.cracksRemaining)

// --- Handlers from CardDeck ---
function onCardPlay(card: Card) {
  if (isFinishing.value) return

  // Apply impulse to scale
  scaleRef.value?.applyImpulse(card.weight)

  // Earn essence
  essenceEarned.value[card.essence]++
  store.earnEssence(card.essence, 1)

  // Record for history
  store.recordCardAction(props.stage.id, card, 'play')

  // Activate chain bias if card has one
  if (card.chain) {
    chainBias = { type: card.chain.nextBias, remaining: card.chain.count }
    applyChainBias()
  }

  // Remove played card from queue
  cardQueue.value = cardQueue.value.filter(c => c.id !== card.id)

  // Check if all cards are exhausted
  if (cardQueue.value.length === 0) {
    finishStage()
  }
}

function onCardDiscard(card: Card) {
  if (isFinishing.value) return
  if (discardLimitReached.value) return

  discardCount.value++
  store.recordCardAction(props.stage.id, card, 'discard')

  // Remove discarded card from queue
  cardQueue.value = cardQueue.value.filter(c => c.id !== card.id)

  // Apply chain bias for next card
  applyChainBias()

  if (cardQueue.value.length === 0) {
    finishStage()
  }
}

// Scale crack callback
function onScaleCrack() {
  store.addMirrorCrack()

  // Show visual flash
  showCrackFlash.value = true
  setTimeout(() => { showCrackFlash.value = false }, 700)

  emit('crack')

  // If game over already triggered by store, stop playing
  if (store.state.screen === 'game-over') {
    stopTimer()
    scaleRef.value?.stop()
  }
}

// --- Finish ---
function finishStage() {
  if (isFinishing.value) return
  isFinishing.value = true

  stopTimer()
  scaleRef.value?.stop()

  const result = scaleRef.value?.getResult() ?? 'copper'
  store.completeStage(result as StageResult)
  emit('complete', result as StageResult, { ...essenceEarned.value })
}

// --- Lifecycle ---
onMounted(() => {
  // Shuffle cards
  cardQueue.value = shuffleCards(props.stage.cards)

  // AlchemicalScale starts itself on its own onMounted.
  // Start the stage timer.
  startTimer()
})

onUnmounted(() => {
  stopTimer()
})
</script>

<template>
  <div
    class="game-stage"
    :class="{ 'crack-flash': showCrackFlash }"
  >
    <!-- Stage header bar -->
    <div class="stage-header">
      <div class="stage-info">
        <span class="stage-symbol">{{ stage.symbol }}</span>
        <div class="stage-text">
          <span class="stage-num">Stage {{ stage.id }}/7</span>
          <span class="stage-name">{{ stage.name }}</span>
        </div>
      </div>

      <!-- Mirror cracks -->
      <div class="mirror-cracks">
        <span
          v-for="i in 3"
          :key="i"
          class="mirror-icon"
          :class="{ 'mirror-icon--broken': i > cracksRemaining }"
          title="Mirror integrity"
        >⬡</span>
      </div>
    </div>

    <!-- Timer row (only when there IS a timer) -->
    <div
      v-if="stage.timeLimit !== null"
      class="timer-row"
    >
      <!-- Circular timer -->
      <div class="timer-circle">
        <svg viewBox="0 0 52 52" class="timer-svg">
          <!-- Background track -->
          <circle
            cx="26"
            cy="26"
            r="22"
            fill="none"
            stroke="rgba(255,255,255,0.07)"
            stroke-width="2.5"
          />
          <!-- Progress arc -->
          <circle
            cx="26"
            cy="26"
            r="22"
            fill="none"
            :stroke="timerColor"
            stroke-width="2.5"
            :stroke-dasharray="timerArc"
            stroke-dashoffset="0"
            stroke-linecap="round"
            transform="rotate(-90 26 26)"
            style="transition: stroke-dasharray 0.9s linear, stroke 0.3s ease"
          />
          <!-- Timer number -->
          <text
            x="26"
            y="27"
            text-anchor="middle"
            dominant-baseline="middle"
            font-size="10"
            font-weight="600"
            :fill="timerColor"
            style="font-family: var(--font-ui)"
          >{{ timeLeft }}</text>
        </svg>
      </div>

      <!-- Discard count (when limit applies) -->
      <div
        v-if="stage.discardLimit !== null"
        class="discard-info"
        :class="{ 'discard-info--warning': discardLimitReached }"
      >
        <span class="discard-label">Discards</span>
        <span class="discard-count">{{ discardCount }} / {{ stage.discardLimit }}</span>
      </div>
    </div>

    <!-- Discard info row (when NO timer but has discard limit) -->
    <div
      v-else-if="stage.discardLimit !== null"
      class="discard-row"
    >
      <div
        class="discard-info"
        :class="{ 'discard-info--warning': discardLimitReached }"
      >
        <span class="discard-label">Discards remaining</span>
        <span class="discard-count">{{ stage.discardLimit - discardCount }}</span>
      </div>
    </div>

    <!-- Alchemical Scale component -->
    <div class="scale-container">
      <AlchemicalScale
        ref="scaleRef"
        :corruption="store.state.corruption + stage.baseCurruption"
        @crack="onScaleCrack"
      />
    </div>

    <!-- Cards remaining indicator -->
    <div class="cards-remaining">
      <span class="cards-remaining-count">{{ cardQueue.length }}</span>
      <span class="cards-remaining-label">cards</span>
    </div>

    <!-- Card deck -->
    <div class="deck-container">
      <CardDeck
        :cards="cardQueue"
        :foresight-active="store.state.foresightActive"
        @play="onCardPlay"
        @discard="onCardDiscard"
      />
    </div>

    <!-- Legend hint -->
    <div class="swipe-hint">
      <span class="hint-left">← Discard</span>
      <span class="hint-divider">|</span>
      <span class="hint-right">Play →</span>
    </div>

    <!-- Crack flash overlay -->
    <Transition name="crack-flash-transition">
      <div
        v-if="showCrackFlash"
        class="crack-flash-overlay"
      />
    </Transition>
  </div>
</template>

<style scoped>
.game-stage {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  background-color: var(--color-charcoal);
  overflow: hidden;
}

/* Stage header */
.stage-header {
  width: 100%;
  max-width: 420px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.85rem 1.25rem 0.5rem;
  flex-shrink: 0;
}

.stage-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.stage-symbol {
  font-size: 1.2rem;
}

.stage-text {
  display: flex;
  flex-direction: column;
  gap: 0.05rem;
}

.stage-num {
  font-size: 0.65rem;
  color: rgba(244, 236, 216, 0.3);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-family: var(--font-ui);
}

.stage-name {
  font-family: var(--font-narrative);
  font-size: 0.95rem;
  color: var(--color-gold);
  opacity: 0.85;
}

/* Mirror cracks */
.mirror-cracks {
  display: flex;
  gap: 0.3rem;
  align-items: center;
}

.mirror-icon {
  font-size: 0.8rem;
  color: var(--color-gold);
  opacity: 0.6;
  transition: color 0.3s ease, opacity 0.3s ease;
}

.mirror-icon--broken {
  color: var(--color-crimson);
  opacity: 0.5;
}

/* Timer row */
.timer-row {
  width: 100%;
  max-width: 420px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
  padding: 0 1.25rem 0.4rem;
  flex-shrink: 0;
}

.timer-circle {
  width: 54px;
  height: 54px;
  flex-shrink: 0;
}

.timer-svg {
  width: 100%;
  height: 100%;
}

/* Discard info */
.discard-row {
  width: 100%;
  max-width: 420px;
  display: flex;
  justify-content: center;
  padding: 0 1.25rem 0.4rem;
  flex-shrink: 0;
}

.discard-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(212, 175, 55, 0.04);
  border: 1px solid rgba(212, 175, 55, 0.12);
  border-radius: 4px;
  padding: 0.3rem 0.75rem;
}

.discard-info--warning {
  border-color: rgba(139, 0, 0, 0.45);
  background: rgba(139, 0, 0, 0.06);
}

.discard-label {
  font-size: 0.68rem;
  color: rgba(244, 236, 216, 0.35);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-family: var(--font-ui);
}

.discard-count {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--color-parchment);
  font-family: var(--font-ui);
}

.discard-info--warning .discard-count {
  color: var(--color-crimson);
}

/* Scale container */
.scale-container {
  width: 100%;
  max-width: 420px;
  flex: 0 0 auto;
  padding: 0 1rem;
}

/* Cards remaining */
.cards-remaining {
  display: flex;
  align-items: baseline;
  gap: 0.25rem;
  margin: 0.2rem 0 0.1rem;
}

.cards-remaining-count {
  font-family: var(--font-ui);
  font-size: 1rem;
  font-weight: 700;
  color: rgba(244, 236, 216, 0.4);
}

.cards-remaining-label {
  font-family: var(--font-ui);
  font-size: 0.65rem;
  color: rgba(244, 236, 216, 0.25);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

/* Deck container */
.deck-container {
  width: 100%;
  max-width: 420px;
  flex: 1 1 auto;
  min-height: 0;
  padding: 0 1rem;
  display: flex;
  align-items: flex-start;
  justify-content: center;
}

/* Swipe hint */
.swipe-hint {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.4rem 0 calc(0.6rem + var(--spacing-safe-bottom));
  flex-shrink: 0;
}

.hint-left,
.hint-right {
  font-family: var(--font-ui);
  font-size: 0.68rem;
  color: rgba(244, 236, 216, 0.2);
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.hint-divider {
  color: rgba(244, 236, 216, 0.1);
  font-size: 0.6rem;
}

/* Crack flash overlay */
.crack-flash-overlay {
  position: absolute;
  inset: 0;
  background: rgba(139, 0, 0, 0.25);
  pointer-events: none;
  z-index: 10;
}

.crack-flash-transition-enter-active {
  animation: crack-flash-in 0.15s ease;
}

.crack-flash-transition-leave-active {
  animation: crack-flash-out 0.5s ease;
}

@keyframes crack-flash-in {
  from { opacity: 0; }
  to   { opacity: 1; }
}

@keyframes crack-flash-out {
  from { opacity: 1; }
  to   { opacity: 0; }
}

/* Outer red pulse when crack flash is active */
.game-stage.crack-flash {
  box-shadow: inset 0 0 40px rgba(139, 0, 0, 0.35);
}
</style>
