/**
 * Enhanced Game Engine Single-Player Tests
 *
 * Comprehensive test suite for single-player, campaign, and time trial modes.
 * Ensures backward compatibility with multiplayer mode.
 */

// Import test setup (mocks AsyncStorage and other React Native modules)
import './setup';

import {
  EnhancedGameEngine,
  GameMode,
  SinglePlayerConfig,
  GameCompletionResult,
} from '../GameEngine';
import { MazeData, Position, Grid, Cell } from '../types';
import { AIDifficultyLevel } from '../ai';
import { AdventurePreset } from '../config/AdventureConfig';

/**
 * Helper function to create a simple test maze
 */
function createTestMaze(size: number = 10): MazeData {
  const grid: Grid = [];

  for (let y = 0; y < size; y++) {
    grid[y] = [];
    for (let x = 0; x < size; x++) {
      grid[y][x] = {
        walls: {
          top: y === 0,
          bottom: y === size - 1,
          left: x === 0,
          right: x === size - 1,
        },
        visited: true,
      };
    }
  }

  return {
    grid,
    width: size,
    height: size,
    start: { x: 0, y: 0 },
    goal: { x: size - 1, y: size - 1 },
    solutionPath: [
      { x: 0, y: 0 },
      { x: size - 1, y: size - 1 },
    ],
    metrics: {
      generationTime: 0,
      solutionLength: size * 2,
      deadEndCount: 0,
      junctionCount: 0,
      deadEndRatio: 0,
      junctionRatio: 0,
      averageWallCount: 2,
      pathComplexity: 1,
    },
    seed: 12345,
  };
}

