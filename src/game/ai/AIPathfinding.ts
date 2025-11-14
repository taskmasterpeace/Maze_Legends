/**
 * AI Pathfinding System for Maze Legends
 *
 * Features:
 * - A* pathfinding with configurable accuracy
 * - Intentional mistakes based on difficulty
 * - Human-like movement (overshoots, corrections)
 * - Creature avoidance
 * - Gate and obstacle handling
 *
 * @module AIPathfinding
 */

import { Position, Grid } from '../types';
import { findPath } from '../utils/pathfinding';
import { DifficultyConfig, shouldMakeMistake, shouldOvershoot } from './AIDifficulty';
import { PersonalityConfig, calculatePathCost } from './AIPersonality';
import { VISUAL } from '../../utils/constants';

/**
 * Pathfinding node for A*
 */
interface PathNode {
  position: Position;
  parent: PathNode | null;
  gCost: number;  // Distance from start
  hCost: number;  // Heuristic distance to goal
  fCost: number;  // Total cost (g + h)
}

/**
 * Pathfinding options
 */
export interface PathfindingOptions {
  avoidCreatures?: Position[];     // Creature positions to avoid
  avoidGates?: Position[];          // Gate positions to avoid
  avoidWalls?: Position[];          // Temporary walls
  preferSafety?: boolean;           // Prefer safer paths over shortest
  maxPathLength?: number;           // Maximum path length to consider
}

/**
 * Movement waypoint
 */
export interface Waypoint {
  position: Position;
  worldPosition: Position;  // Pixel coordinates
  isIntersection: boolean;
  requiresSlowdown: boolean;
}

/**
 * AI Pathfinder class
 */
export class AIPathfinder {
  private difficulty: DifficultyConfig;
  private personality: PersonalityConfig;
  private cellSize: number;

  // Cache for performance
  private cachedPath: Position[] | null = null;
  private cachedGoal: Position | null = null;
  private pathUpdateCounter: number = 0;

  constructor(
    difficulty: DifficultyConfig,
    personality: PersonalityConfig,
    cellSize: number = VISUAL.CELL_SIZE
  ) {
    this.difficulty = difficulty;
    this.personality = personality;
    this.cellSize = cellSize;
  }

  /**
   * Find path from start to goal
   *
   * Returns path with intentional mistakes based on difficulty
   */
  findPathToGoal(
    grid: Grid,
    start: Position,
    goal: Position,
    width: number,
    height: number,
    options: PathfindingOptions = {}
  ): Position[] | null {
    // Check if we can use cached path
    if (this.cachedPath && this.cachedGoal &&
        this.cachedGoal.x === goal.x && this.cachedGoal.y === goal.y) {
      this.pathUpdateCounter++;

      // Only recalculate every N frames based on difficulty
      const updateInterval = Math.floor(this.difficulty.reactionDelay / 16.67);
      if (this.pathUpdateCounter < updateInterval) {
        return this.cachedPath;
      }
    }

    // Reset cache
    this.pathUpdateCounter = 0;
    this.cachedGoal = goal;

    // Find optimal path using existing A* implementation
    let path = findPath(grid, start, goal, width, height);

    if (!path) {
      this.cachedPath = null;
      return null;
    }

    // Apply difficulty-based path accuracy
    path = this.applyPathAccuracy(path, grid, width, height);

    // Apply creature avoidance
    if (options.avoidCreatures && options.avoidCreatures.length > 0) {
      path = this.applyCreatureAvoidance(path, options.avoidCreatures, grid, width, height);
    }

    // Apply gate avoidance
    if (options.avoidGates && options.avoidGates.length > 0) {
      path = this.applyObstacleAvoidance(path, options.avoidGates, grid, width, height);
    }

    // Apply personality-based path selection
    if (options.preferSafety && !this.personality.prefersShortestPath) {
      path = this.applyPathSafetyPreference(path, grid, width, height, options);
    }

    this.cachedPath = path;
    return path;
  }

  /**
   * Apply path accuracy based on difficulty
   *
   * Lower accuracy = more likely to take suboptimal paths
   */
  private applyPathAccuracy(
    path: Position[],
    grid: Grid,
    width: number,
    height: number
  ): Position[] {
    // Expert AI always uses optimal path
    if (this.difficulty.pathAccuracy >= 0.99) {
      return path;
    }

    // Check if we should make a mistake
    if (shouldMakeMistake(this.difficulty)) {
      // Make a mistake by deviating from optimal path
      const deviationPoint = Math.floor(Math.random() * Math.max(1, path.length - 2)) + 1;

      // Get alternate direction at deviation point
      const current = path[deviationPoint];
      const alternatives = this.getAlternativeDirections(current, grid, width, height);

      if (alternatives.length > 0) {
        // Choose random alternative
        const alternate = alternatives[Math.floor(Math.random() * alternatives.length)];

        // Recalculate path from alternate position
        const newPath = findPath(grid, alternate, path[path.length - 1], width, height);

        if (newPath) {
          // Combine original path up to deviation with new path
          return [...path.slice(0, deviationPoint), ...newPath];
        }
      }
    }

    return path;
  }

