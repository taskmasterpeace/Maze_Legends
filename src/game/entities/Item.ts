/**
 * Item System - Base Classes and Implementations
 *
 * 13 Items across 3 categories:
 * - Defensive (5): Shield, Speed Boost, Torch, Ghost Form, Heal
 * - Offensive (5): Wall Trap, Fog Cloud, Creature Summon, Compass Scramble, Swap
 * - Utility (3): Key Magnet, Teleport Forward, Map Reveal
 *
 * Each item has:
 * - Type, category, rarity
 * - Icon (emoji)
 * - Duration (if timed)
 * - use() method that creates ActiveEffect
 *
 * @module Item
 */

import { Position } from '../types';

/**
 * Item types enum
 */
export enum ItemType {
  // Defensive
  SHIELD_BUBBLE = 'shield_bubble',
  SPEED_BOOST = 'speed_boost',
  TORCH_OF_SIGHT = 'torch_of_sight',
  GHOST_FORM = 'ghost_form',
  HEAL_POTION = 'heal_potion',

  // Offensive
  WALL_TRAP = 'wall_trap',
  FOG_CLOUD = 'fog_cloud',
  CREATURE_SUMMON = 'creature_summon',
  COMPASS_SCRAMBLE = 'compass_scramble',
  SWAP_POSITIONS = 'swap_positions',

  // Utility
  KEY_MAGNET = 'key_magnet',
  TELEPORT_FORWARD = 'teleport_forward',
  MAP_REVEAL = 'map_reveal'
}

/**
 * Item categories
 */
export enum ItemCategory {
  DEFENSIVE = 'defensive',
  OFFENSIVE = 'offensive',
  UTILITY = 'utility'
}

/**
 * Item rarity levels (affects spawn rates)
 */
export enum ItemRarity {
  COMMON = 'common',
  RARE = 'rare',
  EPIC = 'epic'
}

/**
 * Active effect created when item is used
 */
export interface ActiveEffect {
  id: string;
  type: string;
  playerIndex: 0 | 1;
  duration: number; // milliseconds (0 for instant)
  remainingTime: number;
  startTime: number;

  // Effect-specific data
  wallPosition?: Position;
  controlRotation?: number;
  shieldCharges?: number;
  speedMultiplier?: number;
  creatureId?: string;

  // Callbacks
  onCollision?: (creatureId: string) => boolean; // Returns true if effect should be removed
  onExpire?: () => void;
  onUpdate?: (deltaTime: number) => void;
}

/**
 * Base Item interface
 */
export interface Item {
  type: ItemType;
  category: ItemCategory;
  rarity: ItemRarity;
  icon: string; // Emoji
  name: string;
  description: string;

  // Effect properties
  duration?: number; // milliseconds (if timed effect)
  cooldown: number; // milliseconds (global cooldown after use)

  // Usage
  use(
    playerIndex: 0 | 1,
    gameState: any, // AdventureGameState (avoiding circular dependency)
    targetPosition?: Position
  ): ActiveEffect | null;
}

/**
 * DEFENSIVE ITEMS
 */

/**
 * Shield Bubble - Blocks 1 creature collision
 */
export class ShieldBubble implements Item {
  type = ItemType.SHIELD_BUBBLE;
  category = ItemCategory.DEFENSIVE;
  rarity = ItemRarity.COMMON;
  icon = '🛡️';
  name = 'Shield Bubble';
  description = 'Blocks next creature collision';
  duration = 8000;
  cooldown = 3000;

  use(playerIndex: 0 | 1): ActiveEffect {
    return {
      id: `shield_${Date.now()}_${Math.random()}`,
      type: 'shield',
      playerIndex,
      duration: this.duration,
      remainingTime: this.duration,
      startTime: Date.now(),
      shieldCharges: 1,
      onCollision: (creatureId: string) => {
        // Block collision, consume shield
        return true;
      }
    };
  }
}

/**
 * Speed Boost - +50% movement speed
 */
export class SpeedBoost implements Item {
  type = ItemType.SPEED_BOOST;
  category = ItemCategory.DEFENSIVE;
  rarity = ItemRarity.COMMON;
  icon = '⚡';
  name = 'Speed Boost';
  description = '+50% movement speed for 5s';
  duration = 5000;
  cooldown = 3000;

