/**
 * Campaign System Tests
 *
 * Comprehensive tests for campaign mode functionality.
 */

import { CampaignManager, StarRating, resetCampaignManagerInstance } from '../Campaign';
import { ProgressTracker } from '../ProgressTracker';
import { CAMPAIGN_LEVELS, getLevelById } from '../LevelConfig';
import { BossLevelManager, isBossLevel } from '../BossLevel';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
  getItem: jest.fn(() => Promise.resolve(null)),
  removeItem: jest.fn(() => Promise.resolve()),
  clear: jest.fn(() => Promise.resolve()),
}));

// Mock ProfileManager
jest.mock('../../progression/ProfileManager', () => ({
  getProfileManager: () => ({
    addXP: jest.fn(() => Promise.resolve({
      xpReward: { newTotal: 1000, leveledUp: false }
    }))
  })
}));

describe('Campaign System', () => {
  let campaignManager: CampaignManager;

  beforeEach(async () => {
    resetCampaignManagerInstance();
    campaignManager = new CampaignManager();
    await campaignManager.initialize();
  });

  describe('Initialization', () => {
    test('should initialize successfully', async () => {
      expect(campaignManager).toBeDefined();
      const progress = campaignManager.getProgress();
      expect(progress).toBeDefined();
      expect(progress.currentWorld).toBe(1);
      expect(progress.currentLevel).toBe(1);
    });

    test('should have 50 campaign levels defined', () => {
      expect(CAMPAIGN_LEVELS).toHaveLength(50);
    });

    test('should have 5 worlds with 10 levels each', () => {
      for (let worldId = 1; worldId <= 5; worldId++) {
        const worldLevels = CAMPAIGN_LEVELS.filter(l => l.worldId === worldId);
        expect(worldLevels).toHaveLength(10);
      }
    });

    test('should have boss levels at positions 10, 20, 30, 40, 50', () => {
      const bossLevels = CAMPAIGN_LEVELS.filter(l => l.isBoss);
      expect(bossLevels).toHaveLength(5);
      expect(bossLevels.map(l => l.absoluteLevel)).toEqual([10, 20, 30, 40, 50]);
    });
  });

  describe('Level Unlocking', () => {
    test('first level should be unlocked', () => {
      expect(campaignManager.isLevelUnlocked('world1_level1')).toBe(true);
    });

    test('second level should be locked initially', () => {
      expect(campaignManager.isLevelUnlocked('world1_level2')).toBe(false);
    });

    test('should unlock next level after completion', async () => {
      await campaignManager.completeLevel('world1_level1', 20);
      expect(campaignManager.isLevelUnlocked('world1_level2')).toBe(true);
    });

    test('should unlock world 2 after completing world 1 boss', async () => {
      // Complete levels 1-9
      for (let i = 1; i <= 9; i++) {
        await campaignManager.completeLevel(`world1_level${i}`, 30);
      }

      expect(campaignManager.isWorldUnlocked(2)).toBe(false);

      // Complete boss (level 10)
      await campaignManager.completeLevel('world1_level10', 60);

      expect(campaignManager.isWorldUnlocked(2)).toBe(true);
    });

    test('world 1 should always be unlocked', () => {
      expect(campaignManager.isWorldUnlocked(1)).toBe(true);
    });

    test('worlds 2-5 should be locked initially', () => {
      expect(campaignManager.isWorldUnlocked(2)).toBe(false);
      expect(campaignManager.isWorldUnlocked(3)).toBe(false);
      expect(campaignManager.isWorldUnlocked(4)).toBe(false);
      expect(campaignManager.isWorldUnlocked(5)).toBe(false);
    });
  });

  describe('Star Rating System', () => {
    test('should calculate gold star for fast completion', () => {
      const level = getLevelById('world1_level1')!;
      const stars = campaignManager.calculateStars(level, 10);
      expect(stars).toBe(StarRating.GOLD);
    });

    test('should calculate silver star for medium completion', () => {
      const level = getLevelById('world1_level1')!;
      const stars = campaignManager.calculateStars(level, 20);
      expect(stars).toBe(StarRating.SILVER);
    });

    test('should calculate bronze star for slow completion', () => {
      const level = getLevelById('world1_level1')!;
      const stars = campaignManager.calculateStars(level, 35);
      expect(stars).toBe(StarRating.BRONZE);
    });

    test('should give bronze star even if over threshold', () => {
      const level = getLevelById('world1_level1')!;
      const stars = campaignManager.calculateStars(level, 100);
      expect(stars).toBe(StarRating.BRONZE);
    });
  });

  describe('Level Completion', () => {
    test('should complete level successfully', async () => {
      const result = await campaignManager.completeLevel('world1_level1', 20);

      expect(result.completed).toBe(true);
      expect(result.stars).toBe(StarRating.SILVER);
      expect(result.time).toBe(20);
      expect(result.isNewBest).toBe(true);
    });

    test('should not allow completing locked level', async () => {
      await expect(
        campaignManager.completeLevel('world1_level5', 20)
      ).rejects.toThrow('Level not unlocked');
    });

    test('should update best time on better completion', async () => {
      await campaignManager.completeLevel('world1_level1', 30);
      const result = await campaignManager.completeLevel('world1_level1', 15);

      expect(result.isNewBest).toBe(true);
      expect(result.previousStars).toBe(StarRating.SILVER);
      expect(result.stars).toBe(StarRating.GOLD);
    });

    test('should not update best time on worse completion', async () => {
      await campaignManager.completeLevel('world1_level1', 15);
      const result = await campaignManager.completeLevel('world1_level1', 30);

      expect(result.isNewBest).toBe(false);
    });

    test('should award XP on completion', async () => {
      const result = await campaignManager.completeLevel('world1_level1', 20);
      expect(result.xpEarned).toBeGreaterThan(0);
    });

    test('should reject completion if perfect run required but not met', async () => {
      // Complete levels to unlock level with perfect run requirement
      for (let i = 1; i <= 24; i++) {
        const levelId = `world${Math.ceil(i / 10)}_level${((i - 1) % 10) + 1}`;
        await campaignManager.completeLevel(levelId, 50);
      }

      await expect(
        campaignManager.completeLevel('world3_level5', 50, { perfectRun: false })
      ).rejects.toThrow('Perfect run required');
    });
  });

  describe('Campaign Statistics', () => {
    test('should return correct initial statistics', () => {
      const stats = campaignManager.getCampaignStats();

      expect(stats.totalLevels).toBe(50);
      expect(stats.completedLevels).toBe(0);
      expect(stats.totalStars).toBe(0);
      expect(stats.maxStars).toBe(150);
      expect(stats.completionPercentage).toBe(0);
    });

    test('should update statistics after completions', async () => {
      await campaignManager.completeLevel('world1_level1', 15);
      await campaignManager.completeLevel('world1_level2', 20);

      const stats = campaignManager.getCampaignStats();

      expect(stats.completedLevels).toBe(2);
      expect(stats.totalStars).toBe(5); // Gold + Silver
      expect(stats.completionPercentage).toBe(4); // 2/50 = 4%
    });

    test('should calculate world progress correctly', async () => {
      await campaignManager.completeLevel('world1_level1', 15);

      const stats = campaignManager.getCampaignStats();
      const world1Progress = stats.worldProgress[0];

      expect(world1Progress.worldId).toBe(1);
      expect(world1Progress.levelsCompleted).toBe(1);
      expect(world1Progress.starsEarned).toBe(3);
      expect(world1Progress.maxStars).toBe(30);
    });
  });

  describe('Next Level Navigation', () => {
    test('should return first level as next level initially', () => {
      const next = campaignManager.getNextLevel();
      expect(next?.id).toBe('world1_level1');
    });

    test('should return next unlocked level', async () => {
      await campaignManager.completeLevel('world1_level1', 20);

      const next = campaignManager.getNextLevel();
      expect(next?.id).toBe('world1_level2');
    });

    test('should return null when all levels completed', async () => {
      // Complete all levels
      for (const level of CAMPAIGN_LEVELS) {
        try {
          await campaignManager.completeLevel(level.id, level.starThresholds.gold - 1);
        } catch (e) {
          // Skip if level not unlocked yet
        }
      }

      const next = campaignManager.getNextLevel();
      expect(next).toBeNull();
    });
  });

  describe('Recommended Level', () => {
    test('should recommend first uncompleted level', () => {
      const recommended = campaignManager.getRecommendedLevel();
      expect(recommended?.id).toBe('world1_level1');
    });

    test('should recommend level with less than 3 stars', async () => {
      await campaignManager.completeLevel('world1_level1', 30); // Bronze

      const recommended = campaignManager.getRecommendedLevel();
      expect(recommended?.id).toBe('world1_level2'); // Next uncompleted
    });
  });

  describe('World Progress', () => {
    test('should get world levels with progress', () => {
      const worldLevels = campaignManager.getWorldLevels(1);

      expect(worldLevels).toHaveLength(10);
      expect(worldLevels[0].level.id).toBe('world1_level1');
      expect(worldLevels[0].unlocked).toBe(true);
      expect(worldLevels[1].unlocked).toBe(false);
    });

    test('should get boss level for world', () => {
      const boss = campaignManager.getBossLevel(1);

      expect(boss).toBeDefined();
      expect(boss?.level.id).toBe('world1_level10');
      expect(boss?.level.isBoss).toBe(true);
    });

    test('should calculate world completion percentage', async () => {
      await campaignManager.completeLevel('world1_level1', 20);
      await campaignManager.completeLevel('world1_level2', 20);

      const percentage = campaignManager.getWorldCompletionPercentage(1);
      expect(percentage).toBe(20); // 2/10 = 20%
    });

    test('should get world star count', async () => {
      await campaignManager.completeLevel('world1_level1', 15); // Gold
      await campaignManager.completeLevel('world1_level2', 25); // Silver

      const stars = campaignManager.getWorldStars(1);
      expect(stars.earned).toBe(5); // 3 + 2
      expect(stars.max).toBe(30);
    });
  });

  describe('Achievements', () => {
    test('should have achievement definitions', () => {
      const achievements = campaignManager.getAchievements();
      expect(achievements.length).toBeGreaterThan(0);
    });

    test('should unlock first win achievement', async () => {
      await campaignManager.completeLevel('world1_level1', 20);

      const achievements = campaignManager.getAchievements();
      const firstWin = achievements.find(a => a.id === 'first_win');

      expect(firstWin?.unlocked).toBe(true);
    });

    test('should track star collector achievement progress', async () => {
      await campaignManager.completeLevel('world1_level1', 15); // 3 stars

      const achievements = campaignManager.getAchievements();
      const starCollector = achievements.find(a => a.id === '50_stars');

      expect(starCollector?.progress).toBe(3);
      expect(starCollector?.unlocked).toBe(false);
    });
  });

  describe('Campaign Completion Check', () => {
    test('should return false for incomplete campaign', () => {
      expect(campaignManager.isCampaignComplete()).toBe(false);
    });

    test('should return true when all levels have gold stars', async () => {
      // Mock completing all levels with gold
      for (const level of CAMPAIGN_LEVELS) {
        try {
          await campaignManager.completeLevel(level.id, level.starThresholds.gold - 1);
        } catch (e) {
          // Continue
        }
      }

      expect(campaignManager.isCampaignComplete()).toBe(true);
    });
  });

  describe('Boss Level Integration', () => {
    test('should identify boss levels correctly', () => {
      expect(isBossLevel('world1_level10')).toBe(true);
      expect(isBossLevel('world1_level1')).toBe(false);
    });

    test('should have correct number of AI opponents for boss', () => {
      const boss = getLevelById('world1_level10')!;
      expect(boss.aiCount).toBeGreaterThan(1);
    });

    test('boss level manager should initialize boss battle', () => {
      const bossManager = new BossLevelManager();
      const bossLevel = getLevelById('world1_level10')!;

      const config = bossManager.initializeBossBattle(bossLevel);

      expect(config).toBeDefined();
      expect(config?.levelId).toBe('world1_level10');
      expect(config?.aiOpponents.length).toBeGreaterThan(0);
    });
  });

  describe('Progress Persistence', () => {
    test('should save progress after completion', async () => {
      const AsyncStorage = require('@react-native-async-storage/async-storage');

      await campaignManager.completeLevel('world1_level1', 20);

      expect(AsyncStorage.setItem).toHaveBeenCalled();
    });
  });

  describe('Personal Bests', () => {
    test('should track personal bests', async () => {
      await campaignManager.completeLevel('world1_level1', 20);
      await campaignManager.completeLevel('world1_level2', 25);

      const bests = campaignManager.getPersonalBests();

      expect(bests).toHaveLength(2);
      expect(bests[0].levelId).toBe('world1_level1');
      expect(bests[0].bestTime).toBe(20);
    });
  });

  describe('Progress Reset', () => {
    test('should reset progress', async () => {
      await campaignManager.completeLevel('world1_level1', 20);
      await campaignManager.resetProgress();

      const stats = campaignManager.getCampaignStats();
      expect(stats.completedLevels).toBe(0);
      expect(stats.totalStars).toBe(0);
    });
  });
});
