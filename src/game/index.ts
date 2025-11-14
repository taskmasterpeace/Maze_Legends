/**
 * Maze Generator - Main Export File
 */

// Main generator
export { MazeGenerator, generateMaze } from './MazeGenerator';

// Types
export {
  Cell,
  CellWalls,
  Grid,
  Position,
  Difficulty,
  DifficultyConfig,
  MazeOptions,
  MazeData,
  MazeMetrics,
  Direction
} from './types';

// Utilities
export { SeededRandom, fisherYatesShuffle, shuffledCopy, randomElement } from './utils/randomUtils';
export { findPath, isFullyConnected, calculatePathComplexity, findAllPaths } from './utils/pathfinding';
export {
  findDeadEnds,
  findJunctions,
  removeDeadEnd,
  removeDeadEnds,
  addLoop,
  addLoops,
  calculateMazeMetrics,
  findFarthestCell
} from './utils/mazeUtils';