  /**
   * Apply creature avoidance to path
   */
  private applyCreatureAvoidance(
    path: Position[],
    creatures: Position[],
    grid: Grid,
    width: number,
    height: number
  ): Position[] {
    const safeDistance = this.personality.creatureProximityTolerance;

    // Check if path goes too close to creatures
    for (const waypoint of path) {
      for (const creature of creatures) {
        const distance = this.getDistance(waypoint, creature);

        if (distance < safeDistance) {
          // Path is too close to creature, try to find alternate path
          const alternatePath = this.findAlternatePathAvoidingPoint(
            path[0],
            path[path.length - 1],
            creature,
            safeDistance,
            grid,
            width,
            height
          );

          if (alternatePath) {
            return alternatePath;
          }

          // If no alternate path, continue with original (risky move)
          break;
        }
      }
    }

    return path;
  }

  /**
   * Apply obstacle avoidance (gates, temporary walls)
   */
  private applyObstacleAvoidance(
    path: Position[],
    obstacles: Position[],
    grid: Grid,
    width: number,
    height: number
  ): Position[] {
    // Check if path intersects with obstacles
    for (const waypoint of path) {
      for (const obstacle of obstacles) {
        if (waypoint.x === obstacle.x && waypoint.y === obstacle.y) {
          // Path blocked, find alternate
          const alternatePath = this.findAlternatePathAvoidingPoint(
            path[0],
            path[path.length - 1],
            obstacle,
            1.0,
            grid,
            width,
            height
          );

          if (alternatePath) {
            return alternatePath;
          }
        }
      }
    }

    return path;
  }

  /**
   * Apply path safety preference based on personality
   */
  private applyPathSafetyPreference(
    path: Position[],
    grid: Grid,
    width: number,
    height: number,
    options: PathfindingOptions
  ): Position[] {
    // Calculate danger level of current path
    const dangerLevel = this.calculatePathDanger(path, options);

    // If path is safe enough, keep it
    if (dangerLevel < 0.3) {
      return path;
    }

    // Try to find safer alternate path
    // (This is simplified - full implementation would explore multiple paths)
    return path;
  }

  /**
   * Calculate danger level of path (0 to 1)
   */
  private calculatePathDanger(path: Position[], options: PathfindingOptions): number {
    let totalDanger = 0;
    const creatures = options.avoidCreatures || [];

    for (const waypoint of path) {
      // Check proximity to creatures
      for (const creature of creatures) {
        const distance = this.getDistance(waypoint, creature);
        if (distance < 5) {
          totalDanger += (5 - distance) / 5;  // 0 to 1
        }
      }
    }

    return Math.min(1, totalDanger / path.length);
  }

  /**
   * Find alternate path avoiding a specific point
   */
  private findAlternatePathAvoidingPoint(
    start: Position,
    goal: Position,
    avoidPoint: Position,
    avoidRadius: number,
    grid: Grid,
    width: number,
    height: number
  ): Position[] | null {
    // Create modified grid with high cost around avoid point
    // (Simplified - just use original pathfinding)
    return findPath(grid, start, goal, width, height);
  }

  /**
   * Get alternative directions from current position
   */
  private getAlternativeDirections(
    pos: Position,
    grid: Grid,
    width: number,
    height: number
  ): Position[] {
    const alternatives: Position[] = [];

    // Bounds check
    if (pos.y < 0 || pos.y >= height || pos.x < 0 || pos.x >= width) {
      return alternatives;
    }

    const cell = grid[pos.y][pos.x];

    if (!cell) return alternatives;

    const directions = [
      { dx: 0, dy: -1, wall: 'top' },
      { dx: 0, dy: 1, wall: 'bottom' },
      { dx: -1, dy: 0, wall: 'left' },
      { dx: 1, dy: 0, wall: 'right' }
    ];

    for (const dir of directions) {
      const nx = pos.x + dir.dx;
      const ny = pos.y + dir.dy;

      if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
        if (!cell.walls[dir.wall as keyof typeof cell.walls]) {
          alternatives.push({ x: nx, y: ny });
        }
      }
    }

