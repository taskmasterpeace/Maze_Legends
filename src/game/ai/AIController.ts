/**
 * AI Controller for Maze Legends Single-Player Mode
 *
 * Main AI player class that controls movement, decision-making,
 * and Adventure Mode interactions.
 *
 * Features:
 * - Difficulty-based movement and decisions
 * - Personality-driven behavior
 * - Adventure Mode support (creatures, gates, items)
 * - Human-like movement patterns
 * - Performance optimized (<2ms per frame)
 *
 * @module AIController
 */

import { Position, Grid } from '../types';
import { Player } from '../../types/game.types';
import { MazeData } from '../types';
import {
  AIDifficultyLevel,
  DifficultyConfig,
  getDifficultyConfig,
  getRandomBotName,
  calculateEffectiveSpeed,
  BotName
} from './AIDifficulty';
import {
  PersonalityType,
  PersonalityConfig,
  getPersonalityConfig,
  getRandomPersonality,
  shouldUseItem,
  getSafeCreatureDistance,
  getSpeedAdjustment
} from './AIPersonality';
import { AIPathfinder, isAtIntersection, Waypoint } from './AIPathfinding';
import { getDistance, getDirectionTo } from '../GameEngine';
import { PHYSICS, VISUAL } from '../../utils/constants';

/**
 * AI state
 */
interface AIState {
  currentWaypoint: Waypoint | null;
  lastDecisionTime: number;
  isOvershootingTurn: boolean;
  overshootTarget: Position | null;
  correctionStartTime: number;
  targetSpeed: number;
  currentSpeed: number;
}

/**
 * Adventure Mode context for AI decisions
 */
export interface AdventureContext {
  creatures: Array<{ position: Position; type: string }>;
  gates: Array<{ position: Position; isBlocked: boolean }>;
  keys: Array<{ position: Position; type: string; collected: boolean }>;
  items: Array<{ position: Position; type: string; collected: boolean }>;
  playerInventory: {
    keys: { standard: number; sequenceA: number; sequenceB: number };
    items: any[];
  };
}

/**
 * AI Controller
 */
export class AIController {
  // Identity
  public readonly id: string;
  public readonly name: string;
  public readonly emoji: string;

  // Configuration
  private difficulty: DifficultyConfig;
  private personality: PersonalityConfig;
  private cellSize: number;

  // Components
  private pathfinder: AIPathfinder;

  // State
  public position: Position;
  public velocity: Position;
  private state: AIState;

  // Path
  private currentPath: Position[] | null = null;
  private goalPosition: Position | null = null;

  // Performance tracking
  private updateTimeMs: number = 0;

  constructor(
    difficultyLevel: AIDifficultyLevel,
    personalityType?: PersonalityType,
    cellSize: number = VISUAL.CELL_SIZE
  ) {
    // Generate bot identity
    const botName = getRandomBotName(difficultyLevel);
    this.id = `ai-${Date.now()}`;
    this.name = botName.name;
    this.emoji = botName.emoji;

    // Configuration
    this.difficulty = getDifficultyConfig(difficultyLevel);
    this.personality = getPersonalityConfig(
      personalityType || getRandomPersonality()
    );
    this.cellSize = cellSize;

    // Initialize pathfinder
    this.pathfinder = new AIPathfinder(this.difficulty, this.personality, cellSize);

    // Initialize position and velocity
    this.position = { x: 0, y: 0 };
    this.velocity = { x: 0, y: 0 };

    // Initialize state
    this.state = {
      currentWaypoint: null,
      lastDecisionTime: 0,
      isOvershootingTurn: false,
      overshootTarget: null,
      correctionStartTime: 0,
      targetSpeed: PHYSICS.PLAYER_MAX_SPEED * this.difficulty.speedMultiplier,
      currentSpeed: 0
    };

    // AI Created
  }