  use(playerIndex: 0 | 1): ActiveEffect {
    return {
      id: `speed_${Date.now()}_${Math.random()}`,
      type: 'speed_boost',
      playerIndex,
      duration: this.duration,
      remainingTime: this.duration,
      startTime: Date.now(),
      speedMultiplier: 1.5
    };
  }
}

/**
 * Torch of Sight - Reveals fog and creatures
 */
export class TorchOfSight implements Item {
  type = ItemType.TORCH_OF_SIGHT;
  category = ItemCategory.DEFENSIVE;
  rarity = ItemRarity.RARE;
  icon = '🔦';
  name = 'Torch of Sight';
  description = 'Reveals fog and creatures for 6s';
  duration = 6000;
  cooldown = 3000;

  use(playerIndex: 0 | 1): ActiveEffect {
    return {
      id: `torch_${Date.now()}_${Math.random()}`,
      type: 'torch',
      playerIndex,
      duration: this.duration,
      remainingTime: this.duration,
      startTime: Date.now()
    };
  }
}

/**
 * Ghost Form - Pass through walls
 */
export class GhostForm implements Item {
  type = ItemType.GHOST_FORM;
  category = ItemCategory.DEFENSIVE;
  rarity = ItemRarity.RARE;
  icon = '👻';
  name = 'Ghost Form';
  description = 'Pass through walls for 3s';
  duration = 3000;
  cooldown = 3000;

  use(playerIndex: 0 | 1): ActiveEffect {
    return {
      id: `ghost_${Date.now()}_${Math.random()}`,
      type: 'ghost_form',
      playerIndex,
      duration: this.duration,
      remainingTime: this.duration,
      startTime: Date.now()
    };
  }
}

/**
 * Heal Potion - Restore after creature hit
 */
export class HealPotion implements Item {
  type = ItemType.HEAL_POTION;
  category = ItemCategory.DEFENSIVE;
  rarity = ItemRarity.COMMON;
  icon = '💊';
  name = 'Heal Potion';
  description = 'Removes stun effects instantly';
  duration = 0; // Instant
  cooldown = 3000;

  use(playerIndex: 0 | 1): ActiveEffect {
    return {
      id: `heal_${Date.now()}_${Math.random()}`,
      type: 'heal',
      playerIndex,
      duration: 0,
      remainingTime: 0,
      startTime: Date.now()
    };
  }
}

/**
 * OFFENSIVE ITEMS
 */

/**
 * Wall Trap - Create wall in opponent's path
 */
export class WallTrap implements Item {
  type = ItemType.WALL_TRAP;
  category = ItemCategory.OFFENSIVE;
  rarity = ItemRarity.RARE;
  icon = '🧱';
  name = 'Wall Trap';
  description = 'Create wall in opponent\'s path for 5s';
  duration = 5000;
  cooldown = 3000;

  use(playerIndex: 0 | 1, gameState: any): ActiveEffect {
    const opponentIndex = playerIndex === 0 ? 1 : 0;

    return {
      id: `wall_trap_${Date.now()}_${Math.random()}`,
      type: 'wall_trap',
      playerIndex: opponentIndex,
      duration: this.duration,
      remainingTime: this.duration,
      startTime: Date.now()
    };
  }
}

/**
 * Fog Cloud - Apply fog to opponent's screen
 */
export class FogCloud implements Item {
  type = ItemType.FOG_CLOUD;
  category = ItemCategory.OFFENSIVE;
  rarity = ItemRarity.RARE;
  icon = '☁️';
  name = 'Fog Cloud';
  description = 'Apply fog to opponent for 4s';
  duration = 4000;
  cooldown = 3000;

  use(playerIndex: 0 | 1): ActiveEffect {
    const opponentIndex = playerIndex === 0 ? 1 : 0;

    return {
      id: `fog_${Date.now()}_${Math.random()}`,
      type: 'fog_cloud',
      playerIndex: opponentIndex,
      duration: this.duration,
      remainingTime: this.duration,
      startTime: Date.now()
    };
  }
}

/**
 * Creature Summon - Send Chaser to opponent
 */
