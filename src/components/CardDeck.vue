<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { Card } from '../types/game'
import { useSwipe } from '../composables/useSwipe'

// ─── Props & Emits ────────────────────────────────────────────────────────────

const props = defineProps<{
  /** All cards in the deck for this stage */
  cards: Card[]
  /** When true, weights are visible on all cards without tapping */
  foresightActive: boolean
}>()

const emit = defineEmits<{
  play: [card: Card]
  discard: [card: Card]
  tap: [card: Card]
}>()

// ─── State ────────────────────────────────────────────────────────────────────

/** Index into props.cards of the currently shown card */
const currentIndex = ref(0)

/** Whether the weight is revealed on the current card (toggled by tap) */
const weightRevealed = ref(false)

/**
 * Animation state machine.
 * 'idle'   — card is at rest, accepting input
 * 'exiting-right' — card flying off right (play)
 * 'exiting-left'  — card flying off left (discard)
 * 'entering'      — next card sliding in
 * 'empty'         — no cards left
 */
type CardState = 'idle' | 'exiting-right' | 'exiting-left' | 'entering' | 'empty'
const cardState = ref<CardState>(props.cards.length > 0 ? 'idle' : 'empty')

/** Track whether a tap (non-swipe) happened on touchend */
let touchStartTime = 0
let touchMoved = false

// ─── Swipe composable ─────────────────────────────────────────────────────────

const { state: swipe, handlers } = useSwipe({
  threshold: 80,
  onSwipeRight: () => triggerPlay(),
  onSwipeLeft: () => triggerDiscard(),
})

// ─── Computed ─────────────────────────────────────────────────────────────────

const currentCard = computed<Card | null>(() => {
  if (currentIndex.value >= props.cards.length) return null
  return props.cards[currentIndex.value]
})

const cardsRemaining = computed(() => Math.max(0, props.cards.length - currentIndex.value))

/** Whether the weight value should be visible */
const showWeight = computed(() => props.foresightActive || weightRevealed.value)

/** How far through the threshold the swipe is (0–1) — drives label opacity */
const swipeProgress = computed(() => Math.min(1, Math.abs(swipe.value.offsetX) / 80))

/** Whether the current drag is pointing right (play) or left (discard) */
const isDraggingRight = computed(() => swipe.value.offsetX > 0)
const isDraggingLeft = computed(() => swipe.value.offsetX < 0)

/** CSS transform applied to the card while dragging */
const cardTransform = computed(() => {
  if (cardState.value !== 'idle') return 'none'
  const tx = swipe.value.offsetX
  // Slight rotation: ±15° across a 200px drag range
  const deg = (tx / 200) * 15
  return `translateX(${tx}px) rotate(${deg}deg)`
})

/** Card border color by type */
function cardBorderColor(type: Card['type']): string {
  if (type === 'king') return '#d4af37'
  if (type === 'queen') return '#8ba8b8'
  return '#9b59b6'
}

/** Type icon */
function typeIcon(type: Card['type']): string {
  if (type === 'king') return '♛'
  if (type === 'queen') return '♛'
  return '⚜'
}

/** Type label */
function typeLabel(type: Card['type']): string {
  if (type === 'king') return 'King'
  if (type === 'queen') return 'Queen'
  return 'Council'
}

/** Weight display with sign */
function weightDisplay(weight: number): string {
  if (weight > 0) return `⚖ +${weight}`
  if (weight < 0) return `⚖ ${weight}`
  return '⚖ ±0'
}

/** Essence icon */
function essenceIcon(essence: Card['essence']): string {
  return essence === 'gold' ? '✦' : '✧'
}

// ─── Actions ──────────────────────────────────────────────────────────────────

function triggerPlay() {
  if (cardState.value !== 'idle' || !currentCard.value) return
  const card = currentCard.value
  cardState.value = 'exiting-right'

  // After CSS animation duration (300ms), advance deck
  setTimeout(() => {
    emit('play', card)
    advanceDeck()
  }, 280)
}

