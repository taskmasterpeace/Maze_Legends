/**
 * Unit tests for GameEngine module
 *
 * Tests cover:
 * - Friction application
 * - Velocity clamping
 * - Physics updates
 * - Input handling
 * - Helper functions
 *
 * Run with: npm test GameEngine.test.ts
 */

import {
  applyFriction,
  clampVelocity,
  addVelocity,
  swipeToVelocity,
  isVelocityNegligible,
  updatePhysics,
  applyInput,
  setVelocity,
  stopPlayer,
  teleportPlayer,
  hasReachedTarget,
  getDistance,
  getDirectionTo,
  lerpPosition,
  updatePlayerFrame,
} from '../GameEngine';
import { Player } from '../../types/game.types';
import { Grid } from '../types';

/**
 * Helper to create a test player
 */
function createTestPlayer(
  position = { x: 45, y: 45 },
  velocity = { x: 0, y: 0 }
): Player {
  return {
    id: 1,
    position,
    velocity,
    color: '#FF6B6B',
    emoji: '🐱',
    isMoving: false,
  };
}

/**
 * Helper to create a simple open maze (no walls in interior)
 */
function createOpenMaze(): Grid {
  return [
    [
      { visited: true, walls: { top: true, bottom: false, left: true, right: false } },
      { visited: true, walls: { top: true, bottom: false, left: false, right: false } },
      { visited: true, walls: { top: true, bottom: false, left: false, right: true } },
    ],
    [
      { visited: true, walls: { top: false, bottom: false, left: true, right: false } },
      { visited: true, walls: { top: false, bottom: false, left: false, right: false } },
      { visited: true, walls: { top: false, bottom: false, left: false, right: true } },
    ],
    [
      { visited: true, walls: { top: false, bottom: true, left: true, right: false } },
      { visited: true, walls: { top: false, bottom: true, left: false, right: false } },
      { visited: true, walls: { top: false, bottom: true, left: false, right: true } },
    ],
  ];
}

