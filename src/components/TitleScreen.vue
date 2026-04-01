<script setup lang="ts">
import { ref, onMounted } from 'vue'

const emit = defineEmits<{
  begin: []
  continue: []
}>()

// Check if a save exists in localStorage
const hasSave = ref(false)
const visible = ref(false)

onMounted(() => {
  try {
    const saved = localStorage.getItem('alchemist-mirror-save')
    if (saved) {
      const data = JSON.parse(saved)
      // A real save has progress beyond the title screen
      hasSave.value = data?.screen !== 'title' || data?.currentStage > 1
    }
  } catch {
    hasSave.value = false
  }
  // Trigger fade-in on next tick
  setTimeout(() => { visible.value = true }, 50)
})
</script>

<template>
  <div
    class="title-screen"
    :class="{ 'is-visible': visible }"
  >
    <!-- Background ornamental rings -->
    <div class="ornament-ring ornament-ring--outer" />
    <div class="ornament-ring ornament-ring--inner" />

    <!-- Main content -->
    <div class="title-content">
      <!-- Alchemical symbol above title -->
      <div class="rebis-symbol">☿</div>

      <!-- Title -->
      <h1 class="game-title glow-sulfur">
        The Alchemist's Mirror
      </h1>

      <!-- Subtitle -->
      <p class="game-subtitle">
        Balance the King and Queen within
      </p>

      <!-- Divider -->
      <div class="title-divider">
        <span>✦</span>
        <span class="divider-line" />
        <span>✦</span>
      </div>

      <!-- Buttons -->
      <div class="title-buttons">
        <button
          class="btn-primary"
          @click="emit('begin')"
        >
          Begin the Great Work
        </button>

        <button
          v-if="hasSave"
          class="btn-secondary"
          @click="emit('continue')"
        >
          Continue the Work
        </button>
      </div>

      <!-- Footer tagline -->
      <p class="title-footer">
        Seven stages. One mirror. No escape.
      </p>
    </div>
  </div>
</template>

<style scoped>
.title-screen {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--color-charcoal);
  background-image:
    radial-gradient(ellipse at 50% 30%, rgba(212, 175, 55, 0.06) 0%, transparent 60%),
    radial-gradient(ellipse at 50% 80%, rgba(139, 168, 184, 0.04) 0%, transparent 50%);
  overflow: hidden;
  opacity: 0;
  transition: opacity 1.2s ease;
}

.title-screen.is-visible {
  opacity: 1;
}

/* Ornamental rings */
.ornament-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  border-radius: 50%;
  border: 1px solid rgba(212, 175, 55, 0.08);
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.ornament-ring--outer {
  width: min(500px, 130vw);
  height: min(500px, 130vw);
}

.ornament-ring--inner {
  width: min(380px, 98vw);
  height: min(380px, 98vw);
  border-color: rgba(212, 175, 55, 0.05);
}

/* Content layout */
.title-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 2rem 1.5rem;
  text-align: center;
  max-width: 420px;
  width: 100%;
  /* Staggered fade-in */
  animation: content-rise 1.4s ease 0.2s both;
}

@keyframes content-rise {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}

.rebis-symbol {
  font-size: 2.5rem;
  color: var(--color-gold);
  opacity: 0.7;
  margin-bottom: 0.25rem;
  font-family: var(--font-narrative);
}

.game-title {
  font-family: var(--font-narrative);
  font-size: clamp(1.8rem, 8vw, 2.8rem);
  font-weight: 500;
  color: var(--color-gold);
  line-height: 1.2;
  margin: 0;
  letter-spacing: 0.02em;
  text-shadow: 0 0 20px rgba(212, 175, 55, 0.5), 0 0 40px rgba(212, 175, 55, 0.2);
}

.game-subtitle {
  font-family: var(--font-narrative);
  font-size: clamp(0.95rem, 4vw, 1.15rem);
  color: var(--color-parchment);
  opacity: 0.7;
  margin: 0;
  letter-spacing: 0.08em;
  font-style: italic;
}

/* Ornamental divider */
.title-divider {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  max-width: 200px;
  color: var(--color-gold);
  opacity: 0.4;
  font-size: 0.6rem;
  margin: 0.25rem 0;
}

.divider-line {
  flex: 1;
  height: 1px;
  background: currentColor;
}

/* Buttons */
.title-buttons {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  width: 100%;
  max-width: 280px;
  margin-top: 0.5rem;
}

.btn-primary {
  font-family: var(--font-narrative);
  font-size: 1.1rem;
  font-weight: 500;
  color: var(--color-charcoal);
  background: linear-gradient(135deg, var(--color-gold) 0%, #c9a227 100%);
  border: none;
  border-radius: 4px;
  padding: 0.85rem 2rem;
  cursor: pointer;
  letter-spacing: 0.04em;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  box-shadow: 0 2px 12px rgba(212, 175, 55, 0.3);
}

.btn-primary:active {
  transform: scale(0.97);
  box-shadow: 0 1px 6px rgba(212, 175, 55, 0.2);
}

.btn-secondary {
  font-family: var(--font-narrative);
  font-size: 1rem;
  color: var(--color-silver);
  background: transparent;
  border: 1px solid rgba(139, 168, 184, 0.4);
  border-radius: 4px;
  padding: 0.75rem 2rem;
  cursor: pointer;
  letter-spacing: 0.04em;
  transition: border-color 0.15s ease, color 0.15s ease;
}

.btn-secondary:active {
  border-color: var(--color-silver);
  color: var(--color-parchment);
}

.title-footer {
  font-family: var(--font-ui);
  font-size: 0.7rem;
  color: var(--color-parchment);
  opacity: 0.25;
  margin: 0.5rem 0 0;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
</style>
