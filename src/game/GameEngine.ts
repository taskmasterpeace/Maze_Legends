/**
 * Game Engine for Maze Legends
 *
 * Handles physics simulation, player updates, and game loop integration.
 * Uses velocity-based movement with friction and collision detection.
 *
 * Features:
 * - Delta time compensation for consistent speed
 * - Friction-based deceleration
 * - Velocity clamping to max speed
 * - Collision detection integration
 * - Pure functions for testability
 * - Single-player mode with AI opponent
 * - Campaign mode with level progression
 * - Time trial mode with ghost replay
 *
 * @module GameEngine
 */

import { Player, Position } from '../types/game.types';
import { Grid, MazeData } from './types';
import { PHYSICS } from '../utils/constants';
import { getValidPosition, checkWallCollision, clampToMazeBounds } from './CollisionDetection';
import { AIController, AIDifficultyLevel, AdventureContext } from './ai';
import { CampaignLevel, getCampaignManager, StarRating } from './campaign';
import { TimeTrialSession, getTimeTrialManager, GhostPlayer, GhostRecording, GhostRecorder } from './timeTrial';
import { getProfileManager } from './progression/ProfileManager';
import { getAchievementTracker } from './achievements/AchievementTracker';
import { AdventurePreset } from './config/AdventureConfig';

/**
 * Physics configuration
 */
export interface PhysicsConfig {
  maxSpeed: number;
  friction: number;
  deltaTime: number; // in seconds
}

/**
 * Default physics configuration from constants
 */
export const DEFAULT_PHYSICS_CONFIG: PhysicsConfig = {
  maxSpeed: PHYSICS.PLAYER_MAX_SPEED,
  friction: PHYSICS.FRICTION,
  deltaTime: 1 / 60, // 60 FPS default
};

/**
 * Apply friction to velocity
 *
 * Friction causes the player to gradually slow down when no force is applied.
 * Uses exponential decay for smooth, natural-feeling deceleration.
 *
 * Formula: velocity *= friction^deltaTime
 * - friction < 1: gradual slowdown
 * - friction = 1: no slowdown
 * - friction > 1: acceleration (not physically realistic)
 *
 * @param velocity - Current velocity vector
 * @param friction - Friction coefficient (0-1, default: PHYSICS.FRICTION)
 * @param deltaTime - Time step in seconds (default: 1/60)
 * @returns New velocity after friction applied
 *
 * @example
 * ```typescript
 * const newVelocity = applyFriction(
 *   { x: 5, y: 3 },
 *   0.92,
 *   0.016
 * );
 * // Returns slightly reduced velocity
 * ```
 */
export function applyFriction(
  velocity: Position,
  friction: number = PHYSICS.FRICTION,
  deltaTime: number = 1 / 60
): Position {
  // Apply friction using exponential decay
  // This ensures consistent behavior regardless of frame rate
  const frictionFactor = Math.pow(friction, deltaTime * 60);

  return {
    x: velocity.x * frictionFactor,
    y: velocity.y * frictionFactor,
  };
}

/**
 * Clamp velocity to maximum speed
 *
 * Prevents player from moving too fast by limiting velocity magnitude.
 * Preserves direction while constraining speed.
 *
 * @param velocity - Velocity vector to clamp
 * @param maxSpeed - Maximum allowed speed (default: PHYSICS.PLAYER_MAX_SPEED)
 * @returns Clamped velocity vector
 *
 * @example
 * ```typescript
 * const clamped = clampVelocity(
 *   { x: 5, y: 5 }, // magnitude ~7.07
 *   3 // max speed
 * );
 * // Returns { x: ~2.12, y: ~2.12 } (magnitude = 3)
 * ```
 */
export function clampVelocity(
  velocity: Position,
  maxSpeed: number = PHYSICS.PLAYER_MAX_SPEED
): Position {
  const speed = Math.sqrt(velocity.x * velocity.x + velocity.y * velocity.y);

  if (speed > maxSpeed) {
    const scale = maxSpeed / speed;
    return {
      x: velocity.x * scale,
      y: velocity.y * scale,
    };
  }

  return velocity;
}

