/**
 * Type Definitions for Maze Generator
 */

/**
 * Position in the maze grid
 */
export interface Position {
  x: number;
  y: number;
}

/**
 * Cell walls (true = wall exists, false = passage)
 */
export interface CellWalls {
  top: boolean;
  bottom: boolean;
  left: boolean;
  right: boolean;
}

/**
 * Cell in the maze grid
 */
export interface Cell {
  walls: CellWalls;
  visited: boolean;
}

/**
 * 2D grid of cells
 */
export type Grid = Cell[][];

/**
 * Difficulty levels
 */
export enum Difficulty {
  Easy = 'easy',
  Medium = 'medium',
  Hard = 'hard',
  Expert = 'expert',
  Insane = 'insane'
}

/**
 * Configuration for each difficulty level
 */
export interface DifficultyConfig {
  gridWidth: number;
  gridHeight: number;
  deadEndRemovalRatio: number; // 0-1, percentage of dead ends to remove
  loopCount: number; // Number of additional loops to add
  minSolutionLength: number;
  maxSolutionLength: number;
}

/**
 * Edge type for racing mode start position
 */
export type StartEdge = 'left' | 'top' | 'right' | 'bottom';

/**
 * Maze generation options
 */
export interface MazeOptions {
  difficulty?: Difficulty;
  seed?: number;
  gridWidth?: number;
  gridHeight?: number;
  customConfig?: Partial<DifficultyConfig>;
  racingMode?: boolean; // Enable same-start racing mode
  startEdge?: StartEdge; // Edge for racing mode start (default: random)
}

/**
 * Maze metrics for analysis
 */
export interface MazeMetrics {
  generationTime: number; // milliseconds
  solutionLength: number;
  deadEndCount: number;
  junctionCount: number;
  deadEndRatio: number;
  junctionRatio: number;
  averageWallCount: number;
  pathComplexity: number;
}

/**
 * Generated maze data
 */
export interface MazeData {
  grid: Grid;
  width: number;
  height: number;
  start: Position;
  goal: Position;
  solutionPath: Position[];
  metrics: MazeMetrics;
  seed: number;
}

/**
 * Direction constants
 */
export enum Direction {
  Top = 'top',
  Bottom = 'bottom',
  Left = 'left',
  Right = 'right'
}

/**
 * Creature System Types
 */

/**
 * Creature type enum
 */
export enum CreatureType {
  CHASER = 'chaser',
  FOG_DEMON = 'fog_demon',
  BLOCKER = 'blocker',
  FLASHER = 'flasher'
}

/**
 * Creature state enum
 */
export enum CreatureState {
  IDLE = 'idle',
  ACTIVE = 'active',
  TRIGGERED = 'triggered',
  COOLDOWN = 'cooldown'
}

/**
 * Player effect types
 */
export enum PlayerEffectType {
  STUN = 'stun',
  FOG = 'fog',
  FLASH = 'flash',
  BOUNCE = 'bounce'
}

/**
 * Player effect interface
 */
export interface PlayerEffect {
  type: PlayerEffectType;
  duration: number; // milliseconds
  radius?: number; // For fog effect (cells)
}

/**
 * Base creature interface
 */
export interface CreatureData {
  id: string;
  type: CreatureType;
  gridPosition: Position; // Position in grid coordinates
  worldPosition: Position; // Position in world/pixel coordinates
  state: CreatureState;
  lastUpdateTime: number;
  facing: number; // Direction in degrees (for Chaser)
}

/**
 * Chaser-specific data
 */
export interface ChaserData extends CreatureData {
  type: CreatureType.CHASER;
  targetPlayerIndex: number | null;
  path: Position[]; // Current pathfinding path
  pathUpdateCounter: number; // Frames since last path update
  visionRange: number;
  visionAngle: number; // FOV in degrees
  speed: number; // cells per second
}

/**
 * Fog Demon-specific data
 */
export interface FogDemonData extends CreatureData {
  type: CreatureType.FOG_DEMON;
  detectionRadius: number; // cells
  cooldownEndTime: number;
  effectDuration: number; // milliseconds
  effectRadius: number; // cells
}

/**
 * Blocker-specific data
 */
