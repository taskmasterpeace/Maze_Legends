/**
 * AI Personality System for Maze Legends
 *
 * Defines 3 personality types that affect AI behavior:
 * - Aggressive: Risk-taker, uses offensive items, fast but risky
 * - Cautious: Safe player, avoids danger, defensive item usage
 * - Balanced: Mix of both strategies
 *
 * Personalities affect:
 * - Item usage decisions (offensive vs defensive)
 * - Risk-taking around creatures
 * - Path selection (shortest vs safest)
 * - Speed vs accuracy trade-offs
 *
 * @module AIPersonality
 */

/**
 * Personality type enum
 */
export enum PersonalityType {
  AGGRESSIVE = 'aggressive',
  CAUTIOUS = 'cautious',
  BALANCED = 'balanced'
}

/**
 * Personality configuration
 */
export interface PersonalityConfig {
  type: PersonalityType;
  name: string;
  description: string;

  // Risk-taking behavior
  riskTolerance: number;           // 0.3 to 0.9 (Cautious to Aggressive)
  creatureProximityTolerance: number;  // How close to creatures (cells)

  // Item usage preferences
  offensiveItemPreference: number;  // 0.2 to 0.8 (Cautious to Aggressive)
  defensiveItemPreference: number;  // 0.8 to 0.2 (Cautious to Aggressive)

  // Path selection
  prefersShortestPath: boolean;     // vs safest path
  pathSafetyWeight: number;         // 0.2 to 0.8 (Aggressive to Cautious)

  // Speed behavior
  speedVariance: number;            // 0.05 to 0.15 (Cautious to Aggressive)
  overtakingTendency: number;       // 0.2 to 0.9 (Cautious to Aggressive)

  // Decision making
  impulsiveness: number;            // 0.2 to 0.8 (Cautious to Aggressive)
  planningHorizon: number;          // 5 to 15 cells (Aggressive to Cautious)
}

/**
 * All personality configurations
 */
export const PERSONALITY_CONFIGS: Record<PersonalityType, PersonalityConfig> = {
  [PersonalityType.AGGRESSIVE]: {
    type: PersonalityType.AGGRESSIVE,
    name: 'Aggressive',
    description: 'Takes risks, uses offensive items, plays fast',

    // Risk-taking
    riskTolerance: 0.9,
    creatureProximityTolerance: 2.0,  // Will get within 2 cells of creatures

    // Item usage
    offensiveItemPreference: 0.8,     // Loves offensive items
    defensiveItemPreference: 0.2,     // Rarely uses defensive items

    // Path selection
    prefersShortestPath: true,
    pathSafetyWeight: 0.2,            // Prioritizes speed over safety

    // Speed behavior
    speedVariance: 0.15,              // More erratic speed
    overtakingTendency: 0.9,          // Always tries to overtake

    // Decision making
    impulsiveness: 0.8,               // Makes quick decisions
    planningHorizon: 5                // Short-term planning
  },

  [PersonalityType.CAUTIOUS]: {
    type: PersonalityType.CAUTIOUS,
    name: 'Cautious',
    description: 'Plays safe, avoids danger, uses defensive items',

    // Risk-taking
    riskTolerance: 0.3,
    creatureProximityTolerance: 5.0,  // Keeps 5 cells away from creatures

    // Item usage
    offensiveItemPreference: 0.2,     // Rarely uses offensive items
    defensiveItemPreference: 0.8,     // Prefers defensive items

    // Path selection
    prefersShortestPath: false,
    pathSafetyWeight: 0.8,            // Prioritizes safety over speed

    // Speed behavior
    speedVariance: 0.05,              // Consistent speed
    overtakingTendency: 0.2,          // Rarely tries risky overtakes

    // Decision making
    impulsiveness: 0.2,               // Takes time to decide
    planningHorizon: 15               // Long-term planning
  },

  [PersonalityType.BALANCED]: {
    type: PersonalityType.BALANCED,
    name: 'Balanced',
    description: 'Mix of aggressive and cautious strategies',

    // Risk-taking
    riskTolerance: 0.6,
    creatureProximityTolerance: 3.5,  // Moderate distance

    // Item usage
    offensiveItemPreference: 0.5,     // Balanced item usage
    defensiveItemPreference: 0.5,

    // Path selection
    prefersShortestPath: true,
    pathSafetyWeight: 0.5,            // Balance speed and safety

    // Speed behavior
    speedVariance: 0.10,              // Moderate variance
    overtakingTendency: 0.6,          // Sometimes overtakes

    // Decision making
    impulsiveness: 0.5,               // Balanced decision speed
    planningHorizon: 10               // Medium-term planning
  }
};

/**
 * Get personality config by type
 */
export function getPersonalityConfig(type: PersonalityType): PersonalityConfig {
  return PERSONALITY_CONFIGS[type];
}

/**
 * Get random personality
 */
export function getRandomPersonality(): PersonalityType {
  const types = Object.values(PersonalityType);
  return types[Math.floor(Math.random() * types.length)];
}

/**
 * Should AI use an item based on personality and item type
 */
export function shouldUseItem(
  personality: PersonalityConfig,
  itemType: string,
  situation: 'offensive' | 'defensive' | 'utility'
): boolean {
  // Base probability from difficulty (passed separately)
  let baseProbability = 0.5;

  // Adjust based on personality
  switch (situation) {
    case 'offensive':
      baseProbability = personality.offensiveItemPreference;
      break;
    case 'defensive':
      baseProbability = personality.defensiveItemPreference;
      break;
    case 'utility':
      baseProbability = 0.7;  // All personalities use utility items
      break;
  }

  // Add some randomness
  const randomFactor = Math.random() * 0.2 - 0.1;  // -0.1 to +0.1
  const finalProbability = Math.max(0, Math.min(1, baseProbability + randomFactor));

  return Math.random() < finalProbability;
}