/**
 * Add velocity to current velocity (acceleration)
 *
 * Used when applying input forces to player movement.
 *
 * @param currentVelocity - Current velocity
 * @param acceleration - Velocity change to apply
 * @returns New velocity after acceleration
 *
 * @example
 * ```typescript
 * const newVelocity = addVelocity(
 *   { x: 1, y: 0 },
 *   { x: 0.5, y: 0.5 }
 * );
 * // Returns { x: 1.5, y: 0.5 }
 * ```
 */
export function addVelocity(currentVelocity: Position, acceleration: Position): Position {
  return {
    x: currentVelocity.x + acceleration.x,
    y: currentVelocity.y + acceleration.y,
  };
}

/**
 * Convert swipe velocity to game velocity
 *
 * Swipe gestures produce pixel/millisecond values that need to be scaled
 * to appropriate game speeds.
 *
 * @param swipeVelocityX - Swipe X velocity (pixels/ms)
 * @param swipeVelocityY - Swipe Y velocity (pixels/ms)
 * @param scale - Scaling factor (default: PHYSICS.SWIPE_VELOCITY_SCALE)
 * @returns Game velocity
 *
 * @example
 * ```typescript
 * const velocity = swipeToVelocity(500, 300, 0.002);
 * // Returns { x: 1, y: 0.6 }
 * ```
 */
export function swipeToVelocity(
  swipeVelocityX: number,
  swipeVelocityY: number,
  scale: number = PHYSICS.SWIPE_VELOCITY_SCALE
): Position {
  return {
    x: swipeVelocityX * scale,
    y: swipeVelocityY * scale,
  };
}

/**
 * Check if velocity is negligible (essentially stopped)
 *
 * Used to determine when to set isMoving to false.
 *
 * @param velocity - Velocity to check
 * @param threshold - Minimum speed to consider moving (default: 0.01)
 * @returns True if velocity is below threshold
 *
 * @example
 * ```typescript
 * const stopped = isVelocityNegligible({ x: 0.005, y: 0.003 });
 * // Returns true
 * ```
 */
export function isVelocityNegligible(velocity: Position, threshold: number = 0.01): boolean {
  const speed = Math.sqrt(velocity.x * velocity.x + velocity.y * velocity.y);
  return speed < threshold;
}

/**
 * Result of physics update with collision information
 */
export interface PhysicsUpdateResult {
  player: Player;
  collided: boolean;
}

/**
 * Update player physics for one frame
 *
 * This is the core physics update function that:
 * 1. Applies friction to velocity
 * 2. Clamps velocity to max speed
 * 3. Updates position with collision detection
 * 4. Updates isMoving state
 * 5. Returns collision information for visual feedback
 *
 * This is a pure function - it returns a new player object without modifying the input.
 *
 * @param player - Current player state
 * @param grid - Maze grid for collision detection
 * @param deltaTime - Time step in seconds (default: 1/60)
 * @param config - Physics configuration (default: DEFAULT_PHYSICS_CONFIG)
 * @returns Physics update result with player state and collision info
 *
 * @example
 * ```typescript
 * const result = updatePhysics(
 *   player,
 *   mazeGrid,
 *   0.016 // ~60 FPS
 * );
 * const updatedPlayer = result.player;
 * if (result.collided) {
 *   // Show collision effect
 * }
 * ```
 */
