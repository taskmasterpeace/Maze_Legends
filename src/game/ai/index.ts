/**
 * AI System Exports
 *
 * Central export point for all AI system components
 *
 * @module ai
 */

// Main AI Controller
export { AIController, AdventureContext } from './AIController';

// Difficulty System
export {
  AIDifficultyLevel,
  DifficultyConfig,
  BotName,
  DIFFICULTY_CONFIGS,
  getDifficultyConfig,
  getRandomBotName,
  calculateEffectiveSpeed,
  shouldMakeMistake,
  shouldOvershoot,
  interpolateDifficulty,
  parseDifficultyLevel,
  getDifficultyFromWinRate
} from './AIDifficulty';

// Personality System
export {
  PersonalityType,
  PersonalityConfig,
  PERSONALITY_CONFIGS,
  getPersonalityConfig,
  getRandomPersonality,
  shouldUseItem,
  getSafeCreatureDistance,
  shouldTakeRiskyPath,
  calculatePathCost,
  getItemUsagePriority,
  getDecisionDelay,
  shouldWaitForResource,
  getSpeedAdjustment,
  parsePersonality
} from './AIPersonality';

// Pathfinding
export {
  AIPathfinder,
  PathfindingOptions,
  Waypoint,
  isAtIntersection
} from './AIPathfinding';

// Adaptive AI
export {
  AdaptiveAI,
  AdaptiveAIState,
  AdaptiveAIConfig,
  GameResult,
  createAdaptiveAI,
  suggestDifficulty,
  estimateGameDuration
} from './AdaptiveAI';