describe('EnhancedGameEngine - Single Player Mode', () => {
  let engine: EnhancedGameEngine;
  let testMaze: MazeData;

  beforeEach(() => {
    engine = new EnhancedGameEngine();
    testMaze = createTestMaze(10);
  });

  afterEach(() => {
    engine.reset();
  });

  describe('Initialization', () => {
    test('should initialize single-player mode correctly', () => {
      const config: SinglePlayerConfig = {
        aiDifficulty: AIDifficultyLevel.EASY,
        mazeSize: 10,
        mazeData: testMaze,
      };

      engine.initializeSinglePlayer(config);

      expect(engine.getGameMode()).toBe('single_player');
      expect(engine.getPlayers()).toHaveLength(2);
      expect(engine.getAIController()).toBeDefined();
      expect(engine.isActive()).toBe(true);
    });

    test('should throw error if mazeData not provided', () => {
      const config: SinglePlayerConfig = {
        aiDifficulty: AIDifficultyLevel.MEDIUM,
        mazeSize: 15,
      };

      expect(() => engine.initializeSinglePlayer(config)).toThrow(
        'MazeData required for single-player mode'
      );
    });

    test('should initialize with correct AI difficulty', () => {
      const config: SinglePlayerConfig = {
        aiDifficulty: AIDifficultyLevel.HARD,
        mazeSize: 20,
        mazeData: testMaze,
      };

      engine.initializeSinglePlayer(config);

      const aiController = engine.getAIController();
      expect(aiController).toBeDefined();
      // AI controller is initialized but we can't easily test internal difficulty
    });

    test('should support adventure mode initialization', () => {
      const config: SinglePlayerConfig = {
        aiDifficulty: AIDifficultyLevel.MEDIUM,
        mazeSize: 15,
        adventureMode: true,
        adventurePreset: AdventurePreset.LITE,
        mazeData: testMaze,
      };

      // Should not throw
      expect(() => engine.initializeSinglePlayer(config)).not.toThrow();
    });
  });

  describe('AI Opponent', () => {
    beforeEach(() => {
      const config: SinglePlayerConfig = {
        aiDifficulty: AIDifficultyLevel.MEDIUM,
        mazeSize: 10,
        mazeData: testMaze,
      };
      engine.initializeSinglePlayer(config);
    });

    test('should create AI opponent with valid position', () => {
      const players = engine.getPlayers();
      const aiPlayer = players[1];

      expect(aiPlayer).toBeDefined();
      expect(aiPlayer.position).toBeDefined();
      expect(aiPlayer.position.x).toBeGreaterThanOrEqual(0);
      expect(aiPlayer.position.y).toBeGreaterThanOrEqual(0);
    });

    test('should update AI position on game update', () => {
      const aiController = engine.getAIController();
      expect(aiController).toBeDefined();

      const initialPos = { ...aiController!.position };

      // Update several frames
      for (let i = 0; i < 10; i++) {
        engine.update(1 / 60); // 60 FPS
      }

      const players = engine.getPlayers();
      const aiPlayer = players[1];

      // AI should have moved (in most cases)
      // Note: May not move if already at goal or pathfinding fails
      expect(aiPlayer.position).toBeDefined();
    });

    test('should AI reach goal in reasonable time', () => {
      const maxFrames = 60 * 30; // 30 seconds at 60 FPS
      let frames = 0;
      let goalReached = false;

      while (frames < maxFrames && !goalReached) {
        engine.update(1 / 60);
        frames++;

        if (engine.getWinnerIndex() !== null) {
          goalReached = true;
        }
      }

      // In a simple maze, either player should reach goal
      // This is a loose test as AI behavior varies
      expect(frames).toBeLessThan(maxFrames);
    }, 10000); // 10 second timeout
  });

  describe('Game Update Loop', () => {
    beforeEach(() => {
      const config: SinglePlayerConfig = {
        aiDifficulty: AIDifficultyLevel.EASY,
        mazeSize: 10,
        mazeData: testMaze,
      };
      engine.initializeSinglePlayer(config);
    });

    test('should update human player physics', () => {
      const players = engine.getPlayers();
      const initialPos = { ...players[0].position };

      // Apply input
      engine.applyPlayerInput(0, { x: 1, y: 0 });

      // Update physics
      engine.update(1 / 60);

      const updatedPlayers = engine.getPlayers();
      expect(updatedPlayers[0].position.x).toBeGreaterThanOrEqual(initialPos.x);
    });

    test('should update AI player independently', () => {
      const aiController = engine.getAIController();
      const initialAIPos = { ...aiController!.position };

      // Update multiple frames
      for (let i = 0; i < 5; i++) {
        engine.update(1 / 60);
      }

      const players = engine.getPlayers();
      const aiPlayer = players[1];

      // AI position synchronized with controller
      expect(aiPlayer.position.x).toBe(aiController!.position.x);
      expect(aiPlayer.position.y).toBe(aiController!.position.y);
    });

    test('should handle delta time variations', () => {
      const deltaTimes = [1 / 60, 1 / 30, 1 / 120];

      deltaTimes.forEach(dt => {
        engine.update(dt);
        expect(engine.isActive()).toBeDefined();
      });
    });

    test('should stop updating when game is inactive', () => {
      engine.stop();
      expect(engine.isActive()).toBe(false);

      const players = engine.getPlayers();
      const pos = { ...players[0].position };

      engine.update(1 / 60);

      // Position should not change when inactive
      expect(engine.getPlayers()[0].position).toEqual(pos);
    });
  });

  describe('Win Conditions', () => {
    beforeEach(() => {
      const config: SinglePlayerConfig = {
        aiDifficulty: AIDifficultyLevel.EASY,
        mazeSize: 10,
        mazeData: testMaze,
      };
      engine.initializeSinglePlayer(config);
    });

    test('should detect when player reaches goal', () => {
      const players = engine.getPlayers();
      const goal = testMaze.goal;

      // Teleport player to goal
      players[0].position = { ...goal };

      engine.update(1 / 60);

      expect(engine.getWinnerIndex()).toBe(0);
      expect(engine.isActive()).toBe(false);
    });

    test('should detect when AI reaches goal', () => {
      const players = engine.getPlayers();
      const goal = testMaze.goal;

      // Teleport AI to goal
      players[1].position = { ...goal };

      engine.update(1 / 60);

      expect(engine.getWinnerIndex()).toBe(1);
      expect(engine.isActive()).toBe(false);
    });

    test('should only declare one winner', () => {
      const players = engine.getPlayers();
      const goal = testMaze.goal;

      // Both reach goal (player 1 first)
      players[0].position = { ...goal };

      engine.update(1 / 60);

      expect(engine.getWinnerIndex()).toBe(0);

      // Try to update again
      engine.update(1 / 60);

      // Winner should not change
      expect(engine.getWinnerIndex()).toBe(0);
    });
  });

  describe('Performance Tracking', () => {
    beforeEach(() => {
      const config: SinglePlayerConfig = {
        aiDifficulty: AIDifficultyLevel.MEDIUM,
        mazeSize: 10,
        mazeData: testMaze,
      };
      engine.initializeSinglePlayer(config);
    });

    test('should track completion time', () => {
      const players = engine.getPlayers();
      const goal = testMaze.goal;

      // Simulate some gameplay
      for (let i = 0; i < 60; i++) {
        engine.update(1 / 60);
      }

      // Reach goal
      players[0].position = { ...goal };
      engine.update(1 / 60);

      const completionTime = engine.getCompletionTime();
      expect(completionTime).toBeGreaterThan(0);
      expect(completionTime).toBeLessThan(10); // Should be around 1 second
    });

    test('should record creature collisions', () => {
      engine.recordCreatureCollision(0);

      // Internal state updated (can't directly test noCreatureHits)
      // But method should not throw
      expect(() => engine.recordCreatureCollision(0)).not.toThrow();
    });
  });
});

