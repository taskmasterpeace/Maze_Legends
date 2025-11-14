/**
 * Item Effects System
 *
 * Implements the actual effects for all 13 items.
 * Called by ItemManager when items are used.
 *
 * Effect Types:
 * - Defensive: Shield, Speed Boost, Torch, Ghost Form, Heal
 * - Offensive: Wall Trap, Fog Cloud, Creature Summon, Compass Scramble, Swap
 * - Utility: Key Magnet, Teleport Forward, Map Reveal
 *
 * @module ItemEffects
 */

import { Position, TemporaryWall } from '../types';
import { ActiveEffect } from '../entities/Item';
import { ITEM, VISUAL } from '../../utils/constants';

/**
 * Game state interface (simplified to avoid circular dependencies)
 */
export interface GameStateForEffects {
  players: Array<{
    position: Position;
    velocity: Position;
    maxSpeed: number;
    canPassThroughWalls?: boolean;
    stunned?: boolean;
    controlRotation?: number;
  }>;
  mazeData: {
    goal: Position;
    grid: any;
    width: number;
    height: number;
  };
  temporaryWalls: TemporaryWall[];
  creatures?: any[];
  keys?: any[];
  activeEffects: ActiveEffect[];
}

/**
 * Item Effects Handler
 */
export class ItemEffects {
  /**
   * DEFENSIVE EFFECTS
   */

  /**
   * Apply Shield Bubble effect
   */
  static applyShield(playerIndex: 0 | 1, gameState: GameStateForEffects): ActiveEffect {
    return {
      id: `shield_${Date.now()}_${Math.random()}`,
      type: 'shield',
      playerIndex,
      duration: ITEM.DURATION.SHIELD_BUBBLE,
      remainingTime: ITEM.DURATION.SHIELD_BUBBLE,
      startTime: Date.now(),
      shieldCharges: 1,
      onCollision: (creatureId: string) => {
        // Block collision, consume shield
        return true;
      }
    };
  }

  /**
   * Apply Speed Boost effect
   */
  static applySpeedBoost(playerIndex: 0 | 1, gameState: GameStateForEffects): ActiveEffect {
    const player = gameState.players[playerIndex];
    const originalSpeed = player.maxSpeed;

    // Increase speed by 50%
    player.maxSpeed *= 1.5;

    return {
      id: `speed_${Date.now()}_${Math.random()}`,
      type: 'speed_boost',
      playerIndex,
      duration: ITEM.DURATION.SPEED_BOOST,
      remainingTime: ITEM.DURATION.SPEED_BOOST,
      startTime: Date.now(),
      speedMultiplier: 1.5,
      onExpire: () => {
        // Restore original speed
        player.maxSpeed = originalSpeed;
      }
    };
  }

  /**
   * Apply Torch of Sight effect
   */
  static applyTorchOfSight(playerIndex: 0 | 1, gameState: GameStateForEffects): ActiveEffect {
    return {
      id: `torch_${Date.now()}_${Math.random()}`,
      type: 'torch',
      playerIndex,
      duration: ITEM.DURATION.TORCH_OF_SIGHT,
      remainingTime: ITEM.DURATION.TORCH_OF_SIGHT,
      startTime: Date.now()
      // Rendering system checks this to show creatures/remove fog
    };
  }

  /**
   * Apply Ghost Form effect
   */
  static applyGhostForm(playerIndex: 0 | 1, gameState: GameStateForEffects): ActiveEffect {
    const player = gameState.players[playerIndex];
    player.canPassThroughWalls = true;

    return {
      id: `ghost_${Date.now()}_${Math.random()}`,
      type: 'ghost_form',
      playerIndex,
      duration: ITEM.DURATION.GHOST_FORM,
      remainingTime: ITEM.DURATION.GHOST_FORM,
      startTime: Date.now(),
      onExpire: () => {
        player.canPassThroughWalls = false;
      }
    };
  }

  /**
   * Apply Heal Potion (instant effect)
   */
  static applyHealPotion(playerIndex: 0 | 1, gameState: GameStateForEffects): void {
    const player = gameState.players[playerIndex];

    // Remove stun if present
    player.stunned = false;

    // No active effect needed (instant)
  }

  /**
   * OFFENSIVE EFFECTS
   */

