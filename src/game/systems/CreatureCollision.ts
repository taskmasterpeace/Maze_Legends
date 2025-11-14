/**
 * Creature Collision System
 *
 * Handles collision detection between players and creatures:
 * - Bounding box collision detection
 * - Effect application (stun, fog, flash, bounce)
 * - Shield/defensive item checking
 * - Collision event generation
 *
 * Collision Effects:
 * - Chaser: 0.8s stun (or respawn at start)
 * - Fog Demon: 6-cell fog of war for 5 seconds
 * - Blocker: Bounce back (hard barrier)
 * - Flasher: 0.3s white screen flash
 *
 * @module CreatureCollision
 */

import { Position, CollisionEvent, CreatureType, PlayerEffectType } from '../types';
import { Creature, Chaser, FogDemon, Blocker, Flasher } from '../entities/Creature';
import { Player } from '../../types/game.types';
import { CREATURE, VISUAL } from '../../utils/constants';

/**
 * Calculate distance between two positions (world coordinates)
 */
function getDistance(pos1: Position, pos2: Position): number {
  const dx = pos1.x - pos2.x;
  const dy = pos1.y - pos2.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Check if two bounding boxes collide (circle collision)
 */
function checkCircleCollision(
  pos1: Position,
  size1: number,
  pos2: Position,
  size2: number
): boolean {
  const distance = getDistance(pos1, pos2);
  const minDistance = (size1 + size2) / 2;
  return distance < minDistance;
}

/**
 * Active player effects (tracking fog, stun, flash state)
 */
export interface ActivePlayerEffect {
  type: PlayerEffectType;
  startTime: number;
  duration: number;
  radius?: number; // For fog effect
  playerIndex: number;
}

/**
 * Creature Collision System
 */
export class CreatureCollision {
  private activeEffects: ActivePlayerEffect[] = [];

  /**
   * Check collisions between creatures and players
   *
   * @param creatures - All active creatures
   * @param players - Player states
   * @param currentTime - Current game time (milliseconds)
   * @returns Array of collision events
   */
  checkCollisions(
    creatures: Creature[],
    players: Player[],
    currentTime: number
  ): CollisionEvent[] {
    const events: CollisionEvent[] = [];

    for (const creature of creatures) {
      for (let playerIndex = 0; playerIndex < players.length; playerIndex++) {
        const player = players[playerIndex];

        // Check if collision occurred
        const collision = this.checkCreaturePlayerCollision(creature, player);

        if (collision) {
          // Check for shield (defensive item)
          const hasShield = this.playerHasShield(playerIndex);

          if (hasShield) {
            events.push({
              type: 'shield_block',
              creatureId: creature.id,
              creatureType: creature.type,
              playerIndex,
            });
          } else {
            // Apply creature effect
            const effect = this.getCollisionEffect(creature, currentTime);

            if (effect) {
              events.push({
                type: 'creature_collision',
                creatureId: creature.id,
                creatureType: creature.type,
                playerIndex,
                effect,
              });

              // Track active effect
              this.activeEffects.push({
                type: effect.type,
                startTime: currentTime,
                duration: effect.duration,
                radius: effect.radius,
                playerIndex,
              });
            }
          }
        }
      }
    }

    // Clean up expired effects
    this.cleanupExpiredEffects(currentTime);

    return events;
  }

  /**
   * Check collision between a creature and a player
   */
  private checkCreaturePlayerCollision(creature: Creature, player: Player): boolean {
    const creatureSize = creature.getSize();
    const playerSize = VISUAL.PLAYER_SIZE;

    return checkCircleCollision(
      creature.worldPosition,
      creatureSize,
      player.position,
      playerSize
    );
  }

  /**
   * Check if Blocker is blocking player movement
   * Used by physics engine to treat blocker as wall
   */
  checkBlockerCollision(
    blocker: Blocker,
    playerPosition: Position,
    currentTime: number
  ): boolean {
    // Only blocks if arms are extended
    blocker.updateBlockState(currentTime);

    if (!blocker.isBlocking()) {
      return false;
    }

    // Check collision
    const blockerSize = blocker.getSize();
    const playerSize = VISUAL.PLAYER_SIZE;

    return checkCircleCollision(blocker.worldPosition, blockerSize, playerPosition, playerSize);
  }

  /**
   * Get collision effect for creature type
   */
  private getCollisionEffect(creature: Creature, currentTime: number) {
    switch (creature.type) {
      case CreatureType.CHASER:
        // Stun effect (simpler than respawn)
        return {
          type: PlayerEffectType.STUN,
          duration: 800, // 0.8 seconds
        };

      case CreatureType.FOG_DEMON:
        const fogDemon = creature as FogDemon;
        // Only trigger if not on cooldown
        if (fogDemon.isOnCooldown(currentTime)) {
          return null;
        }
        return {
          type: PlayerEffectType.FOG,
          duration: fogDemon.getEffectDuration(),
          radius: fogDemon.getEffectRadius(),
        };

      case CreatureType.BLOCKER:
        // Bounce back effect (handled by physics)
        return {
          type: PlayerEffectType.BOUNCE,
          duration: 0,
        };

      case CreatureType.FLASHER:
        const flasher = creature as Flasher;
        // Only trigger if warning period just ended
        if (flasher.state !== 'triggered') {
          return null;
        }
        return {
          type: PlayerEffectType.FLASH,
          duration: flasher.getFlashDuration(),
        };

      default:
        return null;
    }
  }

  /**
   * Check if player has shield (defensive item)
   * TODO: Integrate with item system when implemented
   */
  private playerHasShield(_playerIndex: number): boolean {
    // Placeholder - will integrate with item system
    return false;
  }

  /**
   * Get active effects for a player
   */
  getActiveEffects(playerIndex: number): ActivePlayerEffect[] {
    return this.activeEffects.filter((effect) => effect.playerIndex === playerIndex);
  }

  /**
   * Check if player has specific effect active
   */
  hasEffect(playerIndex: number, effectType: PlayerEffectType): boolean {
    return this.activeEffects.some(
      (effect) => effect.playerIndex === playerIndex && effect.type === effectType
    );
  }

  /**
   * Clean up expired effects
   */
  private cleanupExpiredEffects(currentTime: number): void {
    this.activeEffects = this.activeEffects.filter((effect) => {
      const elapsed = currentTime - effect.startTime;
      return elapsed < effect.duration;
    });
  }

  /**
   * Clear all effects for a player
   */
  clearPlayerEffects(playerIndex: number): void {
    this.activeEffects = this.activeEffects.filter(
      (effect) => effect.playerIndex !== playerIndex
    );
  }

  /**
   * Clear all effects
   */
  clearAllEffects(): void {
    this.activeEffects = [];
  }

  /**
   * Get fog effect data for rendering
   * Returns fog radius in cells if player has fog effect
   */
  getFogEffectData(playerIndex: number, currentTime: number): number | null {
    const fogEffect = this.activeEffects.find(
      (effect) =>
        effect.playerIndex === playerIndex && effect.type === PlayerEffectType.FOG
    );

    if (!fogEffect) {
      return null;
    }

    // Check if effect is still active
    const elapsed = currentTime - fogEffect.startTime;
    if (elapsed >= fogEffect.duration) {
      return null;
    }

    return fogEffect.radius || 0;
  }

  /**
   * Check if player is stunned
   */
  isPlayerStunned(playerIndex: number, currentTime: number): boolean {
    const stunEffect = this.activeEffects.find(
      (effect) =>
        effect.playerIndex === playerIndex && effect.type === PlayerEffectType.STUN
    );

    if (!stunEffect) {
      return false;
    }

    const elapsed = currentTime - stunEffect.startTime;
    return elapsed < stunEffect.duration;
  }

  /**
   * Check if flash effect is active
   */
  isFlashActive(playerIndex: number, currentTime: number): boolean {
    const flashEffect = this.activeEffects.find(
      (effect) =>
        effect.playerIndex === playerIndex && effect.type === PlayerEffectType.FLASH
    );

    if (!flashEffect) {
      return false;
    }

    const elapsed = currentTime - flashEffect.startTime;
    return elapsed < flashEffect.duration;
  }
}

/**
 * Calculate bounce-back velocity for blocker collision
 * Used by physics engine to push player away from blocker
 */
export function calculateBounceVelocity(
  playerPosition: Position,
  blockerPosition: Position,
  dampingFactor: number = 0.5
): Position {
  // Calculate direction away from blocker
  const dx = playerPosition.x - blockerPosition.x;
  const dy = playerPosition.y - blockerPosition.y;

  const distance = Math.sqrt(dx * dx + dy * dy);

  if (distance === 0) {
    return { x: 0, y: 0 };
  }

  // Normalize and apply damping
  const bounceX = (dx / distance) * dampingFactor;
  const bounceY = (dy / distance) * dampingFactor;

  return { x: bounceX, y: bounceY };
}
