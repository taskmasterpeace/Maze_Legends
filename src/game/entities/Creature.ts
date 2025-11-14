/**
 * Creature Entity System
 *
 * Base class and concrete implementations for all 4 creature types:
 * - Chaser (Purple Ghost)
 * - Fog Demon (Gray Cloud)
 * - Blocker (Orange Robot)
 * - Flasher (Yellow Lightning Bug)
 *
 * Each creature has:
 * - State management (idle, active, triggered, cooldown)
 * - Position tracking (grid and world coordinates)
 * - Type-specific behaviors
 *
 * @module Creature
 */

import {
  Position,
  CreatureType,
  CreatureState,
  AnyCreatureData,
  ChaserData,
  FogDemonData,
  BlockerData,
  FlasherData,
  Grid,
} from '../types';
import { CREATURE, VISUAL } from '../../utils/constants';
import { gridToWorld } from '../CollisionDetection';

/**
 * Base Creature class
 * Pure data structure - logic is in AI system
 */
export abstract class Creature {
  public data: AnyCreatureData;

  constructor(data: AnyCreatureData) {
    this.data = data;
  }

  /**
   * Get creature ID
   */
  get id(): string {
    return this.data.id;
  }

  /**
   * Get creature type
   */
  get type(): CreatureType {
    return this.data.type;
  }

  /**
   * Get current state
   */
  get state(): CreatureState {
    return this.data.state;
  }

  /**
   * Get grid position
   */
  get gridPosition(): Position {
    return this.data.gridPosition;
  }

  /**
   * Get world position (pixels)
   */
  get worldPosition(): Position {
    return this.data.worldPosition;
  }

  /**
   * Update creature state
   */
  setState(state: CreatureState): void {
    this.data.state = state;
  }

  /**
   * Update world position
   */
  setWorldPosition(position: Position): void {
    this.data.worldPosition = position;
  }

  /**
   * Update grid position
   */
  setGridPosition(position: Position): void {
    this.data.gridPosition = position;
  }

  /**
   * Check if creature is on cooldown
   */
  abstract isOnCooldown(currentTime: number): boolean;

  /**
   * Get display size for rendering
   */
  abstract getSize(): number;
}

/**
 * Chaser Creature
 * Vision-based AI that chases players using A* pathfinding
 */
export class Chaser extends Creature {
  data: ChaserData;

  constructor(id: string, gridPosition: Position, cellSize: number = VISUAL.CELL_SIZE) {
    const worldPosition = gridToWorld(gridPosition.x, gridPosition.y, cellSize);

    super({
      id,
      type: CreatureType.CHASER,
      gridPosition,
      worldPosition,
      state: CreatureState.IDLE,
      lastUpdateTime: 0,
      facing: 0,
      targetPlayerIndex: null,
      path: [],
      pathUpdateCounter: 0,
      visionRange: CREATURE.CHASER.VISION_RANGE,
      visionAngle: CREATURE.CHASER.VISION_ANGLE,
      speed: CREATURE.CHASER.SPEED,
    });
  }

  isOnCooldown(_currentTime: number): boolean {
    // Chasers don't have cooldown
    return false;
  }

  getSize(): number {
    return CREATURE.CHASER.SIZE;
  }

  /**
   * Get current target player index
   */
  getTarget(): number | null {
    return this.data.targetPlayerIndex;
  }

  /**
   * Set target player
   */
  setTarget(playerIndex: number | null): void {
    this.data.targetPlayerIndex = playerIndex;
    if (playerIndex !== null) {
      this.setState(CreatureState.ACTIVE);
    } else {
      this.setState(CreatureState.IDLE);
    }
  }

  /**
   * Get current pathfinding path
   */
  getPath(): Position[] {
    return this.data.path;
  }

  /**
   * Update pathfinding path
   */
  setPath(path: Position[]): void {
    this.data.path = path;
  }

