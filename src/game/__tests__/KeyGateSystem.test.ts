/**
 * Key & Gate System Tests
 *
 * Comprehensive test suite covering:
 * - Gate placement algorithm
 * - Key collection mechanics
 * - Gate unlocking logic
 * - Gate collision detection
 * - Path equality validation
 * - Performance benchmarks
 *
 * @module KeyGateSystem.test
 */

import { GatePlacement } from '../systems/GatePlacement';
import { KeyGateManager, createInitialKeyGateState } from '../systems/KeyGateManager';
import {
  SimpleGate,
  DoubleLockGate,
  SequenceGate,
  GateType,
} from '../entities/Gate';
import { Key, KeyType } from '../entities/Key';
import {
  Position,
  MazeData,
  Difficulty,
  Grid,
  PlayerInventory,
  KeyGateState,
} from '../types';
import { MazeGenerator } from '../MazeGenerator';
import { KEYGATE } from '../../utils/constants';

/**
 * Generate test maze
 */
function generateTestMaze(width: number, height: number, seed?: number): MazeData {
  const generator = new MazeGenerator(seed);
  return generator.generate({
    difficulty: Difficulty.Medium,
    gridWidth: width,
    gridHeight: height,
    seed,
  });
}

/**
 * Calculate path distance
 */
function calculatePathDistance(start: Position, end: Position): number {
  return Math.sqrt(Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2));
}