  /**
   * Initialize AI for a new game
   */
  initialize(startPosition: Position, goalPosition: Position): void {
    this.position = { ...startPosition };
    this.goalPosition = goalPosition;
    this.velocity = { x: 0, y: 0 };

    // Reset state
    this.state = {
      currentWaypoint: null,
      lastDecisionTime: 0,
      isOvershootingTurn: false,
      overshootTarget: null,
      correctionStartTime: 0,
      targetSpeed: PHYSICS.PLAYER_MAX_SPEED * this.difficulty.speedMultiplier,
      currentSpeed: 0
    };

    this.currentPath = null;
    this.pathfinder.clearCache();
  }

  /**
   * Main update loop
   *
   * PERFORMANCE TARGET: <2ms per frame
   */
  update(
    deltaTime: number,
    mazeData: MazeData,
    currentTime: number,
    adventureContext?: AdventureContext
  ): void {
    const startTime = performance.now();

    // Early exit if no goal
    if (!this.goalPosition) {
      this.updateTimeMs = performance.now() - startTime;
      return;
    }

    // Check if we need to make a decision (based on reaction delay)
    const timeSinceLastDecision = currentTime - this.state.lastDecisionTime;
    const shouldMakeDecision = timeSinceLastDecision >= this.difficulty.reactionDelay;

    if (shouldMakeDecision) {
      this.makeDecision(mazeData, currentTime, adventureContext);
      this.state.lastDecisionTime = currentTime;
    }

    // Update movement
    this.updateMovement(deltaTime, mazeData, currentTime, adventureContext);

    this.updateTimeMs = performance.now() - startTime;
  }

  /**
   * Make AI decision (pathfinding, item usage, etc.)
   */
  private makeDecision(
    mazeData: MazeData,
    currentTime: number,
    adventureContext?: AdventureContext
  ): void {
    // PERFORMANCE: Only recalculate path if needed
    if (!this.currentPath || this.shouldRecalculatePath(adventureContext)) {
      this.calculatePath(mazeData, adventureContext);
    }

    // Get next waypoint
    if (this.currentPath && this.currentPath.length > 0) {
      const gridPos = this.worldToGrid(this.position);
      this.state.currentWaypoint = this.pathfinder.getNextWaypoint(gridPos, this.currentPath);
    }

    // Adventure Mode decisions
    if (adventureContext) {
      this.makeAdventureModeDecisions(adventureContext, currentTime);
    }
  }

  /**
   * Calculate path to goal
   */
  private calculatePath(mazeData: MazeData, adventureContext?: AdventureContext): void {
    const gridPos = this.worldToGrid(this.position);
    const goalGridPos = this.worldToGrid(this.goalPosition!);

    // Gather obstacles for pathfinding
    const obstacles = {
      avoidCreatures: adventureContext?.creatures.map(c => this.worldToGrid(c.position)),
      avoidGates: adventureContext?.gates
        .filter(g => g.isBlocked)
        .map(g => this.worldToGrid(g.position)),
      preferSafety: !this.personality.prefersShortestPath
    };

    this.currentPath = this.pathfinder.findPathToGoal(
      mazeData.grid,
      gridPos,
      goalGridPos,
      mazeData.width,
      mazeData.height,
      obstacles
    );
  }

  /**
   * Check if path should be recalculated
   */
  private shouldRecalculatePath(adventureContext?: AdventureContext): boolean {
    // Recalculate if creatures moved significantly
    if (adventureContext?.creatures && adventureContext.creatures.length > 0) {
      // Check if any creature is near our path
      const safeDistance = getSafeCreatureDistance(this.personality);

      for (const creature of adventureContext.creatures) {
        if (this.currentPath) {
          for (const waypoint of this.currentPath) {
            const worldWaypoint = this.gridToWorld(waypoint);
            const distance = getDistance(worldWaypoint, creature.position);

            if (distance < safeDistance * this.cellSize) {
              return true;  // Creature too close, recalculate
            }
          }
        }
      }
    }

    return false;
  }