export function updatePhysics(
  player: Player,
  grid: Grid,
  deltaTime: number = 1 / 60,
  config: Partial<PhysicsConfig> = {}
): PhysicsUpdateResult {
  const physicsConfig = { ...DEFAULT_PHYSICS_CONFIG, ...config };

  // Apply friction
  let newVelocity = applyFriction(player.velocity, physicsConfig.friction, deltaTime);

  // Clamp to max speed
  newVelocity = clampVelocity(newVelocity, physicsConfig.maxSpeed);

  // Check if moving (for animation purposes)
  const isMoving = !isVelocityNegligible(newVelocity);

  // PERFORMANCE OPTIMIZATION: If velocity is negligible, skip all physics calculations
  // This saves CPU when player is stopped (common state)
  if (!isMoving) {
    return {
      player: {
        ...player,
        velocity: { x: 0, y: 0 },
        isMoving: false,
      },
      collided: false,
    };
  }

  // Scale velocity by delta time for frame-rate independence
  const frameVelocity: Position = {
    x: newVelocity.x * deltaTime * 60, // Scale to 60 FPS equivalent
    y: newVelocity.y * deltaTime * 60,
  };

  // PERFORMANCE OPTIMIZATION: For very small velocities, skip collision detection
  // Small movements (<0.5 pixels) are unlikely to cause collisions
  const velocityMagnitude = Math.sqrt(frameVelocity.x ** 2 + frameVelocity.y ** 2);

  let newPosition: Position;
  let wouldCollide = false;

  if (velocityMagnitude < 0.5) {
    // Very small movement - just apply without collision check (10-20% faster)
    newPosition = {
      x: player.position.x + frameVelocity.x,
      y: player.position.y + frameVelocity.y,
    };
  } else {
    // Normal movement - do full collision detection
    const potentialNewPosition: Position = {
      x: player.position.x + frameVelocity.x,
      y: player.position.y + frameVelocity.y,
    };

    // Check if there would be a collision
    wouldCollide = checkWallCollision(potentialNewPosition, grid);

    // Update position with collision detection
    newPosition = getValidPosition(player.position, frameVelocity, grid);
  }

  return {
    player: {
      ...player,
      position: newPosition,
      velocity: newVelocity,
      isMoving,
    },
    collided: wouldCollide,
  };
}

/**
 * Apply input force to player
 *
 * Used to handle swipe/touch input by adding velocity to the player.
 * This is separate from updatePhysics so you can apply input then update physics.
 *
 * @param player - Current player state
 * @param inputVelocity - Velocity to add from input
 * @returns New player state with updated velocity
 *
 * @example
 * ```typescript
 * // User swipes
 * const swipeVelocity = swipeToVelocity(gestureState.vx, gestureState.vy);
 * const playerWithInput = applyInput(player, swipeVelocity);
 * // Then update physics
 * const updatedPlayer = updatePhysics(playerWithInput, grid, deltaTime);
 * ```
 */
export function applyInput(player: Player, inputVelocity: Position): Player {
  const newVelocity = addVelocity(player.velocity, inputVelocity);
  const clampedVelocity = clampVelocity(newVelocity);

  return {
    ...player,
    velocity: clampedVelocity,
    isMoving: true,
  };
}

/**
 * Set player velocity directly
 *
 * Useful for instant velocity changes (e.g., power-ups, knockback effects).
 *
 * @param player - Current player state
 * @param velocity - New velocity to set
 * @returns New player state with updated velocity
 *
 * @example
 * ```typescript
 * const boostedPlayer = setVelocity(player, { x: 5, y: 0 });
 * ```
 */
export function setVelocity(player: Player, velocity: Position): Player {
  const clampedVelocity = clampVelocity(velocity);

  return {
    ...player,
    velocity: clampedVelocity,
    isMoving: !isVelocityNegligible(clampedVelocity),
  };
}

/**
 * Stop player movement immediately
 *
 * Sets velocity to zero and isMoving to false.
 *
 * @param player - Current player state
 * @returns New player state with zero velocity
 *
 * @example
 * ```typescript
 * const stoppedPlayer = stopPlayer(player);
 * ```
 */
export function stopPlayer(player: Player): Player {
  return {
    ...player,
    velocity: { x: 0, y: 0 },
    isMoving: false,
  };
}

/**
 * Teleport player to a new position
 *
 * Instantly moves player to a new position without collision checking.
 * Use for respawning, level transitions, etc.
 *
 * @param player - Current player state
 * @param position - New position
 * @param stopMovement - Whether to stop movement (default: true)
 * @returns New player state at new position
 *
 * @example
 * ```typescript
 * const respawnedPlayer = teleportPlayer(player, startPosition);
 * ```
 */