describe('Key & Gate System', () => {
  describe('Gate Placement', () => {
    test('finds chokepoints correctly', () => {
      const mazeData = generateTestMaze(12, 15, 12345);
      const placement = new GatePlacement(12345);
      const { gates } = placement.placeGatesAndKeys(mazeData, Difficulty.Medium);

      expect(gates.length).toBeGreaterThan(0);
      expect(gates.length % 2).toBe(0); // Gates come in pairs (P1 and P2)

      // Check gates are not too close to start/goal
      gates.forEach((gate) => {
        const distFromStart = calculatePathDistance(gate.gridPosition, mazeData.start);
        const distFromGoal = calculatePathDistance(gate.gridPosition, mazeData.goal);

        expect(distFromStart).toBeGreaterThanOrEqual(KEYGATE.MIN_DISTANCE_FROM_START);
        expect(distFromGoal).toBeGreaterThanOrEqual(KEYGATE.MIN_DISTANCE_FROM_GOAL);
      });
    });

    test('places keys before gates on path', () => {
      const mazeData = generateTestMaze(12, 15, 54321);
      const placement = new GatePlacement(54321);
      const { gates, keys } = placement.placeGatesAndKeys(mazeData, Difficulty.Medium);

      // For each gate, check that corresponding keys exist
      const p1Gates = gates.filter((g) => g.playerId === 1);
      const p1Keys = keys.filter((k) => k.playerId === 1);

      expect(p1Keys.length).toBeGreaterThan(0);

      // Keys should be within valid distance from gates
      p1Keys.forEach((key) => {
        const nearbyGates = p1Gates.filter((gate) => {
          const dist = calculatePathDistance(key.gridPosition, gate.gridPosition);
          return (
            dist >= KEYGATE.KEY_MIN_DISTANCE_FROM_GATE &&
            dist <= KEYGATE.KEY_MAX_DISTANCE_FROM_GATE
          );
        });

        expect(nearbyGates.length).toBeGreaterThan(0);
      });
    });

    test('creates correct gate types for difficulty', () => {
      const mazeData = generateTestMaze(16, 20, 99999);
      const placement = new GatePlacement(99999);

      // Easy: 1 simple gate
      const { gates: easyGates } = placement.placeGatesAndKeys(mazeData, Difficulty.Easy);
      expect(easyGates.length).toBe(2); // 1 gate × 2 players
      expect(easyGates[0].type).toBe(GateType.SIMPLE);

      // Medium: 2 gates (1 simple, 1 double-lock)
      const { gates: mediumGates } = placement.placeGatesAndKeys(mazeData, Difficulty.Medium);
      expect(mediumGates.length).toBe(4); // 2 gates × 2 players
      const types = mediumGates.map((g) => g.type);
      expect(types).toContain(GateType.SIMPLE);
      expect(types).toContain(GateType.DOUBLE_LOCK);

      // Hard: 3 gates (1 simple, 1 double-lock, 1 sequence)
      const { gates: hardGates } = placement.placeGatesAndKeys(mazeData, Difficulty.Hard);
      expect(hardGates.length).toBe(6); // 3 gates × 2 players
      const hardTypes = hardGates.map((g) => g.type);
      expect(hardTypes).toContain(GateType.SIMPLE);
      expect(hardTypes).toContain(GateType.DOUBLE_LOCK);
      expect(hardTypes).toContain(GateType.SEQUENCE);
    });

    test('ensures minimum distance between gates', () => {
      const mazeData = generateTestMaze(16, 20, 11111);
      const placement = new GatePlacement(11111);
      const { gates } = placement.placeGatesAndKeys(mazeData, Difficulty.Hard);

      // Check P1 gates only (P2 gates are at same positions)
      const p1Gates = gates.filter((g) => g.playerId === 1);

      for (let i = 0; i < p1Gates.length; i++) {
        for (let j = i + 1; j < p1Gates.length; j++) {
          const dist = calculatePathDistance(
            p1Gates[i].gridPosition,
            p1Gates[j].gridPosition
          );
          expect(dist).toBeGreaterThanOrEqual(KEYGATE.MIN_DISTANCE_BETWEEN_GATES);
        }
      }
    });
  });

  describe('Gate Classes', () => {
    test('SimpleGate unlocks with 1 key', () => {
      const gate = new SimpleGate('gate1', { x: 5, y: 5 }, 1);

      expect(gate.locked).toBe(true);
      expect(gate.canUnlock(1)).toBe(true);
      expect(gate.canUnlock(0)).toBe(false);

      const unlocked = gate.unlock();
      expect(unlocked).toBe(true);
      expect(gate.locked).toBe(false);
      expect(gate.unlocking).toBe(true);
    });

    test('DoubleLockGate requires 2 keys progressively', () => {
      const gate = new DoubleLockGate('gate2', { x: 10, y: 10 }, 2);

      expect(gate.locked).toBe(true);
      expect(gate.data.locksRemaining).toBe(2);
      expect(gate.getProgress()).toBe(0);

      // First key
      gate.unlock();
      expect(gate.locked).toBe(true);
      expect(gate.data.locksRemaining).toBe(1);
      expect(gate.getProgress()).toBe(0.5);

      // Second key
      gate.unlock();
      expect(gate.locked).toBe(false);
      expect(gate.data.locksRemaining).toBe(0);
      expect(gate.getProgress()).toBe(1);
      expect(gate.unlocking).toBe(true);
    });

    test('SequenceGate requires correct order (A -> B)', () => {
      const gate = new SequenceGate('gate3', { x: 15, y: 15 }, 1);

      expect(gate.locked).toBe(true);
      expect(gate.getProgress()).toBe(0);

      // Wrong order - add B first
      let success = gate.addKeyToSequence('B');
      expect(success).toBe(false);
      expect(gate.locked).toBe(true);
      expect(gate.data.failedAttempt).toBe(true);
      expect(gate.data.currentSequence.length).toBe(0);

      // Correct order - A first
      success = gate.addKeyToSequence('A');
      expect(success).toBe(true);
      expect(gate.locked).toBe(true);
      expect(gate.getProgress()).toBe(0.5);
      expect(gate.data.currentSequence).toEqual(['A']);

      // Then B
      success = gate.addKeyToSequence('B');
      expect(success).toBe(true);
      expect(gate.locked).toBe(false);
      expect(gate.getProgress()).toBe(1);
      expect(gate.data.currentSequence).toEqual(['A', 'B']);
      expect(gate.unlocking).toBe(true);
    });

    test('SequenceGate resets on wrong order', () => {
      const gate = new SequenceGate('gate4', { x: 20, y: 20 }, 2);

      // Add A correctly
      gate.addKeyToSequence('A');
      expect(gate.data.currentSequence).toEqual(['A']);

      // Add A again (wrong - should be B)
      const success = gate.addKeyToSequence('A');
      expect(success).toBe(false);
      expect(gate.data.currentSequence).toEqual([]); // Reset
      expect(gate.locked).toBe(true);
    });
  });

  describe('Key Collection', () => {
    test('collects key when in range', () => {
      const key = new Key('key1', KeyType.STANDARD, { x: 5, y: 5 }, 1);
      const state = createInitialKeyGateState();
      const manager = new KeyGateManager(state, [], [key]);

      // Player far away
      let result = manager.checkKeyCollection(1, { x: 100, y: 100 });
      expect(result.collected).toBe(false);

      // Player close enough
      result = manager.checkKeyCollection(1, key.worldPosition);
      expect(result.collected).toBe(true);
      expect(result.keyId).toBe('key1');
      expect(result.keyType).toBe(KeyType.STANDARD);
      expect(key.collected).toBe(true);
      expect(state.player1Inventory.keys.standard).toBe(1);
    });

    test('does not collect opponent key', () => {
      const key = new Key('key2', KeyType.STANDARD, { x: 5, y: 5 }, 2); // Player 2's key
      const state = createInitialKeyGateState();
      const manager = new KeyGateManager(state, [], [key]);

      // Player 1 tries to collect Player 2's key
      const result = manager.checkKeyCollection(1, key.worldPosition);
      expect(result.collected).toBe(false);
      expect(key.collected).toBe(false);
      expect(state.player1Inventory.keys.standard).toBe(0);
    });

    test('does not collect already collected key', () => {
      const key = new Key('key3', KeyType.STANDARD, { x: 5, y: 5 }, 1);
      key.collect(); // Already collected

      const state = createInitialKeyGateState();
      const manager = new KeyGateManager(state, [], [key]);

      const result = manager.checkKeyCollection(1, key.worldPosition);
      expect(result.collected).toBe(false);
      expect(state.player1Inventory.keys.standard).toBe(0);
    });

    test('collects sequence keys separately', () => {
      const keyA = new Key('keyA', KeyType.SEQUENCE_A, { x: 5, y: 5 }, 1);
      const keyB = new Key('keyB', KeyType.SEQUENCE_B, { x: 10, y: 10 }, 1);
      const state = createInitialKeyGateState();
      const manager = new KeyGateManager(state, [], [keyA, keyB]);

      // Collect key A
      manager.checkKeyCollection(1, keyA.worldPosition);
      expect(state.player1Inventory.keys.sequenceA).toBe(1);
      expect(state.player1Inventory.keys.sequenceB).toBe(0);

      // Collect key B
      manager.checkKeyCollection(1, keyB.worldPosition);
      expect(state.player1Inventory.keys.sequenceA).toBe(1);
      expect(state.player1Inventory.keys.sequenceB).toBe(1);
    });
  });

  describe('Gate Unlocking', () => {
    test('auto-unlocks simple gate when key collected', () => {
      const gate = new SimpleGate('gate1', { x: 10, y: 10 }, 1);
      const key = new Key('key1', KeyType.STANDARD, { x: 5, y: 5 }, 1);
      const state = createInitialKeyGateState();
      const manager = new KeyGateManager(state, [gate], [key]);

      expect(gate.locked).toBe(true);

      // Collect key
      manager.checkKeyCollection(1, key.worldPosition);

      // Gate should auto-unlock
      expect(gate.locked).toBe(false);
      expect(state.player1Inventory.gatesUnlocked).toContain('gate1');
      expect(state.player1Inventory.keys.standard).toBe(0); // Key consumed
    });

    test('auto-unlocks double-lock gate progressively', () => {
      const gate = new DoubleLockGate('gate2', { x: 10, y: 10 }, 1);
      const key1 = new Key('key1', KeyType.STANDARD, { x: 5, y: 5 }, 1);
      const key2 = new Key('key2', KeyType.STANDARD, { x: 6, y: 6 }, 1);
      const state = createInitialKeyGateState();
      const manager = new KeyGateManager(state, [gate], [key1, key2]);

      expect(gate.locked).toBe(true);
      expect(gate.data.locksRemaining).toBe(2);

      // Collect first key
      manager.checkKeyCollection(1, key1.worldPosition);
      expect(gate.locked).toBe(true); // Still locked
      expect(gate.data.locksRemaining).toBe(1);

      // Collect second key
      manager.checkKeyCollection(1, key2.worldPosition);
      expect(gate.locked).toBe(false); // Now unlocked
      expect(gate.data.locksRemaining).toBe(0);
      expect(state.player1Inventory.gatesUnlocked).toContain('gate2');
    });

    test('auto-unlocks sequence gate with correct order', () => {
      const gate = new SequenceGate('gate3', { x: 10, y: 10 }, 1);
      const keyA = new Key('keyA', KeyType.SEQUENCE_A, { x: 5, y: 5 }, 1);
      const keyB = new Key('keyB', KeyType.SEQUENCE_B, { x: 6, y: 6 }, 1);
      const state = createInitialKeyGateState();
      const manager = new KeyGateManager(state, [gate], [keyA, keyB]);

      expect(gate.locked).toBe(true);

      // Collect key A first
      manager.checkKeyCollection(1, keyA.worldPosition);
      expect(gate.data.currentSequence).toEqual(['A']);
      expect(gate.locked).toBe(true);

      // Collect key B
      manager.checkKeyCollection(1, keyB.worldPosition);
      expect(gate.data.currentSequence).toEqual(['A', 'B']);
      expect(gate.locked).toBe(false);
      expect(state.player1Inventory.gatesUnlocked).toContain('gate3');
    });

    test('does not unlock opponent gate', () => {
      const p1Gate = new SimpleGate('gate_p1', { x: 10, y: 10 }, 1);
      const p2Gate = new SimpleGate('gate_p2', { x: 10, y: 10 }, 2);
      const p1Key = new Key('key_p1', KeyType.STANDARD, { x: 5, y: 5 }, 1);
      const state = createInitialKeyGateState();
      const manager = new KeyGateManager(state, [p1Gate, p2Gate], [p1Key]);

      // Player 1 collects key
      manager.checkKeyCollection(1, p1Key.worldPosition);

      // Player 1's gate unlocked
      expect(p1Gate.locked).toBe(false);

      // Player 2's gate still locked
      expect(p2Gate.locked).toBe(true);
    });
  });

  describe('Gate Collision', () => {
    test('blocks player at locked gate', () => {
      const gate = new SimpleGate('gate1', { x: 10, y: 10 }, 1);
      const state = createInitialKeyGateState();
      const manager = new KeyGateManager(state, [gate], []);

      // Player at gate position
      const result = manager.checkGateCollision(1, gate.worldPosition);

      expect(result.blocked).toBe(true);
      expect(result.gate).toBe(gate);
      expect(result.requiresKeys).toBe(1);
      expect(result.message).toContain('key');
    });

    test('does not block at unlocked gate', () => {
      const gate = new SimpleGate('gate1', { x: 10, y: 10 }, 1);
      gate.unlock(); // Unlock the gate

      const state = createInitialKeyGateState();
      const manager = new KeyGateManager(state, [gate], []);

      const result = manager.checkGateCollision(1, gate.worldPosition);
      expect(result.blocked).toBe(false);
    });

    test('does not block when far from gate', () => {
      const gate = new SimpleGate('gate1', { x: 10, y: 10 }, 1);
      const state = createInitialKeyGateState();
      const manager = new KeyGateManager(state, [gate], []);

      // Player far away
      const result = manager.checkGateCollision(1, { x: 1000, y: 1000 });
      expect(result.blocked).toBe(false);
    });

    test('shows correct requirement for double-lock gate', () => {
      const gate = new DoubleLockGate('gate2', { x: 10, y: 10 }, 1);
      const state = createInitialKeyGateState();
      const manager = new KeyGateManager(state, [gate], []);

      const result = manager.checkGateCollision(1, gate.worldPosition);
      expect(result.blocked).toBe(true);
      expect(result.requiresKeys).toBe(2);

      // Unlock one lock
      gate.unlock();
      const result2 = manager.checkGateCollision(1, gate.worldPosition);
      expect(result2.requiresKeys).toBe(1);
    });

    test('shows sequence message for sequence gate', () => {
      const gate = new SequenceGate('gate3', { x: 10, y: 10 }, 1);
      const state = createInitialKeyGateState();
      const manager = new KeyGateManager(state, [gate], []);

      // No keys collected
      const result1 = manager.checkGateCollision(1, gate.worldPosition);
      expect(result1.message).toContain('A first');

      // Add key A
      gate.addKeyToSequence('A');
      const result2 = manager.checkGateCollision(1, gate.worldPosition);
      expect(result2.message).toContain('B');
    });
  });

  describe('Performance', () => {
    test('key collection check runs in <0.1ms', () => {
      const keys: Key[] = Array.from(
        { length: 10 },
        (_, i) => new Key(`key${i}`, KeyType.STANDARD, { x: i, y: i }, 1)
      );

      const state = createInitialKeyGateState();
      const manager = new KeyGateManager(state, [], keys);

      const start = performance.now();
      for (let i = 0; i < 100; i++) {
        manager.checkKeyCollection(1, { x: 100, y: 100 });
      }
      const elapsed = (performance.now() - start) / 100;

      expect(elapsed).toBeLessThan(0.1);
    });

    test('gate collision check runs in <0.1ms', () => {
      const gates = Array.from(
        { length: 6 },
        (_, i) => new SimpleGate(`gate${i}`, { x: i * 5, y: i * 5 }, 1)
      );

      const state = createInitialKeyGateState();
      const manager = new KeyGateManager(state, gates, []);

      const start = performance.now();
      for (let i = 0; i < 100; i++) {
        manager.checkGateCollision(1, { x: 100, y: 100 });
      }
      const elapsed = (performance.now() - start) / 100;

      expect(elapsed).toBeLessThan(0.1);
    });

    test('gate placement runs in <500ms', () => {
      const mazeData = generateTestMaze(16, 20, 77777);
      const placement = new GatePlacement(77777);

      const start = performance.now();
      placement.placeGatesAndKeys(mazeData, Difficulty.Hard);
      const elapsed = performance.now() - start;

      expect(elapsed).toBeLessThan(500);
    });
  });

  describe('Integration', () => {
    test('full system workflow: placement -> collection -> unlock', () => {
      const mazeData = generateTestMaze(12, 15, 88888);
      const placement = new GatePlacement(88888);
      const { gates, keys } = placement.placeGatesAndKeys(mazeData, Difficulty.Easy);

      const state = createInitialKeyGateState();
      state.enabled = true;
      const manager = new KeyGateManager(state, gates, keys);

      // Initial state
      const p1Gates = gates.filter((g) => g.playerId === 1);
      const p1Keys = keys.filter((k) => k.playerId === 1);

      expect(p1Gates.every((g) => g.locked)).toBe(true);
      expect(p1Keys.every((k) => !k.collected)).toBe(true);

      // Collect all keys
      for (const key of p1Keys) {
        const result = manager.checkKeyCollection(1, key.worldPosition);
        expect(result.collected).toBe(true);
      }

      // All gates should be unlocked
      expect(p1Gates.every((g) => !g.locked)).toBe(true);
    });

    test('players have independent inventories and gates', () => {
      const mazeData = generateTestMaze(12, 15, 99999);
      const placement = new GatePlacement(99999);
      const { gates, keys } = placement.placeGatesAndKeys(mazeData, Difficulty.Medium);

      const state = createInitialKeyGateState();
      const manager = new KeyGateManager(state, gates, keys);

      const p1Keys = keys.filter((k) => k.playerId === 1);
      const p2Keys = keys.filter((k) => k.playerId === 2);
      const p1Gates = gates.filter((g) => g.playerId === 1);
      const p2Gates = gates.filter((g) => g.playerId === 2);

      // Player 1 collects their keys
      for (const key of p1Keys) {
        manager.checkKeyCollection(1, key.worldPosition);
      }

      // Player 1's gates unlocked, Player 2's still locked
      expect(p1Gates.every((g) => !g.locked)).toBe(true);
      expect(p2Gates.every((g) => g.locked)).toBe(true);

      // Player 2 collects their keys
      for (const key of p2Keys) {
        manager.checkKeyCollection(2, key.worldPosition);
      }

      // Now both players' gates unlocked
      expect(p2Gates.every((g) => !g.locked)).toBe(true);
    });
  });
});
