/**
 * Unit tests for CollisionDetection module
 *
 * Tests cover:
 * - Grid coordinate conversions
 * - Wall collision detection
 * - Position correction
 * - Player collision
 * - Boundary checking
 *
 * Run with: npm test CollisionDetection.test.ts
 */

import {
  worldToGrid,
  gridToWorld,
  checkWallCollision,
  getValidPosition,
  checkPlayerCollision,
  isInBounds,
  clampToMazeBounds,
  checkCollisionDetailed,
} from '../CollisionDetection';
import { Grid } from '../types';

/**
 * Helper function to create a simple test maze
 * Creates a 3x3 grid with specific wall configuration
 */
function createTestMaze(): Grid {
  return [
    // Row 0
    [
      { visited: true, walls: { top: true, bottom: false, left: true, right: false } },
      { visited: true, walls: { top: true, bottom: false, left: false, right: false } },
      { visited: true, walls: { top: true, bottom: false, left: false, right: true } },
    ],
    // Row 1
    [
      { visited: true, walls: { top: false, bottom: false, left: true, right: true } },
      { visited: true, walls: { top: false, bottom: false, left: true, right: false } },
      { visited: true, walls: { top: false, bottom: false, left: false, right: true } },
    ],
    // Row 2
    [
      { visited: true, walls: { top: false, bottom: true, left: true, right: false } },
      { visited: true, walls: { top: false, bottom: true, left: false, right: false } },
      { visited: true, walls: { top: false, bottom: true, left: false, right: true } },
    ],
  ];
}

/**
 * Helper to create a maze with all walls (completely enclosed cells)
 */
function createWalledMaze(): Grid {
  return [
    [
      { visited: true, walls: { top: true, bottom: true, left: true, right: true } },
      { visited: true, walls: { top: true, bottom: true, left: true, right: true } },
    ],
    [
      { visited: true, walls: { top: true, bottom: true, left: true, right: true } },
      { visited: true, walls: { top: true, bottom: true, left: true, right: true } },
    ],
  ];
}

