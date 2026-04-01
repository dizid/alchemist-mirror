import type { Stage } from '../types/game'

export const stages: Stage[] = [
  {
    id: 1,
    name: 'Calcination',
    alchemicalName: 'Calcinatio',
    symbol: '🪶', // The Crow
    domain: 'Career / Ego',
    dilemma: 'Your "perfect" system fails spectacularly in public. A colleague points out a rookie mistake in front of everyone.',
    timeLimit: 90,
    discardLimit: null, // Tutorial: unlimited discards
    baseCurruption: 0,
    sigil: {
      name: 'The Sigil of Ash',
      description: 'You have burned the ego\'s need to be right. From the ashes, a sturdier foundation grows.',
    },
    cards: [
      // King cards (logic-heavy, positive weight)
      { id: 'c1-k1', text: 'Delete the failed code and rewrite it tonight', type: 'king', weight: 2, essence: 'gold' },
      { id: 'c1-k2', text: 'Analyze exactly what went wrong, line by line', type: 'king', weight: 1, essence: 'gold' },
      { id: 'c1-k3', text: 'Set up automated tests to prevent this again', type: 'king', weight: 2, essence: 'gold' },
      { id: 'c1-k4', text: 'Redirect the conversation to the project roadmap', type: 'king', weight: 1, essence: 'silver' },
      { id: 'c1-k5', text: 'Document the failure as a "lessons learned" report', type: 'king', weight: 1, essence: 'gold' },
      { id: 'c1-k6', text: 'Quietly fix the bug and pretend it never happened', type: 'king', weight: 3, essence: 'silver', chain: { nextBias: 'king', count: 2 } },
      { id: 'c1-k7', text: 'Ask for a code review process to catch future errors', type: 'king', weight: 1, essence: 'gold' },
      { id: 'c1-k8', text: 'Calculate the actual business impact — is it even significant?', type: 'king', weight: 2, essence: 'silver' },

      // Queen cards (emotion-heavy, negative weight)
      { id: 'c1-q1', text: 'Acknowledge the embarrassment to yourself first', type: 'queen', weight: -1, essence: 'silver' },
      { id: 'c1-q2', text: 'Thank your colleague for catching the mistake', type: 'queen', weight: -1, essence: 'gold' },
      { id: 'c1-q3', text: 'Take a walk before touching the code again', type: 'queen', weight: -2, essence: 'silver' },
      { id: 'c1-q4', text: 'Admit to the team that you rushed and cut corners', type: 'queen', weight: -2, essence: 'gold' },
      { id: 'c1-q5', text: 'Sit with the shame — let it pass through you', type: 'queen', weight: -3, essence: 'silver', chain: { nextBias: 'queen', count: 2 } },
      { id: 'c1-q6', text: 'Remember that everyone fails — this is human', type: 'queen', weight: -1, essence: 'silver' },
      { id: 'c1-q7', text: 'Journal about what you were really afraid of', type: 'queen', weight: -2, essence: 'silver' },
      { id: 'c1-q8', text: 'Call a friend and vent about the whole thing', type: 'queen', weight: -1, essence: 'silver' },

      // Mixed cards (small weight, appear later)
      { id: 'c1-m1', text: 'Own the mistake publicly, then fix it systematically', type: 'mixed', weight: 0, essence: 'gold' },
      { id: 'c1-m2', text: 'Accept the lesson, then build a better process', type: 'mixed', weight: 0, essence: 'gold' },
    ],
  },
  {
    id: 2,
    name: 'Dissolution',
    alchemicalName: 'Solutio',
    symbol: '🐉', // The Sea Monster
    domain: 'Letting Go',
    dilemma: 'A new technology renders your passion project obsolete overnight. Months of work, suddenly irrelevant.',
    timeLimit: 90,
    discardLimit: null,
    baseCurruption: 0,
    sigil: {
      name: 'The Sigil of the Tide',
      description: 'By letting go of the fixed past, you allowed the future to flow in.',
    },
    cards: [
      { id: 'c2-k1', text: 'Pivot immediately — adapt the core idea to the new tech', type: 'king', weight: 2, essence: 'gold' },
      { id: 'c2-k2', text: 'Research the competitor and find their weakness', type: 'king', weight: 2, essence: 'silver' },
      { id: 'c2-k3', text: 'Extract the reusable parts and archive the rest', type: 'king', weight: 1, essence: 'gold' },
      { id: 'c2-k4', text: 'Calculate the sunk cost and decide rationally', type: 'king', weight: 1, essence: 'silver' },
      { id: 'c2-k5', text: 'Start a new project today — momentum is everything', type: 'king', weight: 3, essence: 'gold', chain: { nextBias: 'king', count: 2 } },
      { id: 'c2-k6', text: 'Study what made the new technology succeed', type: 'king', weight: 1, essence: 'gold' },
      { id: 'c2-k7', text: 'Set a deadline: grieve for one day, then move on', type: 'king', weight: 2, essence: 'silver' },
      { id: 'c2-k8', text: 'List the skills you gained — the project wasn\'t wasted', type: 'king', weight: 1, essence: 'gold' },

      { id: 'c2-q1', text: 'Let yourself feel the grief of lost work', type: 'queen', weight: -2, essence: 'silver' },
      { id: 'c2-q2', text: 'Sit in the uncertainty — you don\'t need a plan yet', type: 'queen', weight: -2, essence: 'silver' },
      { id: 'c2-q3', text: 'Talk to someone who understands creative loss', type: 'queen', weight: -1, essence: 'silver' },
      { id: 'c2-q4', text: 'Honor what you built, even if the world moved on', type: 'queen', weight: -1, essence: 'gold' },
      { id: 'c2-q5', text: 'Cry if you need to — it was more than just code', type: 'queen', weight: -3, essence: 'silver', chain: { nextBias: 'queen', count: 2 } },
      { id: 'c2-q6', text: 'Remember why you started — was it ever about the market?', type: 'queen', weight: -1, essence: 'gold' },
      { id: 'c2-q7', text: 'Take a week off before making any decisions', type: 'queen', weight: -2, essence: 'silver' },
      { id: 'c2-q8', text: 'Write a farewell letter to the project', type: 'queen', weight: -1, essence: 'silver' },

      { id: 'c2-m1', text: 'Mourn the old, then plant seeds in new soil', type: 'mixed', weight: 0, essence: 'gold' },
      { id: 'c2-m2', text: 'Let the current carry you — adapt without forcing', type: 'mixed', weight: 0, essence: 'gold' },
    ],
  },
  {
    id: 3,
    name: 'Separation',
    alchemicalName: 'Separatio',
    symbol: '🦅', // The Two-Headed Bird
    domain: 'Identity',
    dilemma: 'Everyone wants you to change your core feature. The critics are loud, the fans are quiet. You\'re paralyzed.',
    timeLimit: 90,
    discardLimit: 5, // Limited discards — must commit
    baseCurruption: 0,
    sigil: {
      name: 'The Sigil of the Gale',
      description: 'The sword of discernment cut through the noise. You can hear truth without being wounded.',
    },
    cards: [
      { id: 'c3-k1', text: 'Survey the users — let data decide, not feelings', type: 'king', weight: 2, essence: 'gold' },
      { id: 'c3-k2', text: 'A/B test both versions and measure retention', type: 'king', weight: 1, essence: 'gold' },
      { id: 'c3-k3', text: 'Filter feedback: separate bugs from taste preferences', type: 'king', weight: 1, essence: 'gold' },
      { id: 'c3-k4', text: 'Give the critics what they want — the customer is right', type: 'king', weight: 3, essence: 'silver', chain: { nextBias: 'king', count: 1 } },
      { id: 'c3-k5', text: 'Build the change as an option, not a replacement', type: 'king', weight: 1, essence: 'gold' },
      { id: 'c3-k6', text: 'Set clear criteria for what feedback you\'ll act on', type: 'king', weight: 1, essence: 'gold' },
      { id: 'c3-k7', text: 'Analyze which critics are in your target audience', type: 'king', weight: 2, essence: 'silver' },

      { id: 'c3-q1', text: 'Trust your original vision — you knew something they don\'t', type: 'queen', weight: -2, essence: 'silver' },
      { id: 'c3-q2', text: 'Ask yourself: does the criticism hurt because it\'s true?', type: 'queen', weight: -1, essence: 'gold' },
      { id: 'c3-q3', text: 'Stop reading feedback for a week and reconnect with why you started', type: 'queen', weight: -2, essence: 'silver' },
      { id: 'c3-q4', text: 'Protect your creative energy — not everyone deserves your attention', type: 'queen', weight: -3, essence: 'silver', chain: { nextBias: 'queen', count: 1 } },
      { id: 'c3-q5', text: 'Talk to one quiet fan about what they actually love', type: 'queen', weight: -1, essence: 'gold' },
      { id: 'c3-q6', text: 'Accept that you can\'t please everyone — and that\'s okay', type: 'queen', weight: -1, essence: 'silver' },
      { id: 'c3-q7', text: 'Journal about what the core feature means to you personally', type: 'queen', weight: -2, essence: 'silver' },

      { id: 'c3-m1', text: 'Separate the signal from the noise, then follow the signal', type: 'mixed', weight: 0, essence: 'gold' },
      { id: 'c3-m2', text: 'Listen to the data and your gut — they\'re both maps', type: 'mixed', weight: 0, essence: 'gold' },
    ],
  },
  {
    id: 4,
    name: 'Conjunction',
    alchemicalName: 'Conjunctio',
    symbol: '👑', // The Rebis / Sacred Marriage
    domain: 'Relationships',
    dilemma: 'To scale your project, you need a partner or investor. But their vision clashes with yours. Sell out or burn out?',
    timeLimit: 90,
    discardLimit: null,
    baseCurruption: 0,
    sigil: {
      name: 'The Sigil of the Rebis',
      description: 'The King and Queen ceased their war. Your logic now has a heart, and your heart has a plan.',
    },
    cards: [
      { id: 'c4-k1', text: 'Negotiate hard — keep 51% control no matter what', type: 'king', weight: 2, essence: 'gold' },
      { id: 'c4-k2', text: 'Write an ironclad contract protecting your core vision', type: 'king', weight: 1, essence: 'gold' },
      { id: 'c4-k3', text: 'Take the money and optimize — sentiment doesn\'t scale', type: 'king', weight: 3, essence: 'silver', chain: { nextBias: 'king', count: 2 } },
      { id: 'c4-k4', text: 'Run the numbers: can you actually survive without them?', type: 'king', weight: 1, essence: 'silver' },
      { id: 'c4-k5', text: 'Set quarterly checkpoints to re-evaluate the partnership', type: 'king', weight: 1, essence: 'gold' },
      { id: 'c4-k6', text: 'Find a partner who brings skills, not just money', type: 'king', weight: 1, essence: 'gold' },
      { id: 'c4-k7', text: 'Bootstrap harder — you don\'t need anyone', type: 'king', weight: 2, essence: 'silver' },

      { id: 'c4-q1', text: 'Ask: can you truly share this thing you built from your heart?', type: 'queen', weight: -1, essence: 'silver' },
      { id: 'c4-q2', text: 'Stay small and authentic — money changes everything', type: 'queen', weight: -3, essence: 'silver', chain: { nextBias: 'queen', count: 2 } },
      { id: 'c4-q3', text: 'Find someone who loves the project as much as you do', type: 'queen', weight: -1, essence: 'gold' },
      { id: 'c4-q4', text: 'Sleep on it for a month — urgency is the enemy of wisdom', type: 'queen', weight: -2, essence: 'silver' },
      { id: 'c4-q5', text: 'Trust your gut: if it feels wrong, it probably is', type: 'queen', weight: -2, essence: 'silver' },
      { id: 'c4-q6', text: 'Imagine the project in 5 years — what version makes you proud?', type: 'queen', weight: -1, essence: 'gold' },
      { id: 'c4-q7', text: 'The best partnerships feel like friendship, not business', type: 'queen', weight: -1, essence: 'silver' },

      { id: 'c4-m1', text: 'Scale with soul — find the third way between selling out and burning out', type: 'mixed', weight: 0, essence: 'gold' },
      { id: 'c4-m2', text: 'Merge visions: the strongest alloy needs both metals', type: 'mixed', weight: 0, essence: 'gold' },
      { id: 'c4-m3', text: 'Partner on terms that protect both the dream and the plan', type: 'mixed', weight: 0, essence: 'gold' },
    ],
  },
  {
    id: 5,
    name: 'Fermentation',
    alchemicalName: 'Fermentatio',
    symbol: '🌱', // The Rot / Growth
    domain: 'Resilience',
    dilemma: 'The excitement has faded. Growth has plateaued. The "boring middle" stretches endlessly. Something shiny beckons.',
    timeLimit: 90,
    discardLimit: null,
    baseCurruption: 0.1, // Stage starts slightly corrupted regardless
    sigil: {
      name: 'The Sigil of the Root',
      description: 'In the quiet rot of the boring middle, you found the strength to stay. Gold shimmers in the dark.',
    },
    cards: [
      { id: 'c5-k1', text: 'Set micro-goals — break the plateau into daily wins', type: 'king', weight: 1, essence: 'gold' },
      { id: 'c5-k2', text: 'Measure everything — find the hidden growth you\'re missing', type: 'king', weight: 2, essence: 'gold' },
      { id: 'c5-k3', text: 'Cut scope ruthlessly — do less, but deeper', type: 'king', weight: 1, essence: 'gold' },
      { id: 'c5-k4', text: 'Start the shiny new thing — this one is dead', type: 'king', weight: 3, essence: 'silver', chain: { nextBias: 'king', count: 2 } },
      { id: 'c5-k5', text: 'Automate the boring parts so you can focus on what matters', type: 'king', weight: 1, essence: 'gold' },
      { id: 'c5-k6', text: 'Study someone who pushed through their "boring middle"', type: 'king', weight: 1, essence: 'silver' },
      { id: 'c5-k7', text: 'Schedule deep work blocks — discipline beats motivation', type: 'king', weight: 2, essence: 'gold' },

      { id: 'c5-q1', text: 'Sit with the boredom — it\'s composting into something', type: 'queen', weight: -2, essence: 'silver' },
      { id: 'c5-q2', text: 'Remember the fire that started this — is it still there?', type: 'queen', weight: -1, essence: 'gold' },
      { id: 'c5-q3', text: 'Rest without guilt — you\'ve earned it', type: 'queen', weight: -2, essence: 'silver' },
      { id: 'c5-q4', text: 'The plateau is where mastery lives — embrace the slowness', type: 'queen', weight: -1, essence: 'gold' },
      { id: 'c5-q5', text: 'Give up — maybe this isn\'t your path after all', type: 'queen', weight: -3, essence: 'silver', chain: { nextBias: 'queen', count: 2 } },
      { id: 'c5-q6', text: 'Take a sabbatical and come back with fresh eyes', type: 'queen', weight: -2, essence: 'silver' },
      { id: 'c5-q7', text: 'Find joy in the craft itself, not just the results', type: 'queen', weight: -1, essence: 'silver' },

      { id: 'c5-m1', text: 'Patience and persistence — the roots grow in the dark', type: 'mixed', weight: 0, essence: 'gold' },
      { id: 'c5-m2', text: 'Stay, but evolve — the boring middle is the forge', type: 'mixed', weight: 0, essence: 'gold' },
    ],
  },
  {
    id: 6,
    name: 'Distillation',
    alchemicalName: 'Distillatio',
    symbol: '💧', // The Vapor / Essence
    domain: 'Clarity',
    dilemma: 'Success brought a flood of ideas. You want to add everything. But the core is drowning in features.',
    timeLimit: 75, // Shorter timer
    discardLimit: null,
    baseCurruption: 0,
    sigil: {
      name: 'The Sigil of the Essence',
      description: 'You stripped away the "more" to find the "enough." Your vision is a single, pure drop of truth.',
    },
    cards: [
      // Fewer cards, heavier weights — each choice matters more
      { id: 'c6-k1', text: 'Kill 80% of your features — ship the essential 20%', type: 'king', weight: 2, essence: 'gold' },
      { id: 'c6-k2', text: 'Add everything the users ask for — growth above all', type: 'king', weight: 3, essence: 'silver', chain: { nextBias: 'king', count: 1 } },
      { id: 'c6-k3', text: 'Build a framework that supports infinite features', type: 'king', weight: 2, essence: 'silver' },
      { id: 'c6-k4', text: 'Prioritize by revenue impact, cut everything else', type: 'king', weight: 1, essence: 'gold' },
      { id: 'c6-k5', text: 'Hire someone to handle the features you can\'t', type: 'king', weight: 1, essence: 'silver' },

      { id: 'c6-q1', text: 'Each feature dilutes the soul — protect the original spark', type: 'queen', weight: -2, essence: 'gold' },
      { id: 'c6-q2', text: 'Ask: which features make you feel proud, not just productive?', type: 'queen', weight: -1, essence: 'gold' },
      { id: 'c6-q3', text: 'Say no to everything for a month — see what survives', type: 'queen', weight: -2, essence: 'silver' },
      { id: 'c6-q4', text: 'Keep only what sparks joy — this isn\'t just logic', type: 'queen', weight: -3, essence: 'silver', chain: { nextBias: 'queen', count: 1 } },
      { id: 'c6-q5', text: 'Simplicity is its own kind of beauty', type: 'queen', weight: -1, essence: 'silver' },

      { id: 'c6-m1', text: 'Distill to the essence — one feature, done perfectly', type: 'mixed', weight: 0, essence: 'gold' },
      { id: 'c6-m2', text: 'Perfect is not when nothing is left to add, but when nothing is left to take away', type: 'mixed', weight: 0, essence: 'gold' },
    ],
  },
  {
    id: 7,
    name: 'Coagulation',
    alchemicalName: 'Coagulatio',
    symbol: '🦄', // The Unicorn / The Stone
    domain: 'Legacy',
    dilemma: 'The work is done. It is pure. Now you must release it. The final fear: what if the world doesn\'t want your gold?',
    timeLimit: null, // No timer — calm, deliberate
    discardLimit: null,
    baseCurruption: 0,
    sigil: {
      name: 'The Lapis Philosophorum',
      description: 'The Great Work is complete. You turned leaden thoughts into golden action. Go forth and build.',
    },
    cards: [
      { id: 'c7-k1', text: 'Ship it today — perfection is the enemy of done', type: 'king', weight: 2, essence: 'gold' },
      { id: 'c7-k2', text: 'Build a launch strategy first — timing is everything', type: 'king', weight: 1, essence: 'gold' },
      { id: 'c7-k3', text: 'Get pre-launch feedback from 10 trusted people', type: 'king', weight: 1, essence: 'gold' },
      { id: 'c7-k4', text: 'Set clear success metrics before you release', type: 'king', weight: 1, essence: 'silver' },
      { id: 'c7-k5', text: 'Keep it hidden until it\'s truly perfect', type: 'king', weight: 3, essence: 'silver', chain: { nextBias: 'king', count: 1 } },

      { id: 'c7-q1', text: 'Release it with love — the work is a gift, not a product', type: 'queen', weight: -1, essence: 'gold' },
      { id: 'c7-q2', text: 'Accept that it will be misunderstood — and that\'s okay', type: 'queen', weight: -1, essence: 'gold' },
      { id: 'c7-q3', text: 'What if failure is just another form of transformation?', type: 'queen', weight: -2, essence: 'silver' },
      { id: 'c7-q4', text: 'The work changed you — that was always the real point', type: 'queen', weight: -1, essence: 'gold' },
      { id: 'c7-q5', text: 'Never release it — keep it safe in your heart forever', type: 'queen', weight: -3, essence: 'silver', chain: { nextBias: 'queen', count: 1 } },

      { id: 'c7-m1', text: 'Let it go with open hands — it belongs to the world now', type: 'mixed', weight: 0, essence: 'gold' },
      { id: 'c7-m2', text: 'You didn\'t find the stone — you became the stone', type: 'mixed', weight: 0, essence: 'gold' },
      { id: 'c7-m3', text: 'Ship it, learn, evolve — the Great Work never truly ends', type: 'mixed', weight: 0, essence: 'gold' },
    ],
  },
]
