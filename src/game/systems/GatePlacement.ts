/**
 * Gate Placement System
 *
 * Strategic placement of gates and keys in the maze:
 * - Gates at "chokepoints" (critical path intersections)
 * - Keys in "detour branches" (off main path, reachable before gate)
 * - Per-player key positions (competitive fairness)
 * - Shared gate positions (visual clarity)
 * - Path equality validation (±10% tolerance)
 *
 * Algorithm:
 * 1. Find chokepoints on solution path (corridors, critical junctions)
 * 2. Place gates at chokepoints (respecting distance constraints)
 * 3. For each gate, find key positions in detour branches
 * 4. Validate path equality for both players
 *
 * @module GatePlacement
 */

import {
  Position,
  Grid,
  MazeData,
  Difficulty,
  GatePlacementConfig,
} from '../types';
import { Gate, createGate, GateType } from '../entities/Gate';
import { Key, createKey, KeyType, createSequenceKeyPair } from '../entities/Key';
import { KEYGATE, GATE_PLACEMENT_CONFIG, VISUAL } from '../../utils/constants';
import { findPath } from '../utils/pathfinding';
import { SeededRandom } from '../utils/randomUtils';

/**
 * Helper to get position key for sets/maps
 */
function posKey(pos: Position): string {
  return `${pos.x},${pos.y}`;
}

/**
 * Calculate Euclidean distance between two positions
 */
function distance(a: Position, b: Position): number {
  return Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2));
}

/**
 * Calculate path distance (number of cells) from start to position
 */
function pathDistance(
  start: Position,
  target: Position,
  grid: Grid,
  width: number,
  height: number
): number {
  const path = findPath(grid, start, target, width, height);
  return path ? path.length : Infinity;
}

/**
 * Count walls in a cell (0-4)
 */
function countWalls(grid: Grid, pos: Position): number {
  const cell = grid[pos.y][pos.x];
  let count = 0;
  if (cell.walls.top) count++;
  if (cell.walls.bottom) count++;
  if (cell.walls.left) count++;
  if (cell.walls.right) count++;
  return count;
}

/**
 * Get walkable neighbors of a cell
 */
function getWalkableNeighbors(pos: Position, grid: Grid, width: number, height: number): Position[] {
  const neighbors: Position[] = [];
  const cell = grid[pos.y][pos.x];

  const directions = [
    { dx: 0, dy: -1, wall: 'top' as const },
    { dx: 0, dy: 1, wall: 'bottom' as const },
    { dx: -1, dy: 0, wall: 'left' as const },
    { dx: 1, dy: 0, wall: 'right' as const },
  ];

  for (const dir of directions) {
    const nx = pos.x + dir.dx;
    const ny = pos.y + dir.dy;

    if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
      if (!cell.walls[dir.wall]) {
        neighbors.push({ x: nx, y: ny });
      }
    }
  }

  return neighbors;
}

/**
 * Gate Placement System
 */
export class GatePlacement {
  private rng: SeededRandom;

  constructor(seed?: number) {
    this.rng = new SeededRandom(seed);
  }

  /**
   * Main entry point: Place gates and keys in maze
   */
  placeGatesAndKeys(
    mazeData: MazeData,
    difficulty: Difficulty,
    cellSize: number = VISUAL.CELL_SIZE
  ): { gates: Gate[]; keys: Key[] } {
    // Get placement config for difficulty
    const config = this.getPlacementConfig(difficulty);

    const gates: Gate[] = [];
    const keys: Key[] = [];

    // Find chokepoints for gate placement
    const chokepoints = this.findChokepoints(mazeData);

    if (chokepoints.length < config.gateCount) {
      console.warn(
        `Not enough chokepoints (${chokepoints.length}) for ${config.gateCount} gates. Reducing gate count.`
      );
      config.gateCount = chokepoints.length;
    }

    // Place gates and keys
    let gateIndex = 0;
    for (const gateTypeConfig of config.types) {
      for (let i = 0; i < gateTypeConfig.count && gateIndex < chokepoints.length; i++) {
        const gatePos = chokepoints[gateIndex];
        const gateType = this.parseGateType(gateTypeConfig.type);

        // Create gates for both players (same position, different colors)
        const p1Gate = createGate(gateType, `gate_p1_${gateIndex}`, gatePos, 1, cellSize);
        const p2Gate = createGate(gateType, `gate_p2_${gateIndex}`, gatePos, 2, cellSize);

        gates.push(p1Gate, p2Gate);

        // Create keys for this gate
        const gateKeys = this.createKeysForGate(
          gateType,
          gateIndex,
          gatePos,
          mazeData,
          cellSize
        );
        keys.push(...gateKeys);

        gateIndex++;
      }
    }

    return { gates, keys };
  }

