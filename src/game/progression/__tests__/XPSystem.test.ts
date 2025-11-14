/**
 * XP System Tests
 */

import { XPSystem, GameEventType, AIDifficulty, type GameEvent } from '../XPSystem';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
  getItem: jest.fn(() => Promise.resolve(null)),
  removeItem: jest.fn(() => Promise.resolve()),
  clear: jest.fn(() => Promise.resolve()),
}));

describe('XPSystem', () => {
  let xpSystem: XPSystem;

  beforeEach(async () => {
    jest.clearAllMocks();
    xpSystem = new XPSystem();
    await xpSystem.initialize();
  });

  describe('XP Calculation', () => {
    test('should calculate correct XP for Easy AI win', () => {
      const event: GameEvent = {
        type: GameEventType.AI_WIN,
        difficulty: AIDifficulty.EASY,
      };

      const reward = xpSystem.calculateReward(event);

      expect(reward.amount).toBe(50);
      expect(reward.baseAmount).toBe(50);
      expect(reward.bonuses).toHaveLength(0);
    });

    test('should calculate correct XP for Medium AI win', () => {
      const event: GameEvent = {
        type: GameEventType.AI_WIN,
        difficulty: AIDifficulty.MEDIUM,
      };

      const reward = xpSystem.calculateReward(event);

      expect(reward.amount).toBe(100);
    });

    test('should calculate correct XP for Hard AI win', () => {
      const event: GameEvent = {
        type: GameEventType.AI_WIN,
        difficulty: AIDifficulty.HARD,
      };

      const reward = xpSystem.calculateReward(event);

      expect(reward.amount).toBe(150);
    });

    test('should calculate correct XP for Expert AI win', () => {
      const event: GameEvent = {
        type: GameEventType.AI_WIN,
        difficulty: AIDifficulty.EXPERT,
      };

      const reward = xpSystem.calculateReward(event);

      expect(reward.amount).toBe(200);
    });

    test('should add perfect run bonus', () => {
      const event: GameEvent = {
        type: GameEventType.AI_WIN,
        difficulty: AIDifficulty.MEDIUM,
        bonuses: {
          perfectRun: true,
        },
      };

      const reward = xpSystem.calculateReward(event);

      expect(reward.amount).toBe(125); // 100 + 25
      expect(reward.bonuses).toHaveLength(1);
      expect(reward.bonuses[0].name).toBe('Perfect Run');
      expect(reward.bonuses[0].amount).toBe(25);
    });

    test('should add no creature hits bonus', () => {
      const event: GameEvent = {
        type: GameEventType.AI_WIN,
        difficulty: AIDifficulty.MEDIUM,
        bonuses: {
          noCreatureHits: true,
        },
      };

      const reward = xpSystem.calculateReward(event);

      expect(reward.amount).toBe(150); // 100 + 50
      expect(reward.bonuses).toHaveLength(1);
      expect(reward.bonuses[0].name).toBe('No Creature Hits');
    });

    test('should add all keys bonus', () => {
      const event: GameEvent = {
        type: GameEventType.AI_WIN,
        difficulty: AIDifficulty.MEDIUM,
        bonuses: {
          allKeys: true,
        },
      };

      const reward = xpSystem.calculateReward(event);

      expect(reward.amount).toBe(130); // 100 + 30
    });

    test('should add multiple bonuses', () => {
      const event: GameEvent = {
        type: GameEventType.AI_WIN,
        difficulty: AIDifficulty.MEDIUM,
        bonuses: {
          perfectRun: true,
          noCreatureHits: true,
          allKeys: true,
        },
      };

      const reward = xpSystem.calculateReward(event);

      expect(reward.amount).toBe(205); // 100 + 25 + 50 + 30
      expect(reward.bonuses).toHaveLength(3);
    });

    test('should calculate campaign complete XP', () => {
      const event: GameEvent = {
        type: GameEventType.CAMPAIGN_COMPLETE,
      };

      const reward = xpSystem.calculateReward(event);

      expect(reward.amount).toBe(500);
    });

    test('should calculate daily challenge XP', () => {
      const event: GameEvent = {
        type: GameEventType.DAILY_CHALLENGE,
      };

      const reward = xpSystem.calculateReward(event);

      expect(reward.amount).toBe(200);
    });

    test('should calculate time trial PB XP', () => {
      const event: GameEvent = {
        type: GameEventType.TIME_TRIAL_PB,
      };

      const reward = xpSystem.calculateReward(event);

      expect(reward.amount).toBe(100);
    });

    test('should handle custom XP amount', () => {
      const event: GameEvent = {
        type: GameEventType.ACHIEVEMENT_UNLOCK,
        customAmount: 250,
      };

      const reward = xpSystem.calculateReward(event);

      expect(reward.amount).toBe(250);
    });
  });

  describe('XP Addition and Level Up', () => {
    test('should add XP correctly', async () => {
      const result = await xpSystem.addXP(100, 'Test');

      expect(result.newTotal).toBe(100);
      expect(xpSystem.getTotalXP()).toBe(100);
    });

    test('should detect level up at 100 XP', async () => {
      const result = await xpSystem.addXP(100, 'Test');

      expect(result.leveledUp).toBe(true);
      expect(result.newLevel).toBe(2);
      expect(xpSystem.getLevel()).toBe(2);
    });

    test('should not level up below threshold', async () => {
      const result = await xpSystem.addXP(50, 'Test');

      expect(result.leveledUp).toBe(false);
      expect(xpSystem.getLevel()).toBe(1);
    });

    test('should handle multiple level ups', async () => {
      const result = await xpSystem.addXP(500, 'Test');

      expect(result.leveledUp).toBe(true);
      expect(xpSystem.getLevel()).toBeGreaterThan(1);
    });

    test('should track current level XP correctly', async () => {
      await xpSystem.addXP(50, 'Test');

      expect(xpSystem.getCurrentLevelXP()).toBe(50);
      expect(xpSystem.getLevel()).toBe(1);
    });

    test('should reset current level XP after level up', async () => {
      await xpSystem.addXP(150, 'Test'); // Level 2 with 50 XP remaining

      expect(xpSystem.getLevel()).toBe(2);
      expect(xpSystem.getCurrentLevelXP()).toBe(50);
    });
  });

  describe('Level Formula', () => {
    test('should calculate level 1->2 requires 100 XP', () => {
      expect(xpSystem.getXPForNextLevel(1)).toBe(100);
    });

    test('should calculate level 2->3 requires 150 XP', () => {
      expect(xpSystem.getXPForNextLevel(2)).toBe(150);
    });

    test('should calculate level 5->6 requires 350 XP', () => {
      expect(xpSystem.getXPForNextLevel(5)).toBe(350);
    });

    test('should calculate level 10->11 requires 650 XP', () => {
      expect(xpSystem.getXPForNextLevel(10)).toBe(650);
    });

    test('should calculate total XP for level 10', () => {
      const totalXP = xpSystem.getTotalXPForLevel(10);
      expect(totalXP).toBeGreaterThan(4000);
      expect(totalXP).toBeLessThan(6000);
    });
  });

  describe('Level Calculation from XP', () => {
    test('should calculate correct level from 0 XP', () => {
      const result = xpSystem.calculateLevelFromXP(0);

      expect(result.level).toBe(1);
      expect(result.currentLevelXP).toBe(0);
    });

    test('should calculate correct level from 100 XP', () => {
      const result = xpSystem.calculateLevelFromXP(100);

      expect(result.level).toBe(2);
      expect(result.currentLevelXP).toBe(0);
    });

    test('should calculate correct level from 150 XP', () => {
      const result = xpSystem.calculateLevelFromXP(150);

      expect(result.level).toBe(2);
      expect(result.currentLevelXP).toBe(50);
    });

    test('should calculate correct level from 1000 XP', () => {
      const result = xpSystem.calculateLevelFromXP(1000);

      expect(result.level).toBeGreaterThan(3);
      expect(result.currentLevelXP).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Progress Tracking', () => {
    test('should calculate level progress percentage', async () => {
      await xpSystem.addXP(50, 'Test'); // 50/100 = 50%

      const progress = xpSystem.getLevelProgress();

      expect(progress).toBe(50);
    });

    test('should calculate 100% progress at level threshold', async () => {
      await xpSystem.addXP(100, 'Test'); // Level up

      const progress = xpSystem.getLevelProgress();

      expect(progress).toBeLessThanOrEqual(100);
    });

    test('should get recent XP history', async () => {
      await xpSystem.addXP(50, 'Test 1');
      await xpSystem.addXP(30, 'Test 2');
      await xpSystem.addXP(20, 'Test 3');

      const history = xpSystem.getRecentHistory(2);

      expect(history).toHaveLength(2);
      expect(history[1].source).toBe('Test 3');
    });
  });

  describe('Persistence', () => {
    test('should save to AsyncStorage', async () => {
      await xpSystem.addXP(100, 'Test');

      expect(AsyncStorage.setItem).toHaveBeenCalled();
    });

    test('should load from AsyncStorage', async () => {
      const mockData = {
        totalXP: 250,
        currentLevelXP: 50,
        level: 2,
        history: [],
        lastUpdated: Date.now(),
      };

      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify(mockData)
      );

      const newSystem = new XPSystem();
      await newSystem.load();

      expect(newSystem.getTotalXP()).toBe(250);
      expect(newSystem.getLevel()).toBe(2);
    });

    test('should handle corrupted data by recalculating', async () => {
      const mockData = {
        totalXP: 500,
        currentLevelXP: 0,
        level: 1, // Wrong level for 500 XP
        history: [],
        lastUpdated: Date.now(),
      };

      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify(mockData)
      );

      const newSystem = new XPSystem();
      await newSystem.load();

      // Should have recalculated the level
      expect(newSystem.getLevel()).toBeGreaterThan(1);
    });
  });

  describe('Statistics', () => {
    test('should provide accurate statistics', async () => {
      await xpSystem.addXP(100, 'Test 1');
      await xpSystem.addXP(50, 'Test 2', [{ name: 'Bonus', amount: 10 }]);

      const stats = xpSystem.getStatistics();

      expect(stats.totalXP).toBe(150);
      expect(stats.level).toBe(2);
      expect(stats.totalRewards).toBe(2);
      expect(stats.totalBonusXP).toBe(10);
    });

    test('should calculate average reward correctly', async () => {
      await xpSystem.addXP(100, 'Test 1');
      await xpSystem.addXP(200, 'Test 2');

      const stats = xpSystem.getStatistics();

      expect(stats.averageReward).toBe(150);
    });
  });

  describe('Reset', () => {
    test('should reset all data', async () => {
      await xpSystem.addXP(500, 'Test');
      await xpSystem.reset();

      expect(xpSystem.getTotalXP()).toBe(0);
      expect(xpSystem.getLevel()).toBe(1);
      expect(xpSystem.getCurrentLevelXP()).toBe(0);
    });
  });

  describe('Listeners', () => {
    test('should notify listeners on XP change', async () => {
      const listener = jest.fn();
      xpSystem.subscribe(listener);

      await xpSystem.addXP(100, 'Test');

      expect(listener).toHaveBeenCalled();
    });

    test('should allow unsubscribing', async () => {
      const listener = jest.fn();
      const unsubscribe = xpSystem.subscribe(listener);

      unsubscribe();
      await xpSystem.addXP(100, 'Test');

      expect(listener).not.toHaveBeenCalled();
    });
  });
});