describe('GameEngine', () => {
  describe('applyFriction', () => {
    it('should reduce velocity with friction < 1', () => {
      const velocity = { x: 10, y: 5 };
      const result = applyFriction(velocity, 0.9, 1 / 60);

      expect(result.x).toBeLessThan(velocity.x);
      expect(result.y).toBeLessThan(velocity.y);
      expect(result.x).toBeGreaterThan(0);
      expect(result.y).toBeGreaterThan(0);
    });

    it('should not change velocity with friction = 1', () => {
      const velocity = { x: 10, y: 5 };
      const result = applyFriction(velocity, 1.0, 1 / 60);

      expect(result.x).toBeCloseTo(velocity.x, 5);
      expect(result.y).toBeCloseTo(velocity.y, 5);
    });

    it('should handle zero velocity', () => {
      const velocity = { x: 0, y: 0 };
      const result = applyFriction(velocity, 0.92, 1 / 60);

      expect(result.x).toBe(0);
      expect(result.y).toBe(0);
    });

    it('should apply friction consistently over time', () => {
      let velocity = { x: 10, y: 0 };
      const friction = 0.92;

      // Simulate 10 frames
      for (let i = 0; i < 10; i++) {
        velocity = applyFriction(velocity, friction, 1 / 60);
      }

      // After 10 frames, velocity should be significantly reduced
      expect(velocity.x).toBeLessThan(5);
      expect(velocity.x).toBeGreaterThan(0);
    });

    it('should be frame-rate independent', () => {
      // Same friction over different delta times should produce similar results
      const velocity1 = applyFriction({ x: 10, y: 0 }, 0.92, 1 / 60);
      const velocity2 = applyFriction({ x: 10, y: 0 }, 0.92, 1 / 30);

      // velocity2 should be more reduced (larger time step)
      expect(velocity2.x).toBeLessThan(velocity1.x);
    });
  });

  describe('clampVelocity', () => {
    it('should not modify velocity below max speed', () => {
      const velocity = { x: 2, y: 1 };
      const result = clampVelocity(velocity, 5);

      expect(result).toEqual(velocity);
    });

    it('should clamp velocity above max speed', () => {
      const velocity = { x: 10, y: 10 }; // magnitude ~14.14
      const maxSpeed = 5;
      const result = clampVelocity(velocity, maxSpeed);

      const magnitude = Math.sqrt(result.x * result.x + result.y * result.y);
      expect(magnitude).toBeCloseTo(maxSpeed, 5);
    });

    it('should preserve direction when clamping', () => {
      const velocity = { x: 6, y: 8 }; // magnitude = 10
      const result = clampVelocity(velocity, 5);

      // Direction should be preserved (3:4 ratio)
      const ratio = result.x / result.y;
      expect(ratio).toBeCloseTo(0.75, 5);
    });

    it('should handle zero velocity', () => {
      const velocity = { x: 0, y: 0 };
      const result = clampVelocity(velocity, 3);

      expect(result).toEqual(velocity);
    });

    it('should handle negative velocities', () => {
      const velocity = { x: -10, y: -10 };
      const result = clampVelocity(velocity, 5);

      const magnitude = Math.sqrt(result.x * result.x + result.y * result.y);
      expect(magnitude).toBeCloseTo(5, 5);
      expect(result.x).toBeLessThan(0);
      expect(result.y).toBeLessThan(0);
    });
  });

  describe('addVelocity', () => {
    it('should add velocities correctly', () => {
      const current = { x: 2, y: 3 };
      const acceleration = { x: 1, y: -1 };
      const result = addVelocity(current, acceleration);

      expect(result).toEqual({ x: 3, y: 2 });
    });

    it('should handle zero acceleration', () => {
      const current = { x: 5, y: 5 };
      const result = addVelocity(current, { x: 0, y: 0 });

      expect(result).toEqual(current);
    });

    it('should handle negative values', () => {
      const current = { x: 5, y: 5 };
      const acceleration = { x: -3, y: -2 };
      const result = addVelocity(current, acceleration);

      expect(result).toEqual({ x: 2, y: 3 });
    });
  });

  describe('swipeToVelocity', () => {
    it('should convert swipe velocity to game velocity', () => {
      const result = swipeToVelocity(500, 300, 0.002);

      expect(result.x).toBe(1);
      expect(result.y).toBe(0.6);
    });

    it('should handle zero swipe', () => {
      const result = swipeToVelocity(0, 0, 0.002);

      expect(result).toEqual({ x: 0, y: 0 });
    });

    it('should scale proportionally', () => {
      const result1 = swipeToVelocity(1000, 0, 0.001);
      const result2 = swipeToVelocity(2000, 0, 0.001);

      expect(result2.x).toBe(result1.x * 2);
    });
  });

  describe('isVelocityNegligible', () => {
    it('should return true for zero velocity', () => {
      expect(isVelocityNegligible({ x: 0, y: 0 })).toBe(true);
    });

    it('should return true for very small velocity', () => {
      expect(isVelocityNegligible({ x: 0.005, y: 0.005 })).toBe(true);
    });

    it('should return false for significant velocity', () => {
      expect(isVelocityNegligible({ x: 0.1, y: 0 })).toBe(false);
      expect(isVelocityNegligible({ x: 0, y: 0.1 })).toBe(false);
    });

    it('should respect custom threshold', () => {
      expect(isVelocityNegligible({ x: 0.05, y: 0 }, 0.1)).toBe(true);
      expect(isVelocityNegligible({ x: 0.05, y: 0 }, 0.01)).toBe(false);
    });
  });

  describe('updatePhysics', () => {
    const grid = createOpenMaze();

    it('should apply friction and update position', () => {
      const player = createTestPlayer({ x: 45, y: 45 }, { x: 5, y: 0 });
      const result = updatePhysics(player, grid, 1 / 60);

      // Position should move forward
      expect(result.position.x).toBeGreaterThan(player.position.x);
      // Velocity should be reduced by friction
      expect(result.velocity.x).toBeLessThan(player.velocity.x);
      expect(result.isMoving).toBe(true);
    });

    it('should stop player when velocity becomes negligible', () => {
      const player = createTestPlayer({ x: 45, y: 45 }, { x: 0.005, y: 0.005 });
      const result = updatePhysics(player, grid, 1 / 60);

      expect(result.velocity.x).toBe(0);
      expect(result.velocity.y).toBe(0);
      expect(result.isMoving).toBe(false);
    });

    it('should clamp velocity to max speed', () => {
      const player = createTestPlayer({ x: 45, y: 45 }, { x: 10, y: 10 });
      const result = updatePhysics(player, grid, 1 / 60, { maxSpeed: 3 });

      const speed = Math.sqrt(result.velocity.x ** 2 + result.velocity.y ** 2);
      expect(speed).toBeLessThanOrEqual(3.1); // Small tolerance
    });

    it('should handle collision detection', () => {
      // Player near edge trying to move through wall
      const player = createTestPlayer({ x: 12, y: 15 }, { x: -5, y: 0 });
      const result = updatePhysics(player, grid, 1 / 60);

      // Position should not move through wall
      expect(result.position.x).toBeGreaterThanOrEqual(10);
    });

    it('should be consistent over multiple frames', () => {
      let player = createTestPlayer({ x: 45, y: 45 }, { x: 3, y: 0 });

      // Simulate 30 frames
      for (let i = 0; i < 30; i++) {
        player = updatePhysics(player, grid, 1 / 60);
      }

      // Player should have moved right and slowed down
      expect(player.position.x).toBeGreaterThan(45);
      expect(player.velocity.x).toBeLessThan(3);
    });
  });

  describe('applyInput', () => {
    it('should add input velocity to player', () => {
      const player = createTestPlayer({ x: 45, y: 45 }, { x: 1, y: 0 });
      const result = applyInput(player, { x: 2, y: 1 });

      // Result will be clamped to max speed (3)
      // Combined velocity: (1+2, 0+1) = (3, 1), magnitude = sqrt(10) ≈ 3.162
      // After clamping to max=3: velocity ≈ (2.846, 0.949)
      expect(result.velocity.x).toBeCloseTo(2.846, 2);
      expect(result.velocity.y).toBeCloseTo(0.949, 2);
      expect(result.isMoving).toBe(true);
    });

    it('should clamp result to max speed', () => {
      const player = createTestPlayer({ x: 45, y: 45 }, { x: 2, y: 2 });
      const result = applyInput(player, { x: 5, y: 5 });

      const speed = Math.sqrt(result.velocity.x ** 2 + result.velocity.y ** 2);
      expect(speed).toBeLessThanOrEqual(3.1); // Default max speed is 3
    });

    it('should set isMoving to true', () => {
      const player = createTestPlayer({ x: 45, y: 45 }, { x: 0, y: 0 });
      player.isMoving = false;
      const result = applyInput(player, { x: 1, y: 0 });

      expect(result.isMoving).toBe(true);
    });
  });

  describe('setVelocity', () => {
    it('should set velocity directly', () => {
      const player = createTestPlayer();
      const result = setVelocity(player, { x: 2, y: 1 });

      expect(result.velocity).toEqual({ x: 2, y: 1 });
      expect(result.isMoving).toBe(true);
    });

    it('should clamp to max speed', () => {
      const player = createTestPlayer();
      const result = setVelocity(player, { x: 10, y: 10 });

      const speed = Math.sqrt(result.velocity.x ** 2 + result.velocity.y ** 2);
      expect(speed).toBeLessThanOrEqual(3.1);
    });

    it('should set isMoving to false for negligible velocity', () => {
      const player = createTestPlayer();
      const result = setVelocity(player, { x: 0.005, y: 0.005 });

      expect(result.isMoving).toBe(false);
    });
  });

  describe('stopPlayer', () => {
    it('should set velocity to zero', () => {
      const player = createTestPlayer({ x: 45, y: 45 }, { x: 5, y: 5 });
      const result = stopPlayer(player);

      expect(result.velocity).toEqual({ x: 0, y: 0 });
      expect(result.isMoving).toBe(false);
    });

    it('should not modify position', () => {
      const player = createTestPlayer({ x: 45, y: 45 }, { x: 5, y: 5 });
      const result = stopPlayer(player);

      expect(result.position).toEqual(player.position);
    });
  });

  describe('teleportPlayer', () => {
    it('should move player to new position', () => {
      const player = createTestPlayer();
      const newPos = { x: 100, y: 100 };
      const result = teleportPlayer(player, newPos);

      expect(result.position).toEqual(newPos);
    });

    it('should stop movement by default', () => {
      const player = createTestPlayer({ x: 45, y: 45 }, { x: 5, y: 5 });
      const result = teleportPlayer(player, { x: 100, y: 100 });

      expect(result.velocity).toEqual({ x: 0, y: 0 });
      expect(result.isMoving).toBe(false);
    });

    it('should preserve movement if specified', () => {
      const player = createTestPlayer({ x: 45, y: 45 }, { x: 5, y: 5 });
      const result = teleportPlayer(player, { x: 100, y: 100 }, false);

      expect(result.velocity).toEqual({ x: 5, y: 5 });
    });
  });

  describe('hasReachedTarget', () => {
    it('should return true when at target', () => {
      const playerPos = { x: 45, y: 45 };
      const targetPos = { x: 45, y: 45 };

      expect(hasReachedTarget(playerPos, targetPos)).toBe(true);
    });

    it('should return true when within threshold', () => {
      const playerPos = { x: 45, y: 45 };
      const targetPos = { x: 50, y: 50 };

      expect(hasReachedTarget(playerPos, targetPos, 10)).toBe(true);
    });

    it('should return false when beyond threshold', () => {
      const playerPos = { x: 45, y: 45 };
      const targetPos = { x: 100, y: 100 };

      expect(hasReachedTarget(playerPos, targetPos, 10)).toBe(false);
    });

    it('should use default threshold', () => {
      const playerPos = { x: 45, y: 45 };
      const targetPos = { x: 55, y: 45 };

      expect(hasReachedTarget(playerPos, targetPos)).toBe(true); // Within 15
    });
  });

  describe('getDistance', () => {
    it('should calculate correct distance', () => {
      const pos1 = { x: 0, y: 0 };
      const pos2 = { x: 3, y: 4 };

      expect(getDistance(pos1, pos2)).toBe(5);
    });

    it('should return zero for same position', () => {
      const pos = { x: 45, y: 45 };

      expect(getDistance(pos, pos)).toBe(0);
    });

    it('should handle negative coordinates', () => {
      const pos1 = { x: -3, y: -4 };
      const pos2 = { x: 0, y: 0 };

      expect(getDistance(pos1, pos2)).toBe(5);
    });
  });

  describe('getDirectionTo', () => {
    it('should return normalized direction vector', () => {
      const from = { x: 0, y: 0 };
      const to = { x: 10, y: 0 };
      const result = getDirectionTo(from, to);

      expect(result.x).toBeCloseTo(1, 5);
      expect(result.y).toBeCloseTo(0, 5);
    });

    it('should handle diagonal direction', () => {
      const from = { x: 0, y: 0 };
      const to = { x: 10, y: 10 };
      const result = getDirectionTo(from, to);

      const magnitude = Math.sqrt(result.x ** 2 + result.y ** 2);
      expect(magnitude).toBeCloseTo(1, 5);
      expect(result.x).toBeCloseTo(0.707, 2);
      expect(result.y).toBeCloseTo(0.707, 2);
    });

    it('should return zero for same position', () => {
      const pos = { x: 45, y: 45 };
      const result = getDirectionTo(pos, pos);

      expect(result).toEqual({ x: 0, y: 0 });
    });
  });

  describe('lerpPosition', () => {
    it('should interpolate between positions', () => {
      const from = { x: 0, y: 0 };
      const to = { x: 100, y: 100 };
      const result = lerpPosition(from, to, 0.5);

      expect(result).toEqual({ x: 50, y: 50 });
    });

    it('should return from position at alpha=0', () => {
      const from = { x: 0, y: 0 };
      const to = { x: 100, y: 100 };
      const result = lerpPosition(from, to, 0);

      expect(result).toEqual(from);
    });

    it('should return to position at alpha=1', () => {
      const from = { x: 0, y: 0 };
      const to = { x: 100, y: 100 };
      const result = lerpPosition(from, to, 1);

      expect(result).toEqual(to);
    });

    it('should clamp alpha to [0,1] range', () => {
      const from = { x: 0, y: 0 };
      const to = { x: 100, y: 100 };

      const result1 = lerpPosition(from, to, -0.5);
      expect(result1).toEqual(from);

      const result2 = lerpPosition(from, to, 1.5);
      expect(result2).toEqual(to);
    });
  });

  describe('updatePlayerFrame', () => {
    const grid = createOpenMaze();

    it('should update player for one frame', () => {
      const player = createTestPlayer({ x: 45, y: 45 }, { x: 3, y: 0 });
      const result = updatePlayerFrame(player, grid, 1 / 60, 3, 3);

      expect(result.position.x).toBeGreaterThan(45);
      expect(result.velocity.x).toBeLessThan(3);
    });

    it('should clamp to maze bounds', () => {
      const player = createTestPlayer({ x: -10, y: 45 }, { x: 0, y: 0 });
      const result = updatePlayerFrame(player, grid, 1 / 60, 3, 3);

      expect(result.position.x).toBeGreaterThanOrEqual(10); // Player size / 2
    });
  });
});