  /**
   * Update movement based on current waypoint
   */
  private updateMovement(
    deltaTime: number,
    mazeData: MazeData,
    currentTime: number,
    adventureContext?: AdventureContext
  ): void {
    // No waypoint = stop
    if (!this.state.currentWaypoint) {
      this.velocity = { x: 0, y: 0 };
      this.state.currentSpeed = 0;
      return;
    }

    // Calculate desired direction
    const targetPos = this.state.currentWaypoint.worldPosition;
    const direction = getDirectionTo(this.position, targetPos);

    // Calculate speed adjustments
    const baseSpeed = this.state.targetSpeed;
    const gridPos = this.worldToGrid(this.position);
    const atIntersection = isAtIntersection(
      this.position,
      mazeData.grid,
      mazeData.width,
      mazeData.height
    );

    // Check proximity to creatures
    const nearCreature = this.isNearCreature(adventureContext);

    // Calculate effective speed
    let effectiveSpeed = calculateEffectiveSpeed(
      this.difficulty,
      baseSpeed,
      atIntersection,
      nearCreature
    );

    // Apply personality-based speed adjustments
    const situation = this.determineSituation(adventureContext);
    effectiveSpeed *= getSpeedAdjustment(this.personality, situation);

    // Smooth speed changes
    this.state.currentSpeed = this.lerp(
      this.state.currentSpeed,
      effectiveSpeed,
      0.1  // Smoothing factor
    );

    // Apply velocity
    this.velocity = {
      x: direction.x * this.state.currentSpeed,
      y: direction.y * this.state.currentSpeed
    };

    // Update position
    this.position = {
      x: this.position.x + this.velocity.x * deltaTime,
      y: this.position.y + this.velocity.y * deltaTime
    };

    // Handle overshooting (human-like behavior)
    if (atIntersection && !this.state.isOvershootingTurn) {
      const overshoot = this.pathfinder.calculateOvershoot(
        this.position,
        targetPos,
        this.velocity
      );

      if (overshoot) {
        this.state.isOvershootingTurn = true;
        this.state.overshootTarget = overshoot;
        this.state.correctionStartTime = currentTime;
      }
    }

    // Handle overshoot correction
    if (this.state.isOvershootingTurn && this.state.overshootTarget) {
      const timeSinceOvershoot = currentTime - this.state.correctionStartTime;

      if (timeSinceOvershoot > this.difficulty.correctionDelay) {
        // Start correcting
        const correction = this.pathfinder.getCorrectionVector(
          this.position,
          targetPos
        );

        this.velocity.x += correction.x;
        this.velocity.y += correction.y;

        // Stop overshooting when close enough
        const distanceToTarget = getDistance(this.position, targetPos);
        if (distanceToTarget < this.cellSize * 0.5) {
          this.state.isOvershootingTurn = false;
          this.state.overshootTarget = null;
        }
      }
    }
  }

  /**
   * Make Adventure Mode decisions (item usage, key collection, etc.)
   */
  private makeAdventureModeDecisions(
    adventureContext: AdventureContext,
    currentTime: number
  ): void {
    // Check for nearby keys
    this.considerKeyCollection(adventureContext);

    // Check for items to use
    this.considerItemUsage(adventureContext);
  }

  /**
   * Consider collecting nearby keys
   */
  private considerKeyCollection(adventureContext: AdventureContext): void {
    const nearbyKeys = adventureContext.keys.filter(key => {
      if (key.collected) return false;

      const distance = getDistance(this.position, key.position);
      return distance < this.cellSize * 3;  // Within 3 cells
    });

    // If keys nearby and gates ahead, prioritize key collection
    if (nearbyKeys.length > 0 && adventureContext.gates.some(g => g.isBlocked)) {
      // Recalculate path to go through nearest key
      const nearestKey = nearbyKeys[0];
      // TODO: Modify path to collect key (multi-waypoint pathfinding)
    }
  }

  /**
   * Consider using items
   */
  private considerItemUsage(adventureContext: AdventureContext): void {
    const inventory = adventureContext.playerInventory.items;

    for (const item of inventory) {
      if (!item) continue;

      // Determine item situation
      const situation = this.getItemSituation(item, adventureContext);

      // Check if we should use this item
      if (shouldUseItem(this.personality, item.type, situation)) {
        // Use item based on difficulty accuracy
        if (Math.random() < this.difficulty.itemUseAccuracy) {
          // TODO: Trigger item usage
        }
      }
    }
  }