    return alternatives;
  }

  /**
   * Get next waypoint from current position
   *
   * Returns null if at goal or no path available
   */
  getNextWaypoint(currentPos: Position, path: Position[]): Waypoint | null {
    if (!path || path.length === 0) {
      return null;
    }

    // Find closest point on path to current position
    let closestIndex = 0;
    let closestDistance = this.getDistance(currentPos, path[0]);

    for (let i = 1; i < path.length; i++) {
      const distance = this.getDistance(currentPos, path[i]);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = i;
      }
    }

    // Look ahead based on speed
    const lookAhead = Math.min(2, path.length - closestIndex - 1);
    const targetIndex = closestIndex + lookAhead;

    if (targetIndex >= path.length) {
      // At or past goal
      return null;
    }

    const targetPos = path[targetIndex];

    return {
      position: targetPos,
      worldPosition: this.gridToWorld(targetPos),
      isIntersection: this.isIntersection(targetPos, path),
      requiresSlowdown: this.shouldSlowDown(targetPos, currentPos, path)
    };
  }

  /**
   * Check if position is at intersection
   */
  private isIntersection(pos: Position, path: Position[]): boolean {
    // Check if there's a direction change at this position
    const index = path.findIndex(p => p.x === pos.x && p.y === pos.y);

    if (index <= 0 || index >= path.length - 1) {
      return false;
    }

    const prev = path[index - 1];
    const next = path[index + 1];

    // Direction changed = intersection
    const dir1 = { x: pos.x - prev.x, y: pos.y - prev.y };
    const dir2 = { x: next.x - pos.x, y: next.y - pos.y };

    return dir1.x !== dir2.x || dir1.y !== dir2.y;
  }

  /**
   * Check if AI should slow down at this position
   */
  private shouldSlowDown(target: Position, current: Position, path: Position[]): boolean {
    // Slow down at intersections
    if (this.isIntersection(target, path)) {
      return true;
    }

    // Slow down if close to target (prevent overshooting)
    const distance = this.getDistance(current, target);
    return distance < 2;
  }

  /**
   * Calculate overshoot correction
   *
   * Simulates human-like overshooting at turns
   */
  calculateOvershoot(
    currentPos: Position,
    targetPos: Position,
    velocity: Position
  ): Position | null {
    // Check if we should overshoot based on difficulty
    if (!shouldOvershoot(this.difficulty)) {
      return null;
    }

    // Calculate overshoot direction based on velocity
    const speed = Math.sqrt(velocity.x ** 2 + velocity.y ** 2);

    if (speed < 1) {
      return null;  // Moving too slow to overshoot
    }

    // Overshoot in direction of current velocity
    const overshootDistance = this.difficulty.overshootProbability * 20;  // pixels

    return {
      x: currentPos.x + (velocity.x / speed) * overshootDistance,
      y: currentPos.y + (velocity.y / speed) * overshootDistance
    };
  }

  /**
   * Get correction vector to get back on path
   */
  getCorrectionVector(currentPos: Position, targetPos: Position): Position {
    const dx = targetPos.x - currentPos.x;
    const dy = targetPos.y - currentPos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance === 0) {
      return { x: 0, y: 0 };
    }

    // Normalize and scale by correction strength
    const correctionStrength = 1 - this.difficulty.overshootProbability;

    return {
      x: (dx / distance) * correctionStrength,
      y: (dy / distance) * correctionStrength
    };
  }

  /**
   * Convert grid position to world position
   */
  private gridToWorld(gridPos: Position): Position {
    return {
      x: (gridPos.x + 0.5) * this.cellSize,
      y: (gridPos.y + 0.5) * this.cellSize
    };
  }

  /**
   * Calculate distance between two positions
   */
  private getDistance(pos1: Position, pos2: Position): number {
    const dx = pos1.x - pos2.x;
    const dy = pos1.y - pos2.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Update difficulty (for adaptive AI)
   */
  updateDifficulty(newDifficulty: DifficultyConfig): void {
    this.difficulty = newDifficulty;

    // Clear cache when difficulty changes
    this.cachedPath = null;
    this.cachedGoal = null;
  }

  /**
   * Update personality
   */
  updatePersonality(newPersonality: PersonalityConfig): void {
    this.personality = newPersonality;

    // Clear cache when personality changes
    this.cachedPath = null;
    this.cachedGoal = null;
  }

  /**
   * Clear path cache (call when maze changes)
   */
  clearCache(): void {
    this.cachedPath = null;
    this.cachedGoal = null;
    this.pathUpdateCounter = 0;
  }
}

/**
 * Helper: Check if position is at grid intersection
 */
export function isAtIntersection(
  pos: Position,
  grid: Grid,
  width: number,
  height: number
): boolean {
  const gridX = Math.floor(pos.x / VISUAL.CELL_SIZE);
  const gridY = Math.floor(pos.y / VISUAL.CELL_SIZE);

  if (gridX < 0 || gridX >= width || gridY < 0 || gridY >= height) {
    return false;
  }

  const cell = grid[gridY][gridX];

  // Count open passages
  let openPassages = 0;
  if (!cell.walls.top) openPassages++;
  if (!cell.walls.bottom) openPassages++;
  if (!cell.walls.left) openPassages++;
  if (!cell.walls.right) openPassages++;

  // Intersection = 3+ open passages (T-junction or crossroads)
  return openPassages >= 3;
}