/**
 * Integration test scenarios
 */
describe('GameEngine - Integration Examples', () => {
  const grid = createOpenMaze();

  it('Example: Complete game loop simulation', () => {
    let player = createTestPlayer({ x: 45, y: 45 }, { x: 0, y: 0 });

    // User swipes
    const swipeVelocity = swipeToVelocity(1000, 500);
    player = applyInput(player, swipeVelocity);

    // Simulate 60 frames (1 second at 60 FPS)
    for (let i = 0; i < 60; i++) {
      player = updatePhysics(player, grid, 1 / 60);
    }

    // Player should have moved and slowed down
    expect(player.position.x).toBeGreaterThan(45);
    expect(player.velocity.x).toBeLessThan(2);
  });

  it('Example: Player reaches goal', () => {
    const player = createTestPlayer({ x: 45, y: 45 });
    const goalPosition = { x: 50, y: 50 };

    expect(hasReachedTarget(player.position, goalPosition, 10)).toBe(true);
  });

  it('Example: Smooth camera follow', () => {
    const cameraPos = { x: 0, y: 0 };
    const playerPos = { x: 100, y: 100 };

    // Smoothly move camera toward player
    const newCameraPos = lerpPosition(cameraPos, playerPos, 0.1);

    expect(newCameraPos.x).toBeGreaterThan(cameraPos.x);
    expect(newCameraPos.x).toBeLessThan(playerPos.x);
  });

  it('Example: Respawn player', () => {
    let player = createTestPlayer({ x: 100, y: 100 }, { x: 5, y: 5 });
    const spawnPosition = { x: 15, y: 15 };

    player = teleportPlayer(player, spawnPosition);

    expect(player.position).toEqual(spawnPosition);
    expect(player.velocity).toEqual({ x: 0, y: 0 });
    expect(player.isMoving).toBe(false);
  });
});
