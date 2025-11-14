/**
 * AI Difficulty System for Maze Legends
 *
 * Defines 5 difficulty levels with different behaviors:
 * - Easy: Makes frequent mistakes, slow reactions (70% player win rate)
 * - Medium: Moderate skill level (55% player win rate)
 * - Hard: Skilled opponent (45% player win rate)
 * - Expert: Near-perfect play (30% player win rate)
 * - Adaptive: Adjusts based on player performance
 *
 * @module AIDifficulty
 */

/**
 * Difficulty level enum
 */
export enum AIDifficultyLevel {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard',
  EXPERT = 'expert',
  ADAPTIVE = 'adaptive'
}

/**
 * Bot names with emojis for each difficulty
 */
export interface BotName {
  name: string;
  emoji: string;
}

/**
 * Difficulty configuration
 */
export interface DifficultyConfig {
  name: string;
  level: AIDifficultyLevel;

  // Movement parameters
  speedMultiplier: number;        // 0.7 to 1.0 (Easy to Expert)

  // Decision making
  mistakeProbability: number;      // 0.01 to 0.15 (Expert to Easy)
  reactionDelay: number;           // 50ms to 500ms (Expert to Easy)
  pathAccuracy: number;            // 0.7 to 0.99 (Easy to Expert)
  itemUseAccuracy: number;         // 0.4 to 0.95 (Easy to Expert)

  // Adventure Mode
  creatureAvoidance: number;       // 0.5 to 1.0 (risk-taking to cautious)
  keyPriority: number;             // 0.3 to 0.9 (ignore to prioritize)

  // Human-like behavior
  overshootProbability: number;    // 0.05 to 0.20 (Expert to Easy)
  correctionDelay: number;         // 50ms to 300ms
  intersectionSlowdown: number;    // 0.9 to 0.6 (Expert to Easy)

  // Bot personality
  botNames: BotName[];

  // Performance metrics (target win rates)
  targetPlayerWinRate: number;     // 0.30 to 0.70
}

/**
 * All difficulty configurations
 */
