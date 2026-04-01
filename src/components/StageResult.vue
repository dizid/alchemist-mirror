<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/game'
import type { Stage, StageResult } from '../types/game'

const props = defineProps<{
  stage: Stage
  result: StageResult
  essenceEarned: { gold: number; silver: number }
}>()

const emit = defineEmits<{
  continue: []
}>()

const store = useGameStore()

// Visual config per result
const resultConfig = computed(() => {
  const map: Record<StageResult, {
    label: string
    color: string
    glowColor: string
    borderColor: string
    bgColor: string
    description: string
  }> = {
    gold: {
      label: 'Gold',
      color: '#d4af37',
      glowColor: 'rgba(212,175,55,0.6)',
      borderColor: 'rgba(212,175,55,0.5)',
      bgColor: 'rgba(212,175,55,0.07)',
      description: 'Perfect balance. The King and Queen danced as one.',
    },
    silver: {
      label: 'Silver',
      color: '#8ba8b8',
      glowColor: 'rgba(139,168,184,0.6)',
      borderColor: 'rgba(139,168,184,0.45)',
      bgColor: 'rgba(139,168,184,0.06)',
      description: 'Near equilibrium. A worthy transmutation.',
    },
    copper: {
      label: 'Copper',
      color: '#b87333',
      glowColor: 'rgba(184,115,51,0.5)',
      borderColor: 'rgba(184,115,51,0.4)',
      bgColor: 'rgba(184,115,51,0.06)',
      description: 'The scales tilted. Progress, but imperfect.',
    },
    lead: {
      label: 'Lead',
      color: '#6a6a6a',
      glowColor: 'rgba(74,74,74,0.4)',
      borderColor: 'rgba(74,74,74,0.35)',
      bgColor: 'rgba(74,74,74,0.08)',
      description: 'Imbalance prevailed. The mirror has cracked.',
    },
  }
  return map[props.result]
})

// Ability definitions
const abilities = [
  {
    type: 'purify' as const,
    name: 'Purify',
    icon: '✦',
    description: 'Remove all corruption before the next stage.',
    cost: { gold: 3, silver: 0 },
  },
  {
    type: 'foresight' as const,
    name: 'Foresight',
    icon: '◈',
    description: 'See the next 3 cards before playing.',
    cost: { gold: 0, silver: 2 },
  },
  {
    type: 'transmute' as const,
    name: 'Transmute',
    icon: '⚗',
    description: 'Convert a Lead result to Copper.',
    cost: { gold: 1, silver: 1 },
  },
]

function canAffordAbility(cost: { gold: number; silver: number }): boolean {
  return store.canAfford(cost)
}

function useAbility(type: 'purify' | 'foresight' | 'transmute') {
  if (type === 'purify')    store.usePurify()
  if (type === 'foresight') store.useForesight()
  if (type === 'transmute') store.useTransmute()
}

// Show whether an ability is already active
function isAbilityActive(type: 'purify' | 'foresight' | 'transmute'): boolean {
  if (type === 'foresight') return store.state.foresightActive
  if (type === 'transmute') return store.state.transmuteActive
  return false
}

const isLastStage = computed(() => props.stage.id === 7)
</script>

