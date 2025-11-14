/**
 * Collision Detection System for Maze Legends
 *
 * Handles wall collision detection and position correction for player movement.
 * Uses grid-based lookup for efficient collision checking.
 *
 * Performance: O(1) for collision checks using grid coordinates
 *
 * @module CollisionDetection
 */

import { Position } from '../types/game.types';
import { Grid, Cell } from './types';
import { VISUAL } from '../utils/constants';

/**
 * Represents a bounding box for collision detection
 */
export interface BoundingBox {
  x: number;      // Center x position
  y: number;      // Center y position
  width: number;  // Full width
  height: number; // Full height
}

/**
 * Result of a collision check
 */
export interface CollisionResult {
  collided: boolean;
  correctedPosition?: Position;
  collidedWalls?: {
    top?: boolean;
    bottom?: boolean;
    left?: boolean;
    right?: boolean;
  };
}

/**
 * Convert world coordinates to grid coordinates
 *
 * @param worldX - World X coordinate (pixels)
 * @param worldY - World Y coordinate (pixels)
 * @param cellSize - Size of each cell in pixels
 * @returns Grid position
 */
export function worldToGrid(worldX: number, worldY: number, cellSize: number): Position {
  return {
    x: Math.floor(worldX / cellSize),
    y: Math.floor(worldY / cellSize),
  };
}

/**
 * Convert grid coordinates to world coordinates (center of cell)
 *
 * @param gridX - Grid X coordinate
 * @param gridY - Grid Y coordinate
 * @param cellSize - Size of each cell in pixels
 * @returns World position at center of cell
 */
export function gridToWorld(gridX: number, gridY: number, cellSize: number): Position {
  return {
    x: gridX * cellSize + cellSize / 2,
    y: gridY * cellSize + cellSize / 2,
  };
}

/**
 * Get the cell at a specific grid position
 *
 * @param grid - Maze grid
 * @param gridX - Grid X coordinate
 * @param gridY - Grid Y coordinate
 * @returns Cell at position or null if out of bounds
 */
function getCellAt(grid: Grid, gridX: number, gridY: number): Cell | null {
  if (gridY < 0 || gridY >= grid.length || gridX < 0 || gridX >= grid[0].length) {
    return null;
  }
  return grid[gridY][gridX];
}

/**
 * Check if a position is within the maze bounds
 *
 * @param position - Position to check
 * @param mazeWidth - Maze width in cells
 * @param mazeHeight - Maze height in cells
 * @param cellSize - Size of each cell in pixels
 * @returns True if position is within bounds
 */
export function isInBounds(
  position: Position,
  mazeWidth: number,
  mazeHeight: number,
  cellSize: number
): boolean {
  const margin = VISUAL.PLAYER_SIZE / 2;
  return (
    position.x >= margin &&
    position.x <= mazeWidth * cellSize - margin &&
    position.y >= margin &&
    position.y <= mazeHeight * cellSize - margin
  );
}

/**
 * Check if a bounding box intersects with a wall segment
 *
 * @param box - Bounding box to check
 * @param wallX1 - Wall start X
 * @param wallY1 - Wall start Y
 * @param wallX2 - Wall end X
 * @param wallY2 - Wall end Y
 * @param wallThickness - Thickness of the wall
 * @returns True if collision detected
 */
function boxIntersectsWall(
  box: BoundingBox,
  wallX1: number,
  wallY1: number,
  wallX2: number,
  wallY2: number,
  wallThickness: number
): boolean {
  const halfWidth = box.width / 2;
  const halfHeight = box.height / 2;
  const halfThickness = wallThickness / 2;

  // Expand wall by thickness
  const wallMinX = Math.min(wallX1, wallX2) - halfThickness;
  const wallMaxX = Math.max(wallX1, wallX2) + halfThickness;
  const wallMinY = Math.min(wallY1, wallY2) - halfThickness;
  const wallMaxY = Math.max(wallY1, wallY2) + halfThickness;

  // Expand box bounds
  const boxMinX = box.x - halfWidth;
  const boxMaxX = box.x + halfWidth;
  const boxMinY = box.y - halfHeight;
  const boxMaxY = box.y + halfHeight;

  // AABB collision detection
  return !(
    boxMaxX < wallMinX ||
    boxMinX > wallMaxX ||
    boxMaxY < wallMinY ||
    boxMinY > wallMaxY
  );
}

