/**
 * Pathfinding Utilities
 * A* algorithm for maze solution validation and analysis
 */

import { Grid, Position } from '../types';

/**
 * Priority Queue implementation for A*
 */
class PriorityQueue<T> {
  private items: Array<{ item: T; priority: number }> = [];

  enqueue(item: T, priority: number): void {
    this.items.push({ item, priority });
    this.items.sort((a, b) => a.priority - b.priority);
  }

  dequeue(): T | undefined {
    return this.items.shift()?.item;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }
}

/**
 * Calculate Manhattan distance heuristic
 */
function manhattanDistance(a: Position, b: Position): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/**
 * Get position key for maps
 */
function posKey(pos: Position): string {
  return `${pos.x},${pos.y}`;
}

/**
 * Get walkable neighbors of a cell
 */
function getNeighbors(
  grid: Grid,
  pos: Position,
  width: number,
  height: number
): Position[] {
  const neighbors: Position[] = [];
  const cell = grid[pos.y][pos.x];

  // Check each direction
  const directions = [
    { dx: 0, dy: -1, wall: 'top' },    // Top
    { dx: 0, dy: 1, wall: 'bottom' },  // Bottom
    { dx: -1, dy: 0, wall: 'left' },   // Left
    { dx: 1, dy: 0, wall: 'right' }    // Right
  ];

  for (const dir of directions) {
    const nx = pos.x + dir.dx;
    const ny = pos.y + dir.dy;

    // Check bounds
    if (nx < 0 || nx >= width || ny < 0 || ny >= height) {
      continue;
    }

    // Check if wall exists
    if (!cell.walls[dir.wall as keyof typeof cell.walls]) {
      neighbors.push({ x: nx, y: ny });
    }
  }

  return neighbors;
}

/**
 * Reconstruct path from A* came-from map
 */
function reconstructPath(
  cameFrom: Map<string, Position>,
  current: Position
): Position[] {
  const path: Position[] = [current];
  let currentKey = posKey(current);

  while (cameFrom.has(currentKey)) {
    current = cameFrom.get(currentKey)!;
    path.unshift(current);
    currentKey = posKey(current);
  }

  return path;
}

/**
 * A* pathfinding algorithm
 * Finds shortest path between start and goal
 *
 * @returns Array of positions representing the path, or null if no path exists
 */
export function findPath(
  grid: Grid,
  start: Position,
  goal: Position,
  width: number,
  height: number
): Position[] | null {
  const openSet = new PriorityQueue<Position>();
  const cameFrom = new Map<string, Position>();
  const gScore = new Map<string, number>();
  const fScore = new Map<string, number>();

  const startKey = posKey(start);
  gScore.set(startKey, 0);
  fScore.set(startKey, manhattanDistance(start, goal));
  openSet.enqueue(start, fScore.get(startKey)!);

  const closedSet = new Set<string>();

  while (!openSet.isEmpty()) {
    const current = openSet.dequeue()!;
    const currentKey = posKey(current);

    // Goal reached
    if (current.x === goal.x && current.y === goal.y) {
      return reconstructPath(cameFrom, current);
    }

    closedSet.add(currentKey);

    // Check all neighbors
    const neighbors = getNeighbors(grid, current, width, height);

    for (const neighbor of neighbors) {
      const neighborKey = posKey(neighbor);

      if (closedSet.has(neighborKey)) {
        continue;
      }

      const tentativeGScore = gScore.get(currentKey)! + 1;

      if (
        !gScore.has(neighborKey) ||
        tentativeGScore < gScore.get(neighborKey)!
      ) {
        cameFrom.set(neighborKey, current);
        gScore.set(neighborKey, tentativeGScore);
        fScore.set(
          neighborKey,
          tentativeGScore + manhattanDistance(neighbor, goal)
        );
        openSet.enqueue(neighbor, fScore.get(neighborKey)!);
      }
    }
  }

  // No path found
  return null;
}

/**
 * Check if all cells in the maze are reachable from start
 */
export function isFullyConnected(
  grid: Grid,
  start: Position,
  width: number,
  height: number
): boolean {
  const visited = new Set<string>();
  const queue: Position[] = [start];
  visited.add(posKey(start));

  while (queue.length > 0) {
    const current = queue.shift()!;
    const neighbors = getNeighbors(grid, current, width, height);

    for (const neighbor of neighbors) {
      const key = posKey(neighbor);
      if (!visited.has(key)) {
        visited.add(key);
        queue.push(neighbor);
      }
    }
  }

  return visited.size === width * height;
}

/**
 * Calculate path complexity (number of direction changes)
 */
export function calculatePathComplexity(path: Position[]): number {
  if (path.length < 3) return 0;

  let changes = 0;
  for (let i = 1; i < path.length - 1; i++) {
    const prev = path[i - 1];
    const curr = path[i];
    const next = path[i + 1];

    const dir1 = { dx: curr.x - prev.x, dy: curr.y - prev.y };
    const dir2 = { dx: next.x - curr.x, dy: next.y - curr.y };

    // Direction changed
    if (dir1.dx !== dir2.dx || dir1.dy !== dir2.dy) {
      changes++;
    }
  }

  return changes;
}

/**
 * Find all paths from start to goal (for analysis)
 * Uses DFS with depth limit to prevent infinite loops
 */
export function findAllPaths(
  grid: Grid,
  start: Position,
  goal: Position,
  width: number,
  height: number,
  maxDepth: number = 100
): Position[][] {
  const paths: Position[][] = [];
  const visited = new Set<string>();

  function dfs(current: Position, path: Position[], depth: number): void {
    if (depth > maxDepth) return;

    const key = posKey(current);
    if (visited.has(key)) return;

    visited.add(key);
    path.push(current);

    if (current.x === goal.x && current.y === goal.y) {
      paths.push([...path]);
    } else {
      const neighbors = getNeighbors(grid, current, width, height);
      for (const neighbor of neighbors) {
        dfs(neighbor, path, depth + 1);
      }
    }

    path.pop();
    visited.delete(key);
  }

  dfs(start, [], 0);
  return paths;
}
