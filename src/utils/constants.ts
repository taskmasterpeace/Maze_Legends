/**
 * Game constants
 */

// Available emojis for players
export const AVAILABLE_EMOJIS = ['🐱', '🐶', '🦁', '🐼', '🦊', '🐻', '🐷', '🐸'];

// Color System
export const COLORS = {
  // Primary Brand Colors
  PRIMARY: {
    ELECTRIC_BLUE: '#00B4D8',
    SKY_BLUE: '#48CAE4',
    SUNSHINE_YELLOW: '#FFC300',
    GOLDEN_TROPHY: '#FFB627',
  },

  // Player Colors (keep existing)
  PLAYERS: {
    PLAYER_1: '#FF6B6B',  // Coral Red
    PLAYER_2: '#4ECDC4',  // Teal
  },

  // Background Colors
  BACKGROUNDS: {
    DARK: '#0A1929',
    MEDIUM: '#1B2B3A',
    LIGHT: '#FFF8E7',
    MAZE: '#000814',
    PAPER: '#FFFEF7',
  },

  // Status Colors
  STATUS: {
    SUCCESS: '#4ADE80',
    WARNING: '#FBBF24',
    DANGER: '#EF4444',
    INFO: '#3B82F6',
  },

  // Text Colors
  TEXT: {
    PRIMARY: '#FFFFFF',
    SECONDARY: '#B4C5D6',
    TERTIARY: '#7890A8',
    DARK_PRIMARY: '#0A1929',
    DARK_SECONDARY: '#4A5B6C',
    DISABLED: '#5F6F80',
  },

  // UI Elements
  UI: {
    BUTTON_PRIMARY: '#00B4D8',
    BUTTON_SECONDARY: '#48CAE4',
    BUTTON_SUCCESS: '#FFC300',
    BUTTON_DANGER: '#FF6B6B',
    BORDER_LIGHT: '#2B3E50',
    BORDER_DARK: '#1B2B3A',
    DIVIDER: '#2B3E50',
    OVERLAY_DARK: 'rgba(10, 25, 41, 0.9)',
    OVERLAY_MEDIUM: 'rgba(10, 25, 41, 0.7)',
    OVERLAY_LIGHT: 'rgba(10, 25, 41, 0.5)',
  },

  // Gradients (array of colors for LinearGradient)
  GRADIENTS: {
    BUTTON_PRIMARY: ['#00B4D8', '#0096C7', '#0077B6'],
    BUTTON_SUCCESS: ['#FFD60A', '#FFC300', '#FFB627'],
    PLAYER_1: ['#FF8C8C', '#FF6B6B', '#FF4444'],
    PLAYER_2: ['#6FE9D9', '#4ECDC4', '#3BB5AF'],
    WIN_CELEBRATION: ['#FFD60A', '#FFC300', '#FF6B6B', '#4ECDC4', '#4ADE80'],
    BACKGROUND_DARK: ['#0A1929', '#0D1F30', '#1B2B3A'],
    MAZE_BG: ['#000814', '#001D3D', '#003566'],
    PROGRESS_PLAYER_1: ['#FF8C8C', '#FF6B6B'],
    PROGRESS_PLAYER_2: ['#6FE9D9', '#4ECDC4'],
    GOAL_GLOW: ['#FFD60A', '#FFC300', '#FFB627', '#FFA500'],
    BUTTON_PRESSED: ['rgba(0, 0, 0, 0.2)', 'rgba(0, 0, 0, 0.1)'],
  },

  // Confetti Colors
  CONFETTI: [
    '#FFD60A', '#FFC300', '#FF6B6B', '#4ECDC4',
    '#4ADE80', '#48CAE4', '#FF8C8C', '#6FE9D9',
  ],
};

// Spacing System (8pt grid)
export const SPACING = {
  XXS: 4,
  XS: 8,
  SM: 12,
  MD: 16,
  LG: 24,
  XL: 32,
  XXL: 48,
  XXXL: 64,
};

export const RADIUS = {
  XS: 4,
  SM: 8,
  MD: 12,
  LG: 16,
  XL: 20,
  XXL: 24,
  ROUND: 999,
};

// Player colors (reference new COLORS object)
export const PLAYER_COLORS = {
  player1: COLORS.PLAYERS.PLAYER_1,
  player2: COLORS.PLAYERS.PLAYER_2,
};

// Difficulty configurations
export const DIFFICULTY_CONFIG = {
  easy: {
    gridWidth: 8,
    gridHeight: 10,
    label: 'Easy',
  },
  medium: {
    gridWidth: 12,
    gridHeight: 15,
    label: 'Medium',
  },
  hard: {
    gridWidth: 16,
    gridHeight: 20,
    label: 'Hard',
  },
  expert: {
    gridWidth: 30,
    gridHeight: 40,
    label: 'Expert',
  },
  insane: {
    gridWidth: 50,
    gridHeight: 50,
    label: 'Insane',
  },
};