  /**
   * Get placement configuration for difficulty
   */
  private getPlacementConfig(difficulty: Difficulty): GatePlacementConfig {
    const difficultyKey = difficulty.toLowerCase() as 'easy' | 'medium' | 'hard';
    return GATE_PLACEMENT_CONFIG[difficultyKey] || GATE_PLACEMENT_CONFIG.easy;
  }

  /**
   * Parse gate type string to enum
   */
  private parseGateType(type: string): GateType {
    switch (type) {
      case 'simple':
        return GateType.SIMPLE;
      case 'double_lock':
        return GateType.DOUBLE_LOCK;
      case 'sequence':
        return GateType.SEQUENCE;
      default:
        return GateType.SIMPLE;
    }
  }

  /**
   * Find chokepoints in the maze (good gate positions)
   */
  private findChokepoints(mazeData: MazeData): Position[] {
    const { grid, width, height, solutionPath, start, goal } = mazeData;
    const chokepoints: Position[] = [];

    // Skip first 25% and last 10% of solution path
    const startIdx = Math.floor(solutionPath.length * 0.25);
    const endIdx = Math.floor(solutionPath.length * 0.9);

    for (let i = startIdx; i < endIdx; i++) {
      const pos = solutionPath[i];

      // Check distance constraints
      const distFromStart = distance(pos, start);
      const distFromGoal = distance(pos, goal);

      if (
        distFromStart < KEYGATE.MIN_DISTANCE_FROM_START ||
        distFromGoal < KEYGATE.MIN_DISTANCE_FROM_GOAL
      ) {
        continue;
      }

      // Prefer corridor cells (2 walls = good chokepoint)
      const wallCount = countWalls(grid, pos);
      if (wallCount === 2) {
        chokepoints.push(pos);
      }
    }

    // If not enough corridor chokepoints, add junctions
    if (chokepoints.length < 3) {
      for (let i = startIdx; i < endIdx; i++) {
        const pos = solutionPath[i];
        const wallCount = countWalls(grid, pos);

        // Junction cells (0-1 walls = multiple paths)
        if (wallCount <= 1 && !chokepoints.some((cp) => cp.x === pos.x && cp.y === pos.y)) {
          chokepoints.push(pos);
        }
      }
    }

    // Filter to ensure minimum distance between gates
    const filteredChokepoints: Position[] = [];
    for (const candidate of chokepoints) {
      const tooClose = filteredChokepoints.some(
        (existing) => distance(candidate, existing) < KEYGATE.MIN_DISTANCE_BETWEEN_GATES
      );

      if (!tooClose) {
        filteredChokepoints.push(candidate);
      }
    }

    return filteredChokepoints;
  }

  /**
   * Create keys for a specific gate
   */
  private createKeysForGate(
    gateType: GateType,
    gateIndex: number,
    gatePos: Position,
    mazeData: MazeData,
    cellSize: number
  ): Key[] {
    const keys: Key[] = [];

    switch (gateType) {
      case GateType.SIMPLE:
        // 1 standard key per player
        const p1KeyPos = this.findKeyPosition(mazeData, gatePos, 1);
        const p2KeyPos = this.findKeyPosition(mazeData, gatePos, 2);

        keys.push(createKey(`key_p1_${gateIndex}`, KeyType.STANDARD, p1KeyPos, 1, cellSize));
        keys.push(createKey(`key_p2_${gateIndex}`, KeyType.STANDARD, p2KeyPos, 2, cellSize));
        break;

      case GateType.DOUBLE_LOCK:
        // 2 standard keys per player
        const p1Key1Pos = this.findKeyPosition(mazeData, gatePos, 1);
        const p1Key2Pos = this.findKeyPosition(mazeData, gatePos, 1, [p1Key1Pos]);
        const p2Key1Pos = this.findKeyPosition(mazeData, gatePos, 2);
        const p2Key2Pos = this.findKeyPosition(mazeData, gatePos, 2, [p2Key1Pos]);

        keys.push(
          createKey(`key_p1_${gateIndex}_1`, KeyType.STANDARD, p1Key1Pos, 1, cellSize)
        );
        keys.push(
          createKey(`key_p1_${gateIndex}_2`, KeyType.STANDARD, p1Key2Pos, 1, cellSize)
        );
        keys.push(
          createKey(`key_p2_${gateIndex}_1`, KeyType.STANDARD, p2Key1Pos, 2, cellSize)
        );
        keys.push(
          createKey(`key_p2_${gateIndex}_2`, KeyType.STANDARD, p2Key2Pos, 2, cellSize)
        );
        break;

      case GateType.SEQUENCE:
        // 2 sequence keys (A, B) per player
        const p1KeyAPos = this.findKeyPosition(mazeData, gatePos, 1);
        const p1KeyBPos = this.findKeyPosition(mazeData, gatePos, 1, [p1KeyAPos]);
        const p2KeyAPos = this.findKeyPosition(mazeData, gatePos, 2);
        const p2KeyBPos = this.findKeyPosition(mazeData, gatePos, 2, [p2KeyAPos]);

        const [p1KeyA, p1KeyB] = createSequenceKeyPair(
          `key_p1_${gateIndex}`,
          p1KeyAPos,
          p1KeyBPos,
          1,
          cellSize
        );
        const [p2KeyA, p2KeyB] = createSequenceKeyPair(
          `key_p2_${gateIndex}`,
          p2KeyAPos,
          p2KeyBPos,
          2,
          cellSize
        );

        keys.push(p1KeyA, p1KeyB, p2KeyA, p2KeyB);
        break;
    }

    return keys;
  }