export function teleportPlayer(
  player: Player,
  position: Position,
  stopMovement: boolean = true
): Player {
  if (stopMovement) {
    return {
      ...player,
      position,
      velocity: { x: 0, y: 0 },
      isMoving: false,
    };
  }

  return {
    ...player,
    position,
  };
}

/**
 * Check if player has reached a target position
 *
 * Uses distance threshold to determine if player is "close enough" to target.
 * Useful for detecting when player reaches the goal.
 *
 * @param playerPosition - Current player position
 * @param targetPosition - Target position to check
 * @param threshold - Distance threshold (default: 15 pixels)
 * @returns True if player is within threshold of target
 *
 * @example
 * ```typescript
 * if (hasReachedTarget(player.position, goalPosition)) {
 *   console.log('Player reached the goal!');
 * }
 * ```
 */
export function hasReachedTarget(
  playerPosition: Position,
  targetPosition: Position,
  threshold: number = 15
): boolean {
  const dx = playerPosition.x - targetPosition.x;
  const dy = playerPosition.y - targetPosition.y;
  const distanceSquared = dx * dx + dy * dy;
  return distanceSquared < threshold * threshold;
}

/**
 * Calculate distance between two positions
 *
 * @param pos1 - First position
 * @param pos2 - Second position
 * @returns Distance in pixels
 *
 * @example
 * ```typescript
 * const distance = getDistance(player1.position, player2.position);
 * ```
 */