// Game physics - Single source of truth for all physics constants
export const PHYSICS = {
  PLAYER_MAX_SPEED: 3,
  FRICTION: 0.92,
  SWIPE_VELOCITY_SCALE: 0.002,
  MIN_VELOCITY: 0.01, // Below this, stop player completely
  COLLISION_DAMPING: 0.7, // Velocity reduction on wall collision
  MAX_VELOCITY: 15, // Absolute maximum (safety clamp)
};

// Visual constants - Increased from review feedback
export const VISUAL = {
  CELL_SIZE: 30, // Base size, will be scaled for screen
  WALL_THICKNESS: 6, // Increased from 3 to 6 for better visibility (UX review)
  PLAYER_SIZE: 20,
};

// Creature System Constants
export const CREATURE = {
  // Chaser Configuration
  CHASER: {
    VISION_RANGE: 5, // cells
    VISION_ANGLE: 90, // degrees (FOV)
    SPEED: 1, // cells per second (player is 3)
    PATHFINDING_BUDGET: 20, // max nodes to expand
    PATH_UPDATE_INTERVAL: 6, // frames (100ms at 60 FPS)
    SIZE: 24, // pixels
  },

  // Fog Demon Configuration
  FOG_DEMON: {
    DETECTION_RADIUS: 4, // cells (360 degrees)
    EFFECT_RADIUS: 6, // cells of fog of war
    EFFECT_DURATION: 5000, // milliseconds
    COOLDOWN: 10000, // milliseconds
    SIZE: 28, // pixels
    PARTICLE_COUNT: 8, // orbiting particles
    ORBIT_RADIUS: 16, // pixels
  },

  // Blocker Configuration
  BLOCKER: {
    BLOCK_DURATION: 4000, // milliseconds (arms extended)
    OPEN_DURATION: 3000, // milliseconds (arms retracted)
    SIZE: 32, // pixels
  },

  // Flasher Configuration
  FLASHER: {
    PATROL_WAYPOINTS: 6, // number of waypoints in patrol path
    DETECTION_RADIUS: 3, // cells (with line-of-sight)
    WARNING_DURATION: 1500, // milliseconds (rapid pulse)
    FLASH_DURATION: 300, // milliseconds (white screen)
    COOLDOWN: 8000, // milliseconds
    SPEED: 1.5, // cells per second
    SIZE: 20, // pixels
  },

  // Spawn Rules
  SPAWN: {
    MIN_DISTANCE_FROM_START: 3, // cells
    MIN_DISTANCE_FROM_GOAL: 2, // cells
    MIN_DISTANCE_BETWEEN_CREATURES: 4, // cells
  },
};

// Creature spawn configurations by difficulty
export const CREATURE_SPAWN_CONFIG = {
  easy: {
    total: 2,
    types: [
      { type: 'chaser', count: 1 },
      { type: 'blocker', count: 1 },
    ],
  },
  medium: {
    total: 4,
    types: [
      { type: 'chaser', count: 1 },
      { type: 'fog_demon', count: 1 },
      { type: 'blocker', count: 2 },
    ],
  },
  hard: {
    total: 6,
    types: [
      { type: 'chaser', count: 2 },
      { type: 'fog_demon', count: 1 },
      { type: 'blocker', count: 2 },
      { type: 'flasher', count: 1 },
    ],
  },
};

// Creature colors
export const CREATURE_COLORS = {
  CHASER: '#9B59B6', // Purple
  FOG_DEMON: '#95A5A6', // Gray
  BLOCKER: '#E67E22', // Orange
  FLASHER: '#F1C40F', // Yellow
};

// Key & Gate System Constants
export const KEYGATE = {
  // Key Collection
  COLLECTION_RADIUS: 15, // pixels - how close player must be to collect key

  // Gate Collision
  GATE_COLLISION_RADIUS: 30, // pixels - how close player can get to locked gate
  GATE_REQUIREMENT_DISPLAY_DISTANCE: 90, // pixels - when to show "Need Key" tooltip

  // Animation
  UNLOCK_ANIMATION_DURATION: 300, // milliseconds
  KEY_BOB_AMPLITUDE: 2, // pixels (±2px vertical movement)
  KEY_BOB_PERIOD: 1000, // milliseconds
  SPARKLE_ROTATION_PERIOD: 2000, // milliseconds

  // Visual Sizes
  GATE_WIDTH: 30, // pixels
  GATE_HEIGHT: 30, // pixels
  GATE_BAR_WIDTH: 4, // pixels
  GATE_BAR_COUNT: 5, // number of vertical bars
  GATE_GLOW_RADIUS: 40, // pixels
  KEY_SIZE: 20, // pixels
  KEY_GLOW_RADIUS: 24, // pixels

  // Placement Constraints
  MIN_DISTANCE_FROM_START: 8, // cells - gates never near beginning
  MIN_DISTANCE_FROM_GOAL: 2, // cells - gates never blocking finish
  KEY_MIN_DISTANCE_FROM_GATE: 5, // cells
  KEY_MAX_DISTANCE_FROM_GATE: 15, // cells
  MIN_DISTANCE_BETWEEN_GATES: 4, // cells

  // Path Validation
  PATH_EQUALITY_TOLERANCE: 0.1, // 10% - max difference between P1 and P2 path lengths
};

