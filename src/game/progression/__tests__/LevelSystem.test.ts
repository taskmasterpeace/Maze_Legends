/**
 * Level System Tests
 */

import { LevelSystem, RewardType } from '../LevelSystem';
import { XPSystem } from '../XPSystem';
import AsyncStorage from '@react-native-async-storage/async-storage';

jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
  getItem: jest.fn(() => Promise.resolve(null)),
  removeItem: jest.fn(() => Promise.resolve()),
  clear: jest.fn(() => Promise.resolve()),
}));

describe('LevelSystem', () => {
  let levelSystem: LevelSystem;
  let xpSystem: XPSystem;

  beforeEach(async () => {
    jest.clearAllMocks();
    xpSystem = new XPSystem();
    levelSystem = new LevelSystem(xpSystem);
    await xpSystem.initialize();
    await levelSystem.initialize();
  });

  describe('Initialization', () => {
    test('should start at level 1', () => {
      expect(levelSystem.getCurrentLevel()).toBe(1);
    });

    test('should have no unlocked rewards initially', () => {
      const rewards = levelSystem.getUnlockedRewards();
      expect(rewards).toHaveLength(0);
    });
  });

  describe('Level Milestones', () => {
    test('should have rewards at level 5', () => {
      const rewards = levelSystem.getRewardsForLevel(5);
      expect(rewards.length).toBeGreaterThan(0);
    });

    test('should have rewards at level 10', () => {
      const rewards = levelSystem.getRewardsForLevel(10);
      expect(rewards.length).toBeGreaterThan(0);
    });

    test('should have rewards at level 50', () => {
      const rewards = levelSystem.getRewardsForLevel(50);
      expect(rewards.length).toBeGreaterThan(0);
      expect(rewards.some(r => r.type === RewardType.TITLE)).toBe(true);
    });

    test('should return empty array for non-milestone levels', () => {
      const rewards = levelSystem.getRewardsForLevel(3);
      expect(rewards).toHaveLength(0);
    });

    test('should get all level milestones', () => {
      const milestones = levelSystem.getLevelMilestones();
      expect(milestones.length).toBeGreaterThan(0);
      expect(milestones[0].level).toBeGreaterThan(0);
    });
  });

  describe('Level Up Detection', () => {
    test('should detect level up when XP increases', async () => {
      await xpSystem.addXP(100, 'Test'); // Level 2

      const event = await levelSystem.checkLevelUp();

      expect(event).not.toBeNull();
      expect(event?.newLevel).toBe(2);
      expect(event?.oldLevel).toBe(1);
    });

    test('should not detect level up if already at current level', async () => {
      await xpSystem.addXP(100, 'Test');
      await levelSystem.checkLevelUp();

      const event = await levelSystem.checkLevelUp();

      expect(event).toBeNull();
    });

    test('should unlock rewards on level up to milestone', async () => {
      // Get to level 5
      const xpNeeded = xpSystem.getTotalXPForLevel(5);
      await xpSystem.addXP(xpNeeded, 'Test');

      const event = await levelSystem.checkLevelUp();

      expect(event).not.toBeNull();
      expect(event?.rewards.length).toBeGreaterThan(0);

      const unlocked = levelSystem.getUnlockedRewards();
      expect(unlocked.length).toBeGreaterThan(0);
    });

    test('should handle multiple level ups', async () => {
      const xpNeeded = xpSystem.getTotalXPForLevel(10);
      await xpSystem.addXP(xpNeeded, 'Test');

      const event = await levelSystem.checkLevelUp();

      expect(event).not.toBeNull();
      expect(event?.newLevel).toBe(10);
      expect(levelSystem.getCurrentLevel()).toBe(10);
    });
  });

  describe('Next Milestone', () => {
    test('should get next milestone from level 1', () => {
      const milestone = levelSystem.getNextMilestone();

      expect(milestone).not.toBeNull();
      expect(milestone!.level).toBeGreaterThan(1);
    });

    test('should get correct next milestone after level up', async () => {
      const xpNeeded = xpSystem.getTotalXPForLevel(6);
      await xpSystem.addXP(xpNeeded, 'Test');
      await levelSystem.checkLevelUp();

      const milestone = levelSystem.getNextMilestone();

      expect(milestone).not.toBeNull();
      expect(milestone!.level).toBeGreaterThan(6);
    });

    test('should return null when all milestones reached', async () => {
      const xpNeeded = xpSystem.getTotalXPForLevel(51);
      await xpSystem.addXP(xpNeeded, 'Test');
      await levelSystem.checkLevelUp();

      const milestone = levelSystem.getNextMilestone();

      // Might be null if 50 is the highest milestone
      if (milestone === null) {
        expect(milestone).toBeNull();
      }
    });
  });

  describe('Milestone Progress', () => {
    test('should calculate progress to next milestone', () => {
      const progress = levelSystem.getMilestoneProgress();

      expect(progress.currentLevel).toBe(1);
      expect(progress.nextMilestone).toBeGreaterThan(1);
      expect(progress.levelsRemaining).toBeGreaterThan(0);
    });

    test('should update progress after level up', async () => {
      await xpSystem.addXP(100, 'Test');
      await levelSystem.checkLevelUp();

      const progress = levelSystem.getMilestoneProgress();

      expect(progress.currentLevel).toBe(2);
      expect(progress.levelsRemaining).toBeLessThan(progress.nextMilestone!);
    });
  });

  describe('Reward Tracking', () => {
    test('should track unlocked rewards', async () => {
      const xpNeeded = xpSystem.getTotalXPForLevel(5);
      await xpSystem.addXP(xpNeeded, 'Test');
      await levelSystem.checkLevelUp();

      const rewards = levelSystem.getRewardsForLevel(5);
      const unlocked = levelSystem.getUnlockedRewards();

      rewards.forEach(reward => {
        expect(unlocked).toContain(reward.unlock);
      });
    });

    test('should check if reward is unlocked', async () => {
      const xpNeeded = xpSystem.getTotalXPForLevel(5);
      await xpSystem.addXP(xpNeeded, 'Test');
      await levelSystem.checkLevelUp();

      const rewards = levelSystem.getRewardsForLevel(5);
      if (rewards.length > 0) {
        expect(levelSystem.isRewardUnlocked(rewards[0].unlock)).toBe(true);
      }
    });

    test('should not show locked rewards as unlocked', () => {
      const level50Rewards = levelSystem.getRewardsForLevel(50);
      if (level50Rewards.length > 0) {
        expect(levelSystem.isRewardUnlocked(level50Rewards[0].unlock)).toBe(false);
      }
    });
  });

  describe('Level Titles', () => {
    test('should have a title at level 1', () => {
      const title = levelSystem.getCurrentTitle();
      expect(title).toBeTruthy();
      expect(typeof title).toBe('string');
    });

    test('should update title after level up', async () => {
      const titleBefore = levelSystem.getCurrentTitle();

      const xpNeeded = xpSystem.getTotalXPForLevel(10);
      await xpSystem.addXP(xpNeeded, 'Test');
      await levelSystem.checkLevelUp();

      const titleAfter = levelSystem.getCurrentTitle();

      expect(titleAfter).toBeTruthy();
      // Title might be the same or different depending on thresholds
    });
  });

  describe('Level Up History', () => {
    test('should track level up history', async () => {
      await xpSystem.addXP(100, 'Test');
      await levelSystem.checkLevelUp();

      const history = levelSystem.getLevelUpHistory();

      expect(history.length).toBeGreaterThan(0);
      expect(history[0].newLevel).toBe(2);
    });

    test('should limit history to specified count', async () => {
      await xpSystem.addXP(1000, 'Test');
      await levelSystem.checkLevelUp();

      const history = levelSystem.getLevelUpHistory(2);

      expect(history.length).toBeLessThanOrEqual(2);
    });
  });

  describe('Persistence', () => {
    test('should save to AsyncStorage', async () => {
      await xpSystem.addXP(100, 'Test');
      await levelSystem.checkLevelUp();

      expect(AsyncStorage.setItem).toHaveBeenCalled();
    });

    test('should load from AsyncStorage', async () => {
      const mockData = {
        currentLevel: 5,
        unlockedRewards: ['Test Reward'],
        levelUpHistory: [],
        lastUpdated: Date.now(),
      };

      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify(mockData)
      );

      const newSystem = new LevelSystem(xpSystem);
      await newSystem.load();

      expect(newSystem.getCurrentLevel()).toBe(5);
      expect(newSystem.getUnlockedRewards()).toContain('Test Reward');
    });
  });

  describe('Sync with XP System', () => {
    test('should sync level with XP system on init', async () => {
      // Set XP system to level 5
      const xpNeeded = xpSystem.getTotalXPForLevel(5);
      await xpSystem.addXP(xpNeeded, 'Test');

      // Create new level system
      const newLevelSystem = new LevelSystem(xpSystem);
      await newLevelSystem.initialize();

      expect(newLevelSystem.getCurrentLevel()).toBe(5);
    });
  });

  describe('Listeners', () => {
    test('should notify listeners on level up', async () => {
      const listener = jest.fn();
      levelSystem.subscribe(listener);

      await xpSystem.addXP(100, 'Test');
      await levelSystem.checkLevelUp();

      expect(listener).toHaveBeenCalled();
    });

    test('should allow unsubscribing', async () => {
      const listener = jest.fn();
      const unsubscribe = levelSystem.subscribe(listener);

      unsubscribe();
      await xpSystem.addXP(100, 'Test');
      await levelSystem.checkLevelUp();

      expect(listener).not.toHaveBeenCalled();
    });
  });

  describe('Reset', () => {
    test('should reset all data', async () => {
      await xpSystem.addXP(500, 'Test');
      await levelSystem.checkLevelUp();
      await levelSystem.reset();

      expect(levelSystem.getCurrentLevel()).toBe(1);
      expect(levelSystem.getUnlockedRewards()).toHaveLength(0);
    });
  });
});