/**
 * Check wall collision for a player at a given position
 *
 * This is the core collision detection function.
 * It checks the player's bounding box against all walls in nearby cells.
 *
 * Algorithm:
 * 1. Convert player position to grid coordinates
 * 2. Check walls in current cell and adjacent cells
 * 3. Test player bounding box against each wall segment
 * 4. Return true if any collision detected
 *
 * @param position - Player center position in world coordinates
 * @param grid - Maze grid structure
 * @param cellSize - Size of each cell in pixels (default: VISUAL.CELL_SIZE)
 * @param playerSize - Size of player bounding box (default: VISUAL.PLAYER_SIZE)
 * @returns True if player collides with any wall
 *
 * @example
 * ```typescript
 * const collides = checkWallCollision(
 *   { x: 45, y: 45 },
 *   mazeGrid,
 *   30,
 *   20
 * );
 * // Returns true if player at (45, 45) hits a wall
 * ```
 */
export function checkWallCollision(
  position: Position,
  grid: Grid,
  cellSize: number = VISUAL.CELL_SIZE,
  playerSize: number = VISUAL.PLAYER_SIZE
): boolean {
  const gridPos = worldToGrid(position.x, position.y, cellSize);
  const boundingBox: BoundingBox = {
    x: position.x,
    y: position.y,
    width: playerSize,
    height: playerSize,
  };

  // SPATIAL OPTIMIZATION: Only check walls in current cell and adjacent cells (3x3 grid)
  // This is a form of spatial hashing - we only check 9 cells max instead of all 320 cells (hard mode)
  // Performance: O(9) instead of O(width * height)
  // For 16x20 maze: 9 checks instead of 320 checks = 97% reduction!
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const checkX = gridPos.x + dx;
      const checkY = gridPos.y + dy;
      const cell = getCellAt(grid, checkX, checkY);

      if (!cell) continue;

      // Calculate cell boundaries in world coordinates
      const cellWorldX = checkX * cellSize;
      const cellWorldY = checkY * cellSize;

      // Check each wall of the cell
      const wallThickness = VISUAL.WALL_THICKNESS;

      // Top wall
      if (cell.walls.top) {
        const collision = boxIntersectsWall(
          boundingBox,
          cellWorldX,
          cellWorldY,
          cellWorldX + cellSize,
          cellWorldY,
          wallThickness
        );
        if (collision) return true;
      }

      // Bottom wall
      if (cell.walls.bottom) {
        const collision = boxIntersectsWall(
          boundingBox,
          cellWorldX,
          cellWorldY + cellSize,
          cellWorldX + cellSize,
          cellWorldY + cellSize,
          wallThickness
        );
        if (collision) return true;
      }

      // Left wall
      if (cell.walls.left) {
        const collision = boxIntersectsWall(
          boundingBox,
          cellWorldX,
          cellWorldY,
          cellWorldX,
          cellWorldY + cellSize,
          wallThickness
        );
        if (collision) return true;
      }

      // Right wall
      if (cell.walls.right) {
        const collision = boxIntersectsWall(
          boundingBox,
          cellWorldX + cellSize,
          cellWorldY,
          cellWorldX + cellSize,
          cellWorldY + cellSize,
          wallThickness
        );
        if (collision) return true;
      }
    }
  }

  return false;
}

/**
 * Get a valid position after attempting to move with velocity
 *
 * This function performs collision detection and resolution.
 * If the new position would collide with a wall, it returns a corrected position
 * that slides along the wall instead of stopping completely.
 *
 * Algorithm:
 * 1. Calculate new position from current + velocity
 * 2. Check if new position collides
 * 3. If no collision, return new position
 * 4. If collision, try sliding along X and Y axes independently
 * 5. Return the best valid position found
 *
 * @param position - Current player position
 * @param velocity - Velocity vector to apply
 * @param grid - Maze grid structure
 * @param cellSize - Size of each cell in pixels (default: VISUAL.CELL_SIZE)
 * @param playerSize - Size of player bounding box (default: VISUAL.PLAYER_SIZE)
 * @returns Valid position after collision resolution
 *
 * @example
 * ```typescript
 * const newPosition = getValidPosition(
 *   { x: 45, y: 45 },
 *   { x: 2, y: 1 },
 *   mazeGrid
 * );
 * // Returns corrected position that doesn't intersect walls
 * ```
 */