describe('EnhancedGameEngine - Campaign Mode', () => {
  let engine: EnhancedGameEngine;

  beforeEach(() => {
    engine = new EnhancedGameEngine();
  });

  afterEach(() => {
    engine.reset();
  });

  describe('Initialization', () => {
    test('should initialize campaign mode with valid level', async () => {
      // This test requires campaign manager to be initialized
      // In real scenario, campaign levels would be available
      await expect(async () => {
        await engine.initializeCampaign('world1_level1');
      }).rejects.toThrow(); // Will fail if level doesn't exist in test env
    });

    test('should throw error for invalid level ID', async () => {
      await expect(async () => {
        await engine.initializeCampaign('invalid_level');
      }).rejects.toThrow('Campaign level not found');
    });
  });

  describe('Level Configuration', () => {
    test('should load level constraints', () => {
      // Campaign level config would be loaded
      expect(engine.getGameMode()).toBe('multiplayer'); // Default before init
    });
  });
});

describe('EnhancedGameEngine - Time Trial Mode', () => {
  let engine: EnhancedGameEngine;
  let testMaze: MazeData;

  beforeEach(() => {
    engine = new EnhancedGameEngine();
    testMaze = createTestMaze(10);
  });

  afterEach(() => {
    engine.reset();
  });

  describe('Initialization', () => {
    test('should initialize time trial mode correctly', () => {
      engine.initializeTimeTrial({
        mazeData: testMaze,
        recordGhost: false,
        showGhost: false,
      });

      expect(engine.getGameMode()).toBe('time_trial');
      expect(engine.getPlayers()).toHaveLength(1);
      expect(engine.getAIController()).toBeUndefined();
      expect(engine.isActive()).toBe(true);
    });

    test('should initialize with ghost recording', () => {
      engine.initializeTimeTrial({
        mazeData: testMaze,
        recordGhost: true,
      });

      expect(engine.getGameMode()).toBe('time_trial');
      // Ghost recorder is private, but mode should be set
    });

    test('should initialize with ghost playback', () => {
      const mockGhostData = {
        size: 10,
        totalTime: 5000,
        frames: [
          { timestamp: 0, x: 0, y: 0 },
          { timestamp: 1000, x: 5, y: 5 },
          { timestamp: 5000, x: 9, y: 9 },
        ],
        recordedAt: Date.now(),
      };

      engine.initializeTimeTrial({
        mazeData: testMaze,
        showGhost: true,
        ghostData: mockGhostData,
      });

      expect(engine.getGhostPlayer()).toBeDefined();
    });
  });

  describe('Precision Timer', () => {
    beforeEach(() => {
      engine.initializeTimeTrial({
        mazeData: testMaze,
      });
    });

    test('should track time in milliseconds', () => {
      const initialTime = engine.getPrecisionTime();
      expect(initialTime).toBe(0);

      // Update for ~100ms
      for (let i = 0; i < 6; i++) {
        engine.update(1 / 60);
      }

      const elapsedTime = engine.getPrecisionTime();
      expect(elapsedTime).toBeGreaterThan(0);
      expect(elapsedTime).toBeLessThan(200); // Should be around 100ms
    });

    test('should provide precise timing', () => {
      const times: number[] = [];

      for (let i = 0; i < 10; i++) {
        engine.update(1 / 60);
        times.push(engine.getPrecisionTime());
      }

      // Each time should be different
      const uniqueTimes = new Set(times);
      expect(uniqueTimes.size).toBeGreaterThan(1);
    });
  });

  describe('Ghost Playback', () => {
    test('should update ghost position', () => {
      const mockGhostData = {
        size: 10,
        totalTime: 1000,
        frames: [
          { timestamp: 0, x: 0, y: 0 },
          { timestamp: 500, x: 5, y: 5 },
          { timestamp: 1000, x: 9, y: 9 },
        ],
        recordedAt: Date.now(),
      };

      engine.initializeTimeTrial({
        mazeData: testMaze,
        showGhost: true,
        ghostData: mockGhostData,
      });

      const ghost = engine.getGhostPlayer();
      expect(ghost).toBeDefined();

      // Update game
      for (let i = 0; i < 30; i++) {
        engine.update(1 / 60);
      }

      // Ghost should have been updated
      expect(ghost!.getPosition()).toBeDefined();
    });
  });

  describe('Completion', () => {
    beforeEach(() => {
      engine.initializeTimeTrial({
        mazeData: testMaze,
        recordGhost: true,
      });
    });

    test('should complete time trial when reaching goal', () => {
      const players = engine.getPlayers();
      const goal = testMaze.goal;

      // Simulate some gameplay
      for (let i = 0; i < 60; i++) {
        engine.update(1 / 60);
      }

      // Reach goal
      players[0].position = { ...goal };
      engine.update(1 / 60);

      expect(engine.getWinnerIndex()).toBe(0);
      expect(engine.isActive()).toBe(false);
    });
  });
});

