/**
 * useGameState Hook
 *
 * Manages the complete game state for a two-player maze racing game.
 * Handles player positions, velocities, game phases, win conditions, and scoring.
 *
 * @example
 * const {
 *   gameState,
 *   initializeGame,
 *   updatePlayerPosition,
 *   checkWinCondition,
 *   resetGame,
 *   setGamePhase
 * } = useGameState();
 *
 * // Initialize game with maze data
 * const maze = generateMaze({ difficulty: Difficulty.Medium });
 * initializeGame(maze, config);
 *
 * // Update player position in game loop
 * if (gameState.phase === 'playing') {
 *   updatePlayerPosition(1, { x: velocity.x, y: velocity.y });
 *   checkWinCondition();
 * }
 */

import { useState, useCallback, useRef } from 'react';
import { GameState, Player, Position, GameConfig } from '../types/game.types';
import { MazeData } from '../game/types';

/**
 * Initial player state factory
 */
const createInitialPlayer = (
  id: 1 | 2,
  position: Position,
  emoji: string,
  color: string
): Player => ({
  id,
  position: { ...position },
  velocity: { x: 0, y: 0 },
  color,
  emoji,
  isMoving: false,
});

/**
 * Default player colors
 */
const DEFAULT_COLORS = {
  player1: '#FF6B6B', // Red
  player2: '#4ECDC4', // Teal
};

/**
 * Physics constants
 */
const PHYSICS = {
  FRICTION: 0.98, // Velocity decay per frame
  MIN_VELOCITY: 0.01, // Below this, velocity becomes 0
  COLLISION_DAMPING: 0.7, // Velocity reduction on wall collision
  CELL_SIZE: 40, // Default cell size in pixels (can be overridden)
  MAX_VELOCITY: 15, // Maximum velocity magnitude
} as const;

/**
 * Hook return type
 */
interface UseGameStateReturn {
  gameState: GameState;
  initializeGame: (maze: MazeData, config: GameConfig) => void;
  updatePlayerPosition: (playerId: 1 | 2, velocityDelta: Position) => void;
  updatePlayerVelocity: (playerId: 1 | 2, velocity: Position) => void;
  stopPlayer: (playerId: 1 | 2) => void;
  checkWinCondition: () => 1 | 2 | null;
  resetGame: () => void;
  setGamePhase: (phase: GameState['phase']) => void;
  incrementScore: (playerId: 1 | 2) => void;
}

/**
 * Helper: Check if position is within bounds
 */
const isInBounds = (
  position: Position,
  width: number,
  height: number,
  cellSize: number
): boolean => {
  return (
    position.x >= 0 &&
    position.x < width * cellSize &&
    position.y >= 0 &&
    position.y < height * cellSize
  );
};

/**
 * Helper: Check if player has reached goal
 */
const hasReachedGoal = (
  playerPos: Position,
  goalPos: Position,
  cellSize: number,
  threshold: number = 0.5
): boolean => {
  const goalPixelX = goalPos.x * cellSize + cellSize / 2;
  const goalPixelY = goalPos.y * cellSize + cellSize / 2;
  const distance = Math.sqrt(
    Math.pow(playerPos.x - goalPixelX, 2) + Math.pow(playerPos.y - goalPixelY, 2)
  );
  return distance < cellSize * threshold;
};

/**
 * Helper: Check wall collision and adjust velocity
 */
const checkWallCollision = (
  position: Position,
  velocity: Position,
  maze: MazeData,
  cellSize: number
): Position => {
  const cellX = Math.floor(position.x / cellSize);
  const cellY = Math.floor(position.y / cellSize);

  // Out of bounds check
  if (cellX < 0 || cellX >= maze.width || cellY < 0 || cellY >= maze.height) {
    return { x: 0, y: 0 }; // Stop if out of bounds
  }

  const cell = maze.grid[cellY]?.[cellX];
  if (!cell) return velocity;

  const newVelocity = { ...velocity };
  const posInCell = {
    x: position.x % cellSize,
    y: position.y % cellSize,
  };

  const threshold = cellSize * 0.2; // 20% of cell size

  // Check each wall
  if (cell.walls.top && posInCell.y < threshold && velocity.y < 0) {
    newVelocity.y = 0;
  }
  if (cell.walls.bottom && posInCell.y > cellSize - threshold && velocity.y > 0) {
    newVelocity.y = 0;
  }
  if (cell.walls.left && posInCell.x < threshold && velocity.x < 0) {
    newVelocity.x = 0;
  }
  if (cell.walls.right && posInCell.x > cellSize - threshold && velocity.x > 0) {
    newVelocity.x = 0;
  }

  return newVelocity;
};

