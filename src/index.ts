/**
 * Central exports for Maze Legends
 * Provides clean imports for all main components, types, and utilities
 */

// Navigation
export { default as AppNavigator } from './navigation/AppNavigator';
export type {
  RootStackParamList,
  SetupScreenProps,
  GameScreenProps,
  WinScreenProps,
  RootStackScreenProps,
} from './navigation/AppNavigator';

// Game - Core
export {
  MazeGenerator,
  generateMaze,
} from './game/MazeGenerator';

// Game - Types
export type {
  Cell,
  CellWalls,
  Grid,
  Position,
  DifficultyConfig,
  MazeOptions,
  MazeData,
  MazeMetrics,
} from './game/types';
export { Difficulty, Direction } from './game/types';

// Game - Utilities
export {
  SeededRandom,
  fisherYatesShuffle,
  shuffledCopy,
  randomElement,
} from './game/utils/randomUtils';
export {
  findPath,
  isFullyConnected,
  calculatePathComplexity,
  findAllPaths,
} from './game/utils/pathfinding';
export {
  findDeadEnds,
  findJunctions,
  removeDeadEnd,
  removeDeadEnds,
  addLoop,
  addLoops,
  calculateMazeMetrics,
  findFarthestCell,
} from './game/utils/mazeUtils';

// Game Types (application-level)
export type {
  Player,
  GameState,
  GameConfig,
} from './types/game.types';
export { Difficulty as GameDifficulty } from './types/game.types';

// Constants
export {
  AVAILABLE_EMOJIS,
  PLAYER_COLORS,
  DIFFICULTY_CONFIG,
  PHYSICS,
  VISUAL,
} from './utils/constants';