function triggerDiscard() {
  if (cardState.value !== 'idle' || !currentCard.value) return
  const card = currentCard.value
  cardState.value = 'exiting-left'

  setTimeout(() => {
    emit('discard', card)
    advanceDeck()
  }, 280)
}

function advanceDeck() {
  const nextIndex = currentIndex.value + 1
  weightRevealed.value = false

  if (nextIndex >= props.cards.length) {
    cardState.value = 'empty'
    currentIndex.value = nextIndex
    return
  }

  currentIndex.value = nextIndex
  cardState.value = 'entering'

  // Brief entering state so CSS animation plays, then settle to idle
  setTimeout(() => {
    cardState.value = 'idle'
  }, 350)
}

/** Tap handler — reveal weight OR emit tap event */
function handleTap() {
  if (cardState.value !== 'idle' || !currentCard.value) return
  if (!weightRevealed.value) {
    weightRevealed.value = true
  }
  emit('tap', currentCard.value)
}

// ─── Touch tap detection ──────────────────────────────────────────────────────
// The useSwipe composable handles swipe, but we need to detect a plain tap
// (short touch without significant movement). We wrap the composable's
// onTouchstart/onTouchend with our own logic.

const wrappedHandlers = {
  ...handlers,
  onTouchstart: (e: TouchEvent) => {
    touchStartTime = Date.now()
    touchMoved = false
    handlers.onTouchstart(e)
  },
  onTouchmove: (e: TouchEvent) => {
    touchMoved = true
    handlers.onTouchmove(e)
  },
  onTouchend: () => {
    handlers.onTouchend()
    const elapsed = Date.now() - touchStartTime
    // A tap: short duration and very little movement
    if (elapsed < 250 && !touchMoved) {
      handleTap()
    }
  },
  // Mouse click for desktop tap equivalent
  onClick: () => {
    // Only treat as tap if we didn't just complete a swipe
    if (!swipe.value.isSwiping && Math.abs(swipe.value.offsetX) < 5) {
      handleTap()
    }
  },
}

// Reset weight reveal when cards prop changes (new stage)
watch(() => props.cards, () => {
  currentIndex.value = 0
  weightRevealed.value = false
  cardState.value = props.cards.length > 0 ? 'entering' : 'empty'
  setTimeout(() => {
    if (cardState.value === 'entering') cardState.value = 'idle'
  }, 350)
})
</script>

