/**
 * Key & Gate Manager System
 *
 * Main orchestrator for the Key & Gate system:
 * - Tracks player inventories (keys collected)
 * - Checks key collection (proximity-based)
 * - Handles gate unlocking (automatic when keys available)
 * - Checks gate collision (blocks locked gates)
 * - Updates animations
 *
 * Performance: <0.5ms per frame (60 FPS requirement)
 *
 * @module KeyGateManager
 */

import { Position, PlayerInventory, KeyGateState } from '../types';
import { Gate, GateType, SequenceGate } from '../entities/Gate';
import { Key, KeyType } from '../entities/Key';
import { KEYGATE } from '../../utils/constants';

/**
 * Result of key collection check
 */
export interface KeyCollectionResult {
  collected: boolean;
  keyId?: string;
  keyType?: KeyType;
  playerId?: 1 | 2;
}

/**
 * Result of gate collision check
 */
export interface GateCollisionResult {
  blocked: boolean;
  gate?: Gate;
  requiresKeys?: number;
  message?: string;
}

/**
 * Key & Gate Manager
 */
export class KeyGateManager {
  private state: KeyGateState;
  private gates: Map<string, Gate>;
  private keys: Map<string, Key>;

  constructor(initialState: KeyGateState, gates: Gate[], keys: Key[]) {
    this.state = initialState;

    // Create maps for O(1) lookup
    this.gates = new Map();
    gates.forEach((gate) => this.gates.set(gate.id, gate));

    this.keys = new Map();
    keys.forEach((key) => this.keys.set(key.id, key));
  }

  /**
   * Get current state
   */
  getState(): KeyGateState {
    return this.state;
  }

  /**
   * Get player inventory
   */
  getInventory(playerId: 1 | 2): PlayerInventory {
    return playerId === 1 ? this.state.player1Inventory : this.state.player2Inventory;
  }

  /**
   * Get all gates
   */
  getGates(): Gate[] {
    return Array.from(this.gates.values());
  }

  /**
   * Get all keys
   */
  getKeys(): Key[] {
    return Array.from(this.keys.values());
  }

  /**
   * Check if player can collect any keys at their current position
   * Called every frame during game loop
   */
  checkKeyCollection(playerId: 1 | 2, playerPosition: Position): KeyCollectionResult {
    // Only check uncollected keys for this player
    const playerKeys = Array.from(this.keys.values()).filter(
      (key) => key.playerId === playerId && !key.collected
    );

    for (const key of playerKeys) {
      if (key.canCollect(playerPosition, KEYGATE.COLLECTION_RADIUS)) {
        // Collect the key
        key.collect();

        // Update inventory
        const inventory = this.getInventory(playerId);
        this.addKeyToInventory(inventory, key.type);

        // Try to unlock gates with new keys
        this.checkGateUnlocks(playerId);

        return {
          collected: true,
          keyId: key.id,
          keyType: key.type,
          playerId,
        };
      }
    }

    return { collected: false };
  }

  /**
   * Add key to player inventory
   */
  private addKeyToInventory(inventory: PlayerInventory, keyType: KeyType): void {
    switch (keyType) {
      case KeyType.STANDARD:
        inventory.keys.standard++;
        break;
      case KeyType.SEQUENCE_A:
        inventory.keys.sequenceA++;
        break;
      case KeyType.SEQUENCE_B:
        inventory.keys.sequenceB++;
        break;
    }
  }

  /**
   * Check if any gates can be unlocked with current inventory
   */
  private checkGateUnlocks(playerId: 1 | 2): void {
    const inventory = this.getInventory(playerId);
    const playerGates = Array.from(this.gates.values()).filter(
      (gate) => gate.playerId === playerId && gate.locked
    );

    for (const gate of playerGates) {
      switch (gate.type) {
        case GateType.SIMPLE:
          if (inventory.keys.standard >= 1) {
            inventory.keys.standard--;
            gate.unlock();
            inventory.gatesUnlocked.push(gate.id);
          }
          break;

        case GateType.DOUBLE_LOCK:
          // Unlock one lock at a time
          while (inventory.keys.standard >= 1 && gate.canUnlock(1)) {
            inventory.keys.standard--;
            gate.unlock();

            if (!gate.locked) {
              inventory.gatesUnlocked.push(gate.id);
            }
          }
          break;

        case GateType.SEQUENCE:
          // Try to add sequence keys in order
          const sequenceGate = gate as SequenceGate;

          // Try A first
          if (inventory.keys.sequenceA >= 1) {
            if (sequenceGate.addKeyToSequence('A')) {
              inventory.keys.sequenceA--;
            }
          }

          // Then try B
          if (inventory.keys.sequenceB >= 1) {
            if (sequenceGate.addKeyToSequence('B')) {
              inventory.keys.sequenceB--;

              if (!sequenceGate.locked) {
                inventory.gatesUnlocked.push(gate.id);
              }
            }
          }
          break;
      }
    }
  }