export interface BlockerData extends CreatureData {
  type: CreatureType.BLOCKER;
  blocked: boolean; // Arms extended or not
  cycleStartTime: number;
  blockDuration: number; // milliseconds
  openDuration: number; // milliseconds
}

/**
 * Flasher-specific data
 */
export interface FlasherData extends CreatureData {
  type: CreatureType.FLASHER;
  patrolPath: Position[]; // Waypoints
  currentWaypointIndex: number;
  detectionRadius: number; // cells
  warningStartTime: number | null; // When warning animation started
  warningDuration: number; // milliseconds
  flashDuration: number; // milliseconds
  cooldownEndTime: number;
  speed: number; // cells per second
}

/**
 * Union type for all creature data
 */
export type AnyCreatureData = ChaserData | FogDemonData | BlockerData | FlasherData;

/**
 * Collision event types
 */
export interface CollisionEvent {
  type: 'creature_collision' | 'shield_block';
  creatureId: string;
  creatureType: CreatureType;
  playerIndex: number;
  effect?: PlayerEffect;
}

/**
 * Creature spawn configuration for difficulty levels
 */
export interface CreatureSpawnConfig {
  total: number;
  types: Array<{ type: CreatureType; count: number }>;
}

/**
 * Spawn placement types
 */
export enum PlacementType {
  JUNCTION = 'junction',      // 3+ exits
  DEAD_END = 'dead_end',      // 1 exit
  CORRIDOR = 'corridor',       // 1-cell wide corridor
  MAIN_PATH = 'main_path'     // Along solution path
}

/**
 * Key & Gate System Types
 */

/**
 * Player inventory for keys
 */
export interface PlayerInventory {
  playerId: 1 | 2;
  keys: {
    standard: number;
    sequenceA: number;
    sequenceB: number;
  };
  gatesUnlocked: string[]; // Gate IDs
}

/**
 * Key & Gate system state
 */
export interface KeyGateState {
  enabled: boolean;
  player1Inventory: PlayerInventory;
  player2Inventory: PlayerInventory;
  gates: any[]; // AnyGateData[] - using any to avoid circular dependency
  keys: any[]; // KeyData[] - using any to avoid circular dependency
}

/**
 * Gate placement configuration
 */
export interface GatePlacementConfig {
  gateCount: number;
  types: Array<{
    type: 'simple' | 'double_lock' | 'sequence';
    count: number;
  }>;
}

/**
 * Item System Types
 */

/**
 * Item spawn in the world
 */
export interface ItemSpawn {
  id: string;
  position: Position; // Grid position
  worldPosition: Position; // Pixel position
  itemType: string; // ItemType from Item.ts
  rarity: string; // ItemRarity from Item.ts
  isActive: boolean; // False after collection
  mysteryBox: boolean; // True if random item on pickup
}

/**
 * Player inventory for items (separate from key inventory)
 */
export interface PlayerItemInventory {
  items: (any | null)[]; // Array of Item instances, 3 slots
  activeItemIndex: number | null; // Currently selected slot
  lastUsedTime: number; // Timestamp for cooldown tracking
}

/**
 * Active item effect
 */
export interface ItemActiveEffect {
  id: string;
  type: string;
  playerIndex: 0 | 1;
  duration: number;
  remainingTime: number;
  startTime: number;

  // Effect-specific data
  wallPosition?: Position;
  controlRotation?: number;
  shieldCharges?: number;
  speedMultiplier?: number;
  creatureId?: string;

  // Callbacks
  onCollision?: (creatureId: string) => boolean;
  onExpire?: () => void;
  onUpdate?: (deltaTime: number) => void;
}

/**
 * Temporary wall from Wall Trap item
 */
export interface TemporaryWall {
  position: Position;
  expiresAt: number;
  creatorPlayerIndex: 0 | 1;
}

/**
 * Item spawn configuration by difficulty
 */
export interface ItemSpawnConfig {
  rate: 'low' | 'medium' | 'high';
  count: number; // Total items to spawn
  maxActive: number; // Max active at once
}

/**
 * Item System State
 */
export interface ItemSystemState {
  enabled: boolean;
  itemSpawns: ItemSpawn[];
  player1Inventory: PlayerItemInventory;
  player2Inventory: PlayerItemInventory;
  activeEffects: ItemActiveEffect[];
  temporaryWalls: TemporaryWall[];
}