<template>
  <div class="deck-container">

    <!-- ── Card count indicator ─────────────────────────────────────────── -->
    <div class="card-count-row" aria-live="polite">
      <template v-if="cardsRemaining > 0">
        <span
          v-for="i in Math.min(cardsRemaining, 7)"
          :key="i"
          class="count-dot"
          :class="{ 'count-dot--current': i === 1 }"
        />
        <span v-if="cardsRemaining > 7" class="count-overflow">+{{ cardsRemaining - 7 }}</span>
      </template>
      <span v-else class="count-empty">No cards remain</span>
    </div>

    <!-- ── Card stage ───────────────────────────────────────────────────── -->
    <div class="card-stage" aria-label="Card deck">

      <!-- DISCARD label — appears on left drag -->
      <div
        class="swipe-label swipe-label--left"
        :style="{ opacity: isDraggingLeft ? swipeProgress : 0 }"
        aria-hidden="true"
      >
        DISCARD
      </div>

      <!-- PLAY label — appears on right drag -->
      <div
        class="swipe-label swipe-label--right"
        :style="{ opacity: isDraggingRight ? swipeProgress : 0 }"
        aria-hidden="true"
      >
        PLAY
      </div>

      <!-- Ghost card (stack depth illusion) -->
      <div
        v-if="cardsRemaining > 1"
        class="card card--ghost"
        aria-hidden="true"
      />
      <div
        v-if="cardsRemaining > 2"
        class="card card--ghost card--ghost-2"
        aria-hidden="true"
      />

      <!-- Empty state -->
      <div v-if="cardState === 'empty'" class="card card--empty">
        <span class="empty-icon">⚗</span>
        <span class="empty-text">The deck is spent</span>
      </div>

      <!-- Active card -->
      <div
        v-else-if="currentCard"
        v-bind="wrappedHandlers"
        class="card card--active"
        :class="{
          'card--exiting-right': cardState === 'exiting-right',
          'card--exiting-left':  cardState === 'exiting-left',
          'card--entering':      cardState === 'entering',
          'card--king':   currentCard.type === 'king',
          'card--queen':  currentCard.type === 'queen',
          'card--mixed':  currentCard.type === 'mixed',
        }"
        :style="{
          transform: cardTransform,
          '--border-color': cardBorderColor(currentCard.type),
        }"
        role="button"
        :aria-label="`${typeLabel(currentCard.type)} card: ${currentCard.text}. Swipe right to play, left to discard, tap to reveal weight.`"
        tabindex="0"
        @keydown.enter="handleTap"
        @keydown.space.prevent="handleTap"
        @keydown.right="triggerPlay"
        @keydown.left="triggerDiscard"
      >
        <!-- Card inner layout -->
        <div class="card-inner">

          <!-- Header row: type icon + label + essence -->
          <div class="card-header">
            <span
              class="type-icon"
              :style="{ color: cardBorderColor(currentCard.type) }"
            >{{ typeIcon(currentCard.type) }}</span>
            <span
              class="type-label"
              :style="{ color: cardBorderColor(currentCard.type) }"
            >{{ typeLabel(currentCard.type) }}</span>
            <span
              class="essence-badge"
              :class="`essence-badge--${currentCard.essence}`"
            >{{ essenceIcon(currentCard.essence) }}</span>
          </div>

          <!-- Decorative divider -->
          <div
            class="card-divider"
            :style="{ background: `linear-gradient(to right, transparent, ${cardBorderColor(currentCard.type)}66, transparent)` }"
          />

          <!-- Card narrative text -->
          <div class="card-text">
            {{ currentCard.text }}
          </div>

          <!-- Chain effect indicator (if present) -->
          <div v-if="currentCard.chain" class="card-chain">
            <span class="chain-icon">⛓</span>
            <span class="chain-text">
              Biases next {{ currentCard.chain.count }} {{ currentCard.chain.count === 1 ? 'card' : 'cards' }}
              toward {{ currentCard.chain.nextBias }}
            </span>
          </div>

          <!-- Decorative divider -->
          <div
            class="card-divider"
            :style="{ background: `linear-gradient(to right, transparent, ${cardBorderColor(currentCard.type)}66, transparent)` }"
          />

          <!-- Weight section — hidden until tapped or foresight active -->
          <div class="card-weight-row">
            <Transition name="weight-reveal">
              <div
                v-if="showWeight"
                class="card-weight"
                :style="{ color: cardBorderColor(currentCard.type) }"
              >
                {{ weightDisplay(currentCard.weight) }}
              </div>
              <div v-else class="card-weight card-weight--hidden">
                <span class="weight-tap-hint">tap to reveal</span>
              </div>
            </Transition>
          </div>

        </div>
        <!-- /card-inner -->

        <!-- Swipe direction tint overlay -->
        <div
          v-if="swipe.isSwiping"
          class="card-tint"
          :style="{
            background: isDraggingRight
              ? `rgba(212,175,55, ${swipeProgress * 0.15})`
              : `rgba(139,168,184, ${swipeProgress * 0.15})`,
          }"
          aria-hidden="true"
        />
      </div>
      <!-- /active card -->

    </div>
    <!-- /card-stage -->

    <!-- ── Swipe hint (shown on first card, idle, no foresight) ─────────── -->
    <div class="swipe-hint" aria-hidden="true">
      <span class="hint-arrow hint-arrow--left">← discard</span>
      <span class="hint-dot">·</span>
      <span class="hint-arrow hint-arrow--right">play →</span>
    </div>

  </div>