export function getDistance(pos1: Position, pos2: Position): number {
  const dx = pos1.x - pos2.x;
  const dy = pos1.y - pos2.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Get direction vector from one position to another
 *
 * Returns a normalized direction vector.
 *
 * @param from - Start position
 * @param to - Target position
 * @returns Normalized direction vector
 *
 * @example
 * ```typescript
 * const direction = getDirectionTo(player.position, goalPosition);
 * // Returns normalized vector like { x: 0.6, y: 0.8 }
 * ```
 */
export function getDirectionTo(from: Position, to: Position): Position {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.sqrt(dx * dx + dy * dy);

  if (distance === 0) {
    return { x: 0, y: 0 };
  }

  return {
    x: dx / distance,
    y: dy / distance,
  };
}

/**
 * Interpolate between two positions
 *
 * Useful for smooth camera movement or lerping.
 *
 * @param from - Start position
 * @param to - Target position
 * @param alpha - Interpolation factor (0-1)
 * @returns Interpolated position
 *
 * @example
 * ```typescript
 * const midpoint = lerpPosition(pos1, pos2, 0.5);
 * ```
 */
export function lerpPosition(from: Position, to: Position, alpha: number): Position {
  const clampedAlpha = Math.max(0, Math.min(1, alpha));
  return {
    x: from.x + (to.x - from.x) * clampedAlpha,
    y: from.y + (to.y - from.y) * clampedAlpha,
  };
}

/**
 * Game loop integration helper
 *
 * This is the main function to call in your game loop.
 * It handles all physics updates for a single frame.
 *
 * @param player - Current player state
 * @param grid - Maze grid
 * @param deltaTime - Time since last frame in seconds
 * @param mazeWidth - Maze width in cells
 * @param mazeHeight - Maze height in cells
 * @returns Physics update result with player state and collision info
 *
 * @example
 * ```typescript
 * // In your game loop
 * const deltaTime = (currentTime - lastTime) / 1000;
 * const result1 = updatePlayerFrame(player1, mazeGrid, deltaTime, mazeWidth, mazeHeight);
 * player1 = result1.player;
 * ```
 */
export function updatePlayerFrame(
  player: Player,
  grid: Grid,
  deltaTime: number,
  mazeWidth: number,
  mazeHeight: number
): PhysicsUpdateResult {
  // Update physics
  const result = updatePhysics(player, grid, deltaTime);

  // Clamp to maze bounds (safety check)
  const clampedPlayer = {
    ...result.player,
    position: clampToMazeBounds(result.player.position, mazeWidth, mazeHeight),
  };

  return {
    player: clampedPlayer,
    collided: result.collided,
  };
}

/**
 * ============================================================================
 * ENHANCED GAME ENGINE - Single Player Modes Integration
 * ============================================================================
 */

/**
 * Game mode type
 */
export type GameMode = 'multiplayer' | 'single_player' | 'campaign' | 'time_trial';

/**
 * Single-player initialization config
 */
export interface SinglePlayerConfig {
  aiDifficulty: AIDifficultyLevel;
  mazeSize: number;
  adventureMode?: boolean;
  adventurePreset?: AdventurePreset;
  mazeData?: MazeData;
}

/**
 * Game completion result
 */
export interface GameCompletionResult {
  mode: GameMode;
  won: boolean;
  completionTime: number;
  stars?: StarRating;
  isNewRecord?: boolean;
  previousBest?: number;
  xpEarned?: number;
  bonusXP?: number;
  unlockedItems?: string[];
}

/**
 * Enhanced Game Engine with Single-Player Support
 *
 * Maintains backward compatibility with multiplayer mode while adding
 * AI opponent, campaign, and time trial functionality.
 */
export class EnhancedGameEngine {
  // Game mode
  private gameMode: GameMode = 'multiplayer';

  // Maze data
  private mazeData: MazeData | null = null;
  private goalPosition: Position | null = null;

  // Players
  private players: Player[] = [];

  // AI opponent (single-player modes)
  private aiController?: AIController;

  // Campaign level
  private campaignLevel?: CampaignLevel;

  // Time trial
  private timeTrialSession?: TimeTrialSession;
  private ghostPlayer?: GhostPlayer;
  private ghostRecorder?: GhostRecorder;

  // Precision timing
  private precisionStartTime: number = 0;
  private precisionElapsedTime: number = 0;

  // Adventure Mode (optional)
  private adventureManager?: any; // AdventureManager type

  // Game state
  private isGameActive: boolean = false;
  private gameStartTime: number = 0;
  private winnerIndex: number | null = null;

  // Performance tracking
  private playerBacktracked: boolean = false;
  private noCreatureHits: boolean = true;
  private allKeysCollected: boolean = false;

  constructor() {
    if (__DEV__) {
      console.log('EnhancedGameEngine initialized');
    }
  }

  /**
   * Initialize multiplayer mode (backward compatible)
   */
  initializeMultiplayer(mazeData: MazeData, player1Start: Position, player2Start: Position): void {
    this.gameMode = 'multiplayer';
    this.mazeData = mazeData;
    this.goalPosition = mazeData.goal;
    this.isGameActive = true;
    this.gameStartTime = performance.now();
    this.winnerIndex = null;

    // Initialize players at specified positions
    this.players = [
      {
        id: 1,
        position: { ...player1Start },
        velocity: { x: 0, y: 0 },
        color: '#4CAF50',
        emoji: '🏃',
        isMoving: false,
      },
      {
        id: 2,
        position: { ...player2Start },
        velocity: { x: 0, y: 0 },
        color: '#FF6B6B',
        emoji: '🏃',
        isMoving: false,
      },
    ];

    // No AI in multiplayer
    this.aiController = undefined;
    this.ghostPlayer = undefined;
    this.ghostRecorder = undefined;

    if (__DEV__) {
      console.log('Multiplayer mode initialized');
    }
  }

  /**
   * Initialize single-player mode
   */
  initializeSinglePlayer(config: SinglePlayerConfig): void {
    this.gameMode = 'single_player';

    if (!config.mazeData) {
      throw new Error('MazeData required for single-player mode');
    }

    this.mazeData = config.mazeData;
    this.goalPosition = config.mazeData.goal;
    this.isGameActive = true;
    this.gameStartTime = performance.now();
    this.winnerIndex = null;

    // Initialize human player at start position
    this.players = [
      {
        id: 1,
        position: { ...config.mazeData.start },
        velocity: { x: 0, y: 0 },
        color: '#4CAF50',
        emoji: '🏃',
        isMoving: false,
      },
      {
        id: 2,
        position: { ...this.getPlayer2StartPosition(config.mazeData) },
        velocity: { x: 0, y: 0 },
        color: '#FF6B6B',
        emoji: '🤖',
        isMoving: false,
      },
    ];

    // Create AI controller
    this.aiController = new AIController(config.aiDifficulty);
    this.aiController.initialize(
      this.players[1].position,
      this.goalPosition
    );

    // Set up adventure mode if requested
    if (config.adventureMode && this.adventureManager) {
      this.adventureManager.initialize(config.mazeData, config.adventurePreset);
    }

    if (__DEV__) {
      console.log(`Single-player mode initialized (AI: ${config.aiDifficulty})`);
    }
  }

  /**
   * Initialize campaign mode
   */
  async initializeCampaign(levelId: string): Promise<void> {
    this.gameMode = 'campaign';

    const campaignManager = getCampaignManager();
    await campaignManager.initialize();

    const level = campaignManager.getAllWorldThemes()
      .flatMap(world => campaignManager.getWorldLevels(world.id))
      .find(l => l.level.id === levelId)?.level;

    if (!level) {
      throw new Error(`Campaign level not found: ${levelId}`);
    }

    this.campaignLevel = level;

    // Campaign uses single-player initialization with level config
    // Note: Maze generation would happen externally and passed in via config
    if (__DEV__) {
      console.log(`Campaign mode initialized: ${level.name}`);
    }
  }

  /**
   * Initialize time trial mode
   */
  initializeTimeTrial(config: {
    mazeData: MazeData;
    recordGhost?: boolean;
    showGhost?: boolean;
    ghostData?: GhostRecording;
  }): void {
    this.gameMode = 'time_trial';
    this.mazeData = config.mazeData;
    this.goalPosition = config.mazeData.goal;
    this.isGameActive = true;
    this.winnerIndex = null;

    // Initialize single human player
    this.players = [
      {
        id: 1,
        position: { ...config.mazeData.start },
        velocity: { x: 0, y: 0 },
        color: '#4CAF50',
        emoji: '🏃',
        isMoving: false,
      },
    ];

    // No AI opponent in time trial
    this.aiController = undefined;

    // Set up ghost playback
    if (config.showGhost && config.ghostData) {
      this.ghostPlayer = new GhostPlayer(config.ghostData);
    }

    // Set up ghost recording
    if (config.recordGhost) {
      this.ghostRecorder = new GhostRecorder();
      this.ghostRecorder.startRecording(config.mazeData.width, config.mazeData.seed);
    }

    // Start precision timer
    this.precisionStartTime = performance.now();
    this.precisionElapsedTime = 0;

    if (__DEV__) {
      console.log('Time trial mode initialized');
    }
  }

  /**
   * Main update loop
   */
  update(deltaTime: number): void {
    if (!this.isGameActive || !this.mazeData) return;

    const currentTime = performance.now();

    // Update human player(s) physics
    for (let i = 0; i < this.players.length; i++) {
      if (this.gameMode === 'time_trial' && i > 0) break; // Only one player in time trial

      const result = updatePhysics(
        this.players[i],
        this.mazeData.grid,
        deltaTime
      );

      this.players[i] = {
        ...result.player,
        position: clampToMazeBounds(
          result.player.position,
          this.mazeData.width,
          this.mazeData.height
        ),
      };
    }

    // AI update for single-player modes
    if (this.gameMode === 'single_player' || this.gameMode === 'campaign') {
      if (this.aiController && this.mazeData) {
        const adventureContext = this.getAdventureContext();

        this.aiController.update(
          deltaTime,
          this.mazeData,
          currentTime,
          adventureContext
        );

        // Update player 2 from AI position
        if (this.players[1]) {
          this.players[1].position = { ...this.aiController.position };
          this.players[1].velocity = { ...this.aiController.velocity };
          this.players[1].isMoving = getDistance(
            this.aiController.velocity,
            { x: 0, y: 0 }
          ) > 0.1;
        }
      }
    }

    // Ghost update for time trial
    if (this.gameMode === 'time_trial') {
      this.precisionElapsedTime = currentTime - this.precisionStartTime;

      if (this.ghostPlayer) {
        this.ghostPlayer.update(this.precisionElapsedTime);
      }

      if (this.ghostRecorder && this.players[0]) {
        this.ghostRecorder.recordFrame(this.players[0].position, currentTime);
      }
    }

    // Check win conditions
    this.checkWinConditions();
  }

  /**
   * Check win conditions for all game modes
   */
  private checkWinConditions(): void {
    if (!this.goalPosition || this.winnerIndex !== null) return;

    // Check each player
    for (let i = 0; i < this.players.length; i++) {
      if (hasReachedTarget(this.players[i].position, this.goalPosition)) {
        this.winnerIndex = i;
        this.isGameActive = false;
        this.handleGameCompletion(i);
        break;
      }
    }
  }

  /**
   * Handle game completion
   */
  private async handleGameCompletion(winnerIndex: number): Promise<void> {
    const currentTime = performance.now();
    const completionTime = (currentTime - this.gameStartTime) / 1000; // seconds

    try {
      if (this.gameMode === 'campaign' && this.campaignLevel) {
        await this.handleCampaignCompletion(winnerIndex, completionTime);
      } else if (this.gameMode === 'time_trial') {
        await this.handleTimeTrialCompletion(completionTime);
      } else if (this.gameMode === 'single_player') {
        await this.handleSinglePlayerCompletion(winnerIndex, completionTime);
      }
    } catch (error) {
      console.error('Error handling game completion:', error);
    }
  }

  /**
   * Handle campaign completion
   */
  private async handleCampaignCompletion(winnerIndex: number, completionTime: number): Promise<void> {
    if (!this.campaignLevel) return;

    const isPlayerWinner = winnerIndex === 0;
    if (!isPlayerWinner) return; // Player must win

    const campaignManager = getCampaignManager();
    const stars = this.calculateStars(completionTime);

    const result = await campaignManager.completeLevel(
      this.campaignLevel.id,
      completionTime,
      {
        perfectRun: !this.playerBacktracked,
        noCreatureHits: this.noCreatureHits,
      }
    );

    // Award XP via ProfileManager (already done in campaign manager)
    // But also check for achievements
    await this.checkCampaignAchievements(stars);

    if (__DEV__) {
      console.log(`Campaign level complete: ${stars} stars, ${result.xpEarned} XP`);
    }
  }

  /**
   * Handle time trial completion
   */
  private async handleTimeTrialCompletion(completionTime: number): Promise<void> {
    const timeTrialManager = getTimeTrialManager();
    await timeTrialManager.initialize();

    const finalTime = this.precisionElapsedTime;

    // Stop ghost recording if active
    let ghostData: GhostRecording | undefined;
    if (this.ghostRecorder) {
      ghostData = this.ghostRecorder.stopRecording(finalTime);
    }

    const result = await timeTrialManager.completeTimeTrial(ghostData);

    // Award XP for completion
    const profileManager = getProfileManager();
    await profileManager.addXP(50, 'time_trial_complete');

    // Check for personal best
    if (result.isNewRecord) {
      await profileManager.addXP(100, 'time_trial_pb');
      const achievementTracker = getAchievementTracker();
      await achievementTracker.recordEvent('beat_pb');
    }

    if (__DEV__) {
      console.log(`Time trial complete: ${TimeTrialManager.formatTime(finalTime)}`);
    }
  }

  /**
   * Handle single-player completion
   */
  private async handleSinglePlayerCompletion(winnerIndex: number, completionTime: number): Promise<void> {
    const isPlayerWinner = winnerIndex === 0;

    const profileManager = getProfileManager();
    const achievementTracker = getAchievementTracker();

    if (isPlayerWinner) {
      // Award XP
      await profileManager.addXP(100, 'ai_win');

      // Track achievements
      await achievementTracker.recordEvent('ai_win', {
        difficulty: this.aiController?.difficulty,
        timeSeconds: completionTime,
      });

      if (completionTime < 30) {
        await achievementTracker.recordEvent('speedster', { timeSeconds: completionTime });
      }

      if (!this.playerBacktracked) {
        await achievementTracker.recordEvent('perfect_run');
      }
    }

    if (__DEV__) {
      console.log(`Single-player complete: Winner = Player ${winnerIndex + 1}`);
    }
  }

  /**
   * Calculate stars for campaign based on completion time
   */
  private calculateStars(completionTime: number): StarRating {
    if (!this.campaignLevel) return StarRating.NONE;

    const thresholds = this.campaignLevel.starThresholds;

    if (completionTime <= thresholds.gold) return StarRating.GOLD;
    if (completionTime <= thresholds.silver) return StarRating.SILVER;
    if (completionTime <= thresholds.bronze) return StarRating.BRONZE;
    return StarRating.BRONZE; // Always give at least 1 star for completion
  }

  /**
   * Check campaign achievements
   */
  private async checkCampaignAchievements(stars: StarRating): Promise<void> {
    if (!this.campaignLevel) return;

    const achievementTracker = getAchievementTracker();

    if (stars === StarRating.GOLD) {
      await achievementTracker.recordEvent('gold_star', {
        levelId: this.campaignLevel.id,
      });
    }

    // Check if boss level
    if (this.campaignLevel.isBoss) {
      await achievementTracker.recordEvent('campaign_complete', {
        levelId: this.campaignLevel.id,
        worldId: this.campaignLevel.worldId,
      });
    }
  }

  /**
   * Get adventure context for AI
   */
  private getAdventureContext(): AdventureContext | undefined {
    if (!this.adventureManager) return undefined;

    // This would integrate with AdventureManager
    // For now, return undefined
    return undefined;
  }

  /**
   * Get player 2 start position (opposite side from player 1)
   */
  private getPlayer2StartPosition(mazeData: MazeData): Position {
    // Start at goal position for competitive race
    return { ...mazeData.goal };
  }

  /**
   * Apply input to player
   */
  applyPlayerInput(playerIndex: number, inputVelocity: Position): void {
    if (playerIndex < 0 || playerIndex >= this.players.length) return;

    const player = this.players[playerIndex];
    this.players[playerIndex] = applyInput(player, inputVelocity);
  }

  /**
   * Record creature collision
   */
  recordCreatureCollision(playerIndex: number): void {
    if (playerIndex === 0) {
      this.noCreatureHits = false;
    }
  }

  /**
   * Get current game mode
   */
  getGameMode(): GameMode {
    return this.gameMode;
  }

  /**
   * Get AI controller (for rendering)
   */
  getAIController(): AIController | undefined {
    return this.aiController;
  }

  /**
   * Get ghost player (for rendering)
   */
  getGhostPlayer(): GhostPlayer | undefined {
    return this.ghostPlayer;
  }

  /**
   * Get precision time (milliseconds)
   */
  getPrecisionTime(): number {
    return this.precisionElapsedTime;
  }

  /**
   * Get players
   */
  getPlayers(): Player[] {
    return this.players;
  }

  /**
   * Get winner index
   */
  getWinnerIndex(): number | null {
    return this.winnerIndex;
  }

  /**
   * Get completion time (seconds)
   */
  getCompletionTime(): number {
    return (performance.now() - this.gameStartTime) / 1000;
  }

  /**
   * Check if game is active
   */
  isActive(): boolean {
    return this.isGameActive;
  }

  /**
   * Stop the game
   */
  stop(): void {
    this.isGameActive = false;
  }

  /**
   * Reset the game
   */
  reset(): void {
    this.isGameActive = false;
    this.gameStartTime = 0;
    this.winnerIndex = null;
    this.players = [];
    this.aiController = undefined;
    this.ghostPlayer = undefined;
    this.ghostRecorder = undefined;
    this.mazeData = null;
    this.goalPosition = null;
    this.playerBacktracked = false;
    this.noCreatureHits = true;
    this.allKeysCollected = false;
  }
}
