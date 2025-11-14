/**
 * Unlockables Manager Tests
 */

import { UnlockablesManager, UnlockableCategory } from '../Unlockables';
import AsyncStorage from '@react-native-async-storage/async-storage';

jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
  getItem: jest.fn(() => Promise.resolve(null)),
  removeItem: jest.fn(() => Promise.resolve()),
  clear: jest.fn(() => Promise.resolve()),
}));

describe('UnlockablesManager', () => {
  let manager: UnlockablesManager;

  beforeEach(async () => {
    jest.clearAllMocks();
    manager = new UnlockablesManager();
    await manager.initialize();
  });

  describe('Initialization', () => {
    test('should have default emoji collection unlocked', () => {
      const emojis = manager.getUnlockedEmojis();
      expect(emojis.length).toBeGreaterThan(0);
    });

    test('should have default trail unlocked', () => {
      const trails = manager.getUnlockedTrails();
      expect(trails.length).toBeGreaterThan(0);
      expect(trails.some(t => t.id === 'none')).toBe(true);
    });

    test('should have default theme unlocked', () => {
      const themes = manager.getUnlockedThemes();
      expect(themes.length).toBeGreaterThan(0);
      expect(themes.some(t => t.id === 'default')).toBe(true);
    });

    test('should have default sound pack unlocked', () => {
      const packs = manager.getUnlockedSoundPacks();
      expect(packs.length).toBeGreaterThan(0);
      expect(packs.some(p => p.id === 'default')).toBe(true);
    });
  });

  describe('Emoji Collections', () => {
    test('should get all emoji collections', () => {
      const collections = manager.getEmojiCollections();
      expect(collections.length).toBeGreaterThan(1);
    });

    test('should get unlocked emoji collections', () => {
      const unlocked = manager.getUnlockedEmojiCollections();
      expect(unlocked.length).toBeGreaterThan(0);
      expect(unlocked.every(c => c.unlocked)).toBe(true);
    });

    test('should get all unlocked emojis', () => {
      const emojis = manager.getUnlockedEmojis();
      expect(Array.isArray(emojis)).toBe(true);
      expect(emojis.length).toBeGreaterThan(0);
    });

    test('should check if specific emoji is unlocked', () => {
      const emojis = manager.getUnlockedEmojis();
      if (emojis.length > 0) {
        expect(manager.isEmojiUnlocked(emojis[0])).toBe(true);
      }
    });

    test('should not show locked emoji as unlocked', () => {
      const allCollections = manager.getEmojiCollections();
      const lockedCollection = allCollections.find(c => !c.unlocked);

      if (lockedCollection && lockedCollection.emojis.length > 0) {
        expect(manager.isEmojiUnlocked(lockedCollection.emojis[0])).toBe(false);
      }
    });
  });

  describe('Trails', () => {
    test('should get all trails', () => {
      const trails = manager.getTrails();
      expect(trails.length).toBeGreaterThan(1);
    });

    test('should get unlocked trails', () => {
      const unlocked = manager.getUnlockedTrails();
      expect(unlocked.length).toBeGreaterThan(0);
      expect(unlocked.every(t => t.unlocked)).toBe(true);
    });

    test('should check if specific trail is unlocked', () => {
      expect(manager.isTrailUnlocked('none')).toBe(true);
    });

    test('should not show locked trail as unlocked', () => {
      const allTrails = manager.getTrails();
      const lockedTrail = allTrails.find(t => !t.unlocked);

      if (lockedTrail) {
        expect(manager.isTrailUnlocked(lockedTrail.id)).toBe(false);
      }
    });
  });

  describe('Themes', () => {
    test('should get all themes', () => {
      const themes = manager.getThemes();
      expect(themes.length).toBeGreaterThan(1);
    });

    test('should get unlocked themes', () => {
      const unlocked = manager.getUnlockedThemes();
      expect(unlocked.length).toBeGreaterThan(0);
      expect(unlocked.every(t => t.unlocked)).toBe(true);
    });

    test('should check if specific theme is unlocked', () => {
      expect(manager.isThemeUnlocked('default')).toBe(true);
    });

    test('should have color properties', () => {
      const themes = manager.getThemes();
      if (themes.length > 0) {
        expect(themes[0].primaryColor).toBeDefined();
        expect(themes[0].secondaryColor).toBeDefined();
      }
    });
  });

  describe('Sound Packs', () => {
    test('should get all sound packs', () => {
      const packs = manager.getSoundPacks();
      expect(packs.length).toBeGreaterThan(1);
    });

    test('should get unlocked sound packs', () => {
      const unlocked = manager.getUnlockedSoundPacks();
      expect(unlocked.length).toBeGreaterThan(0);
      expect(unlocked.every(p => p.unlocked)).toBe(true);
    });

    test('should check if specific sound pack is unlocked', () => {
      expect(manager.isSoundPackUnlocked('default')).toBe(true);
    });
  });

  describe('Unlock by Level', () => {
    test('should unlock items at level 5', async () => {
      const unlocked = await manager.unlockByLevel(5);

      expect(unlocked.length).toBeGreaterThan(0);
    });

    test('should unlock items at level 10', async () => {
      const unlocked = await manager.unlockByLevel(10);

      expect(unlocked.length).toBeGreaterThan(0);
    });

    test('should unlock items at level 50', async () => {
      const unlocked = await manager.unlockByLevel(50);

      // At level 50, all items should be unlocked
      expect(unlocked.length).toBeGreaterThan(0);
    });

    test('should not unlock same items twice', async () => {
      await manager.unlockByLevel(10);
      const unlocked2 = await manager.unlockByLevel(10);

      expect(unlocked2).toHaveLength(0);
    });

    test('should unlock all items at high level', async () => {
      await manager.unlockByLevel(100);

      const stats = manager.getUnlockStats();
      expect(stats.unlockedEmojis).toBe(stats.totalEmojis);
      expect(stats.unlockedTrails).toBe(stats.totalTrails);
      expect(stats.unlockedThemes).toBe(stats.totalThemes);
      expect(stats.unlockedSoundPacks).toBe(stats.totalSoundPacks);
    });

    test('should save after unlocking', async () => {
      await manager.unlockByLevel(10);

      expect(AsyncStorage.setItem).toHaveBeenCalled();
    });
  });

  describe('Unlock Statistics', () => {
    test('should provide accurate unlock stats', () => {
      const stats = manager.getUnlockStats();

      expect(stats.totalEmojis).toBeGreaterThan(0);
      expect(stats.unlockedEmojis).toBeGreaterThan(0);
      expect(stats.totalTrails).toBeGreaterThan(0);
      expect(stats.unlockedTrails).toBeGreaterThan(0);
      expect(stats.overallProgress).toBeGreaterThanOrEqual(0);
      expect(stats.overallProgress).toBeLessThanOrEqual(100);
    });

    test('should show 100% progress when all unlocked', async () => {
      await manager.unlockByLevel(100);

      const stats = manager.getUnlockStats();

      expect(stats.overallProgress).toBe(100);
    });

    test('should calculate progress correctly', async () => {
      const statsBefore = manager.getUnlockStats();

      await manager.unlockByLevel(20);

      const statsAfter = manager.getUnlockStats();

      expect(statsAfter.overallProgress).toBeGreaterThan(statsBefore.overallProgress);
    });
  });

  describe('Next Unlockables', () => {
    test('should get next unlockables from level 1', () => {
      const next = manager.getNextUnlockables(1, 5);

      expect(next.length).toBeGreaterThan(0);
      expect(next.length).toBeLessThanOrEqual(5);
      expect(next[0].level).toBeGreaterThan(1);
    });

    test('should sort next unlockables by level', () => {
      const next = manager.getNextUnlockables(1, 10);

      for (let i = 1; i < next.length; i++) {
        expect(next[i].level).toBeGreaterThanOrEqual(next[i - 1].level);
      }
    });

    test('should calculate levels remaining correctly', () => {
      const next = manager.getNextUnlockables(5, 5);

      next.forEach(item => {
        expect(item.levelsRemaining).toBe(item.level - 5);
      });
    });

    test('should exclude already unlocked items', async () => {
      await manager.unlockByLevel(10);

      const next = manager.getNextUnlockables(10, 5);

      next.forEach(item => {
        expect(item.level).toBeGreaterThan(10);
      });
    });

    test('should return empty array when all unlocked', async () => {
      await manager.unlockByLevel(100);

      const next = manager.getNextUnlockables(100, 5);

      expect(next).toHaveLength(0);
    });
  });

  describe('Persistence', () => {
    test('should save to AsyncStorage', async () => {
      await manager.unlockByLevel(10);

      expect(AsyncStorage.setItem).toHaveBeenCalled();
    });

    test('should load from AsyncStorage', async () => {
      const mockData = {
        emojiCollections: manager.getEmojiCollections().map(c => ({
          ...c,
          unlocked: true,
        })),
        trails: manager.getTrails().map(t => ({ ...t, unlocked: true })),
        themes: manager.getThemes().map(t => ({ ...t, unlocked: true })),
        soundPacks: manager.getSoundPacks().map(p => ({ ...p, unlocked: true })),
        lastUpdated: Date.now(),
      };

      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify(mockData)
      );

      const newManager = new UnlockablesManager();
      await newManager.load();

      const stats = newManager.getUnlockStats();
      expect(stats.overallProgress).toBe(100);
    });

    test('should merge new items with saved data', async () => {
      // Simulate saved data with older version (fewer items)
      const mockData = {
        emojiCollections: manager.getEmojiCollections().slice(0, 2),
        trails: manager.getTrails().slice(0, 2),
        themes: manager.getThemes().slice(0, 2),
        soundPacks: manager.getSoundPacks().slice(0, 2),
        lastUpdated: Date.now(),
      };

      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify(mockData)
      );

      const newManager = new UnlockablesManager();
      await newManager.load();

      // Should have all items from defaults, not just saved ones
      expect(newManager.getEmojiCollections().length).toBeGreaterThan(2);
    });
  });

  describe('Listeners', () => {
    test('should notify listeners on unlock', async () => {
      const listener = jest.fn();
      manager.subscribe(listener);

      await manager.unlockByLevel(10);

      expect(listener).toHaveBeenCalled();
    });

    test('should provide category and item to listener', async () => {
      const listener = jest.fn();
      manager.subscribe(listener);

      await manager.unlockByLevel(10);

      const calls = listener.mock.calls;
      if (calls.length > 0) {
        expect(calls[0][0]).toBeDefined(); // category
        expect(calls[0][1]).toBeDefined(); // item id
      }
    });

    test('should allow unsubscribing', async () => {
      const listener = jest.fn();
      const unsubscribe = manager.subscribe(listener);

      unsubscribe();
      await manager.unlockByLevel(10);

      expect(listener).not.toHaveBeenCalled();
    });
  });

  describe('Reset', () => {
    test('should reset all unlockables', async () => {
      await manager.unlockByLevel(50);
      await manager.reset();

      const stats = manager.getUnlockStats();

      // Only starter items should be unlocked
      expect(stats.overallProgress).toBeLessThan(100);
      expect(manager.isTrailUnlocked('none')).toBe(true);
      expect(manager.isThemeUnlocked('default')).toBe(true);
    });

    test('should maintain default unlocks after reset', async () => {
      await manager.reset();

      expect(manager.getUnlockedEmojis().length).toBeGreaterThan(0);
      expect(manager.getUnlockedTrails().length).toBeGreaterThan(0);
      expect(manager.getUnlockedThemes().length).toBeGreaterThan(0);
    });
  });
});