describe('CollisionDetection', () => {
  const CELL_SIZE = 30;
  const PLAYER_SIZE = 20;

  describe('worldToGrid', () => {
    it('should convert world coordinates to grid coordinates', () => {
      expect(worldToGrid(0, 0, CELL_SIZE)).toEqual({ x: 0, y: 0 });
      expect(worldToGrid(30, 30, CELL_SIZE)).toEqual({ x: 1, y: 1 });
      expect(worldToGrid(45, 45, CELL_SIZE)).toEqual({ x: 1, y: 1 });
      expect(worldToGrid(89, 89, CELL_SIZE)).toEqual({ x: 2, y: 2 });
    });

    it('should handle negative coordinates', () => {
      expect(worldToGrid(-15, -15, CELL_SIZE)).toEqual({ x: -1, y: -1 });
    });

    it('should work with different cell sizes', () => {
      expect(worldToGrid(50, 50, 10)).toEqual({ x: 5, y: 5 });
      expect(worldToGrid(100, 100, 50)).toEqual({ x: 2, y: 2 });
    });
  });

  describe('gridToWorld', () => {
    it('should convert grid coordinates to world coordinates (cell center)', () => {
      expect(gridToWorld(0, 0, CELL_SIZE)).toEqual({ x: 15, y: 15 });
      expect(gridToWorld(1, 1, CELL_SIZE)).toEqual({ x: 45, y: 45 });
      expect(gridToWorld(2, 2, CELL_SIZE)).toEqual({ x: 75, y: 75 });
    });

    it('should work with different cell sizes', () => {
      expect(gridToWorld(1, 1, 10)).toEqual({ x: 15, y: 15 });
      expect(gridToWorld(1, 1, 50)).toEqual({ x: 75, y: 75 });
    });
  });

  describe('checkWallCollision', () => {
    it('should detect collision with top wall', () => {
      const grid = createTestMaze();
      // Position near top wall of cell (0,0)
      const position = { x: 15, y: 3 };
      expect(checkWallCollision(position, grid, CELL_SIZE, PLAYER_SIZE)).toBe(true);
    });

    it('should detect collision with left wall', () => {
      const grid = createTestMaze();
      // Position near left wall of cell (0,0)
      const position = { x: 3, y: 15 };
      expect(checkWallCollision(position, grid, CELL_SIZE, PLAYER_SIZE)).toBe(true);
    });

    it('should not detect collision in open space', () => {
      const grid = createTestMaze();
      // Position in center of cell (1,1) with no walls
      const position = { x: 45, y: 45 };
      expect(checkWallCollision(position, grid, CELL_SIZE, PLAYER_SIZE)).toBe(false);
    });

    it('should detect collision with interior wall', () => {
      const grid = createTestMaze();
      // Cell (0,1) has right wall at x=30 - position player near it
      // Cell spans x=[0,30], y=[30,60]
      // Right wall is at x=30
      // Player at x=28 with size 20 extends from x=8 to x=48
      // This should collide with wall at x=30
      const position = { x: 28, y: 45 };
      expect(checkWallCollision(position, grid, CELL_SIZE, PLAYER_SIZE)).toBe(true);
    });

    it('should handle completely walled maze', () => {
      const grid = createWalledMaze();
      // Any position near edges should collide
      expect(checkWallCollision({ x: 3, y: 15 }, grid, CELL_SIZE, PLAYER_SIZE)).toBe(true);
      expect(checkWallCollision({ x: 57, y: 15 }, grid, CELL_SIZE, PLAYER_SIZE)).toBe(true);
    });
  });

  describe('getValidPosition', () => {
    it('should return new position if no collision', () => {
      const grid = createTestMaze();
      const position = { x: 45, y: 45 };
      const velocity = { x: 2, y: 0 };
      const result = getValidPosition(position, velocity, grid, CELL_SIZE, PLAYER_SIZE);
      expect(result).toEqual({ x: 47, y: 45 });
    });

    it('should return current position if collision in all directions', () => {
      const grid = createWalledMaze();
      const position = { x: 15, y: 15 };
      const velocity = { x: -10, y: 0 }; // Try to move into left wall
      const result = getValidPosition(position, velocity, grid, CELL_SIZE, PLAYER_SIZE);
      expect(result).toEqual(position);
    });

    it('should slide along Y axis if X is blocked', () => {
      const grid = createTestMaze();
      // Near left wall, try to move diagonally
      const position = { x: 12, y: 45 };
      const velocity = { x: -5, y: 5 };
      const result = getValidPosition(position, velocity, grid, CELL_SIZE, PLAYER_SIZE);
      // Should allow Y movement but not X
      expect(result.x).toBe(position.x);
      expect(result.y).toBeGreaterThan(position.y);
    });

    it('should slide along X axis if Y is blocked', () => {
      const grid = createTestMaze();
      // Near top wall, try to move diagonally
      const position = { x: 45, y: 12 };
      const velocity = { x: 5, y: -5 };
      const result = getValidPosition(position, velocity, grid, CELL_SIZE, PLAYER_SIZE);
      // Should allow X movement but not Y
      expect(result.x).toBeGreaterThan(position.x);
      expect(result.y).toBe(position.y);
    });
  });

  describe('checkPlayerCollision', () => {
    it('should detect collision when players overlap', () => {
      const pos1 = { x: 45, y: 45 };
      const pos2 = { x: 50, y: 50 };
      expect(checkPlayerCollision(pos1, pos2, PLAYER_SIZE)).toBe(true);
    });

    it('should not detect collision when players are far apart', () => {
      const pos1 = { x: 15, y: 15 };
      const pos2 = { x: 75, y: 75 };
      expect(checkPlayerCollision(pos1, pos2, PLAYER_SIZE)).toBe(false);
    });

    it('should detect collision at exact distance threshold', () => {
      const pos1 = { x: 0, y: 0 };
      const pos2 = { x: PLAYER_SIZE - 1, y: 0 };
      expect(checkPlayerCollision(pos1, pos2, PLAYER_SIZE)).toBe(true);
    });
  });

  describe('isInBounds', () => {
    const mazeWidth = 10;
    const mazeHeight = 10;

    it('should return true for position within bounds', () => {
      const position = { x: 150, y: 150 };
      expect(isInBounds(position, mazeWidth, mazeHeight, CELL_SIZE)).toBe(true);
    });

    it('should return false for position outside left bound', () => {
      const position = { x: 5, y: 150 };
      expect(isInBounds(position, mazeWidth, mazeHeight, CELL_SIZE)).toBe(false);
    });

    it('should return false for position outside right bound', () => {
      const position = { x: 295, y: 150 };
      expect(isInBounds(position, mazeWidth, mazeHeight, CELL_SIZE)).toBe(false);
    });

    it('should return false for position outside top bound', () => {
      const position = { x: 150, y: 5 };
      expect(isInBounds(position, mazeWidth, mazeHeight, CELL_SIZE)).toBe(false);
    });

    it('should return false for position outside bottom bound', () => {
      const position = { x: 150, y: 295 };
      expect(isInBounds(position, mazeWidth, mazeHeight, CELL_SIZE)).toBe(false);
    });
  });

  describe('clampToMazeBounds', () => {
    const mazeWidth = 10;
    const mazeHeight = 10;

    it('should not modify position within bounds', () => {
      const position = { x: 150, y: 150 };
      const result = clampToMazeBounds(position, mazeWidth, mazeHeight, CELL_SIZE, PLAYER_SIZE);
      expect(result).toEqual(position);
    });

    it('should clamp position to left bound', () => {
      const position = { x: -5, y: 150 };
      const result = clampToMazeBounds(position, mazeWidth, mazeHeight, CELL_SIZE, PLAYER_SIZE);
      expect(result.x).toBe(PLAYER_SIZE / 2);
      expect(result.y).toBe(150);
    });

    it('should clamp position to right bound', () => {
      const position = { x: 350, y: 150 };
      const result = clampToMazeBounds(position, mazeWidth, mazeHeight, CELL_SIZE, PLAYER_SIZE);
      expect(result.x).toBe(mazeWidth * CELL_SIZE - PLAYER_SIZE / 2);
      expect(result.y).toBe(150);
    });

    it('should clamp position to top bound', () => {
      const position = { x: 150, y: -5 };
      const result = clampToMazeBounds(position, mazeWidth, mazeHeight, CELL_SIZE, PLAYER_SIZE);
      expect(result.x).toBe(150);
      expect(result.y).toBe(PLAYER_SIZE / 2);
    });

    it('should clamp position to bottom bound', () => {
      const position = { x: 150, y: 350 };
      const result = clampToMazeBounds(position, mazeWidth, mazeHeight, CELL_SIZE, PLAYER_SIZE);
      expect(result.x).toBe(150);
      expect(result.y).toBe(mazeHeight * CELL_SIZE - PLAYER_SIZE / 2);
    });
  });

  describe('checkCollisionDetailed', () => {
    it('should return no collision for valid movement', () => {
      const grid = createTestMaze();
      const position = { x: 45, y: 45 };
      const velocity = { x: 2, y: 0 };
      const result = checkCollisionDetailed(position, velocity, grid, CELL_SIZE, PLAYER_SIZE);

      expect(result.collided).toBe(false);
      expect(result.correctedPosition).toEqual({ x: 47, y: 45 });
    });

    it('should detect wall collision and provide details', () => {
      const grid = createTestMaze();
      const position = { x: 12, y: 15 };
      const velocity = { x: -5, y: 0 }; // Move into left wall

      const result = checkCollisionDetailed(position, velocity, grid, CELL_SIZE, PLAYER_SIZE);

      expect(result.collided).toBe(true);
      expect(result.collidedWalls?.left).toBe(true);
      expect(result.correctedPosition).toEqual(position); // Can't move
    });

    it('should identify collision direction correctly', () => {
      const grid = createTestMaze();
      const position = { x: 45, y: 12 };
      const velocity = { x: 0, y: -5 }; // Move into top wall

      const result = checkCollisionDetailed(position, velocity, grid, CELL_SIZE, PLAYER_SIZE);

      expect(result.collided).toBe(true);
      expect(result.collidedWalls?.top).toBe(true);
    });
  });
});