export const DIFFICULTY_CONFIGS: Record<AIDifficultyLevel, DifficultyConfig> = {
  [AIDifficultyLevel.EASY]: {
    name: 'Easy',
    level: AIDifficultyLevel.EASY,

    // Movement
    speedMultiplier: 0.7,

    // Decision making
    mistakeProbability: 0.15,      // 15% chance of wrong turn
    reactionDelay: 500,             // 500ms thinking time
    pathAccuracy: 0.70,             // Often takes suboptimal paths
    itemUseAccuracy: 0.40,          // Poor item usage

    // Adventure Mode
    creatureAvoidance: 0.5,         // Takes more risks
    keyPriority: 0.3,               // Doesn't prioritize keys

    // Human-like behavior
    overshootProbability: 0.20,     // Overshoots turns frequently
    correctionDelay: 300,           // Slow to correct
    intersectionSlowdown: 0.6,      // Slows down a lot at junctions

    // Bot names
    botNames: [
      { name: 'Speedy Snail', emoji: '🐌' },
      { name: 'Sleepy Turtle', emoji: '🐢' },
      { name: 'Dizzy Duckling', emoji: '🦆' },
      { name: 'Clumsy Crab', emoji: '🦀' },
      { name: 'Wandering Worm', emoji: '🐛' }
    ],

    targetPlayerWinRate: 0.70
  },

  [AIDifficultyLevel.MEDIUM]: {
    name: 'Medium',
    level: AIDifficultyLevel.MEDIUM,

    // Movement
    speedMultiplier: 0.85,

    // Decision making
    mistakeProbability: 0.08,       // 8% chance of wrong turn
    reactionDelay: 300,             // 300ms thinking time
    pathAccuracy: 0.85,             // Usually good paths
    itemUseAccuracy: 0.65,          // Decent item usage

    // Adventure Mode
    creatureAvoidance: 0.7,         // Balanced risk-taking
    keyPriority: 0.6,               // Sometimes goes for keys

    // Human-like behavior
    overshootProbability: 0.12,     // Occasional overshoots
    correctionDelay: 150,           // Medium correction speed
    intersectionSlowdown: 0.75,     // Moderate slowdown

    // Bot names
    botNames: [
      { name: 'Racing Rabbit', emoji: '🐰' },
      { name: 'Clever Fox', emoji: '🦊' },
      { name: 'Swift Squirrel', emoji: '🐿️' },
      { name: 'Nimble Mouse', emoji: '🐭' },
      { name: 'Quick Deer', emoji: '🦌' }
    ],

    targetPlayerWinRate: 0.55
  },

  [AIDifficultyLevel.HARD]: {
    name: 'Hard',
    level: AIDifficultyLevel.HARD,

    // Movement
    speedMultiplier: 0.95,

    // Decision making
    mistakeProbability: 0.03,       // 3% chance of wrong turn
    reactionDelay: 150,             // 150ms thinking time
    pathAccuracy: 0.95,             // Nearly optimal paths
    itemUseAccuracy: 0.85,          // Good item usage

    // Adventure Mode
    creatureAvoidance: 0.85,        // Cautious around creatures
    keyPriority: 0.8,               // Actively seeks keys

    // Human-like behavior
    overshootProbability: 0.08,     // Rare overshoots
    correctionDelay: 75,            // Quick corrections
    intersectionSlowdown: 0.85,     // Slight slowdown

    // Bot names
    botNames: [
      { name: 'Lightning Cheetah', emoji: '🐆' },
      { name: 'Eagle Eye', emoji: '🦅' },
      { name: 'Turbo Tiger', emoji: '🐯' },
      { name: 'Flash Falcon', emoji: '🦅' },
      { name: 'Speedy Panther', emoji: '🐆' }
    ],

    targetPlayerWinRate: 0.45
  },

  [AIDifficultyLevel.EXPERT]: {
    name: 'Expert',
    level: AIDifficultyLevel.EXPERT,

    // Movement
    speedMultiplier: 1.0,

    // Decision making
    mistakeProbability: 0.01,       // 1% chance of wrong turn
    reactionDelay: 50,              // 50ms thinking time
    pathAccuracy: 0.99,             // Nearly perfect paths
    itemUseAccuracy: 0.95,          // Expert item usage

    // Adventure Mode
    creatureAvoidance: 0.95,        // Very cautious
    keyPriority: 0.9,               // Always goes for keys

    // Human-like behavior
    overshootProbability: 0.05,     // Very rare overshoots
    correctionDelay: 50,            // Instant corrections
    intersectionSlowdown: 0.9,      // Minimal slowdown

    // Bot names
    botNames: [
      { name: 'Maze Master', emoji: '👑' },
      { name: 'The Champion', emoji: '🏆' },
      { name: 'Legend', emoji: '💫' },
      { name: 'Grandmaster', emoji: '🎖️' },
      { name: 'Ace', emoji: '⭐' }
    ],

    targetPlayerWinRate: 0.30
  },

  [AIDifficultyLevel.ADAPTIVE]: {
    name: 'Adaptive',
    level: AIDifficultyLevel.ADAPTIVE,

    // Start at Medium difficulty (will adjust)
    speedMultiplier: 0.85,
    mistakeProbability: 0.08,
    reactionDelay: 300,
    pathAccuracy: 0.85,
    itemUseAccuracy: 0.65,
    creatureAvoidance: 0.7,
    keyPriority: 0.6,
    overshootProbability: 0.12,
    correctionDelay: 150,
    intersectionSlowdown: 0.75,

    // Bot names
    botNames: [
      { name: 'Adaptive AI', emoji: '🤖' },
      { name: 'Smart Bot', emoji: '🧠' },
      { name: 'Learning AI', emoji: '📚' },
      { name: 'Evolving Bot', emoji: '🔄' },
      { name: 'Dynamic AI', emoji: '⚡' }
    ],

    targetPlayerWinRate: 0.50  // Aims for balanced matches
  }
};

/**
 * Get difficulty config by level
 */
export function getDifficultyConfig(level: AIDifficultyLevel): DifficultyConfig {
  return DIFFICULTY_CONFIGS[level];
}

/**
 * Get random bot name for difficulty level
 */
