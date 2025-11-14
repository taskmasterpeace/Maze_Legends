/**
 * Key Entity System
 *
 * Three key types:
 * - Standard: Normal key for Simple and Double-Lock gates
 * - Sequence A: First key in sequence (for Sequence gates)
 * - Sequence B: Second key in sequence (for Sequence gates)
 *
 * Each key is player-specific (different colors for P1 vs P2)
 * Keys animate with a vertical bob and sparkle effect.
 *
 * @module Key
 */

import { Position } from '../types';
import { gridToWorld } from '../CollisionDetection';
import { VISUAL } from '../../utils/constants';

/**
 * Key type enum
 */
export enum KeyType {
  STANDARD = 'standard',
  SEQUENCE_A = 'sequence_A',
  SEQUENCE_B = 'sequence_B',
}

/**
 * Key color (matches player)
 */
export type KeyColor = 'coral' | 'teal';

/**
 * Key data interface
 */
export interface KeyData {
  id: string;
  type: KeyType;
  gridPosition: Position; // Grid coordinates
  worldPosition: Position; // Pixel coordinates (for rendering)
  color: KeyColor;
  playerId: 1 | 2;
  collected: boolean;

  // Animation state
  bobOffset: number; // Current vertical bob offset (-2 to +2 pixels)
  bobPhase: number; // Animation phase (0-1)
  sparklePhase: number; // Sparkle rotation phase (0-1)

  // For tracking when key was collected
  collectionTime?: number;
}

/**
 * Key class
 */
export class Key {
  public data: KeyData;

  constructor(
    id: string,
    type: KeyType,
    gridPosition: Position,
    playerId: 1 | 2,
    cellSize: number = VISUAL.CELL_SIZE
  ) {
    const worldPosition = gridToWorld(gridPosition.x, gridPosition.y, cellSize);
    const color: KeyColor = playerId === 1 ? 'coral' : 'teal';

    this.data = {
      id,
      type,
      gridPosition,
      worldPosition,
      color,
      playerId,
      collected: false,
      bobOffset: 0,
      bobPhase: Math.random(), // Random starting phase for visual variety
      sparklePhase: Math.random(),
    };
  }

  /**
   * Get key ID
   */
  get id(): string {
    return this.data.id;
  }

  /**
   * Get key type
   */
  get type(): KeyType {
    return this.data.type;
  }

  /**
   * Get grid position
   */
  get gridPosition(): Position {
    return this.data.gridPosition;
  }

  /**
   * Get world position
   */
  get worldPosition(): Position {
    return this.data.worldPosition;
  }

  /**
   * Get player ID
   */
  get playerId(): 1 | 2 {
    return this.data.playerId;
  }

  /**
   * Get key color
   */
  get color(): KeyColor {
    return this.data.color;
  }

  /**
   * Check if key has been collected
   */
  get collected(): boolean {
    return this.data.collected;
  }

  /**
   * Mark key as collected
   */
  collect(currentTime: number = Date.now()): void {
    this.data.collected = true;
    this.data.collectionTime = currentTime;
  }

  /**
   * Update animation state
   * Should be called every frame
   */
  updateAnimation(deltaTime: number): void {
    if (this.data.collected) {
      return; // Don't animate collected keys
    }

    // Update bob animation (±2px vertical movement)
    this.data.bobPhase = (this.data.bobPhase + deltaTime * 0.001) % 1; // 1 second period
    this.data.bobOffset = Math.sin(this.data.bobPhase * Math.PI * 2) * 2;

    // Update sparkle rotation
    this.data.sparklePhase = (this.data.sparklePhase + deltaTime * 0.0005) % 1; // 2 second period
  }

  /**
   * Get display label for UI
   */
  getLabel(): string {
    switch (this.data.type) {
      case KeyType.STANDARD:
        return 'Key';
      case KeyType.SEQUENCE_A:
        return 'Key A';
      case KeyType.SEQUENCE_B:
        return 'Key B';
      default:
        return 'Key';
    }
  }

  /**
   * Get icon for rendering
   */
  getIcon(): string {
    return '🔑';
  }

  /**
   * Check if player is close enough to collect this key
   */
  canCollect(playerPosition: Position, collectionRadius: number = 15): boolean {
    if (this.data.collected) {
      return false;
    }

    const distance = Math.sqrt(
      Math.pow(this.data.worldPosition.x - playerPosition.x, 2) +
        Math.pow(this.data.worldPosition.y - playerPosition.y, 2)
    );

    return distance <= collectionRadius;
  }
}

/**
 * Factory function to create key instances
 */
export function createKey(
  id: string,
  type: KeyType,
  gridPosition: Position,
  playerId: 1 | 2,
  cellSize: number = VISUAL.CELL_SIZE
): Key {
  return new Key(id, type, gridPosition, playerId, cellSize);
}

/**
 * Helper to create a pair of sequence keys
 */
export function createSequenceKeyPair(
  baseId: string,
  gridPositionA: Position,
  gridPositionB: Position,
  playerId: 1 | 2,
  cellSize: number = VISUAL.CELL_SIZE
): [Key, Key] {
  const keyA = new Key(`${baseId}_A`, KeyType.SEQUENCE_A, gridPositionA, playerId, cellSize);
  const keyB = new Key(`${baseId}_B`, KeyType.SEQUENCE_B, gridPositionB, playerId, cellSize);
  return [keyA, keyB];
}