/**
 * Example usage scenarios
 */
describe('CollisionDetection - Integration Examples', () => {
  const CELL_SIZE = 30;
  const PLAYER_SIZE = 20;

  it('Example: Player movement in maze', () => {
    const grid = createTestMaze();
    let playerPos = { x: 45, y: 45 }; // Center of cell (1,1)

    // Player moves right
    const velocity1 = { x: 3, y: 0 };
    playerPos = getValidPosition(playerPos, velocity1, grid, CELL_SIZE, PLAYER_SIZE);
    expect(playerPos.x).toBeGreaterThan(45);

    // Player moves up (should hit wall eventually)
    const velocity2 = { x: 0, y: -20 };
    playerPos = getValidPosition(playerPos, velocity2, grid, CELL_SIZE, PLAYER_SIZE);
    // Should be stopped by top wall
    expect(playerPos.y).toBeGreaterThan(10);
  });

  it('Example: Check goal reached', () => {
    const grid = createTestMaze();
    const playerPos = gridToWorld(2, 2, CELL_SIZE);
    const goalPos = gridToWorld(2, 2, CELL_SIZE);

    // Player at goal cell center
    expect(playerPos).toEqual(goalPos);
  });

  it('Example: Two players collision', () => {
    const player1Pos = { x: 45, y: 45 };
    const player2Pos = { x: 48, y: 48 };

    const colliding = checkPlayerCollision(player1Pos, player2Pos, PLAYER_SIZE);
    expect(colliding).toBe(true);
  });
});