export function getRandomBotName(level: AIDifficultyLevel): BotName {
  const config = DIFFICULTY_CONFIGS[level];
  const randomIndex = Math.floor(Math.random() * config.botNames.length);
  return config.botNames[randomIndex];
}

/**
 * Calculate effective speed based on difficulty and conditions
 */
export function calculateEffectiveSpeed(
  config: DifficultyConfig,
  baseSpeed: number,
  isAtIntersection: boolean,
  isNearCreature: boolean = false
): number {
  let speed = baseSpeed * config.speedMultiplier;

  // Slow down at intersections (simulating thinking)
  if (isAtIntersection) {
    speed *= config.intersectionSlowdown;
  }

  // Slow down near creatures (caution)
  if (isNearCreature) {
    speed *= 0.7;
  }

  return speed;
}

/**
 * Check if AI should make a mistake based on probability
 */
export function shouldMakeMistake(config: DifficultyConfig): boolean {
  return Math.random() < config.mistakeProbability;
}

/**
 * Check if AI should overshoot a turn
 */
export function shouldOvershoot(config: DifficultyConfig): boolean {
  return Math.random() < config.overshootProbability;
}

/**
 * Get interpolated difficulty between two levels
 * Used by Adaptive AI to smooth transitions
 */
export function interpolateDifficulty(
  from: DifficultyConfig,
  to: DifficultyConfig,
  alpha: number  // 0 to 1
): DifficultyConfig {
  const lerp = (a: number, b: number) => a + (b - a) * alpha;

  return {
    name: 'Adaptive (Interpolated)',
    level: AIDifficultyLevel.ADAPTIVE,

    speedMultiplier: lerp(from.speedMultiplier, to.speedMultiplier),
    mistakeProbability: lerp(from.mistakeProbability, to.mistakeProbability),
    reactionDelay: lerp(from.reactionDelay, to.reactionDelay),
    pathAccuracy: lerp(from.pathAccuracy, to.pathAccuracy),
    itemUseAccuracy: lerp(from.itemUseAccuracy, to.itemUseAccuracy),
    creatureAvoidance: lerp(from.creatureAvoidance, to.creatureAvoidance),
    keyPriority: lerp(from.keyPriority, to.keyPriority),
    overshootProbability: lerp(from.overshootProbability, to.overshootProbability),
    correctionDelay: lerp(from.correctionDelay, to.correctionDelay),
    intersectionSlowdown: lerp(from.intersectionSlowdown, to.intersectionSlowdown),

    botNames: to.botNames,
    targetPlayerWinRate: lerp(from.targetPlayerWinRate, to.targetPlayerWinRate)
  };
}

/**
 * Difficulty level from string (for user input)
 */
export function parseDifficultyLevel(level: string): AIDifficultyLevel {
  const normalized = level.toLowerCase();

  switch (normalized) {
    case 'easy':
      return AIDifficultyLevel.EASY;
    case 'medium':
      return AIDifficultyLevel.MEDIUM;
    case 'hard':
      return AIDifficultyLevel.HARD;
    case 'expert':
      return AIDifficultyLevel.EXPERT;
    case 'adaptive':
      return AIDifficultyLevel.ADAPTIVE;
    default:
      return AIDifficultyLevel.MEDIUM;
  }
}

/**
 * Get difficulty level from target win rate
 * Used to find closest difficulty for adaptive AI
 */
export function getDifficultyFromWinRate(winRate: number): AIDifficultyLevel {
  const levels = [
    AIDifficultyLevel.EASY,
    AIDifficultyLevel.MEDIUM,
    AIDifficultyLevel.HARD,
    AIDifficultyLevel.EXPERT
  ];

  let closest = levels[0];
  let closestDistance = Math.abs(DIFFICULTY_CONFIGS[levels[0]].targetPlayerWinRate - winRate);

  for (const level of levels.slice(1)) {
    const distance = Math.abs(DIFFICULTY_CONFIGS[level].targetPlayerWinRate - winRate);
    if (distance < closestDistance) {
      closest = level;
      closestDistance = distance;
    }
  }

  return closest;
}