</template>

<style scoped>
/* ── Layout ─────────────────────────────────────────────────────────────── */

.deck-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 0 16px;
  box-sizing: border-box;
}

/* ── Card count dots ─────────────────────────────────────────────────────── */

.card-count-row {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 12px;
}

.count-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #3a3a3a;
  border: 1px solid #5a5a5a;
  transition: background 0.2s;
}

.count-dot--current {
  background: var(--color-gold);
  border-color: var(--color-gold);
  box-shadow: 0 0 6px var(--color-gold);
}

.count-overflow {
  font-family: var(--font-ui);
  font-size: 0.65rem;
  color: #6a6a6a;
  margin-left: 2px;
}

.count-empty {
  font-family: var(--font-narrative);
  font-size: 0.75rem;
  color: #5a5a5a;
  letter-spacing: 0.1em;
}

/* ── Card stage ─────────────────────────────────────────────────────────── */

.card-stage {
  position: relative;
  width: 100%;
  max-width: 340px;
  height: 420px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ── Swipe labels ───────────────────────────────────────────────────────── */

.swipe-label {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  font-family: var(--font-narrative);
  font-size: 1.1rem;
  letter-spacing: 0.2em;
  pointer-events: none;
  z-index: 10;
  transition: opacity 0.1s ease;
}

.swipe-label--left {
  left: 4px;
  color: var(--color-silver);
  writing-mode: vertical-rl;
  text-orientation: mixed;
  transform: translateY(-50%) rotate(180deg);
}

.swipe-label--right {
  right: 4px;
  color: var(--color-gold);
  writing-mode: vertical-rl;
  text-orientation: mixed;
}

/* ── Card base ──────────────────────────────────────────────────────────── */

.card {
  position: absolute;
  width: 100%;
  max-width: 300px;
  height: 400px;
  border-radius: 12px;
  border: 2px solid var(--border-color, #3a3a3a);
  background: var(--color-parchment-dark);
  /* Parchment texture via gradient layering */
  background-image:
    radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.03) 0%, transparent 50%),
    radial-gradient(ellipse at 70% 80%, rgba(0,0,0,0.15) 0%, transparent 50%),
    linear-gradient(160deg, #2e2820 0%, #1e1a14 40%, #23201a 100%);
  box-shadow:
    0 8px 32px rgba(0,0,0,0.6),
    inset 0 1px 0 rgba(255,255,255,0.05),
    0 0 0 1px rgba(0,0,0,0.4);
  cursor: grab;
  touch-action: none;
  user-select: none;
  will-change: transform;
  overflow: hidden;
  /* Border color from inline --border-color custom property */
  box-shadow:
    0 8px 32px rgba(0,0,0,0.6),
    0 0 16px color-mix(in srgb, var(--border-color, transparent) 20%, transparent),
    inset 0 1px 0 rgba(255,255,255,0.04);
}

.card--active {
  z-index: 3;
  transition: box-shadow 0.3s ease;
}

.card--active:active {
  cursor: grabbing;
}

/* Type-specific border glow */
.card--king {
  --border-color: #d4af37;
}

.card--queen {
  --border-color: #8ba8b8;
}

.card--mixed {
  --border-color: #9b59b6;
}

/* Ghost stack cards (depth illusion) */
.card--ghost {
  z-index: 1;
  transform: translateY(6px) scale(0.97);
  opacity: 0.5;
  pointer-events: none;
  --border-color: #3a3a3a;
  cursor: default;
}

.card--ghost-2 {
  z-index: 0;
  transform: translateY(12px) scale(0.94);
  opacity: 0.25;
}

/* Empty state */
.card--empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  cursor: default;
  border-style: dashed;
  --border-color: #3a3a3a;
  opacity: 0.6;
  pointer-events: none;
}