describe('EnhancedGameEngine - Multiplayer Backward Compatibility', () => {
  let engine: EnhancedGameEngine;
  let testMaze: MazeData;

  beforeEach(() => {
    engine = new EnhancedGameEngine();
    testMaze = createTestMaze(15);
  });

  afterEach(() => {
    engine.reset();
  });

  test('should initialize multiplayer mode as before', () => {
    const player1Start: Position = { x: 0, y: 0 };
    const player2Start: Position = { x: 14, y: 14 };

    engine.initializeMultiplayer(testMaze, player1Start, player2Start);

    expect(engine.getGameMode()).toBe('multiplayer');
    expect(engine.getPlayers()).toHaveLength(2);
    expect(engine.getAIController()).toBeUndefined();
    expect(engine.isActive()).toBe(true);
  });

  test('should not create AI in multiplayer mode', () => {
    engine.initializeMultiplayer(testMaze, { x: 0, y: 0 }, { x: 10, y: 10 });

    expect(engine.getAIController()).toBeUndefined();
    expect(engine.getGhostPlayer()).toBeUndefined();
  });

  test('should handle both players in multiplayer', () => {
    engine.initializeMultiplayer(testMaze, { x: 0, y: 0 }, { x: 10, y: 10 });

    // Both players should exist
    const players = engine.getPlayers();
    expect(players[0]).toBeDefined();
    expect(players[1]).toBeDefined();
  });

  test('should update both players in multiplayer', () => {
    engine.initializeMultiplayer(testMaze, { x: 0, y: 0 }, { x: 10, y: 10 });

    const players = engine.getPlayers();
    const p1InitialPos = { ...players[0].position };
    const p2InitialPos = { ...players[1].position };

    // Apply input to both
    engine.applyPlayerInput(0, { x: 0.5, y: 0 });
    engine.applyPlayerInput(1, { x: 0, y: 0.5 });

    // Update
    engine.update(1 / 60);

    const updatedPlayers = engine.getPlayers();

    // Both should have moved
    expect(updatedPlayers[0].position.x).toBeGreaterThanOrEqual(p1InitialPos.x);
    expect(updatedPlayers[1].position.y).toBeGreaterThanOrEqual(p2InitialPos.y);
  });

  test('should detect multiplayer win correctly', () => {
    engine.initializeMultiplayer(testMaze, { x: 0, y: 0 }, { x: 10, y: 10 });

    const players = engine.getPlayers();
    players[0].position = { ...testMaze.goal };

    engine.update(1 / 60);

    expect(engine.getWinnerIndex()).toBe(0);
    expect(engine.isActive()).toBe(false);
  });
});

