export type CardType = 'king' | 'queen' | 'mixed'

export interface ChainEffect {
  /** Bias the next N cards toward this type */
  nextBias: CardType
  /** How many subsequent cards are affected */
  count: number
}

export interface Card {
  id: string
  text: string
  type: CardType
  /** How much this card tips the scale. Positive = King side, negative = Queen side */
  weight: number
  /** Optional chain effect on future cards */
  chain?: ChainEffect
  /** Type of essence earned when this card is played */
  essence: 'gold' | 'silver'
}

export type StageResult = 'gold' | 'silver' | 'copper' | 'lead'

export interface Stage {
  id: number
  name: string
  alchemicalName: string
  symbol: string
  domain: string
  dilemma: string
  /** Time limit in seconds. null = no timer (Stage 7) */
  timeLimit: number | null
  /** Max discards allowed. null = unlimited */
  discardLimit: number | null
  /** Base corruption offset for this stage (Stage 5 starts corrupted) */
  baseCurruption: number
  /** Cards for this stage */
  cards: Card[]
  sigil: {
    name: string
    description: string
  }
}

export interface EssenceBank {
  gold: number
  silver: number
}

export type AbilityType = 'purify' | 'foresight' | 'transmute'

export interface Ability {
  type: AbilityType
  name: string
  description: string
  cost: { gold: number; silver: number }
}

export interface GameState {
  /** Current screen */
  screen: 'title' | 'map' | 'stage-intro' | 'playing' | 'stage-result' | 'game-over' | 'victory'
  /** Current stage (1-7) */
  currentStage: number
  /** Results per stage */
  stageResults: (StageResult | null)[]
  /** Current corruption offset (accumulated from Lead results) */
  corruption: number
  /** Mirror cracks remaining (starts at 3, game over at 0) */
  cracksRemaining: number
  /** Essence earned */
  essence: EssenceBank
  /** Whether foresight is active for next stage */
  foresightActive: boolean
  /** Whether transmute is active for next stage */
  transmuteActive: boolean
  /** Cards played history for end-game summary */
  cardsPlayed: { stageId: number; card: Card; action: 'play' | 'discard' }[]
}

/** Scale physics state — updated every animation frame */
export interface ScaleState {
  /** Current angle in radians. 0 = balanced. Positive = King side, Negative = Queen side */
  angle: number
  /** Angular velocity */
  velocity: number
  /** Rest position offset from corruption */
  restOffset: number
}
