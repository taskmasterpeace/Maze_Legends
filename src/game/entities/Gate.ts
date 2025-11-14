/**
 * Gate Entity System
 *
 * Three gate types:
 * - Simple Gate: Requires 1 key to unlock
 * - Double-Lock Gate: Requires 2 keys to unlock (progressive unlock)
 * - Sequence Gate: Requires 2 keys in specific order (A -> B)
 *
 * Each gate is player-specific (different colors for P1 vs P2)
 * but positioned at same grid coordinates for visual clarity.
 *
 * @module Gate
 */

import { Position } from '../types';
import { gridToWorld } from '../CollisionDetection';
import { VISUAL } from '../../utils/constants';

/**
 * Gate type enum
 */
export enum GateType {
  SIMPLE = 'simple',
  DOUBLE_LOCK = 'double_lock',
  SEQUENCE = 'sequence',
}

/**
 * Gate color (matches player)
 */
export type GateColor = 'coral' | 'teal';

/**
 * Sequence key identifier
 */
export type SequenceKey = 'A' | 'B';

/**
 * Base gate interface
 */
export interface GateData {
  id: string;
  type: GateType;
  gridPosition: Position; // Grid coordinates
  worldPosition: Position; // Pixel coordinates (for rendering)
  color: GateColor;
  playerId: 1 | 2;
  locked: boolean;

  // Animation state
  unlocking: boolean;
  unlockProgress: number; // 0-1 for animation
  unlockStartTime?: number; // When unlock animation started
}

/**
 * Simple gate data (1 key required)
 */
export interface SimpleGateData extends GateData {
  type: GateType.SIMPLE;
  keysRequired: 1;
}

/**
 * Double-lock gate data (2 keys required)
 */
export interface DoubleLockGateData extends GateData {
  type: GateType.DOUBLE_LOCK;
  keysRequired: 2;
  locksRemaining: number; // 2, 1, or 0
}

/**
 * Sequence gate data (2 keys in specific order)
 */
export interface SequenceGateData extends GateData {
  type: GateType.SEQUENCE;
  requiredSequence: [SequenceKey, SequenceKey]; // Always ['A', 'B']
  currentSequence: SequenceKey[]; // Keys collected so far
  failedAttempt: boolean; // True if wrong key was used
}

/**
 * Union type for all gate data
 */
export type AnyGateData = SimpleGateData | DoubleLockGateData | SequenceGateData;

/**
 * Base Gate class
 */
export abstract class Gate {
  public data: AnyGateData;

  constructor(data: AnyGateData) {
    this.data = data;
  }

  /**
   * Get gate ID
   */
  get id(): string {
    return this.data.id;
  }

  /**
   * Get gate type
   */
  get type(): GateType {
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
   * Get gate color
   */
  get color(): GateColor {
    return this.data.color;
  }

  /**
   * Check if gate is locked
   */
  get locked(): boolean {
    return this.data.locked;
  }

  /**
   * Check if gate is currently unlocking (animation in progress)
   */
  get unlocking(): boolean {
    return this.data.unlocking;
  }

  /**
   * Get unlock animation progress (0-1)
   */
  get unlockProgress(): number {
    return this.data.unlockProgress;
  }

  /**
   * Update unlock animation progress
   */
  updateUnlockProgress(progress: number): void {
    this.data.unlockProgress = Math.max(0, Math.min(1, progress));
    if (progress >= 1) {
      this.data.unlocking = false;
    }
  }

  /**
   * Check if this gate can be unlocked with available keys
   */
  abstract canUnlock(keysAvailable: number): boolean;

  /**
   * Attempt to unlock the gate
   * Returns true if unlock was successful
   */
  abstract unlock(): boolean;
}

/**
 * Simple Gate
 * Requires 1 key to unlock
 */
export class SimpleGate extends Gate {
  data: SimpleGateData;

  constructor(
    id: string,
    gridPosition: Position,
    playerId: 1 | 2,
    cellSize: number = VISUAL.CELL_SIZE
  ) {
    const worldPosition = gridToWorld(gridPosition.x, gridPosition.y, cellSize);
    const color: GateColor = playerId === 1 ? 'coral' : 'teal';

    super({
      id,
      type: GateType.SIMPLE,
      gridPosition,
      worldPosition,
      color,
      playerId,
      locked: true,
      unlocking: false,
      unlockProgress: 0,
      keysRequired: 1,
    });
  }

  canUnlock(keysAvailable: number): boolean {
    return keysAvailable >= 1 && this.data.locked;
  }

  unlock(): boolean {
    if (!this.canUnlock(1)) {
      return false;
    }

    this.data.locked = false;
    this.data.unlocking = true;
    this.data.unlockStartTime = Date.now();
    return true;
  }
}

/**
 * Double-Lock Gate
 * Requires 2 keys to unlock (progressive unlock)
 */
export class DoubleLockGate extends Gate {
  data: DoubleLockGateData;

