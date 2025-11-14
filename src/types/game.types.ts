/**
 * Core game type definitions for Maze Legends
 * Foundation for extensibility (dragons, fog of war, etc. will extend these)
 */

// Re-export Position and Difficulty from game/types.ts (single source of truth)
export { Position, Difficulty } from '../game/types';

export interface Player {
  id: 1 | 2;
  position: Position;
  velocity: Position;
  color: string;
  emoji: string;
  isMoving: boolean;
}

export interface GameState {
  phase: 'setup' | 'countdown' | 'playing' | 'finished';
  player1: Player;
  player2: Player;
  maze: any; // MazeData from generator
  winner: 1 | 2 | null;
  roundScores: {
    player1: number;
    player2: number;
  };
}

export interface GameConfig {
  difficulty: Difficulty;
  player1Emoji: string;
  player2Emoji: string;
  gameMode: 'two-player' | 'single-player';
}