export class CreatureSummon implements Item {
  type = ItemType.CREATURE_SUMMON;
  category = ItemCategory.OFFENSIVE;
  rarity = ItemRarity.EPIC;
  icon = '🦇';
  name = 'Creature Summon';
  description = 'Summon Chaser to hunt opponent for 10s';
  duration = 10000;
  cooldown = 3000;

  use(playerIndex: 0 | 1): ActiveEffect {
    const opponentIndex = playerIndex === 0 ? 1 : 0;

    return {
      id: `summon_${Date.now()}_${Math.random()}`,
      type: 'creature_summon',
      playerIndex: opponentIndex,
      duration: this.duration,
      remainingTime: this.duration,
      startTime: Date.now(),
      creatureId: `summoned_${Date.now()}`
    };
  }
}

/**
 * Compass Scramble - Rotate opponent's controls 90°
 */
export class CompassScramble implements Item {
  type = ItemType.COMPASS_SCRAMBLE;
  category = ItemCategory.OFFENSIVE;
  rarity = ItemRarity.EPIC;
  icon = '🧭';
  name = 'Compass Scramble';
  description = 'Rotate opponent controls 90° for 3s';
  duration = 3000;
  cooldown = 3000;

  use(playerIndex: 0 | 1): ActiveEffect {
    const opponentIndex = playerIndex === 0 ? 1 : 0;

    return {
      id: `compass_${Date.now()}_${Math.random()}`,
      type: 'compass_scramble',
      playerIndex: opponentIndex,
      duration: this.duration,
      remainingTime: this.duration,
      startTime: Date.now(),
      controlRotation: 90
    };
  }
}

/**
 * Swap Positions - Teleport swap with opponent
 */
export class SwapPositions implements Item {
  type = ItemType.SWAP_POSITIONS;
  category = ItemCategory.OFFENSIVE;
  rarity = ItemRarity.EPIC;
  icon = '🔄';
  name = 'Swap Positions';
  description = 'Swap positions with opponent instantly';
  duration = 0; // Instant
  cooldown = 3000;

  use(playerIndex: 0 | 1): ActiveEffect {
    return {
      id: `swap_${Date.now()}_${Math.random()}`,
      type: 'swap_positions',
      playerIndex,
      duration: 0,
      remainingTime: 0,
      startTime: Date.now()
    };
  }
}

/**
 * UTILITY ITEMS
 */

/**
 * Key Magnet - Pull nearest key
 */
export class KeyMagnet implements Item {
  type = ItemType.KEY_MAGNET;
  category = ItemCategory.UTILITY;
  rarity = ItemRarity.RARE;
  icon = '🧲';
  name = 'Key Magnet';
  description = 'Pull nearest key within 8 cells';
  duration = 0; // Instant
  cooldown = 3000;

  use(playerIndex: 0 | 1): ActiveEffect {
    return {
      id: `magnet_${Date.now()}_${Math.random()}`,
      type: 'key_magnet',
      playerIndex,
      duration: 0,
      remainingTime: 0,
      startTime: Date.now()
    };
  }
}

/**
 * Teleport Forward - Jump ahead 5 cells toward goal
 */
export class TeleportForward implements Item {
  type = ItemType.TELEPORT_FORWARD;
  category = ItemCategory.UTILITY;
  rarity = ItemRarity.RARE;
  icon = '✨';
  name = 'Teleport Forward';
  description = 'Jump 5 cells toward goal';
  duration = 0; // Instant
  cooldown = 3000;

  use(playerIndex: 0 | 1): ActiveEffect {
    return {
      id: `teleport_${Date.now()}_${Math.random()}`,
      type: 'teleport_forward',
      playerIndex,
      duration: 0,
      remainingTime: 0,
      startTime: Date.now()
    };
  }
}

/**
 * Map Reveal - Show optimal path
 */
export class MapReveal implements Item {
  type = ItemType.MAP_REVEAL;
  category = ItemCategory.UTILITY;
  rarity = ItemRarity.RARE;
  icon = '🗺️';
  name = 'Map Reveal';
  description = 'Shows optimal path for 8s';
  duration = 8000;
  cooldown = 3000;

  use(playerIndex: 0 | 1): ActiveEffect {
    return {
      id: `map_${Date.now()}_${Math.random()}`,
      type: 'map_reveal',
      playerIndex,
      duration: this.duration,
      remainingTime: this.duration,
      startTime: Date.now()
    };
  }
}