  constructor(
    id: string,
    gridPosition: Position,
    playerId: 1 | 2,
    cellSize: number = VISUAL.CELL_SIZE
  ) {
    const worldPosition = gridToWorld(gridPosition.x, gridPosition.y, cellSize);
    const color: GateColor = playerId === 1 ? 'coral' : 'teal';

    super({
      id,
      type: GateType.DOUBLE_LOCK,
      gridPosition,
      worldPosition,
      color,
      playerId,
      locked: true,
      unlocking: false,
      unlockProgress: 0,
      keysRequired: 2,
      locksRemaining: 2,
    });
  }

  canUnlock(keysAvailable: number): boolean {
    return keysAvailable >= 1 && this.data.locksRemaining > 0;
  }

  /**
   * Unlock one lock (call twice to fully unlock gate)
   */
  unlock(): boolean {
    if (!this.canUnlock(1)) {
      return false;
    }

    this.data.locksRemaining--;

    if (this.data.locksRemaining === 0) {
      // Fully unlocked
      this.data.locked = false;
      this.data.unlocking = true;
      this.data.unlockStartTime = Date.now();
    }

    return true;
  }

  /**
   * Get progress (0-1) for visual feedback
   * 0 locks removed = 0, 1 lock removed = 0.5, 2 locks removed = 1
   */
  getProgress(): number {
    return (2 - this.data.locksRemaining) / 2;
  }
}

/**
 * Sequence Gate
 * Requires 2 keys in specific order (A -> B)
 * Wrong order resets the sequence
 */
export class SequenceGate extends Gate {
  data: SequenceGateData;

  constructor(
    id: string,
    gridPosition: Position,
    playerId: 1 | 2,
    cellSize: number = VISUAL.CELL_SIZE
  ) {
    const worldPosition = gridToWorld(gridPosition.x, gridPosition.y, cellSize);
    const color: GateColor = playerId === 1 ? 'coral' : 'teal';

    super({
      id,
      type: GateType.SEQUENCE,
      gridPosition,
      worldPosition,
      color,
      playerId,
      locked: true,
      unlocking: false,
      unlockProgress: 0,
      requiredSequence: ['A', 'B'],
      currentSequence: [],
      failedAttempt: false,
    });
  }

  canUnlock(_keysAvailable: number): boolean {
    // For sequence gates, need to check the actual sequence
    return this.data.currentSequence.length === 2 && this.data.locked;
  }

  /**
   * Add a key to the sequence
   * Returns true if key was accepted, false if wrong order (resets sequence)
   */
  addKeyToSequence(keyType: SequenceKey): boolean {
    const currentLength = this.data.currentSequence.length;

    // Check if this is the correct next key
    if (this.data.requiredSequence[currentLength] === keyType) {
      this.data.currentSequence.push(keyType);
      this.data.failedAttempt = false;

      // Check if sequence is complete
      if (this.data.currentSequence.length === 2) {
        this.data.locked = false;
        this.data.unlocking = true;
        this.data.unlockStartTime = Date.now();
      }

      return true;
    } else {
      // Wrong key - reset sequence
      this.data.currentSequence = [];
      this.data.failedAttempt = true;

      // Reset failed attempt flag after a short delay
      setTimeout(() => {
        this.data.failedAttempt = false;
      }, 500);

      return false;
    }
  }

  /**
   * Unlock method for consistency (delegates to addKeyToSequence)
   */
  unlock(): boolean {
    // For sequence gates, use addKeyToSequence instead
    return false;
  }

  /**
   * Get sequence progress (0-1)
   */
  getProgress(): number {
    return this.data.currentSequence.length / 2;
  }

  /**
   * Get current sequence state for UI
   */
  getSequenceState(): {
    current: SequenceKey[];
    required: SequenceKey[];
    failed: boolean;
  } {
    return {
      current: [...this.data.currentSequence],
      required: [...this.data.requiredSequence],
      failed: this.data.failedAttempt,
    };
  }
}

/**
 * Factory function to create gate instances
 */
export function createGate(
  type: GateType,
  id: string,
  gridPosition: Position,
  playerId: 1 | 2,
  cellSize: number = VISUAL.CELL_SIZE
): Gate {
  switch (type) {
    case GateType.SIMPLE:
      return new SimpleGate(id, gridPosition, playerId, cellSize);

    case GateType.DOUBLE_LOCK:
      return new DoubleLockGate(id, gridPosition, playerId, cellSize);

    case GateType.SEQUENCE:
      return new SequenceGate(id, gridPosition, playerId, cellSize);

    default:
      throw new Error(`Unknown gate type: ${type}`);
  }
}