/**
 * Calculate safe distance from creatures based on personality
 */
export function getSafeCreatureDistance(personality: PersonalityConfig): number {
  return personality.creatureProximityTolerance;
}

/**
 * Should AI take a risky path based on personality
 */
export function shouldTakeRiskyPath(
  personality: PersonalityConfig,
  riskLevel: number  // 0 to 1
): boolean {
  return riskLevel <= personality.riskTolerance;
}

/**
 * Calculate path cost with personality weighting
 *
 * Lower cost = more preferred path
 */
export function calculatePathCost(
  personality: PersonalityConfig,
  pathLength: number,
  dangerLevel: number  // 0 to 1 (0 = safe, 1 = very dangerous)
): number {
  // Base cost is path length
  let cost = pathLength;

  // Add danger penalty based on personality
  const dangerPenalty = dangerLevel * personality.pathSafetyWeight * 10;
  cost += dangerPenalty;

  // Aggressive personalities get slight bonus for shorter paths
  if (personality.type === PersonalityType.AGGRESSIVE && pathLength < 10) {
    cost *= 0.9;
  }

  // Cautious personalities get bonus for safer paths
  if (personality.type === PersonalityType.CAUTIOUS && dangerLevel < 0.3) {
    cost *= 0.9;
  }

  return cost;
}

/**
 * Get item usage priority for personality
 *
 * Returns list of item types in order of priority
 */
export function getItemUsagePriority(personality: PersonalityConfig): {
  offensive: string[];
  defensive: string[];
  utility: string[];
} {
  const aggressive = {
    offensive: ['Opponent Stun', 'Control Reversal', 'Wall Trap', 'Teleport Swap'],
    defensive: ['Shield', 'Speed Boost', 'Ghost Mode'],
    utility: ['Key Magnet', 'Fog Reveal', 'Speed Boost']
  };

  const cautious = {
    offensive: ['Wall Trap', 'Opponent Stun'],
    defensive: ['Shield', 'Ghost Mode', 'Speed Boost', 'Fog Reveal'],
    utility: ['Shield', 'Key Magnet', 'Ghost Mode', 'Speed Boost']
  };

  const balanced = {
    offensive: ['Opponent Stun', 'Wall Trap', 'Control Reversal'],
    defensive: ['Shield', 'Speed Boost', 'Ghost Mode'],
    utility: ['Key Magnet', 'Speed Boost', 'Fog Reveal']
  };

  switch (personality.type) {
    case PersonalityType.AGGRESSIVE:
      return aggressive;
    case PersonalityType.CAUTIOUS:
      return cautious;
    case PersonalityType.BALANCED:
      return balanced;
  }
}

/**
 * Calculate decision delay based on personality and situation
 */
export function getDecisionDelay(
  personality: PersonalityConfig,
  situation: 'routine' | 'important' | 'emergency'
): number {
  // Base delays (ms)
  const baseDelays = {
    routine: 100,
    important: 200,
    emergency: 50
  };

  const baseDelay = baseDelays[situation];

  // Adjust based on impulsiveness
  // High impulsiveness = faster decisions
  const impulsivenessFactor = 1 - personality.impulsiveness * 0.5;

  return baseDelay * impulsivenessFactor;
}

/**
 * Should AI wait for item/key based on personality
 */
export function shouldWaitForResource(
  personality: PersonalityConfig,
  distanceToResource: number,
  distanceToGoal: number
): boolean {
  // If resource is very close, always consider it
  if (distanceToResource < 2) {
    return true;
  }

  // Calculate resource value based on position
  const resourceValue = distanceToGoal / (distanceToResource + 1);

  // Aggressive: Only if very close or very valuable
  if (personality.type === PersonalityType.AGGRESSIVE) {
    return resourceValue > 5;
  }

  // Cautious: More willing to collect resources
  if (personality.type === PersonalityType.CAUTIOUS) {
    return resourceValue > 2;
  }

  // Balanced
  return resourceValue > 3;
}

/**
 * Get speed adjustment based on personality and situation
 */
export function getSpeedAdjustment(
  personality: PersonalityConfig,
  situation: 'normal' | 'near_creature' | 'near_opponent' | 'near_goal'
): number {
  switch (situation) {
    case 'normal':
      return 1.0;

    case 'near_creature':
      // Aggressive speeds up, cautious slows down
      if (personality.type === PersonalityType.AGGRESSIVE) {
        return 1.1;  // Speed up to pass quickly
      } else if (personality.type === PersonalityType.CAUTIOUS) {
        return 0.7;  // Slow down for safety
      }
      return 0.85;

    case 'near_opponent':
      // Aggressive tries to overtake
      if (personality.type === PersonalityType.AGGRESSIVE) {
        return 1.15;
      } else if (personality.type === PersonalityType.CAUTIOUS) {
        return 0.95;  // Slightly cautious
      }
      return 1.05;

    case 'near_goal':
      // All personalities speed up near goal
      if (personality.type === PersonalityType.AGGRESSIVE) {
        return 1.2;  // Max speed
      }
      return 1.1;
  }
}

/**
 * Parse personality from string
 */
export function parsePersonality(type: string): PersonalityType {
  const normalized = type.toLowerCase();

  switch (normalized) {
    case 'aggressive':
      return PersonalityType.AGGRESSIVE;
    case 'cautious':
      return PersonalityType.CAUTIOUS;
    case 'balanced':
      return PersonalityType.BALANCED;
    default:
      return PersonalityType.BALANCED;
  }
}
