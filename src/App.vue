<script setup lang="ts">
import { computed, ref } from 'vue'
import { useGameStore } from './stores/game'
import { stages } from './data/stages'
import type { StageResult } from './types/game'

import TitleScreen      from './components/TitleScreen.vue'
import AzothMap         from './components/AzothMap.vue'
import StageIntro       from './components/StageIntro.vue'
import GameStage        from './components/GameStage.vue'
import StageResultScreen from './components/StageResult.vue'
import GameOverScreen   from './components/GameOverScreen.vue'
import VictoryScreen    from './components/VictoryScreen.vue'

const store = useGameStore()

const screen = computed(() => store.state.screen)

// Current stage data from stages array
const currentStage = computed(() => stages[store.state.currentStage - 1])

// Result of the just-completed stage (shown on StageResult screen)
const lastResult = computed((): StageResult => {
  const r = store.state.stageResults[store.state.currentStage - 1]
  return r ?? 'copper'
})

// Essence earned during the last stage — set by GameStage emit
const lastEssenceEarned = ref({ gold: 0, silver: 0 })

// --- Screen event handlers ---

function onBegin() {
  store.resetGame()
  store.setScreen('map')
}

function onContinue() {
  store.setScreen('map')
}

function onSelectStage(stageNumber: number) {
  // startStage sets currentStage and transitions to 'stage-intro'
  store.startStage(stageNumber)
}

function onEnterCrucible() {
  store.beginPlaying()
}

function onStageComplete(_result: StageResult, essenceEarned: { gold: number; silver: number }) {
  lastEssenceEarned.value = essenceEarned
  // GameStage calls store.completeStage() internally, which transitions to 'stage-result'
  // Nothing extra needed here — reactive screen computed will update the view
}

function onResultContinue() {
  // Advances to next stage (screen → 'map') or victory if stage 7 done
  store.advanceToNextStage()
}

function onTryAgain() {
  // GameOverScreen calls store.resetGame() before emitting — just navigate to title
  store.setScreen('title')
}

function onBeginAgain() {
  // VictoryScreen calls store.resetGame() before emitting — just navigate to title
  store.setScreen('title')
}
</script>

<template>
  <div class="app-shell bg-parchment">
    <!-- Subtle ornate mirror frame border -->
    <div class="mirror-frame" />

    <!-- Screen router with crossfade -->
    <Transition name="screen-fade" mode="out-in">

      <TitleScreen
        v-if="screen === 'title'"
        key="title"
        @begin="onBegin"
        @continue="onContinue"
      />

      <AzothMap
        v-else-if="screen === 'map'"
        key="map"
        @select-stage="onSelectStage"
      />

      <StageIntro
        v-else-if="screen === 'stage-intro'"
        key="stage-intro"
        :stage="currentStage"
        @enter="onEnterCrucible"
      />

      <GameStage
        v-else-if="screen === 'playing'"
        key="playing"
        :stage="currentStage"
        @complete="onStageComplete"
      />

      <StageResultScreen
        v-else-if="screen === 'stage-result'"
        key="stage-result"
        :stage="currentStage"
        :result="lastResult"
        :essence-earned="lastEssenceEarned"
        @continue="onResultContinue"
      />

      <GameOverScreen
        v-else-if="screen === 'game-over'"
        key="game-over"
        @try-again="onTryAgain"
      />

      <VictoryScreen
        v-else-if="screen === 'victory'"
        key="victory"
        @begin-again="onBeginAgain"
      />

    </Transition>
  </div>
</template>

<style scoped>
.app-shell {
  width: 100dvw;
  height: 100dvh;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: stretch;
  justify-content: center;
}

/* Ornate mirror frame: thin gold border with corner accents */
.mirror-frame {
  position: absolute;
  inset: 8px;
  border: 1px solid rgba(212, 175, 55, 0.06);
  border-radius: 4px;
  pointer-events: none;
  z-index: 100;
  box-shadow:
    inset 0 0 0 1px rgba(212, 175, 55, 0.03),
    inset  8px  8px 0 -7px rgba(212, 175, 55, 0.22),
    inset -8px  8px 0 -7px rgba(212, 175, 55, 0.22),
    inset  8px -8px 0 -7px rgba(212, 175, 55, 0.22),
    inset -8px -8px 0 -7px rgba(212, 175, 55, 0.22);
}

/* Screen crossfade transition */
.screen-fade-enter-active,
.screen-fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.screen-fade-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.screen-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* Each screen must fill the container */
:deep(.title-screen),
:deep(.azoth-map),
:deep(.stage-intro),
:deep(.game-stage),
:deep(.stage-result),
:deep(.game-over-screen),
:deep(.victory-screen) {
  width: 100%;
  height: 100%;
}
</style>