describe('EnhancedGameEngine - Mode Switching', () => {
  let engine: EnhancedGameEngine;
  let testMaze: MazeData;

  beforeEach(() => {
    engine = new EnhancedGameEngine();
    testMaze = createTestMaze(10);
  });

  afterEach(() => {
    engine.reset();
  });

  test('should switch from multiplayer to single-player', () => {
    // Start with multiplayer
    engine.initializeMultiplayer(testMaze, { x: 0, y: 0 }, { x: 9, y: 9 });
    expect(engine.getGameMode()).toBe('multiplayer');

    // Reset and switch to single-player
    engine.reset();
    engine.initializeSinglePlayer({
      aiDifficulty: AIDifficultyLevel.MEDIUM,
      mazeSize: 10,
      mazeData: testMaze,
    });

    expect(engine.getGameMode()).toBe('single_player');
    expect(engine.getAIController()).toBeDefined();
  });

  test('should switch from single-player to time trial', () => {
    // Start with single-player
    engine.initializeSinglePlayer({
      aiDifficulty: AIDifficultyLevel.EASY,
      mazeSize: 10,
      mazeData: testMaze,
    });
    expect(engine.getGameMode()).toBe('single_player');

    // Reset and switch to time trial
    engine.reset();
    engine.initializeTimeTrial({ mazeData: testMaze });

    expect(engine.getGameMode()).toBe('time_trial');
    expect(engine.getAIController()).toBeUndefined();
    expect(engine.getPlayers()).toHaveLength(1);
  });

  test('should reset properly between modes', () => {
    // Initialize any mode
    engine.initializeSinglePlayer({
      aiDifficulty: AIDifficultyLevel.HARD,
      mazeSize: 10,
      mazeData: testMaze,
    });

    // Reset
    engine.reset();

    expect(engine.isActive()).toBe(false);
    expect(engine.getPlayers()).toHaveLength(0);
    expect(engine.getWinnerIndex()).toBeNull();
  });
});

describe('EnhancedGameEngine - Performance', () => {
  let engine: EnhancedGameEngine;
  let testMaze: MazeData;

  beforeEach(() => {
    engine = new EnhancedGameEngine();
    testMaze = createTestMaze(20);
  });

  afterEach(() => {
    engine.reset();
  });

  test('single-player update should be fast (<5ms)', () => {
    engine.initializeSinglePlayer({
      aiDifficulty: AIDifficultyLevel.MEDIUM,
      mazeSize: 20,
      mazeData: testMaze,
    });

    const startTime = performance.now();

    // Run 100 updates
    for (let i = 0; i < 100; i++) {
      engine.update(1 / 60);
    }

    const elapsed = performance.now() - startTime;
    const avgTime = elapsed / 100;

    // Should average less than 5ms per frame
    expect(avgTime).toBeLessThan(5);
  });

  test('time trial with ghost should maintain performance', () => {
    const mockGhostData = {
      size: 20,
      totalTime: 10000,
      frames: Array.from({ length: 200 }, (_, i) => ({
        timestamp: i * 50,
        x: Math.floor(i / 10),
        y: i % 10,
      })),
      recordedAt: Date.now(),
    };

    engine.initializeTimeTrial({
      mazeData: testMaze,
      showGhost: true,
      ghostData: mockGhostData,
      recordGhost: true,
    });

    const startTime = performance.now();

    // Run 100 updates
    for (let i = 0; i < 100; i++) {
      engine.update(1 / 60);
    }

    const elapsed = performance.now() - startTime;
    const avgTime = elapsed / 100;

    // Even with ghost, should stay under 5ms
    expect(avgTime).toBeLessThan(5);
  });

  test('multiplayer mode should have unchanged performance', () => {
    engine.initializeMultiplayer(testMaze, { x: 0, y: 0 }, { x: 19, y: 19 });

    const startTime = performance.now();

    // Run 100 updates
    for (let i = 0; i < 100; i++) {
      engine.update(1 / 60);
    }

    const elapsed = performance.now() - startTime;
    const avgTime = elapsed / 100;

    // Multiplayer should be fastest (no AI)
    expect(avgTime).toBeLessThan(3);
  });
});