/**
 * Helper: Clamp velocity to max speed
 */
const clampVelocity = (velocity: Position, maxVel: number): Position => {
  const magnitude = Math.sqrt(velocity.x ** 2 + velocity.y ** 2);
  if (magnitude > maxVel) {
    const scale = maxVel / magnitude;
    return {
      x: velocity.x * scale,
      y: velocity.y * scale,
    };
  }
  return velocity;
};

/**
 * Custom hook for game state management
 */
export const useGameState = (cellSize: number = PHYSICS.CELL_SIZE): UseGameStateReturn => {
  const mazeRef = useRef<MazeData | null>(null);
  const configRef = useRef<GameConfig | null>(null);

  const [gameState, setGameState] = useState<GameState>({
    phase: 'setup',
    player1: createInitialPlayer(1, { x: 0, y: 0 }, '🔴', DEFAULT_COLORS.player1),
    player2: createInitialPlayer(2, { x: 0, y: 0 }, '🔵', DEFAULT_COLORS.player2),
    maze: null,
    winner: null,
    roundScores: {
      player1: 0,
      player2: 0,
    },
  });

  /**
   * Initialize game with maze data and configuration
   */
  const initializeGame = useCallback(
    (maze: MazeData, config: GameConfig) => {
      mazeRef.current = maze;
      configRef.current = config;

      // Player 1 starts at maze start
      const player1StartPos = {
        x: maze.start.x * cellSize + cellSize / 2,
        y: maze.start.y * cellSize + cellSize / 2,
      };

      // Player 2 starts at maze goal (racing from opposite ends)
      const player2StartPos = {
        x: maze.goal.x * cellSize + cellSize / 2,
        y: maze.goal.y * cellSize + cellSize / 2,
      };

      setGameState({
        phase: 'setup',
        player1: createInitialPlayer(
          1,
          player1StartPos,
          config.player1Emoji,
          DEFAULT_COLORS.player1
        ),
        player2: createInitialPlayer(
          2,
          player2StartPos,
          config.player2Emoji,
          DEFAULT_COLORS.player2
        ),
        maze,
        winner: null,
        roundScores: {
          player1: 0,
          player2: 0,
        },
      });
    },
    [cellSize]
  );

  /**
   * Update player position based on velocity with physics and collision
   */
  const updatePlayerPosition = useCallback(
    (playerId: 1 | 2, velocityDelta: Position) => {
      if (!mazeRef.current) return;

      setGameState((prev) => {
        if (prev.phase !== 'playing') return prev;

        const playerKey = playerId === 1 ? 'player1' : 'player2';
        const player = prev[playerKey];

        // Add velocity delta
        let newVelocity = {
          x: player.velocity.x + velocityDelta.x,
          y: player.velocity.y + velocityDelta.y,
        };

        // Clamp to max velocity
        newVelocity = clampVelocity(newVelocity, PHYSICS.MAX_VELOCITY);

        // Apply friction
        newVelocity.x *= PHYSICS.FRICTION;
        newVelocity.y *= PHYSICS.FRICTION;

        // Stop if velocity is too low
        if (Math.abs(newVelocity.x) < PHYSICS.MIN_VELOCITY) newVelocity.x = 0;
        if (Math.abs(newVelocity.y) < PHYSICS.MIN_VELOCITY) newVelocity.y = 0;

        // Calculate new position
        let newPosition = {
          x: player.position.x + newVelocity.x,
          y: player.position.y + newVelocity.y,
        };

        // Check wall collisions
        newVelocity = checkWallCollision(
          newPosition,
          newVelocity,
          mazeRef.current,
          cellSize
        );

        // Recalculate position with collision-adjusted velocity
        newPosition = {
          x: player.position.x + newVelocity.x,
          y: player.position.y + newVelocity.y,
        };

        // Clamp to bounds
        if (!isInBounds(newPosition, mazeRef.current.width, mazeRef.current.height, cellSize)) {
          newPosition = {
            x: Math.max(
              0,
              Math.min(newPosition.x, mazeRef.current.width * cellSize - 1)
            ),
            y: Math.max(
              0,
              Math.min(newPosition.y, mazeRef.current.height * cellSize - 1)
            ),
          };
          newVelocity = { x: 0, y: 0 };
        }

        const isMoving = newVelocity.x !== 0 || newVelocity.y !== 0;

        return {
          ...prev,
          [playerKey]: {
            ...player,
            position: newPosition,
            velocity: newVelocity,
            isMoving,
          },
        };
      });
    },
    [cellSize]
  );

  /**
   * Update player velocity directly (for gesture controls)
   */
  const updatePlayerVelocity = useCallback((playerId: 1 | 2, velocity: Position) => {
    setGameState((prev) => {
      const playerKey = playerId === 1 ? 'player1' : 'player2';
      const clampedVelocity = clampVelocity(velocity, PHYSICS.MAX_VELOCITY);
      const isMoving = clampedVelocity.x !== 0 || clampedVelocity.y !== 0;

      return {
        ...prev,
        [playerKey]: {
          ...prev[playerKey],
          velocity: clampedVelocity,
          isMoving,
        },
      };
    });
  }, []);

  /**
   * Stop player movement immediately
   */
  const stopPlayer = useCallback((playerId: 1 | 2) => {
    setGameState((prev) => {
      const playerKey = playerId === 1 ? 'player1' : 'player2';
      return {
        ...prev,
        [playerKey]: {
          ...prev[playerKey],
          velocity: { x: 0, y: 0 },
          isMoving: false,
        },
      };
    });
  }, []);

  /**
   * Check if any player has won (reached opponent's goal)
   */
  const checkWinCondition = useCallback((): 1 | 2 | null => {
    if (!mazeRef.current || gameState.phase !== 'playing') return null;

    const maze = mazeRef.current;

    // Player 1 wins by reaching goal (bottom-right)
    if (hasReachedGoal(gameState.player1.position, maze.goal, cellSize)) {
      setGameState((prev) => ({
        ...prev,
        phase: 'finished',
        winner: 1,
      }));
      return 1;
    }

    // Player 2 wins by reaching start (top-left)
    if (hasReachedGoal(gameState.player2.position, maze.start, cellSize)) {
      setGameState((prev) => ({
        ...prev,
        phase: 'finished',
        winner: 2,
      }));
      return 2;
    }

    return null;
  }, [gameState.phase, gameState.player1.position, gameState.player2.position, cellSize]);

  /**
   * Reset game to setup phase with same maze
   */
  const resetGame = useCallback(() => {
    if (!mazeRef.current || !configRef.current) return;
    initializeGame(mazeRef.current, configRef.current);
  }, [initializeGame]);

  /**
   * Set game phase
   */
  const setGamePhase = useCallback((phase: GameState['phase']) => {
    setGameState((prev) => ({ ...prev, phase }));
  }, []);

  /**
   * Increment player score
   */
  const incrementScore = useCallback((playerId: 1 | 2) => {
    setGameState((prev) => ({
      ...prev,
      roundScores: {
        ...prev.roundScores,
        [playerId === 1 ? 'player1' : 'player2']:
          prev.roundScores[playerId === 1 ? 'player1' : 'player2'] + 1,
      },
    }));
  }, []);

  return {
    gameState,
    initializeGame,
    updatePlayerPosition,
    updatePlayerVelocity,
    stopPlayer,
    checkWinCondition,
    resetGame,
    setGamePhase,
    incrementScore,
  };
};
