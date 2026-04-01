<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { Stage } from '../types/game'

const props = defineProps<{
  stage: Stage
}>()

const emit = defineEmits<{
  enter: []
}>()

// Staggered reveal flags
const showSymbol   = ref(false)
const showStage    = ref(false)
const showDomain   = ref(false)
const showDilemma  = ref(false)
const showTwist    = ref(false)
const showButton   = ref(false)

onMounted(() => {
  // Sequential fade-in for cinematic feel
  setTimeout(() => { showSymbol.value  = true },  100)
  setTimeout(() => { showStage.value   = true },  400)
  setTimeout(() => { showDomain.value  = true },  700)
  setTimeout(() => { showDilemma.value = true }, 1100)
  setTimeout(() => { showTwist.value   = true }, 1600)
  setTimeout(() => { showButton.value  = true }, 2000)
})

// Stage-specific twist descriptions
function getTwistText(stage: Stage): string | null {
  if (stage.discardLimit !== null) {
    return `Discards limited to ${stage.discardLimit} — choose wisely.`
  }
  if (stage.timeLimit !== null && stage.timeLimit < 80) {
    return `The crucible burns fast — only ${stage.timeLimit} seconds.`
  }
  if (stage.baseCurruption > 0) {
    return 'The scale begins tilted. Corruption has already taken hold.'
  }
  if (stage.timeLimit === null) {
    return 'No timer. The final stage demands full presence.'
  }
  return null
}

const twistText = getTwistText(props.stage)
</script>

<template>
  <div class="stage-intro">
    <!-- Decorative background glow -->
    <div class="intro-glow" />

    <div class="intro-content">
      <!-- Stage symbol + alchemical name -->
      <div
        class="intro-symbol-block"
        :class="{ 'is-visible': showSymbol }"
      >
        <span class="intro-symbol">{{ stage.symbol }}</span>
        <span class="intro-alchemical">{{ stage.alchemicalName }}</span>
      </div>

      <!-- Stage number + name -->
      <div
        class="intro-heading"
        :class="{ 'is-visible': showStage }"
      >
        <p class="intro-stage-number">Stage {{ stage.id }} of 7</p>
        <h1 class="intro-stage-name">{{ stage.name }}</h1>
      </div>

      <!-- Domain -->
      <div
        class="intro-domain"
        :class="{ 'is-visible': showDomain }"
      >
        <span class="domain-label">Domain</span>
        <span class="domain-value">{{ stage.domain }}</span>
      </div>

      <!-- Divider -->
      <div
        class="intro-divider"
        :class="{ 'is-visible': showDomain }"
      >
        <span class="divider-line" />
        <span class="divider-glyph">✦</span>
        <span class="divider-line" />
      </div>

      <!-- Dilemma text -->
      <p
        class="intro-dilemma"
        :class="{ 'is-visible': showDilemma }"
      >
        {{ stage.dilemma }}
      </p>

      <!-- Stage twist / mechanic note -->
      <div
        v-if="twistText"
        class="intro-twist"
        :class="{ 'is-visible': showTwist }"
      >
        <span class="twist-icon">⚗</span>
        <span class="twist-text">{{ twistText }}</span>
      </div>

      <!-- Enter button -->
      <button
        class="btn-enter"
        :class="{ 'is-visible': showButton }"
        @click="emit('enter')"
      >
        Enter the Crucible
      </button>
    </div>
  </div>
</template>

<style scoped>
.stage-intro {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--color-charcoal);
  overflow: hidden;
}

.intro-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background:
    radial-gradient(ellipse at 50% 25%, rgba(212, 175, 55, 0.06) 0%, transparent 55%),
    radial-gradient(ellipse at 50% 80%, rgba(139, 168, 184, 0.04) 0%, transparent 40%);
  pointer-events: none;
}

.intro-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.1rem;
  padding: 2rem 1.75rem;
  max-width: 420px;
  width: 100%;
  text-align: center;
}