<template>
  <div class="stage-result">
    <!-- Background glow matching result -->
    <div
      class="result-glow"
      :style="{ background: `radial-gradient(ellipse at 50% 30%, ${resultConfig.glowColor} 0%, transparent 60%)` }"
    />

    <div class="result-content">
      <!-- Stage completed label -->
      <p class="result-stage-label">
        Stage {{ stage.id }} Complete
      </p>

      <!-- Result badge -->
      <div
        class="result-badge"
        :style="{
          color: resultConfig.color,
          borderColor: resultConfig.borderColor,
          background: resultConfig.bgColor,
          boxShadow: `0 0 24px ${resultConfig.glowColor}`,
        }"
      >
        <span class="result-badge-label">{{ resultConfig.label }}</span>
      </div>

      <p class="result-description">{{ resultConfig.description }}</p>

      <!-- Sigil earned -->
      <div
        class="sigil-card"
        :style="{ borderColor: resultConfig.borderColor }"
      >
        <p class="sigil-label">Sigil Earned</p>
        <p
          class="sigil-name"
          :style="{ color: resultConfig.color }"
        >
          {{ stage.sigil.name }}
        </p>
        <p class="sigil-description">{{ stage.sigil.description }}</p>
      </div>

      <!-- Essence earned -->
      <div
        v-if="essenceEarned.gold > 0 || essenceEarned.silver > 0"
        class="essence-earned"
      >
        <p class="essence-earned-label">Essence Gained</p>
        <div class="essence-earned-row">
          <span
            v-if="essenceEarned.gold > 0"
            class="essence-earned-item essence-earned-item--gold"
          >
            ☀ +{{ essenceEarned.gold }} Gold
          </span>
          <span
            v-if="essenceEarned.silver > 0"
            class="essence-earned-item essence-earned-item--silver"
          >
            ☽ +{{ essenceEarned.silver }} Silver
          </span>
        </div>

        <!-- Running totals -->
        <div class="essence-totals">
          <span class="essence-total--gold">{{ store.state.essence.gold }} Gold total</span>
          <span class="essence-total--silver">{{ store.state.essence.silver }} Silver total</span>
        </div>
      </div>

      <!-- Abilities -->
      <div class="abilities-section">
        <p class="abilities-label">Spend Essence</p>
        <div class="abilities-grid">
          <button
            v-for="ability in abilities"
            :key="ability.type"
            class="ability-btn"
            :class="{
              'ability-btn--disabled': !canAffordAbility(ability.cost),
              'ability-btn--active': isAbilityActive(ability.type),
            }"
            :disabled="!canAffordAbility(ability.cost) || isAbilityActive(ability.type)"
            @click="useAbility(ability.type)"
          >
            <span class="ability-icon">{{ ability.icon }}</span>
            <span class="ability-name">{{ ability.name }}</span>
            <span class="ability-cost">
              <span
                v-if="ability.cost.gold > 0"
                class="cost-gold"
              >{{ ability.cost.gold }}G</span>
              <span
                v-if="ability.cost.silver > 0"
                class="cost-silver"
              >{{ ability.cost.silver }}S</span>
            </span>
            <span
              v-if="isAbilityActive(ability.type)"
              class="ability-active-badge"
            >Active</span>
            <p class="ability-description">{{ ability.description }}</p>
          </button>
        </div>
      </div>

      <!-- Continue button -->
      <button
        class="btn-continue"
        @click="emit('continue')"
      >
        {{ isLastStage ? 'Complete the Great Work' : 'Continue the Journey' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.stage-result {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  background-color: var(--color-charcoal);
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

.result-glow {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 50%;
  pointer-events: none;
  z-index: 0;
}

.result-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.1rem;
  padding: 2rem 1.5rem calc(2rem + var(--spacing-safe-bottom));
  max-width: 420px;
  width: 100%;
  text-align: center;
  animation: fade-up 0.6s ease both;
}

@keyframes fade-up {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}

.result-stage-label {
  font-family: var(--font-ui);
  font-size: 0.72rem;
  color: rgba(244, 236, 216, 0.35);
  text-transform: uppercase;
  letter-spacing: 0.14em;
  margin: 0;
}

/* Result badge */
.result-badge {
  border: 2px solid;
  border-radius: 8px;
  padding: 0.75rem 2.5rem;
  transition: box-shadow 0.3s ease;
}

.result-badge-label {
  font-family: var(--font-narrative);
  font-size: clamp(2rem, 10vw, 3rem);
  font-weight: 500;
  letter-spacing: 0.06em;
  text-shadow: 0 0 20px currentColor;
}

.result-description {
  font-family: var(--font-narrative);
  font-size: 0.95rem;
  font-style: italic;
  color: rgba(244, 236, 216, 0.6);
  margin: 0;
  max-width: 280px;
  line-height: 1.5;
}

/* Sigil card */
.sigil-card {
  width: 100%;
  border: 1px solid;
  border-radius: 6px;
  padding: 1rem 1.25rem;
  background: rgba(255, 255, 255, 0.02);
  text-align: center;
}

.sigil-label {
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: rgba(244, 236, 216, 0.3);
  margin: 0 0 0.35rem;
  font-family: var(--font-ui);
}

.sigil-name {
  font-family: var(--font-narrative);
  font-size: 1.25rem;
  font-weight: 500;
  margin: 0 0 0.4rem;
  text-shadow: 0 0 12px currentColor;
}

.sigil-description {
  font-family: var(--font-narrative);
  font-size: 0.9rem;
  font-style: italic;
  color: rgba(244, 236, 216, 0.55);
  margin: 0;
  line-height: 1.55;
}

/* Essence earned */
.essence-earned {
  width: 100%;
  background: rgba(212, 175, 55, 0.04);
  border: 1px solid rgba(212, 175, 55, 0.12);
  border-radius: 6px;
  padding: 0.75rem 1rem;
}

.essence-earned-label {
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: rgba(244, 236, 216, 0.3);
  margin: 0 0 0.5rem;
  font-family: var(--font-ui);
}

.essence-earned-row {
  display: flex;
  justify-content: center;
  gap: 1.25rem;
  margin-bottom: 0.4rem;
}

.essence-earned-item {
  font-size: 1rem;
  font-weight: 600;
  font-family: var(--font-ui);
}

.essence-earned-item--gold  { color: var(--color-gold); }
.essence-earned-item--silver { color: var(--color-silver); }

.essence-totals {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

.essence-total--gold {
  font-size: 0.72rem;
  color: rgba(212, 175, 55, 0.45);
  font-family: var(--font-ui);
}

.essence-total--silver {
  font-size: 0.72rem;
  color: rgba(139, 168, 184, 0.45);
  font-family: var(--font-ui);
}

/* Abilities */
.abilities-section {
  width: 100%;
}

.abilities-label {
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: rgba(244, 236, 216, 0.3);
  margin: 0 0 0.6rem;
  font-family: var(--font-ui);
}

.abilities-grid {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.ability-btn {
  width: 100%;
  display: grid;
  grid-template-columns: auto 1fr auto;
  grid-template-rows: auto auto;
  column-gap: 0.65rem;
  row-gap: 0.15rem;
  align-items: center;
  padding: 0.75rem 0.9rem;
  border: 1px solid rgba(212, 175, 55, 0.2);
  border-radius: 5px;
  background: rgba(212, 175, 55, 0.03);
  cursor: pointer;
  text-align: left;
  transition: background 0.12s ease, border-color 0.12s ease;
}

.ability-btn:not(.ability-btn--disabled):not(.ability-btn--active):active {
  background: rgba(212, 175, 55, 0.1);
}

.ability-btn--disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.ability-btn--active {
  border-color: rgba(212, 175, 55, 0.5);
  background: rgba(212, 175, 55, 0.08);
  cursor: default;
}

.ability-icon {
  grid-column: 1;
  grid-row: 1;
  font-size: 1rem;
  color: var(--color-gold);
}

.ability-name {
  grid-column: 2;
  grid-row: 1;
  font-family: var(--font-narrative);
  font-size: 1rem;
  color: var(--color-parchment);
}

.ability-cost {
  grid-column: 3;
  grid-row: 1;
  display: flex;
  gap: 0.3rem;
  align-items: center;
}

.cost-gold   { font-size: 0.75rem; color: var(--color-gold); font-family: var(--font-ui); font-weight: 600; }
.cost-silver { font-size: 0.75rem; color: var(--color-silver); font-family: var(--font-ui); font-weight: 600; }

.ability-active-badge {
  grid-column: 3;
  grid-row: 1;
  font-size: 0.68rem;
  color: var(--color-gold);
  background: rgba(212, 175, 55, 0.15);
  border-radius: 3px;
  padding: 0.1rem 0.4rem;
  font-family: var(--font-ui);
}

.ability-description {
  grid-column: 2 / 4;
  grid-row: 2;
  font-size: 0.75rem;
  color: rgba(244, 236, 216, 0.4);
  margin: 0;
  font-family: var(--font-ui);
  line-height: 1.35;
}

/* Continue button */
.btn-continue {
  font-family: var(--font-narrative);
  font-size: 1.05rem;
  font-weight: 500;
  color: var(--color-charcoal);
  background: linear-gradient(135deg, var(--color-gold) 0%, #c9a227 100%);
  border: none;
  border-radius: 4px;
  padding: 0.9rem 2rem;
  width: 100%;
  cursor: pointer;
  letter-spacing: 0.04em;
  box-shadow: 0 2px 14px rgba(212, 175, 55, 0.3);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  margin-top: 0.25rem;
}

.btn-continue:active {
  transform: scale(0.98);
  box-shadow: 0 1px 6px rgba(212, 175, 55, 0.2);
}
</style>
