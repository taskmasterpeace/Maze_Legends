/**
 * Creature AI System
 *
 * Handles all creature AI behaviors:
 * - Vision cone detection (Chaser)
 * - A* pathfinding with budget limits
 * - Proximity detection (Fog Demon, Flasher)
 * - Patrol path following (Flasher)
 * - Line-of-sight checks
 *
 * Performance: All AI updates are throttled to 100ms (6 frames)
 * Budget: <2ms total for all creatures per frame
 *
 * @module CreatureAI
 */

import { Position, Grid, Cell } from '../types';
import { Creature, Chaser, FogDemon, Flasher } from '../entities/Creature';
import { Player } from '../../types/game.types';
import { CREATURE, VISUAL } from '../../utils/constants';

/**
 * Priority Queue for A* pathfinding
 */
class PriorityQueue<T> {
  private items: Array<{ item: T; priority: number }> = [];

  enqueue(item: T, priority: number): void {
    this.items.push({ item, priority });
  }

  dequeue(): T | undefined {
    if (this.items.length === 0) return undefined;

    // Find item with lowest priority
    let minIndex = 0;
    for (let i = 1; i < this.items.length; i++) {
      if (this.items[i].priority < this.items[minIndex].priority) {
        minIndex = i;
      }
    }

    return this.items.splice(minIndex, 1)[0].item;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  size(): number {
    return this.items.length;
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
function getNeighbors(grid: Grid, pos: Position, width: number, height: number): Position[] {
  const neighbors: Position[] = [];

  // Check bounds first
  if (pos.y < 0 || pos.y >= height || pos.x < 0 || pos.x >= width) {
    return neighbors;
  }

  const cell = grid[pos.y][pos.x];

  const directions = [
    { dx: 0, dy: -1, wall: 'top' },
    { dx: 0, dy: 1, wall: 'bottom' },
    { dx: -1, dy: 0, wall: 'left' },
    { dx: 1, dy: 0, wall: 'right' },
  ];

  for (const dir of directions) {
    const nx = pos.x + dir.dx;
    const ny = pos.y + dir.dy;

    // Check bounds
    if (nx < 0 || nx >= width || ny < 0 || ny >= height) {
      continue;
    }

    // Check if wall exists
    if (!cell.walls[dir.wall as keyof Cell['walls']]) {
      neighbors.push({ x: nx, y: ny });
    }
  }

  return neighbors;
}

/**
 * A* pathfinding with node budget
 * Stops after expanding maxNodes to stay within performance budget
 *
 * @param start - Start position
 * @param goal - Goal position
 * @param grid - Maze grid
 * @param width - Grid width
 * @param height - Grid height
 * @param maxNodes - Maximum nodes to expand (default: 20)
 * @returns Path or null if not found within budget
 */
export function findPathBudgeted(
  start: Position,
  goal: Position,
  grid: Grid,
  width: number,
  height: number,
  maxNodes: number = CREATURE.CHASER.PATHFINDING_BUDGET
): Position[] | null {
  const openSet = new PriorityQueue<Position>();
  const cameFrom = new Map<string, Position>();
  const gScore = new Map<string, number>();
  const closedSet = new Set<string>();

  const startKey = posKey(start);
  gScore.set(startKey, 0);
  openSet.enqueue(start, manhattanDistance(start, goal));

  let nodesExpanded = 0;

  while (!openSet.isEmpty() && nodesExpanded < maxNodes) {
    const current = openSet.dequeue()!;
    const currentKey = posKey(current);

    // Goal reached
    if (current.x === goal.x && current.y === goal.y) {
      return reconstructPath(cameFrom, current);
    }

    closedSet.add(currentKey);
    nodesExpanded++;

    const neighbors = getNeighbors(grid, current, width, height);

    for (const neighbor of neighbors) {
      const neighborKey = posKey(neighbor);

      if (closedSet.has(neighborKey)) {
        continue;
      }

      const tentativeGScore = gScore.get(currentKey)! + 1;

      if (!gScore.has(neighborKey) || tentativeGScore < gScore.get(neighborKey)!) {
        cameFrom.set(neighborKey, current);
        gScore.set(neighborKey, tentativeGScore);
        const fScore = tentativeGScore + manhattanDistance(neighbor, goal);
        openSet.enqueue(neighbor, fScore);
      }
    }
  }

  // Budget exceeded or no path found
  return null;
}

/**
 * Reconstruct path from came-from map
 */
function reconstructPath(cameFrom: Map<string, Position>, current: Position): Position[] {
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
 * Check if position has line-of-sight to target
 * Uses Bresenham's line algorithm to check for walls
 */
export function hasLineOfSight(
  from: Position,
  to: Position,
  grid: Grid,
  width: number,
  height: number
): boolean {
  // Bresenham's line algorithm
  let x0 = Math.floor(from.x);
  let y0 = Math.floor(from.y);
  const x1 = Math.floor(to.x);
  const y1 = Math.floor(to.y);

  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;

  while (true) {
    // Check if current cell is blocked by checking walls to next cell
    if (x0 !== x1 || y0 !== y1) {
      // Determine which direction we're moving
      const nextX = x0 + (x1 > x0 ? 1 : x1 < x0 ? -1 : 0);
      const nextY = y0 + (y1 > y0 ? 1 : y1 < y0 ? -1 : 0);

      // Check if there's a wall blocking this movement
      if (x0 >= 0 && x0 < width && y0 >= 0 && y0 < height) {
        const cell = grid[y0][x0];

        if (nextX > x0 && cell.walls.right) return false;
        if (nextX < x0 && cell.walls.left) return false;
        if (nextY > y0 && cell.walls.bottom) return false;
        if (nextY < y0 && cell.walls.top) return false;
      }
    }

    if (x0 === x1 && y0 === y1) break;

    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      x0 += sx;
    }
    if (e2 < dx) {
      err += dx;
      y0 += sy;
    }
  }

  return true;
}

/**
 * Calculate angle between two positions in degrees
 */
function getAngleBetween(from: Position, to: Position): number {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}

/**
 * Calculate angle difference (handles wrapping)
 */
function angleDifference(angle1: number, angle2: number): number {
  let diff = angle2 - angle1;
  while (diff > 180) diff -= 360;
  while (diff < -180) diff += 360;
  return Math.abs(diff);
}

/**
 * Check if player is in creature's vision cone
 *
 * @param creature - Creature position and facing
 * @param player - Player position
 * @param grid - Maze grid
 * @param visionRange - Vision range in cells
 * @param visionAngle - Vision cone angle in degrees (FOV)
 * @returns True if player is visible
 */
export function isInVisionCone(
  creaturePos: Position,
  creatureFacing: number,
  playerPos: Position,
  grid: Grid,
  width: number,
  height: number,
  visionRange: number,
  visionAngle: number
): boolean {
  // 1. Distance check (optimization - fail fast)
  const distance = manhattanDistance(creaturePos, playerPos);
  if (distance > visionRange) {
    return false;
  }

  // 2. Angle check (is player within FOV cone?)
  const angleToPlayer = getAngleBetween(creaturePos, playerPos);
  const angleDiff = angleDifference(creatureFacing, angleToPlayer);

  if (angleDiff > visionAngle / 2) {
    return false;
  }

  // 3. Line-of-sight check (walls block vision)
  return hasLineOfSight(creaturePos, playerPos, grid, width, height);
}

/**
 * Check if player is within radius (360 degrees, no line-of-sight)
 */
export function isInRadius(
  creaturePos: Position,
  playerPos: Position,
  radius: number
): boolean {
  const distance = manhattanDistance(creaturePos, playerPos);
  return distance <= radius;
}

/**
 * Check if player is within radius with line-of-sight
 */
export function isInRadiusWithLOS(
  creaturePos: Position,
  playerPos: Position,
  grid: Grid,
  width: number,
  height: number,
  radius: number
): boolean {
  if (!isInRadius(creaturePos, playerPos, radius)) {
    return false;
  }

  return hasLineOfSight(creaturePos, playerPos, grid, width, height);
}

/**
 * Generate patrol path for Flasher
 * Creates a circular path through main corridors
 */
export function generatePatrolPath(
  grid: Grid,
  startPos: Position,
  width: number,
  height: number,
  waypointCount: number = CREATURE.FLASHER.PATROL_WAYPOINTS
): Position[] {
  const waypoints: Position[] = [startPos];
  const visited = new Set<string>();
  visited.add(posKey(startPos));

  let current = startPos;

  for (let i = 1; i < waypointCount; i++) {
    const neighbors = getNeighbors(grid, current, width, height);

    // Filter out visited cells
    const unvisited = neighbors.filter((n) => !visited.has(posKey(n)));

    if (unvisited.length === 0) {
      // No unvisited neighbors, try to create loop back to start
      if (manhattanDistance(current, startPos) <= 1) {
        break; // Close enough to start
      }

      // Try to path back to start
      const pathToStart = findPathBudgeted(current, startPos, grid, width, height, 10);
      if (pathToStart && pathToStart.length > 0) {
        // Add a waypoint partway back to start
        const midpoint = pathToStart[Math.floor(pathToStart.length / 2)];
        waypoints.push(midpoint);
        visited.add(posKey(midpoint));
        current = midpoint;
      }
      continue;
    }

    // Prefer cells that are not dead ends (more than 2 neighbors)
    const preferredCells = unvisited.filter((n) => {
      const nNeighbors = getNeighbors(grid, n, width, height);
      return nNeighbors.length > 1;
    });

    const nextCell =
      preferredCells.length > 0
        ? preferredCells[Math.floor(Math.random() * preferredCells.length)]
        : unvisited[Math.floor(Math.random() * unvisited.length)];

    waypoints.push(nextCell);
    visited.add(posKey(nextCell));
    current = nextCell;
  }

  return waypoints;
}

/**
 * Update Chaser AI
 * Checks vision cone and updates pathfinding
 */
export function updateChaserAI(
  chaser: Chaser,
  players: Player[],
  grid: Grid,
  width: number,
  height: number,
  deltaTime: number
): void {
  const chaserGrid = chaser.gridPosition;

  // Check if any player is in vision cone
  let targetFound = false;
  let targetIndex: number | null = null;

  for (let i = 0; i < players.length; i++) {
    const player = players[i];

    // Convert player world position to grid position
    const playerGrid = {
      x: Math.floor(player.position.x / VISUAL.CELL_SIZE),
      y: Math.floor(player.position.y / VISUAL.CELL_SIZE),
    };

    const visible = isInVisionCone(
      chaserGrid,
      chaser.data.facing,
      playerGrid,
      grid,
      width,
      height,
      chaser.data.visionRange,
      chaser.data.visionAngle
    );

    if (visible) {
      targetFound = true;
      targetIndex = i;
      break;
    }
  }

  if (targetFound && targetIndex !== null) {
    chaser.setTarget(targetIndex);

    // Update path if needed
    chaser.incrementPathUpdateCounter();

    if (chaser.shouldUpdatePath()) {
      const player = players[targetIndex];
      const playerGrid = {
        x: Math.floor(player.position.x / VISUAL.CELL_SIZE),
        y: Math.floor(player.position.y / VISUAL.CELL_SIZE),
      };

      const path = findPathBudgeted(
        chaserGrid,
        playerGrid,
        grid,
        width,
        height,
        CREATURE.CHASER.PATHFINDING_BUDGET
      );

      if (path) {
        chaser.setPath(path);
      }

      chaser.resetPathUpdateCounter();
    }
  } else {
    // No target visible
    chaser.setTarget(null);
    chaser.setPath([]);
  }
}

/**
 * Update Fog Demon AI
 * Checks proximity to players
 */
export function updateFogDemonAI(
  fogDemon: FogDemon,
  players: Player[],
  currentTime: number
): { triggered: boolean; playerIndex: number } | null {
  if (fogDemon.isOnCooldown(currentTime)) {
    return null;
  }

  const fogGrid = fogDemon.gridPosition;

  // Check if any player is in range
  for (let i = 0; i < players.length; i++) {
    const player = players[i];
    const playerGrid = {
      x: Math.floor(player.position.x / VISUAL.CELL_SIZE),
      y: Math.floor(player.position.y / VISUAL.CELL_SIZE),
    };

    if (isInRadius(fogGrid, playerGrid, fogDemon.getDetectionRadius())) {
      fogDemon.trigger(currentTime);
      return { triggered: true, playerIndex: i };
    }
  }

  return null;
}

/**
 * Update Flasher AI
 * Handles patrol movement and player detection
 */
export function updateFlasherAI(
  flasher: Flasher,
  players: Player[],
  grid: Grid,
  width: number,
  height: number,
  currentTime: number,
  deltaTime: number
): { warning: boolean; flash: boolean; playerIndex: number } | null {
  // Check if in warning phase
  if (flasher.isWarning(currentTime)) {
    const warningElapsed = currentTime - flasher.data.warningStartTime!;

    // Trigger flash after warning period
    if (warningElapsed >= flasher.data.warningDuration) {
      flasher.triggerFlash(currentTime);

      // Find which player triggered it
      const flasherGrid = flasher.gridPosition;
      for (let i = 0; i < players.length; i++) {
        const player = players[i];
        const playerGrid = {
          x: Math.floor(player.position.x / VISUAL.CELL_SIZE),
          y: Math.floor(player.position.y / VISUAL.CELL_SIZE),
        };

        if (
          isInRadiusWithLOS(
            flasherGrid,
            playerGrid,
            grid,
            width,
            height,
            flasher.getDetectionRadius()
          )
        ) {
          return { warning: false, flash: true, playerIndex: i };
        }
      }
    }

    return { warning: true, flash: false, playerIndex: -1 };
  }

  // Check if on cooldown
  if (flasher.isOnCooldown(currentTime)) {
    return null;
  }

  // Check for player detection
  const flasherGrid = flasher.gridPosition;
  for (let i = 0; i < players.length; i++) {
    const player = players[i];
    const playerGrid = {
      x: Math.floor(player.position.x / VISUAL.CELL_SIZE),
      y: Math.floor(player.position.y / VISUAL.CELL_SIZE),
    };

    if (
      isInRadiusWithLOS(
        flasherGrid,
        playerGrid,
        grid,
        width,
        height,
        flasher.getDetectionRadius()
      )
    ) {
      flasher.startWarning(currentTime);
      return { warning: true, flash: false, playerIndex: i };
    }
  }

  return null;
}
