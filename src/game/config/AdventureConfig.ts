/**
 * Adventure Mode Configuration
 *
 * Defines presets and configuration for Adventure Mode:
 * - Lite: 2 creatures, 1 gate, defensive items only (Ages 8-10)
 * - Standard: 3 creatures, 2 gates, all items (Ages 10-11)
 * - Chaos: 5 creatures, 3 gates, high item spawn (Ages 11-12)
 *
 * @module AdventureConfig
 */

import { CreatureType } from '../types';

/**
 * Adventure Mode presets
 */
export enum AdventurePreset {
  LITE = 'lite',
  STANDARD = 'standard',
  CHAOS = 'chaos'
}

/**
 * Item category for filtering
 */
export enum ItemCategory {
  DEFENSIVE = 'defensive',
  OFFENSIVE = 'offensive',
  UTILITY = 'utility'
}

/**
 * Adventure Mode configuration
 */
export interface AdventureModeConfig {
  enabled: boolean;
  preset: AdventurePreset;

  creatures: {
    enabled: boolean;
    count: number;
    allowedTypes: CreatureType[];
  };

  gates: {
    enabled: boolean;
    count: number;
  };

  items: {
    enabled: boolean;
    spawnRate: 'low' | 'medium' | 'high';
    maxActive: number;
    allowedCategories: ItemCategory[];
  };
}

/**
 * Preset configurations
 */
export const ADVENTURE_PRESETS: Record<AdventurePreset, AdventureModeConfig> = {
  [AdventurePreset.LITE]: {
    enabled: true,
    preset: AdventurePreset.LITE,
    creatures: {
      enabled: true,
      count: 2,
      allowedTypes: [CreatureType.CHASER, CreatureType.BLOCKER]
    },
    gates: {
      enabled: true,
      count: 1
    },
    items: {
      enabled: true,
      spawnRate: 'low',
      maxActive: 3,
      allowedCategories: [ItemCategory.DEFENSIVE] // Only defensive for younger kids
    }
  },

  [AdventurePreset.STANDARD]: {
    enabled: true,
    preset: AdventurePreset.STANDARD,
    creatures: {
      enabled: true,
      count: 3,
      allowedTypes: [CreatureType.CHASER, CreatureType.FOG_DEMON, CreatureType.BLOCKER]
    },
    gates: {
      enabled: true,
      count: 2
    },
    items: {
      enabled: true,
      spawnRate: 'medium',
      maxActive: 4,
      allowedCategories: [ItemCategory.DEFENSIVE, ItemCategory.OFFENSIVE, ItemCategory.UTILITY]
    }
  },

  [AdventurePreset.CHAOS]: {
    enabled: true,
    preset: AdventurePreset.CHAOS,
    creatures: {
      enabled: true,
      count: 5,
      allowedTypes: [
        CreatureType.CHASER,
        CreatureType.FOG_DEMON,
        CreatureType.BLOCKER,
        CreatureType.FLASHER
      ]
    },
    gates: {
      enabled: true,
      count: 3
    },
    items: {
      enabled: true,
      spawnRate: 'high',
      maxActive: 6,
      allowedCategories: [ItemCategory.DEFENSIVE, ItemCategory.OFFENSIVE, ItemCategory.UTILITY]
    }
  }
};

/**
 * Get preset description for UI
 */
export function getPresetDescription(preset: AdventurePreset): string {
  const descriptions: Record<AdventurePreset, string> = {
    [AdventurePreset.LITE]: '2 creatures, 1 gate, defensive items only (Ages 8-10)',
    [AdventurePreset.STANDARD]: '3 creatures, 2 gates, all items (Ages 10-11)',
    [AdventurePreset.CHAOS]: '5 creatures, 3 gates, high item spawn (Ages 11-12)'
  };
  return descriptions[preset];
}

/**
 * Get preset difficulty mapping
 */
export function getCreatureDifficulty(preset: AdventurePreset): 'easy' | 'medium' | 'hard' {
  const difficultyMap: Record<AdventurePreset, 'easy' | 'medium' | 'hard'> = {
    [AdventurePreset.LITE]: 'easy',
    [AdventurePreset.STANDARD]: 'medium',
    [AdventurePreset.CHAOS]: 'hard'
  };
  return difficultyMap[preset];
}

/**
 * Default adventure settings (disabled)
 */
export const DEFAULT_ADVENTURE_SETTINGS = {
  enabled: false,
  preset: AdventurePreset.LITE
};
