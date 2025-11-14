/**
 * Creature Manager
 *
 * Orchestrates all creature systems:
 * - Spawning
 * - AI updates (throttled to 100ms)
 * - Movement (60 FPS)
 * - Collision detection
 * - Performance tracking
 *
 * Performance Budget: <2ms per frame
 *
 * @module CreatureManager
 */

import { MazeData, Grid } from '../types';
import { Player } from '../../types/game.types';
import { Creature, Chaser, FogDemon, Blocker, Flasher } from '../entities/Creature';
import { CreatureSpawner } from './CreatureSpawner';
import { CreatureCollision, CollisionEvent } from './CreatureCollision';
import {
  updateChaserAI,
  updateFogDemonAI,
  updateFlasherAI,
} from './CreatureAI';
import { updateAllCreatureMovement } from './CreatureMovement';
import { VISUAL } from '../../utils/constants';

/**
 * Performance metrics for creature system
 */
export interface CreaturePerformanceMetrics {
  aiUpdateTime: number; // milliseconds
  movementUpdateTime: number; // milliseconds
  collisionCheckTime: number; // milliseconds
  totalTime: number; // milliseconds
  frameCount: number;
  averageTime: number; // milliseconds
}

/**
 * Creature Manager Options
 */
export interface CreatureManagerOptions {
  enabled: boolean;
  difficulty: 'easy' | 'medium' | 'hard';
  cellSize?: number;
}

/**
 * Creature Manager
 */
export class CreatureManager {
  private creatures: Creature[] = [];
  private spawner: CreatureSpawner;
  private collisionSystem: CreatureCollision;
  private aiUpdateCounter: number = 0;
  private performanceMetrics: CreaturePerformanceMetrics;
  private cellSize: number;

  constructor(cellSize: number = VISUAL.CELL_SIZE) {
    this.spawner = new CreatureSpawner();
    this.collisionSystem = new CreatureCollision();
    this.cellSize = cellSize;
    this.performanceMetrics = {
      aiUpdateTime: 0,
      movementUpdateTime: 0,
      collisionCheckTime: 0,
      totalTime: 0,
      frameCount: 0,
      averageTime: 0,
    };
  }

  /**
   * Initialize creatures for a new game
   */
  initialize(mazeData: MazeData, options: CreatureManagerOptions): void {
    if (!options.enabled) {
      this.creatures = [];
      return;
    }

    // Spawn creatures
    this.creatures = this.spawner.spawnCreatures(
      mazeData,
      options.difficulty,
      options.cellSize || this.cellSize
    );

    // Reset collision system
    this.collisionSystem.clearAllEffects();

    // Reset counters
    this.aiUpdateCounter = 0;
    this.performanceMetrics = {
      aiUpdateTime: 0,
      movementUpdateTime: 0,
      collisionCheckTime: 0,
      totalTime: 0,
      frameCount: 0,
      averageTime: 0,
    };

    console.log(`Creature Manager initialized with ${this.creatures.length} creatures`);
  }

  /**
   * Update creatures for one frame
   * Called from game loop at 60 FPS
   */
  update(
    players: Player[],
    grid: Grid,
    width: number,
    height: number,
    deltaTime: number,
    currentTime: number
  ): CollisionEvent[] {
    if (this.creatures.length === 0) {
      return [];
    }

    const startTime = performance.now();

    // AI Updates (throttled to every 6 frames = ~100ms)
    let aiTime = 0;
    this.aiUpdateCounter++;

    if (this.aiUpdateCounter >= 6) {
      const aiStart = performance.now();
      this.updateAI(players, grid, width, height, deltaTime, currentTime);
      aiTime = performance.now() - aiStart;
      this.aiUpdateCounter = 0;
    }

    // Movement Updates (every frame for smooth animation)
    const movementStart = performance.now();
    updateAllCreatureMovement(this.creatures, deltaTime, this.cellSize);
    const movementTime = performance.now() - movementStart;

    // Collision Detection (every frame)
    const collisionStart = performance.now();
    const collisionEvents = this.collisionSystem.checkCollisions(
      this.creatures,
      players,
      currentTime
    );
    const collisionTime = performance.now() - collisionStart;

    // Update performance metrics
    const totalTime = performance.now() - startTime;
    this.performanceMetrics.aiUpdateTime = aiTime;
    this.performanceMetrics.movementUpdateTime = movementTime;
    this.performanceMetrics.collisionCheckTime = collisionTime;
    this.performanceMetrics.totalTime = totalTime;
    this.performanceMetrics.frameCount++;
    this.performanceMetrics.averageTime =
      (this.performanceMetrics.averageTime * (this.performanceMetrics.frameCount - 1) +
        totalTime) /
      this.performanceMetrics.frameCount;

    // Warn if exceeding budget
    if (totalTime > 2) {
      console.warn(
        `Creature update exceeded budget: ${totalTime.toFixed(2)}ms (target: <2ms)`
      );
    }

    return collisionEvents;
  }

  /**
   * Update AI for all creatures
   */
  private updateAI(
    players: Player[],
    grid: Grid,
    width: number,
    height: number,
    deltaTime: number,
    currentTime: number
  ): void {
    for (const creature of this.creatures) {
      if (creature instanceof Chaser) {
        updateChaserAI(creature, players, grid, width, height, deltaTime);
      } else if (creature instanceof FogDemon) {
        updateFogDemonAI(creature, players, currentTime);
      } else if (creature instanceof Flasher) {
        updateFlasherAI(creature, players, grid, width, height, currentTime, deltaTime);
      }
      // Blocker is timer-based, handled in rendering/collision
    }
  }

  /**
   * Get all creatures
   */
  getCreatures(): Creature[] {
    return this.creatures;
  }

  /**
   * Get collision system (for effect queries)
   */
  getCollisionSystem(): CreatureCollision {
    return this.collisionSystem;
  }

  /**
   * Get performance metrics
   */
  getPerformanceMetrics(): CreaturePerformanceMetrics {
    return { ...this.performanceMetrics };
  }

  /**
   * Reset performance metrics
   */
  resetPerformanceMetrics(): void {
    this.performanceMetrics = {
      aiUpdateTime: 0,
      movementUpdateTime: 0,
      collisionCheckTime: 0,
      totalTime: 0,
      frameCount: 0,
      averageTime: 0,
    };
  }

  /**
   * Check if a blocker is blocking a position
   * Used by physics engine
   */
  checkBlockerAtPosition(position: { x: number; y: number }, currentTime: number): boolean {
    for (const creature of this.creatures) {
      if (creature instanceof Blocker) {
        const isBlocking = this.collisionSystem.checkBlockerCollision(
          creature,
          position,
          currentTime
        );
        if (isBlocking) {
          return true;
        }
      }
    }
    return false;
  }

  /**
   * Cleanup and dispose
   */
  dispose(): void {
    this.creatures = [];
    this.collisionSystem.clearAllEffects();
    this.aiUpdateCounter = 0;
  }
}