  /**
   * Find position for a key (in detour branch, before gate)
   */
  private findKeyPosition(
    mazeData: MazeData,
    gatePos: Position,
    playerId: 1 | 2,
    excludePositions: Position[] = []
  ): Position {
    const { grid, width, height, start } = mazeData;
    const candidates: Position[] = [];

    // BFS from start to find positions before gate
    const visited = new Set<string>();
    const queue: { pos: Position; dist: number }[] = [{ pos: start, dist: 0 }];
    visited.add(posKey(start));

    while (queue.length > 0) {
      const { pos, dist } = queue.shift()!;

      // Stop if we reached the gate
      if (pos.x === gatePos.x && pos.y === gatePos.y) {
        continue;
      }

      // Check if this position is valid for key
      const distFromGate = distance(pos, gatePos);
      if (
        distFromGate >= KEYGATE.KEY_MIN_DISTANCE_FROM_GATE &&
        distFromGate <= KEYGATE.KEY_MAX_DISTANCE_FROM_GATE
      ) {
        // Check not excluded
        const isExcluded = excludePositions.some((ex) => ex.x === pos.x && ex.y === pos.y);
        if (!isExcluded) {
          candidates.push(pos);
        }
      }

      // Add neighbors to queue
      const neighbors = getWalkableNeighbors(pos, grid, width, height);
      for (const neighbor of neighbors) {
        const key = posKey(neighbor);
        if (!visited.has(key)) {
          visited.add(key);
          queue.push({ pos: neighbor, dist: dist + 1 });
        }
      }
    }

    if (candidates.length === 0) {
      console.warn('No valid key positions found, using fallback');
      // Fallback: find any position before gate
      return this.findFallbackKeyPosition(mazeData, gatePos);
    }

    // Select random candidate (with offset for different players)
    const offset = playerId === 1 ? 0 : Math.floor(candidates.length / 2);
    const index = offset + Math.floor(this.rng.next() * (candidates.length - offset));
    return candidates[Math.min(index, candidates.length - 1)];
  }

  /**
   * Fallback key position (if normal search fails)
   */
  private findFallbackKeyPosition(mazeData: MazeData, gatePos: Position): Position {
    const { solutionPath } = mazeData;

    // Find position on solution path before gate
    const gatePathIndex = solutionPath.findIndex(
      (pos) => pos.x === gatePos.x && pos.y === gatePos.y
    );

    if (gatePathIndex > 5) {
      return solutionPath[gatePathIndex - 5];
    }

    return solutionPath[Math.max(0, gatePathIndex - 1)];
  }

  /**
   * Validate path equality for both players
   * Ensures both players have similar path lengths (±10%)
   */
  validatePathEquality(p1Path: Position[], p2Path: Position[]): boolean {
    if (p1Path.length === 0 || p2Path.length === 0) {
      return false;
    }

    const ratio = Math.max(p1Path.length, p2Path.length) / Math.min(p1Path.length, p2Path.length);
    return ratio <= 1 + KEYGATE.PATH_EQUALITY_TOLERANCE;
  }
}
