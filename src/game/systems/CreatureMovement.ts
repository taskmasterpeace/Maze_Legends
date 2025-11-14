/**
 * Creature Movement System
 *
 * Handles smooth movement for creatures:
 * - Chaser: Move along pathfinding path
 * - Flasher: Move along patrol path
 * - Blocker/Fog Demon: Stationary
 *
 * Movement is updated every frame (60 FPS) for smooth animation
 * AI pathfinding is throttled to every 6 frames (100ms)
 *
 * @module CreatureMovement
 */

import { Position } from '../types';
import { Creature, Chaser, Flasher } from '../entities/Creature';
import { VISUAL } from '../../utils/constants';
import { gridToWorld } from '../CollisionDetection';

/**
 * Calculate linear interpolation between two positions
 */
function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

/**
 * Calculate distance between two positions
 */
function getDistance(pos1: Position, pos2: Position): number {
  const dx = pos1.x - pos2.x;
  const dy = pos1.y - pos2.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Move position toward target at given speed
 */
function moveToward(
  current: Position,
  target: Position,
  speed: number,
  deltaTime: number
): Position {
  const dx = target.x - current.x;
  const dy = target.y - current.y;
  const distance = Math.sqrt(dx * dx + dy * dy);

  if (distance === 0) {
    return current;
  }

  // Calculate movement amount this frame
  const moveDistance = speed * deltaTime;

  if (moveDistance >= distance) {
    // Reached target
    return target;
  }

  // Move toward target
  const ratio = moveDistance / distance;
  return {
    x: current.x + dx * ratio,
    y: current.y + dy * ratio,
  };
}

/**
 * Update Chaser movement
 * Moves along pathfinding path toward player
 */
export function updateChaserMovement(
  chaser: Chaser,
  deltaTime: number,
  cellSize: number = VISUAL.CELL_SIZE
): void {
  const path = chaser.getPath();

  if (path.length === 0) {
    // No path, stay idle
    return;
  }

  // Get next waypoint (skip first if it's current position)
  const currentGrid = chaser.gridPosition;
  let targetIndex = 0;

  // Find first waypoint that's not current position
  for (let i = 0; i < path.length; i++) {
    if (path[i].x !== currentGrid.x || path[i].y !== currentGrid.y) {
      targetIndex = i;
      break;
    }
  }

  if (targetIndex >= path.length) {
    // Path complete
    return;
  }

  // Get target waypoint in world coordinates
  const targetGrid = path[targetIndex];
  const targetWorld = gridToWorld(targetGrid.x, targetGrid.y, cellSize);

  // Move toward target
  const speed = chaser.data.speed * cellSize; // Convert cells/sec to pixels/sec
  const newPosition = moveToward(chaser.worldPosition, targetWorld, speed, deltaTime);

  chaser.setWorldPosition(newPosition);

  // Update grid position
  const newGridX = Math.floor(newPosition.x / cellSize);
  const newGridY = Math.floor(newPosition.y / cellSize);
  chaser.setGridPosition({ x: newGridX, y: newGridY });

  // Update facing direction
  const dx = targetWorld.x - chaser.worldPosition.x;
  const dy = targetWorld.y - chaser.worldPosition.y;
  const facing = (Math.atan2(dy, dx) * 180) / Math.PI;
  chaser.setFacing(facing);

  // Remove reached waypoints from path
  const distToTarget = getDistance(newPosition, targetWorld);
  if (distToTarget < cellSize / 4) {
    // Reached waypoint, remove it
    chaser.setPath(path.slice(targetIndex + 1));
  }
}

/**
 * Update Flasher movement
 * Moves along patrol path
 */
export function updateFlasherMovement(
  flasher: Flasher,
  deltaTime: number,
  cellSize: number = VISUAL.CELL_SIZE
): void {
  const currentWaypoint = flasher.getCurrentWaypoint();
  const targetWorld = gridToWorld(currentWaypoint.x, currentWaypoint.y, cellSize);

  // Move toward current waypoint
  const speed = flasher.data.speed * cellSize; // Convert cells/sec to pixels/sec
  const newPosition = moveToward(flasher.worldPosition, targetWorld, speed, deltaTime);

  flasher.setWorldPosition(newPosition);

  // Update grid position
  const newGridX = Math.floor(newPosition.x / cellSize);
  const newGridY = Math.floor(newPosition.y / cellSize);
  flasher.setGridPosition({ x: newGridX, y: newGridY });

  // Update facing direction
  const dx = targetWorld.x - flasher.worldPosition.x;
  const dy = targetWorld.y - flasher.worldPosition.y;
  const facing = (Math.atan2(dy, dx) * 180) / Math.PI;
  flasher.data.facing = facing;

  // Check if reached waypoint
  const distToTarget = getDistance(newPosition, targetWorld);
  if (distToTarget < cellSize / 4) {
    // Reached waypoint, advance to next
    flasher.nextWaypoint();
  }
}

/**
 * Update all creature movements
 */
export function updateAllCreatureMovement(
  creatures: Creature[],
  deltaTime: number,
  cellSize: number = VISUAL.CELL_SIZE
): void {
  for (const creature of creatures) {
    if (creature instanceof Chaser) {
      updateChaserMovement(creature, deltaTime, cellSize);
    } else if (creature instanceof Flasher) {
      updateFlasherMovement(creature, deltaTime, cellSize);
    }
    // Blocker and FogDemon are stationary, no movement needed
  }
}