.empty-icon {
  font-size: 2.5rem;
  opacity: 0.5;
}

.empty-text {
  font-family: var(--font-narrative);
  font-size: 0.9rem;
  color: #5a5a5a;
  letter-spacing: 0.1em;
}

/* ── Card animations ────────────────────────────────────────────────────── */

.card--exiting-right {
  animation: card-exit-right 0.3s cubic-bezier(0.4, 0, 1, 1) forwards;
  pointer-events: none;
}

.card--exiting-left {
  animation: card-exit-left 0.3s cubic-bezier(0.4, 0, 1, 1) forwards;
  pointer-events: none;
}

.card--entering {
  animation: card-enter-right 0.35s cubic-bezier(0, 0, 0.2, 1) forwards;
  pointer-events: none;
}

/* ── Card inner layout ──────────────────────────────────────────────────── */

.card-inner {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 20px 18px 18px;
  box-sizing: border-box;
  gap: 10px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.type-icon {
  font-size: 1.25rem;
  line-height: 1;
}

.type-label {
  font-family: var(--font-narrative);
  font-size: 1rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  flex: 1;
}

.essence-badge {
  font-size: 0.9rem;
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  border: 1px solid currentColor;
}

.essence-badge--gold {
  color: var(--color-gold);
  border-color: var(--color-gold-dim);
  text-shadow: 0 0 6px rgba(212,175,55,0.6);
}

.essence-badge--silver {
  color: var(--color-silver);
  border-color: var(--color-silver-dim);
  text-shadow: 0 0 6px rgba(139,168,184,0.6);
}

.card-divider {
  height: 1px;
  opacity: 0.6;
}

.card-text {
  font-family: var(--font-narrative);
  font-size: 1.05rem;
  line-height: 1.6;
  color: var(--color-parchment);
  flex: 1;
  /* Slight text shadow for readability on parchment */
  text-shadow: 0 1px 2px rgba(0,0,0,0.4);
}

/* Chain effect indicator */
.card-chain {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  border-radius: 6px;
  background: rgba(155, 89, 182, 0.1);
  border: 1px solid rgba(155, 89, 182, 0.25);
}

.chain-icon {
  font-size: 0.75rem;
  opacity: 0.7;
}

.chain-text {
  font-family: var(--font-ui);
  font-size: 0.68rem;
  color: #9b59b6;
  letter-spacing: 0.02em;
  line-height: 1.3;
}

/* Weight row */
.card-weight-row {
  min-height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-weight {
  font-family: var(--font-narrative);
  font-size: 1.1rem;
  letter-spacing: 0.1em;
  text-align: center;
}

.card-weight--hidden {
  color: transparent;
}

.weight-tap-hint {
  font-family: var(--font-ui);
  font-size: 0.65rem;
  color: #4a4a4a;
  letter-spacing: 0.15em;
  text-transform: uppercase;
}

/* Weight reveal transition */
.weight-reveal-enter-active,
.weight-reveal-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.weight-reveal-enter-from,
.weight-reveal-leave-to {
  opacity: 0;
  transform: translateY(4px);
}

/* Swipe direction tint */
.card-tint {
  position: absolute;
  inset: 0;
  border-radius: 10px;
  pointer-events: none;
  transition: background 0.05s linear;
}

/* ── Swipe hint ─────────────────────────────────────────────────────────── */

.swipe-hint {
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: var(--font-ui);
  font-size: 0.65rem;
  letter-spacing: 0.12em;
  color: #3a3a3a;
  text-transform: uppercase;
}

.hint-arrow--left {
  color: #5a7a8a;
}

.hint-arrow--right {
  color: #7a6a20;
}

.hint-dot {
  color: #3a3a3a;
}
</style>