  /**
   * Get item situation (offensive/defensive/utility)
   */
  private getItemSituation(item: any, adventureContext: AdventureContext): 'offensive' | 'defensive' | 'utility' {
    const offensiveItems = ['Opponent Stun', 'Control Reversal', 'Wall Trap', 'Teleport Swap'];
    const defensiveItems = ['Shield', 'Ghost Mode', 'Speed Boost'];

    if (offensiveItems.includes(item.type)) {
      return 'offensive';
    } else if (defensiveItems.includes(item.type)) {
      return 'defensive';
    }

    return 'utility';
  }

  /**
   * Check if AI is near a creature
   */
  private isNearCreature(adventureContext?: AdventureContext): boolean {
    if (!adventureContext?.creatures) return false;

    const safeDistance = getSafeCreatureDistance(this.personality) * this.cellSize;

    for (const creature of adventureContext.creatures) {
      const distance = getDistance(this.position, creature.position);
      if (distance < safeDistance) {
        return true;
      }
    }

    return false;
  }

  /**
   * Determine current situation for personality adjustments
   */
  private determineSituation(adventureContext?: AdventureContext): 'normal' | 'near_creature' | 'near_opponent' | 'near_goal' {
    if (this.isNearCreature(adventureContext)) {
      return 'near_creature';
    }

    // Check if near goal
    if (this.goalPosition) {
      const distanceToGoal = getDistance(this.position, this.goalPosition);
      if (distanceToGoal < this.cellSize * 5) {
        return 'near_goal';
      }
    }

    return 'normal';
  }

  /**
   * Convert world position to grid position
   */
  private worldToGrid(worldPos: Position): Position {
    return {
      x: Math.floor(worldPos.x / this.cellSize),
      y: Math.floor(worldPos.y / this.cellSize)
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
   * Linear interpolation
   */
  private lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
  }

  /**
   * Check if AI has reached goal
   */
  hasReachedGoal(): boolean {
    if (!this.goalPosition) return false;

    const distance = getDistance(this.position, this.goalPosition);
    return distance < this.cellSize * 0.5;
  }

  /**
   * Get player object for rendering
   */
  toPlayer(): Player {
    return {
      id: 2,
      position: this.position,
      velocity: this.velocity,
      color: '#FF6B6B',  // AI player color
      emoji: this.emoji,
      isMoving: this.state.currentSpeed > 0.1
    };
  }

  /**
   * Get performance metrics
   */
  getPerformanceMetrics(): {
    updateTimeMs: number;
    pathLength: number | null;
    speed: number;
  } {
    return {
      updateTimeMs: this.updateTimeMs,
      pathLength: this.currentPath?.length || null,
      speed: this.state.currentSpeed
    };
  }

  /**
   * Update difficulty (for adaptive AI)
   */
  updateDifficulty(newDifficulty: DifficultyConfig): void {
    this.difficulty = newDifficulty;
    this.pathfinder.updateDifficulty(newDifficulty);
    this.state.targetSpeed = PHYSICS.PLAYER_MAX_SPEED * newDifficulty.speedMultiplier;
  }

  /**
   * Update personality
   */
  updatePersonality(newPersonality: PersonalityConfig): void {
    this.personality = newPersonality;
    this.pathfinder.updatePersonality(newPersonality);
  }

  /**
   * Reset AI state
   */
  reset(): void {
    this.velocity = { x: 0, y: 0 };
    this.state.currentSpeed = 0;
    this.state.currentWaypoint = null;
    this.state.isOvershootingTurn = false;
    this.state.overshootTarget = null;
    this.currentPath = null;
    this.pathfinder.clearCache();
  }

  /**
   * Dispose AI (cleanup)
   */
  dispose(): void {
    this.reset();
    this.pathfinder.clearCache();
  }
}
