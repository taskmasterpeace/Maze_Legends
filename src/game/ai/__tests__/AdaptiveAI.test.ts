/**
 * Adaptive AI Tests
 *
 * Tests for adaptive difficulty system
 */

import { AdaptiveAI, GameResult, createAdaptiveAI, suggestDifficulty } from '../AdaptiveAI';
import { AIDifficultyLevel } from '../AIDifficulty';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn()
}));

describe('AdaptiveAI', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Initialization', () => {
    it('should create with default configuration', () => {
      const adaptiveAI = createAdaptiveAI();

      expect(adaptiveAI).toBeDefined();
    });

    it('should create with custom configuration', () => {
      const adaptiveAI = createAdaptiveAI({
        targetWinRate: 0.6,
        historySize: 10
      });

      expect(adaptiveAI).toBeDefined();
    });

    it('should load from storage', async () => {
      const mockState = {
        currentDifficulty: AIDifficultyLevel.HARD,
        customConfig: null,
        gameHistory: [],
        totalGames: 5,
        playerWins: 3,
        adjustmentFactor: 0.7,
        lastAdjustmentTime: Date.now()
      };

      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mockState));

      const adaptiveAI = createAdaptiveAI();
      await adaptiveAI.load();

      const stats = adaptiveAI.getStatistics();
      expect(stats.totalGames).toBe(5);
      expect(stats.playerWins).toBe(3);
    });
  });

  describe('Game Recording', () => {
    it('should record player win', async () => {
      const adaptiveAI = createAdaptiveAI();

      const result: GameResult = {
        playerWon: true,
        timestamp: Date.now(),
        playerTime: 45,
        aiTime: 50,
        mazeDifficulty: 'medium'
      };

      await adaptiveAI.recordGame(result);

      const stats = adaptiveAI.getStatistics();
      expect(stats.totalGames).toBe(1);
      expect(stats.playerWins).toBe(1);
    });

    it('should record AI win', async () => {
      const adaptiveAI = createAdaptiveAI();

      const result: GameResult = {
        playerWon: false,
        timestamp: Date.now(),
        playerTime: 60,
        aiTime: 50,
        mazeDifficulty: 'medium'
      };

      await adaptiveAI.recordGame(result);

      const stats = adaptiveAI.getStatistics();
      expect(stats.totalGames).toBe(1);
      expect(stats.playerWins).toBe(0);
      expect(stats.aiWins).toBe(1);
    });

    it('should maintain game history', async () => {
      const adaptiveAI = createAdaptiveAI({ historySize: 3 });

      // Record 5 games
      for (let i = 0; i < 5; i++) {
        await adaptiveAI.recordGame({
          playerWon: i % 2 === 0,
          timestamp: Date.now(),
          mazeDifficulty: 'medium'
        });
      }

      const history = adaptiveAI.getGameHistory();

      // Should only keep last 3 games
      expect(history.length).toBe(3);
    });
  });

  describe('Difficulty Adjustment', () => {
    it('should increase difficulty when player wins too much', async () => {
      const adaptiveAI = createAdaptiveAI({
        targetWinRate: 0.5,
        historySize: 5,
        minAdjustmentInterval: 0  // No delay for testing
      });

      // Player wins 4 out of 5 games (80%)
      for (let i = 0; i < 5; i++) {
        await adaptiveAI.recordGame({
          playerWon: i < 4,  // Win first 4
          timestamp: Date.now(),
          mazeDifficulty: 'medium'
        });

        // Add delay to allow adjustment
        await new Promise(resolve => setTimeout(resolve, 10));
      }

      const stats = adaptiveAI.getStatistics();

      // Adjustment factor should increase (making AI harder)
      expect(stats.adjustmentFactor).toBeGreaterThan(0.5);
    });

    it('should decrease difficulty when player loses too much', async () => {
      const adaptiveAI = createAdaptiveAI({
        targetWinRate: 0.5,
        historySize: 5,
        minAdjustmentInterval: 0
      });

      // Player wins only 1 out of 5 games (20%)
      for (let i = 0; i < 5; i++) {
        await adaptiveAI.recordGame({
          playerWon: i === 0,  // Win only first game
          timestamp: Date.now(),
          mazeDifficulty: 'medium'
        });

        await new Promise(resolve => setTimeout(resolve, 10));
      }

      const stats = adaptiveAI.getStatistics();

      // Adjustment factor should decrease (making AI easier)
      expect(stats.adjustmentFactor).toBeLessThan(0.5);
    });

    it('should maintain stable difficulty when balanced', async () => {
      const adaptiveAI = createAdaptiveAI({
        targetWinRate: 0.5,
        historySize: 5,
        minAdjustmentInterval: 0
      });

      // Balanced wins (3 out of 5 = 60%, within tolerance)
      for (let i = 0; i < 5; i++) {
        await adaptiveAI.recordGame({
          playerWon: i < 3,
          timestamp: Date.now(),
          mazeDifficulty: 'medium'
        });

        await new Promise(resolve => setTimeout(resolve, 10));
      }

      const stats = adaptiveAI.getStatistics();

      // Should stay within reasonable range (60% is close to 50% target)
      // Threshold is 15%, so 60% should not trigger major adjustment
      expect(stats.adjustmentFactor).toBeGreaterThan(0.3);
      expect(stats.adjustmentFactor).toBeLessThan(0.8);
    });

    it('should respect minimum adjustment interval', async () => {
      const adaptiveAI = createAdaptiveAI({
        targetWinRate: 0.5,
        historySize: 3,
        minAdjustmentInterval: 100  // 100ms
      });

      // Simulate first adjustment (set lastAdjustmentTime to now)
      const now = Date.now();
      await adaptiveAI.importState({
        currentDifficulty: AIDifficultyLevel.MEDIUM,
        customConfig: null,
        gameHistory: [],
        totalGames: 0,
        playerWins: 0,
        adjustmentFactor: 0.5,
        lastAdjustmentTime: now  // Just adjusted
      });

      const initialFactor = 0.5;

      // Record 3 games very quickly (within 100ms)
      for (let i = 0; i < 3; i++) {
        await adaptiveAI.recordGame({
          playerWon: true,
          timestamp: now + i,  // Immediate
          mazeDifficulty: 'medium'
        });
      }

      const statsImmediate = adaptiveAI.getStatistics();

      // Should not have adjusted (too soon after last adjustment)
      expect(statsImmediate.adjustmentFactor).toBe(initialFactor);

      // Wait for interval to pass, then record another game
      await new Promise(resolve => setTimeout(resolve, 150));

      await adaptiveAI.recordGame({
        playerWon: true,
        timestamp: Date.now(),
        mazeDifficulty: 'medium'
      });

      const statsAfterWait = adaptiveAI.getStatistics();

      // Now should have adjusted (interval passed and player winning too much)
      // 100% win rate should trigger adjustment up
      expect(statsAfterWait.adjustmentFactor).toBeGreaterThan(initialFactor);
    });
  });

  describe('Statistics', () => {
    it('should calculate win rate correctly', async () => {
      const adaptiveAI = createAdaptiveAI();

      // Record 10 games, 6 wins
      for (let i = 0; i < 10; i++) {
        await adaptiveAI.recordGame({
          playerWon: i < 6,
          timestamp: Date.now(),
          mazeDifficulty: 'medium'
        });
      }

      const stats = adaptiveAI.getStatistics();

      expect(stats.totalGames).toBe(10);
      expect(stats.playerWins).toBe(6);
      expect(stats.aiWins).toBe(4);
      expect(stats.winRate).toBeCloseTo(0.6, 1);
    });

    it('should calculate recent win rate', async () => {
      const adaptiveAI = createAdaptiveAI({ historySize: 5 });

      // Record 10 games
      // First 5: player loses all
      // Last 5: player wins all
      for (let i = 0; i < 10; i++) {
        await adaptiveAI.recordGame({
          playerWon: i >= 5,
          timestamp: Date.now(),
          mazeDifficulty: 'medium'
        });
      }

      const stats = adaptiveAI.getStatistics();

      // Recent win rate should be 100% (last 5 games)
      expect(stats.recentWinRate).toBe(1.0);

      // Overall win rate should be 50%
      expect(stats.winRate).toBe(0.5);
    });

    it('should provide difficulty description', async () => {
      const adaptiveAI = createAdaptiveAI();

      const stats = adaptiveAI.getStatistics();

      expect(stats.currentDifficulty).toBeDefined();
      expect(typeof stats.currentDifficulty).toBe('string');
    });
  });

  describe('Difficulty Config', () => {
    it('should provide current difficulty config', () => {
      const adaptiveAI = createAdaptiveAI();

      const config = adaptiveAI.getCurrentConfig();

      expect(config).toBeDefined();
      expect(config.speedMultiplier).toBeDefined();
      expect(config.mistakeProbability).toBeDefined();
    });

    it('should interpolate between difficulty levels', async () => {
      const adaptiveAI = createAdaptiveAI({
        targetWinRate: 0.5,
        minAdjustmentInterval: 0
      });

      // Force adjustment by recording player wins
      for (let i = 0; i < 5; i++) {
        await adaptiveAI.recordGame({
          playerWon: true,
          timestamp: Date.now(),
          mazeDifficulty: 'medium'
        });

        await new Promise(resolve => setTimeout(resolve, 10));
      }

      const config = adaptiveAI.getCurrentConfig();

      // Should have custom interpolated config
      expect(config).toBeDefined();
    });
  });

  describe('Persistence', () => {
    it('should save to storage', async () => {
      const adaptiveAI = createAdaptiveAI();

      await adaptiveAI.recordGame({
        playerWon: true,
        timestamp: Date.now(),
        mazeDifficulty: 'medium'
      });

      expect(AsyncStorage.setItem).toHaveBeenCalled();
    });

    it('should reset state', async () => {
      const adaptiveAI = createAdaptiveAI();

      // Record some games
      for (let i = 0; i < 5; i++) {
        await adaptiveAI.recordGame({
          playerWon: true,
          timestamp: Date.now(),
          mazeDifficulty: 'medium'
        });
      }

      await adaptiveAI.reset();

      const stats = adaptiveAI.getStatistics();

      expect(stats.totalGames).toBe(0);
      expect(stats.playerWins).toBe(0);
      expect(stats.adjustmentFactor).toBeCloseTo(0.5, 1);
    });
  });

  describe('Configuration', () => {
    it('should set target win rate', () => {
      const adaptiveAI = createAdaptiveAI();

      adaptiveAI.setTargetWinRate(0.6);

      // Win rate should be clamped to valid range
      adaptiveAI.setTargetWinRate(0.9);  // Too high
      adaptiveAI.setTargetWinRate(0.1);  // Too low

      expect(adaptiveAI).toBeDefined();
    });

    it('should set adjustment speed', () => {
      const adaptiveAI = createAdaptiveAI();

      adaptiveAI.setAdjustmentSpeed(0.5);

      expect(adaptiveAI).toBeDefined();
    });
  });

  describe('State Management', () => {
    it('should export state', () => {
      const adaptiveAI = createAdaptiveAI();

      const state = adaptiveAI.exportState();

      expect(state).toBeDefined();
      expect(state.totalGames).toBeDefined();
      expect(state.adjustmentFactor).toBeDefined();
    });

    it('should import state', async () => {
      const adaptiveAI = createAdaptiveAI();

      const mockState = {
        currentDifficulty: AIDifficultyLevel.HARD,
        customConfig: null,
        gameHistory: [],
        totalGames: 10,
        playerWins: 7,
        adjustmentFactor: 0.8,
        lastAdjustmentTime: Date.now()
      };

      await adaptiveAI.importState(mockState);

      const stats = adaptiveAI.getStatistics();

      expect(stats.totalGames).toBe(10);
      expect(stats.playerWins).toBe(7);
    });
  });
});

describe('Helper Functions', () => {
  describe('suggestDifficulty', () => {
    it('should suggest Easy for new players', () => {
      const suggested = suggestDifficulty(0, 0);

      expect(suggested).toBe(AIDifficultyLevel.EASY);
    });

    it('should suggest based on win rate', () => {
      // High win rate -> harder difficulty
      const hardSuggestion = suggestDifficulty(10, 0.8);

      // Low win rate -> easier difficulty
      const easySuggestion = suggestDifficulty(10, 0.2);

      expect(hardSuggestion).toBeDefined();
      expect(easySuggestion).toBeDefined();
    });
  });
});