export function getValidPosition(
  position: Position,
  velocity: Position,
  grid: Grid,
  cellSize: number = VISUAL.CELL_SIZE,
  playerSize: number = VISUAL.PLAYER_SIZE
): Position {
  // Calculate new position
  const newPosition: Position = {
    x: position.x + velocity.x,
    y: position.y + velocity.y,
  };

  // Check if new position is valid
  if (!checkWallCollision(newPosition, grid, cellSize, playerSize)) {
    return newPosition;
  }

  // Try sliding along X axis only
  const slideX: Position = {
    x: position.x + velocity.x,
    y: position.y,
  };

  if (!checkWallCollision(slideX, grid, cellSize, playerSize)) {
    return slideX;
  }

  // Try sliding along Y axis only
  const slideY: Position = {
    x: position.x,
    y: position.y + velocity.y,
  };

  if (!checkWallCollision(slideY, grid, cellSize, playerSize)) {
    return slideY;
  }

  // Can't move, return current position
  return position;
}

/**
 * Detailed collision check with information about which walls were hit
 *
 * Useful for more advanced collision response (e.g., sound effects, particle effects)
 *
 * @param position - Player center position
 * @param velocity - Velocity vector
 * @param grid - Maze grid structure
 * @param cellSize - Size of each cell in pixels (default: VISUAL.CELL_SIZE)
 * @param playerSize - Size of player bounding box (default: VISUAL.PLAYER_SIZE)
 * @returns Detailed collision result with corrected position and wall information
 *
 * @example
 * ```typescript
 * const result = checkCollisionDetailed(
 *   { x: 45, y: 45 },
 *   { x: 2, y: 1 },
 *   mazeGrid
 * );
 * if (result.collided) {
 *   console.log('Hit walls:', result.collidedWalls);
 *   console.log('Corrected to:', result.correctedPosition);
 * }
 * ```
 */
export function checkCollisionDetailed(
  position: Position,
  velocity: Position,
  grid: Grid,
  cellSize: number = VISUAL.CELL_SIZE,
  playerSize: number = VISUAL.PLAYER_SIZE
): CollisionResult {
  const newPosition: Position = {
    x: position.x + velocity.x,
    y: position.y + velocity.y,
  };

  const collided = checkWallCollision(newPosition, grid, cellSize, playerSize);

  if (!collided) {
    return {
      collided: false,
      correctedPosition: newPosition,
    };
  }

  // Determine which directions caused collision
  const collidedWalls: CollisionResult['collidedWalls'] = {};

  // Test X movement
  const testX: Position = {
    x: position.x + velocity.x,
    y: position.y,
  };
  if (checkWallCollision(testX, grid, cellSize, playerSize)) {
    collidedWalls.left = velocity.x < 0;
    collidedWalls.right = velocity.x > 0;
  }

  // Test Y movement
  const testY: Position = {
    x: position.x,
    y: position.y + velocity.y,
  };
  if (checkWallCollision(testY, grid, cellSize, playerSize)) {
    collidedWalls.top = velocity.y < 0;
    collidedWalls.bottom = velocity.y > 0;
  }

  const correctedPosition = getValidPosition(position, velocity, grid, cellSize, playerSize);

  return {
    collided: true,
    correctedPosition,
    collidedWalls,
  };
}

/**
 * Check if two players collide with each other
 *
 * Uses circle-circle collision detection for smooth player interaction.
 *
 * @param pos1 - First player position
 * @param pos2 - Second player position
 * @param playerSize - Size of player bounding box (default: VISUAL.PLAYER_SIZE)
 * @returns True if players collide
 *
 * @example
 * ```typescript
 * const playersCollide = checkPlayerCollision(
 *   player1.position,
 *   player2.position
 * );
 * ```
 */
export function checkPlayerCollision(
  pos1: Position,
  pos2: Position,
  playerSize: number = VISUAL.PLAYER_SIZE
): boolean {
  const dx = pos1.x - pos2.x;
  const dy = pos1.y - pos2.y;
  const distanceSquared = dx * dx + dy * dy;
  const minDistance = playerSize;
  return distanceSquared < minDistance * minDistance;
}

/**
 * Clamp position to maze bounds
 *
 * Ensures player never goes outside the playable area.
 *
 * @param position - Position to clamp
 * @param mazeWidth - Maze width in cells
 * @param mazeHeight - Maze height in cells
 * @param cellSize - Size of each cell in pixels
 * @param playerSize - Size of player bounding box
 * @returns Clamped position
 */
export function clampToMazeBounds(
  position: Position,
  mazeWidth: number,
  mazeHeight: number,
  cellSize: number = VISUAL.CELL_SIZE,
  playerSize: number = VISUAL.PLAYER_SIZE
): Position {
  const margin = playerSize / 2;
  return {
    x: Math.max(margin, Math.min(position.x, mazeWidth * cellSize - margin)),
    y: Math.max(margin, Math.min(position.y, mazeHeight * cellSize - margin)),
  };
}