  /**
   * Update facing direction (for vision cone)
   */
  setFacing(degrees: number): void {
    this.data.facing = degrees;
  }

  /**
   * Increment path update counter
   */
  incrementPathUpdateCounter(): void {
    this.data.pathUpdateCounter++;
  }

  /**
   * Reset path update counter
   */
  resetPathUpdateCounter(): void {
    this.data.pathUpdateCounter = 0;
  }

  /**
   * Check if path needs update
   */
  shouldUpdatePath(): boolean {
    return this.data.pathUpdateCounter >= CREATURE.CHASER.PATH_UPDATE_INTERVAL;
  }
}

/**
 * Fog Demon Creature
 * Proximity-based trigger that applies fog of war
 */
export class FogDemon extends Creature {
  data: FogDemonData;

  constructor(id: string, gridPosition: Position, cellSize: number = VISUAL.CELL_SIZE) {
    const worldPosition = gridToWorld(gridPosition.x, gridPosition.y, cellSize);

    super({
      id,
      type: CreatureType.FOG_DEMON,
      gridPosition,
      worldPosition,
      state: CreatureState.IDLE,
      lastUpdateTime: 0,
      facing: 0,
      detectionRadius: CREATURE.FOG_DEMON.DETECTION_RADIUS,
      cooldownEndTime: 0,
      effectDuration: CREATURE.FOG_DEMON.EFFECT_DURATION,
      effectRadius: CREATURE.FOG_DEMON.EFFECT_RADIUS,
    });
  }

  isOnCooldown(currentTime: number): boolean {
    return currentTime < this.data.cooldownEndTime;
  }

  getSize(): number {
    return CREATURE.FOG_DEMON.SIZE;
  }

  /**
   * Trigger fog effect
   */
  trigger(currentTime: number): void {
    this.setState(CreatureState.TRIGGERED);
    this.data.cooldownEndTime = currentTime + CREATURE.FOG_DEMON.COOLDOWN;
  }

  /**
   * Get detection radius
   */
  getDetectionRadius(): number {
    return this.data.detectionRadius;
  }

  /**
   * Get effect radius
   */
  getEffectRadius(): number {
    return this.data.effectRadius;
  }

  /**
   * Get effect duration
   */
  getEffectDuration(): number {
    return this.data.effectDuration;
  }
}

/**
 * Blocker Creature
 * Timer-based obstacle that blocks passages
 */
export class Blocker extends Creature {
  data: BlockerData;

  constructor(id: string, gridPosition: Position, cellSize: number = VISUAL.CELL_SIZE) {
    const worldPosition = gridToWorld(gridPosition.x, gridPosition.y, cellSize);
    const currentTime = Date.now();

    super({
      id,
      type: CreatureType.BLOCKER,
      gridPosition,
      worldPosition,
      state: CreatureState.ACTIVE,
      lastUpdateTime: currentTime,
      facing: 0,
      blocked: true, // Start with arms extended
      cycleStartTime: currentTime,
      blockDuration: CREATURE.BLOCKER.BLOCK_DURATION,
      openDuration: CREATURE.BLOCKER.OPEN_DURATION,
    });
  }

  isOnCooldown(_currentTime: number): boolean {
    // Blockers cycle continuously, no cooldown
    return false;
  }

  getSize(): number {
    return CREATURE.BLOCKER.SIZE;
  }

  /**
   * Check if currently blocking
   */
  isBlocking(): boolean {
    return this.data.blocked;
  }

  /**
   * Update blocker state based on timer
   */
  updateBlockState(currentTime: number): void {
    const elapsed = currentTime - this.data.cycleStartTime;
    const cycleDuration = this.data.blockDuration + this.data.openDuration;

    // Check if we need to start a new cycle
    if (elapsed >= cycleDuration) {
      this.data.cycleStartTime = currentTime;
      this.data.blocked = true;
      return;
    }

    // Update blocked state based on where we are in cycle
    if (elapsed < this.data.blockDuration) {
      this.data.blocked = true;
    } else {
      this.data.blocked = false;
    }
  }

