import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { GameState, StageResult, Card } from '../types/game'

const INITIAL_STATE: GameState = {
  screen: 'title',
  currentStage: 1,
  stageResults: [null, null, null, null, null, null, null],
  corruption: 0,
  cracksRemaining: 3,
  essence: { gold: 0, silver: 0 },
  foresightActive: false,
  transmuteActive: false,
  cardsPlayed: [],
}

const STORAGE_KEY = 'alchemist-mirror-save'

function loadState(): GameState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return JSON.parse(saved)
  } catch { /* ignore corrupt saves */ }
  return { ...INITIAL_STATE, stageResults: [...INITIAL_STATE.stageResults] }
}

export const useGameStore = defineStore('game', () => {
  const state = ref<GameState>(loadState())

  // Persist on every mutation
  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.value))
  }

  // Computed
  const currentStageIndex = computed(() => state.value.currentStage - 1)
  const completedStages = computed(() => state.value.stageResults.filter(r => r !== null).length)
  const isGameOver = computed(() => state.value.cracksRemaining <= 0)
  const allStagesComplete = computed(() => state.value.stageResults.every(r => r !== null))

  const alchemicalGrade = computed(() => {
    const results = state.value.stageResults
    const golds = results.filter(r => r === 'gold').length
    const leads = results.filter(r => r === 'lead').length
    if (golds >= 5 && leads === 0) return 'magnum-opus'
    if (golds >= 3 && leads <= 1) return 'adept'
    return 'apprentice'
  })

  // Actions
  function setScreen(screen: GameState['screen']) {
    state.value.screen = screen
    persist()
  }

  function startStage(stageNumber: number) {
    state.value.currentStage = stageNumber
    state.value.screen = 'stage-intro'
    persist()
  }

  function beginPlaying() {
    state.value.screen = 'playing'
    persist()
  }

  function recordCardAction(stageId: number, card: Card, action: 'play' | 'discard') {
    state.value.cardsPlayed.push({ stageId, card, action })
    // No persist here — too frequent during gameplay
  }

  function completeStage(result: StageResult) {
    const idx = state.value.currentStage - 1
    // Apply transmute ability: Lead → Copper
    let finalResult = result
    if (result === 'lead' && state.value.transmuteActive) {
      finalResult = 'copper'
      state.value.transmuteActive = false
    }

    state.value.stageResults[idx] = finalResult

    // Corruption cascade: Lead adds corruption for next stage
    if (finalResult === 'lead') {
      state.value.corruption += 0.15 // ~15% tilt
    } else if (finalResult === 'copper') {
      state.value.corruption += 0.05
    } else if (finalResult === 'gold') {
      state.value.corruption = Math.max(0, state.value.corruption - 0.05)
    }

    state.value.screen = 'stage-result'
    persist()
  }

  function addMirrorCrack() {
    state.value.cracksRemaining--
    if (state.value.cracksRemaining <= 0) {
      state.value.screen = 'game-over'
    }
    persist()
  }

  function earnEssence(type: 'gold' | 'silver', amount: number) {
    state.value.essence[type] += amount
    persist()
  }

  function canAfford(cost: { gold: number; silver: number }): boolean {
    return state.value.essence.gold >= cost.gold && state.value.essence.silver >= cost.silver
  }

  function spendEssence(cost: { gold: number; silver: number }): boolean {
    if (!canAfford(cost)) return false
    state.value.essence.gold -= cost.gold
    state.value.essence.silver -= cost.silver
    persist()
    return true
  }

  function usePurify() {
    if (spendEssence({ gold: 3, silver: 0 })) {
      state.value.corruption = 0
    }
  }

  function useForesight() {
    if (spendEssence({ gold: 0, silver: 2 })) {
      state.value.foresightActive = true
      persist()
    }
  }

  function useTransmute() {
    if (spendEssence({ gold: 1, silver: 1 })) {
      state.value.transmuteActive = true
      persist()
    }
  }

  function advanceToNextStage() {
    if (state.value.currentStage < 7) {
      state.value.currentStage++
      state.value.screen = 'map'
    } else {
      state.value.screen = 'victory'
    }
    persist()
  }

  function resetGame() {
    state.value = {
      ...INITIAL_STATE,
      stageResults: [...INITIAL_STATE.stageResults],
      cardsPlayed: [],
      essence: { gold: 0, silver: 0 },
    }
    persist()
  }

  return {
    state,
    currentStageIndex,
    completedStages,
    isGameOver,
    allStagesComplete,
    alchemicalGrade,
    setScreen,
    startStage,
    beginPlaying,
    recordCardAction,
    completeStage,
    addMirrorCrack,
    earnEssence,
    canAfford,
    spendEssence,
    usePurify,
    useForesight,
    useTransmute,
    advanceToNextStage,
    resetGame,
  }
})
