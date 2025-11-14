/**
 * Maze Utilities
 * Dead-end removal, loop creation, and maze analysis
 */

import { Cell, Grid, Position } from '../types';
import { SeededRandom, fisherYatesShuffle } from './randomUtils';

/**
 * Count walls for a cell
 */
function countWalls(cell: Cell): number {
  let count = 0;
  if (cell.walls.top) count++;
  if (cell.walls.bottom) count++;
  if (cell.walls.left) count++;
  if (cell.walls.right) count++;
  return count;
}

/**
 * Get list of walls that exist for a cell
 */
function getWallDirections(cell: Cell): string[] {
  const walls: string[] = [];
  if (cell.walls.top) walls.push('top');
  if (cell.walls.bottom) walls.push('bottom');
  if (cell.walls.left) walls.push('left');
  if (cell.walls.right) walls.push('right');
  return walls;
}

/**
 * Find all dead ends in the maze
 * A dead end is a cell with exactly 3 walls
 */
export function findDeadEnds(grid: Grid, width: number, height: number): Position[] {
  const deadEnds: Position[] = [];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (countWalls(grid[y][x]) === 3) {
        deadEnds.push({ x, y });
      }
    }
  }

  return deadEnds;
}

/**
 * Find all junctions in the maze
 * A junction is a cell with 2 or fewer walls (multiple paths)
 */
export function findJunctions(grid: Grid, width: number, height: number): Position[] {
  const junctions: Position[] = [];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (countWalls(grid[y][x]) <= 2) {
        junctions.push({ x, y });
      }
    }
  }

  return junctions;
}

/**
 * Get opposite direction
 */
const OPPOSITE: Record<string, string> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left'
};

/**
 * Get neighbor position in direction
 */
function getNeighborPos(pos: Position, direction: string): Position {
  const delta: Record<string, { dx: number; dy: number }> = {
    top: { dx: 0, dy: -1 },
    bottom: { dx: 0, dy: 1 },
    left: { dx: -1, dy: 0 },
    right: { dx: 1, dy: 0 }
  };

  const d = delta[direction];
  return { x: pos.x + d.dx, y: pos.y + d.dy };
}

/**
 * Check if position is in bounds
 */
function inBounds(pos: Position, width: number, height: number): boolean {
  return pos.x >= 0 && pos.x < width && pos.y >= 0 && pos.y < height;
}

/**
 * Remove a dead end by breaking one of its walls
 * This creates an additional path and reduces frustration
 */
export function removeDeadEnd(
  grid: Grid,
  pos: Position,
  width: number,
  height: number,
  rng: SeededRandom
): boolean {
  const cell = grid[pos.y][pos.x];
  const walls = getWallDirections(cell);

  // Should be a dead end (3 walls)
  if (walls.length !== 3) {
    return false;
  }

  // Shuffle walls to randomly pick one
  fisherYatesShuffle(walls, rng);

  // Try to remove a wall
  for (const wall of walls) {
    const neighborPos = getNeighborPos(pos, wall);

    if (!inBounds(neighborPos, width, height)) {
      continue;
    }

    const neighbor = grid[neighborPos.y][neighborPos.x];
    const oppositeWall = OPPOSITE[wall];

    // Remove walls
    cell.walls[wall as keyof typeof cell.walls] = false;
    neighbor.walls[oppositeWall as keyof typeof neighbor.walls] = false;

    return true;
  }

  return false;
}

/**
 * Remove percentage of dead ends to make maze easier
 */
export function removeDeadEnds(
  grid: Grid,
  width: number,
  height: number,
  percentage: number,
  rng: SeededRandom
): number {
  const deadEnds = findDeadEnds(grid, width, height);
  const toRemove = Math.floor(deadEnds.length * percentage);

  // Shuffle to randomize which dead ends get removed
  fisherYatesShuffle(deadEnds, rng);

  let removed = 0;
  for (let i = 0; i < toRemove && i < deadEnds.length; i++) {
    if (removeDeadEnd(grid, deadEnds[i], width, height, rng)) {
      removed++;
    }
  }

  return removed;
}

/**
 * Add a loop by removing a random wall between two cells
 * This creates alternative paths
 */
export function addLoop(
  grid: Grid,
  width: number,
  height: number,
  rng: SeededRandom
): boolean {
  // Try random cells until we find a valid wall to remove
  const maxAttempts = width * height;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const x = rng.nextInt(0, width);
    const y = rng.nextInt(0, height);
    const cell = grid[y][x];

    // Get walls that exist
    const walls = getWallDirections(cell);
    if (walls.length === 0) continue;

    // Pick random wall
    const wall = walls[rng.nextInt(0, walls.length)];
    const neighborPos = getNeighborPos({ x, y }, wall);

    if (!inBounds(neighborPos, width, height)) {
      continue;
    }

    const neighbor = grid[neighborPos.y][neighborPos.x];
    const oppositeWall = OPPOSITE[wall];

    // Remove walls to create loop
    cell.walls[wall as keyof typeof cell.walls] = false;
    neighbor.walls[oppositeWall as keyof typeof neighbor.walls] = false;

    return true;
  }

  return false;
}

/**
 * Add multiple loops to the maze
 */
export function addLoops(
  grid: Grid,
  width: number,
  height: number,
  count: number,
  rng: SeededRandom
): number {
  let added = 0;

  for (let i = 0; i < count; i++) {
    if (addLoop(grid, width, height, rng)) {
      added++;
    }
  }

  return added;
}

/**
 * Calculate maze metrics for analysis
 */
export function calculateMazeMetrics(
  grid: Grid,
  width: number,
  height: number
): {
  deadEndCount: number;
  junctionCount: number;
  deadEndRatio: number;
  junctionRatio: number;
  averageWallCount: number;
} {
  const deadEnds = findDeadEnds(grid, width, height);
  const junctions = findJunctions(grid, width, height);

  let totalWalls = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      totalWalls += countWalls(grid[y][x]);
    }
  }

  const totalCells = width * height;

  return {
    deadEndCount: deadEnds.length,
    junctionCount: junctions.length,
    deadEndRatio: deadEnds.length / totalCells,
    junctionRatio: junctions.length / totalCells,
    averageWallCount: totalWalls / totalCells
  };
}

/**
 * Find farthest cell from a given position (for goal placement)
 */
export function findFarthestCell(
  grid: Grid,
  start: Position,
  width: number,
  height: number
): Position | null {
  const visited = new Map<string, number>();
  const queue: { pos: Position; distance: number }[] = [
    { pos: start, distance: 0 }
  ];
  visited.set(`${start.x},${start.y}`, 0);

  let farthest: { pos: Position; distance: number } = {
    pos: start,
    distance: 0
  };

  while (queue.length > 0) {
    const current = queue.shift()!;

    if (current.distance > farthest.distance) {
      farthest = current;
    }

    // Check all four directions
    const directions = ['top', 'bottom', 'left', 'right'];
    for (const dir of directions) {
      const cell = grid[current.pos.y][current.pos.x];

      // Skip if wall exists
      if (cell.walls[dir as keyof typeof cell.walls]) {
        continue;
      }

      const neighborPos = getNeighborPos(current.pos, dir);
      if (!inBounds(neighborPos, width, height)) {
        continue;
      }

      const key = `${neighborPos.x},${neighborPos.y}`;
      if (!visited.has(key)) {
        visited.set(key, current.distance + 1);
        queue.push({
          pos: neighborPos,
          distance: current.distance + 1
        });
      }
    }
  }

  return farthest.pos;
}