  /**
   * Check if player is blocked by a locked gate
   * Called every frame during collision detection
   */
  checkGateCollision(playerId: 1 | 2, playerPosition: Position): GateCollisionResult {
    const playerGates = Array.from(this.gates.values()).filter(
      (gate) => gate.playerId === playerId && gate.locked
    );

    for (const gate of playerGates) {
      const dist = this.distance(playerPosition, gate.worldPosition);

      if (dist < KEYGATE.GATE_COLLISION_RADIUS) {
        // Player is blocked by locked gate
        const requiresKeys = this.getRequiredKeysForGate(gate);

        return {
          blocked: true,
          gate,
          requiresKeys,
          message: this.getGateMessage(gate, requiresKeys),
        };
      }
    }

    return { blocked: false };
  }

  /**
   * Get number of keys required to unlock gate
   */
  private getRequiredKeysForGate(gate: Gate): number {
    switch (gate.type) {
      case GateType.SIMPLE:
        return 1;
      case GateType.DOUBLE_LOCK:
        return (gate as any).data.locksRemaining;
      case GateType.SEQUENCE:
        return 2 - (gate as SequenceGate).data.currentSequence.length;
      default:
        return 0;
    }
  }

  /**
   * Get message to display for locked gate
   */
  private getGateMessage(gate: Gate, requiresKeys: number): string {
    if (gate.type === GateType.SEQUENCE) {
      const sequenceGate = gate as SequenceGate;
      const state = sequenceGate.getSequenceState();

      if (state.current.length === 0) {
        return 'Need Key A first';
      } else if (state.current.length === 1) {
        return 'Need Key B';
      }
    }

    return `Need ${requiresKeys} key${requiresKeys > 1 ? 's' : ''}`;
  }

  /**
   * Update animations for all keys and gates
   * Called every frame
   */
  updateAnimations(deltaTime: number, currentTime: number): void {
    // Update key animations
    for (const key of this.keys.values()) {
      key.updateAnimation(deltaTime);
    }

    // Update gate unlock animations
    for (const gate of this.gates.values()) {
      if (gate.unlocking) {
        const elapsed = currentTime - (gate.data.unlockStartTime || currentTime);
        const progress = Math.min(1, elapsed / KEYGATE.UNLOCK_ANIMATION_DURATION);
        gate.updateUnlockProgress(progress);
      }
    }
  }

  /**
   * Get total key count for player (for UI display)
   */
  getTotalKeyCount(playerId: 1 | 2): { collected: number; total: number } {
    const inventory = this.getInventory(playerId);
    const collected = inventory.keys.standard + inventory.keys.sequenceA + inventory.keys.sequenceB;

    const playerKeys = Array.from(this.keys.values()).filter((key) => key.playerId === playerId);
    const total = playerKeys.length;

    return { collected, total };
  }

  /**
   * Get gates near player (for UI feedback)
   */
  getGatesNearPlayer(
    playerId: 1 | 2,
    playerPosition: Position,
    maxDistance: number = KEYGATE.GATE_REQUIREMENT_DISPLAY_DISTANCE
  ): Gate[] {
    const playerGates = Array.from(this.gates.values()).filter(
      (gate) => gate.playerId === playerId && gate.locked
    );

    return playerGates.filter(
      (gate) => this.distance(playerPosition, gate.worldPosition) < maxDistance
    );
  }

  /**
   * Calculate distance between two positions
   */
  private distance(a: Position, b: Position): number {
    return Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2));
  }

  /**
   * Reset system (for new game)
   */
  reset(newGates: Gate[], newKeys: Key[]): void {
    // Reset inventories
    this.state.player1Inventory = {
      playerId: 1,
      keys: { standard: 0, sequenceA: 0, sequenceB: 0 },
      gatesUnlocked: [],
    };
    this.state.player2Inventory = {
      playerId: 2,
      keys: { standard: 0, sequenceA: 0, sequenceB: 0 },
      gatesUnlocked: [],
    };

    // Reset gates and keys
    this.gates.clear();
    this.keys.clear();

    newGates.forEach((gate) => this.gates.set(gate.id, gate));
    newKeys.forEach((key) => this.keys.set(key.id, key));
  }

  /**
   * Enable/disable system
   */
  setEnabled(enabled: boolean): void {
    this.state.enabled = enabled;
  }

  /**
   * Check if system is enabled
   */
  isEnabled(): boolean {
    return this.state.enabled;
  }
}

/**
 * Create initial key-gate state
 */
export function createInitialKeyGateState(): KeyGateState {
  return {
    enabled: false, // Disabled by default, enable when gates are placed
    player1Inventory: {
      playerId: 1,
      keys: { standard: 0, sequenceA: 0, sequenceB: 0 },
      gatesUnlocked: [],
    },
    player2Inventory: {
      playerId: 2,
      keys: { standard: 0, sequenceA: 0, sequenceB: 0 },
      gatesUnlocked: [],
    },
    gates: [],
    keys: [],
  };
}