  /**
   * Get progress through current cycle (0-1)
   */
  getCycleProgress(currentTime: number): number {
    const elapsed = currentTime - this.data.cycleStartTime;
    const cycleDuration = this.data.blockDuration + this.data.openDuration;
    return (elapsed % cycleDuration) / cycleDuration;
  }
}

/**
 * Flasher Creature
 * Patrol-based creature that triggers flash effect
 */
export class Flasher extends Creature {
  data: FlasherData;

  constructor(
    id: string,
    gridPosition: Position,
    patrolPath: Position[],
    cellSize: number = VISUAL.CELL_SIZE
  ) {
    const worldPosition = gridToWorld(gridPosition.x, gridPosition.y, cellSize);

    super({
      id,
      type: CreatureType.FLASHER,
      gridPosition,
      worldPosition,
      state: CreatureState.IDLE,
      lastUpdateTime: 0,
      facing: 0,
      patrolPath,
      currentWaypointIndex: 0,
      detectionRadius: CREATURE.FLASHER.DETECTION_RADIUS,
      warningStartTime: null,
      warningDuration: CREATURE.FLASHER.WARNING_DURATION,
      flashDuration: CREATURE.FLASHER.FLASH_DURATION,
      cooldownEndTime: 0,
      speed: CREATURE.FLASHER.SPEED,
    });
  }

  isOnCooldown(currentTime: number): boolean {
    return currentTime < this.data.cooldownEndTime;
  }

  getSize(): number {
    return CREATURE.FLASHER.SIZE;
  }

  /**
   * Get patrol path
   */
  getPatrolPath(): Position[] {
    return this.data.patrolPath;
  }

  /**
   * Get current waypoint
   */
  getCurrentWaypoint(): Position {
    return this.data.patrolPath[this.data.currentWaypointIndex];
  }

  /**
   * Advance to next waypoint
   */
  nextWaypoint(): void {
    this.data.currentWaypointIndex =
      (this.data.currentWaypointIndex + 1) % this.data.patrolPath.length;
  }

  /**
   * Start warning animation
   */
  startWarning(currentTime: number): void {
    this.data.warningStartTime = currentTime;
    this.setState(CreatureState.ACTIVE);
  }

  /**
   * Check if in warning phase
   */
  isWarning(currentTime: number): boolean {
    if (!this.data.warningStartTime) return false;
    return currentTime - this.data.warningStartTime < this.data.warningDuration;
  }

  /**
   * Trigger flash effect
   */
  triggerFlash(currentTime: number): void {
    this.setState(CreatureState.TRIGGERED);
    this.data.cooldownEndTime = currentTime + CREATURE.FLASHER.COOLDOWN;
    this.data.warningStartTime = null;
  }

  /**
   * Get detection radius
   */
  getDetectionRadius(): number {
    return this.data.detectionRadius;
  }

  /**
   * Get flash duration
   */
  getFlashDuration(): number {
    return this.data.flashDuration;
  }
}

/**
 * Factory function to create creature instances
 */
export function createCreature(
  type: CreatureType,
  id: string,
  gridPosition: Position,
  patrolPath?: Position[],
  cellSize: number = VISUAL.CELL_SIZE
): Creature {
  switch (type) {
    case CreatureType.CHASER:
      return new Chaser(id, gridPosition, cellSize);

    case CreatureType.FOG_DEMON:
      return new FogDemon(id, gridPosition, cellSize);

    case CreatureType.BLOCKER:
      return new Blocker(id, gridPosition, cellSize);

    case CreatureType.FLASHER:
      if (!patrolPath || patrolPath.length === 0) {
        throw new Error('Flasher requires a patrol path');
      }
      return new Flasher(id, gridPosition, patrolPath, cellSize);

    default:
      throw new Error(`Unknown creature type: ${type}`);
  }
}