/* Fade-in utility for staggered elements */
.intro-symbol-block,
.intro-heading,
.intro-domain,
.intro-divider,
.intro-dilemma,
.intro-twist,
.btn-enter {
  opacity: 0;
  transform: translateY(12px);
  transition: opacity 0.6s ease, transform 0.6s ease;
}

.intro-symbol-block.is-visible,
.intro-heading.is-visible,
.intro-domain.is-visible,
.intro-divider.is-visible,
.intro-dilemma.is-visible,
.intro-twist.is-visible,
.btn-enter.is-visible {
  opacity: 1;
  transform: translateY(0);
}

/* Symbol block */
.intro-symbol-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.3rem;
}

.intro-symbol {
  font-size: 3rem;
  line-height: 1;
}

.intro-alchemical {
  font-family: var(--font-narrative);
  font-size: 0.8rem;
  color: var(--color-gold);
  opacity: 0.55;
  letter-spacing: 0.15em;
  text-transform: uppercase;
}

/* Heading */
.intro-heading {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.intro-stage-number {
  font-family: var(--font-ui);
  font-size: 0.72rem;
  color: rgba(244, 236, 216, 0.35);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  margin: 0;
}

.intro-stage-name {
  font-family: var(--font-narrative);
  font-size: clamp(2rem, 9vw, 2.8rem);
  font-weight: 500;
  color: var(--color-gold);
  text-shadow: 0 0 20px rgba(212, 175, 55, 0.4);
  margin: 0;
  letter-spacing: 0.02em;
}

/* Domain */
.intro-domain {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.domain-label {
  font-size: 0.7rem;
  color: rgba(244, 236, 216, 0.3);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-family: var(--font-ui);
}

.domain-value {
  font-family: var(--font-narrative);
  font-size: 0.95rem;
  color: var(--color-silver);
  font-style: italic;
}

/* Divider */
.intro-divider {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  max-width: 220px;
}

.divider-line {
  flex: 1;
  height: 1px;
  background: rgba(212, 175, 55, 0.2);
}

.divider-glyph {
  color: var(--color-gold);
  opacity: 0.4;
  font-size: 0.6rem;
}

/* Dilemma text */
.intro-dilemma {
  font-family: var(--font-narrative);
  font-size: clamp(1rem, 4.5vw, 1.2rem);
  color: var(--color-parchment);
  line-height: 1.65;
  margin: 0;
  font-style: italic;
}

/* Stage twist */
.intro-twist {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  background: rgba(212, 175, 55, 0.05);
  border: 1px solid rgba(212, 175, 55, 0.15);
  border-radius: 4px;
  padding: 0.65rem 0.85rem;
  width: 100%;
}

.twist-icon {
  font-size: 0.9rem;
  color: var(--color-gold);
  opacity: 0.7;
  flex-shrink: 0;
  margin-top: 0.05rem;
}

.twist-text {
  font-family: var(--font-ui);
  font-size: 0.82rem;
  color: var(--color-gold);
  opacity: 0.8;
  line-height: 1.4;
  text-align: left;
}

/* Enter button */
.btn-enter {
  font-family: var(--font-narrative);
  font-size: 1.1rem;
  font-weight: 500;
  color: var(--color-charcoal);
  background: linear-gradient(135deg, var(--color-gold) 0%, #c9a227 100%);
  border: none;
  border-radius: 4px;
  padding: 0.9rem 2.5rem;
  cursor: pointer;
  letter-spacing: 0.04em;
  margin-top: 0.5rem;
  box-shadow: 0 2px 16px rgba(212, 175, 55, 0.35);
  transition: transform 0.15s ease, box-shadow 0.15s ease, opacity 0.6s ease;
}

.btn-enter:active {
  transform: scale(0.97);
  box-shadow: 0 1px 8px rgba(212, 175, 55, 0.2);
}
</style>