// Gate placement configurations by difficulty
export const GATE_PLACEMENT_CONFIG = {
  easy: {
    gateCount: 1,
    types: [
      { type: 'simple', count: 1 },
    ],
  },
  medium: {
    gateCount: 2,
    types: [
      { type: 'simple', count: 1 },
      { type: 'double_lock', count: 1 },
    ],
  },
  hard: {
    gateCount: 3,
    types: [
      { type: 'simple', count: 1 },
      { type: 'double_lock', count: 1 },
      { type: 'sequence', count: 1 },
    ],
  },
};

// Item System Constants
export const ITEM = {
  // Collection
  COLLECTION_RADIUS: 15, // pixels - how close player must be to collect item

  // Visual
  ITEM_SIZE: 30, // pixels
  GLOW_RADIUS: 35, // pixels
  FLOAT_AMPLITUDE: 3, // pixels (±3px vertical movement)
  FLOAT_PERIOD: 1500, // milliseconds

  // Inventory
  INVENTORY_SLOTS: 3,
  GLOBAL_COOLDOWN: 3000, // milliseconds - cooldown after using any item

  // Spawn Rules
  MIN_DISTANCE_FROM_START: 3, // cells
  MIN_DISTANCE_FROM_GOAL: 3, // cells
  MIN_DISTANCE_BETWEEN_ITEMS: 5, // cells
  RESPAWN_INTERVAL: 15000, // milliseconds - how often to try respawning

  // Mystery Box
  MYSTERY_BOX_CHANCE: 0.3, // 30% of spawns are mystery boxes

  // Rubber-banding (losing player gets better items from mystery boxes)
  LOSING_PLAYER_RARE_CHANCE: 0.6, // 60% chance of rare+ items
  WINNING_PLAYER_RARE_CHANCE: 0.35, // 35% chance of rare+ items

  // Key Magnet
  KEY_MAGNET_RADIUS: 8, // cells

  // Teleport Forward
  TELEPORT_DISTANCE: 5, // cells toward goal

  // Wall Trap
  WALL_TRAP_PREDICTION_DISTANCE: 3, // cells ahead of opponent

  // Effect Durations (also defined in Item classes, but here for reference)
  DURATION: {
    SHIELD_BUBBLE: 8000,
    SPEED_BOOST: 5000,
    TORCH_OF_SIGHT: 6000,
    GHOST_FORM: 3000,
    WALL_TRAP: 5000,
    FOG_CLOUD: 4000,
    CREATURE_SUMMON: 10000,
    COMPASS_SCRAMBLE: 3000,
    MAP_REVEAL: 8000,
  },
};

// Item spawn configurations by difficulty
export const ITEM_SPAWN_CONFIG = {
  easy: {
    rate: 'low' as const,
    count: 4, // Total items
    maxActive: 3, // Max active at once (respawning)
  },
  medium: {
    rate: 'medium' as const,
    count: 8,
    maxActive: 4,
  },
  hard: {
    rate: 'high' as const,
    count: 12,
    maxActive: 6,
  },
};

// Item rarity colors
export const ITEM_RARITY_COLORS = {
  common: '#808080', // Gray
  rare: '#4169E1', // Royal Blue
  epic: '#9932CC', // Dark Orchid
};

// Item category colors (for inventory display)
export const ITEM_CATEGORY_COLORS = {
  defensive: '#4ECDC4', // Teal
  offensive: '#FF6B6B', // Red
  utility: '#FFD93D', // Yellow
};

// Player Collision System Constants
export const COLLISION = {
  ENABLED: true,
  RESTITUTION: 0.7,              // Bounciness (0 = stick, 1 = perfectly elastic)
  MIN_COLLISION_VELOCITY: 0.5,  // Ignore tiny bumps
  COOLDOWN_MS: 100,              // Prevent rapid re-collision
  GHOST_MODE_DURATION: 3000,     // Pass through after 3 sec contact
  FEEDBACK_DURATION: 100,        // Visual flash duration (ms)
  SEPARATION_FORCE: 0.5,         // Push-out force when overlapping
};