  /**
   * Apply Wall Trap effect
   */
  static applyWallTrap(playerIndex: 0 | 1, gameState: GameStateForEffects): ActiveEffect {
    const opponentIndex = playerIndex === 0 ? 1 : 0;
    const opponent = gameState.players[opponentIndex];

    // Predict position 3 cells ahead
    const wallPos = this.predictPosition(
      opponent.position,
      opponent.velocity,
      ITEM.WALL_TRAP_PREDICTION_DISTANCE
    );

    // Add temporary wall
    gameState.temporaryWalls.push({
      position: wallPos,
      expiresAt: Date.now() + ITEM.DURATION.WALL_TRAP,
      creatorPlayerIndex: playerIndex
    });

    return {
      id: `wall_trap_${Date.now()}_${Math.random()}`,
      type: 'wall_trap',
      playerIndex: opponentIndex,
      duration: ITEM.DURATION.WALL_TRAP,
      remainingTime: ITEM.DURATION.WALL_TRAP,
      startTime: Date.now(),
      wallPosition: wallPos,
      onExpire: () => {
        // Remove wall
        const idx = gameState.temporaryWalls.findIndex(
          w => w.position.x === wallPos.x && w.position.y === wallPos.y
        );
        if (idx !== -1) {
          gameState.temporaryWalls.splice(idx, 1);
        }
      }
    };
  }

  /**
   * Apply Fog Cloud effect
   */
  static applyFogCloud(playerIndex: 0 | 1, gameState: GameStateForEffects): ActiveEffect {
    const opponentIndex = playerIndex === 0 ? 1 : 0;

    return {
      id: `fog_${Date.now()}_${Math.random()}`,
      type: 'fog_cloud',
      playerIndex: opponentIndex,
      duration: ITEM.DURATION.FOG_CLOUD,
      remainingTime: ITEM.DURATION.FOG_CLOUD,
      startTime: Date.now()
      // Rendering system checks this to apply fog overlay
    };
  }

  /**
   * Apply Creature Summon effect
   */
  static applyCreatureSummon(playerIndex: 0 | 1, gameState: GameStateForEffects): ActiveEffect {
    const opponentIndex = playerIndex === 0 ? 1 : 0;
    const opponent = gameState.players[opponentIndex];
    const creatureId = `summoned_${Date.now()}`;

    // Find position near opponent (5 cells away)
    const spawnPos = this.findNearbyPosition(opponent.position, 5 * VISUAL.CELL_SIZE);

    // Create summoned creature
    // (GameEngine/CreatureManager will handle adding to creatures array)
    const summonedCreature = {
      id: creatureId,
      type: 'chaser',
      temporary: true,
      position: spawnPos,
      targetPlayerIndex: opponentIndex
    };

    // Add to creatures if array exists
    if (gameState.creatures) {
      gameState.creatures.push(summonedCreature);
    }

    return {
      id: `summon_${Date.now()}_${Math.random()}`,
      type: 'creature_summon',
      playerIndex: opponentIndex,
      duration: ITEM.DURATION.CREATURE_SUMMON,
      remainingTime: ITEM.DURATION.CREATURE_SUMMON,
      startTime: Date.now(),
      creatureId,
      onExpire: () => {
        // Remove summoned creature
        if (gameState.creatures) {
          const idx = gameState.creatures.findIndex((c: any) => c.id === creatureId);
          if (idx !== -1) {
            gameState.creatures.splice(idx, 1);
          }
        }
      }
    };
  }

  /**
   * Apply Compass Scramble effect
   */
  static applyCompassScramble(playerIndex: 0 | 1, gameState: GameStateForEffects): ActiveEffect {
    const opponentIndex = playerIndex === 0 ? 1 : 0;
    const opponent = gameState.players[opponentIndex];

    // Rotate controls by 90°
    opponent.controlRotation = 90;

    return {
      id: `compass_${Date.now()}_${Math.random()}`,
      type: 'compass_scramble',
      playerIndex: opponentIndex,
      duration: ITEM.DURATION.COMPASS_SCRAMBLE,
      remainingTime: ITEM.DURATION.COMPASS_SCRAMBLE,
      startTime: Date.now(),
      controlRotation: 90,
      onExpire: () => {
        opponent.controlRotation = 0;
      }
    };
  }

  /**
   * Apply Swap Positions effect (instant)
   */
  static applySwapPositions(playerIndex: 0 | 1, gameState: GameStateForEffects): void {
    const opponentIndex = playerIndex === 0 ? 1 : 0;

    const player = gameState.players[playerIndex];
    const opponent = gameState.players[opponentIndex];

    // Swap positions
    const temp = { ...player.position };
    player.position = { ...opponent.position };
    opponent.position = temp;

    // Also swap velocities for dramatic effect
    const tempVel = { ...player.velocity };
    player.velocity = { ...opponent.velocity };
    opponent.velocity = tempVel;

    // No active effect needed (instant)
  }

  /**
   * UTILITY EFFECTS
   */

  /**
   * Apply Key Magnet effect (instant)
   */
  static applyKeyMagnet(playerIndex: 0 | 1, gameState: GameStateForEffects): void {
    const player = gameState.players[playerIndex];

    if (!gameState.keys) return;

    // Find nearest uncollected key for this player within radius
    const keys = gameState.keys.filter(
      (k: any) => k.playerId === playerIndex + 1 && !k.collected
    );

    let nearestKey: any = null;
    let minDist = ITEM.KEY_MAGNET_RADIUS * VISUAL.CELL_SIZE;

    keys.forEach((key: any) => {
      const dist = this.distance(player.position, key.worldPosition);
      if (dist < minDist) {
        nearestKey = key;
        minDist = dist;
      }
    });

    if (nearestKey) {
      // Teleport key to player position
      nearestKey.worldPosition = { ...player.position };
      // Key collection will be handled automatically by KeyGateManager
    }
  }

  /**
   * Apply Teleport Forward effect (instant)
   */
  static applyTeleportForward(playerIndex: 0 | 1, gameState: GameStateForEffects): void {
    const player = gameState.players[playerIndex];
    const goal = gameState.mazeData.goal;

    // Calculate direction to goal
    const direction = {
      x: goal.x * VISUAL.CELL_SIZE - player.position.x,
      y: goal.y * VISUAL.CELL_SIZE - player.position.y
    };

    const length = Math.sqrt(direction.x ** 2 + direction.y ** 2);

    if (length === 0) return; // Already at goal

    const normalized = {
      x: direction.x / length,
      y: direction.y / length
    };

    // Move 5 cells (150px with default cell size) toward goal
    const teleportDist = ITEM.TELEPORT_DISTANCE * VISUAL.CELL_SIZE;
    const newPos = {
      x: player.position.x + normalized.x * teleportDist,
      y: player.position.y + normalized.y * teleportDist
    };

    // Validate position (not in wall)
    // For now, just teleport (collision detection will handle walls)
    player.position = newPos;

    // Stop movement
    player.velocity = { x: 0, y: 0 };
  }

  /**
   * Apply Map Reveal effect
   */
  static applyMapReveal(playerIndex: 0 | 1, gameState: GameStateForEffects): ActiveEffect {
    return {
      id: `map_${Date.now()}_${Math.random()}`,
      type: 'map_reveal',
      playerIndex,
      duration: ITEM.DURATION.MAP_REVEAL,
      remainingTime: ITEM.DURATION.MAP_REVEAL,
      startTime: Date.now()
      // Rendering system shows solution path
    };
  }

  /**
   * HELPER METHODS
   */

  /**
   * Predict future position based on velocity
   */
  private static predictPosition(
    currentPos: Position,
    velocity: Position,
    cellsAhead: number
  ): Position {
    // Estimate future position
    const speed = Math.sqrt(velocity.x ** 2 + velocity.y ** 2);

    if (speed === 0) {
      // If not moving, just use current position
      return { ...currentPos };
    }

    const direction = {
      x: velocity.x / speed,
      y: velocity.y / speed
    };

    const predictDist = cellsAhead * VISUAL.CELL_SIZE;

    return {
      x: Math.round((currentPos.x + direction.x * predictDist) / VISUAL.CELL_SIZE),
      y: Math.round((currentPos.y + direction.y * predictDist) / VISUAL.CELL_SIZE)
    };
  }

  /**
   * Find a nearby position (for spawning creatures)
   */
  private static findNearbyPosition(pos: Position, distance: number): Position {
    // Random angle
    const angle = Math.random() * Math.PI * 2;

    return {
      x: pos.x + Math.cos(angle) * distance,
      y: pos.y + Math.sin(angle) * distance
    };
  }

  /**
   * Calculate distance between positions
   */
  private static distance(pos1: Position, pos2: Position): number {
    const dx = pos1.x - pos2.x;
    const dy = pos1.y - pos2.y;
    return Math.sqrt(dx * dx + dy * dy);
  }
}
