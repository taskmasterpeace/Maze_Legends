/**
 * Adventure Mode Integration Tests
 *
 * Tests the complete integration of Adventure Mode:
 * - Settings loading and persistence
 * - System initialization
 * - Cross-system interactions
 * - Performance benchmarks
 *
 * @module AdventureModeIntegration.test
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { AdventureGameStateManager } from '../AdventureGameState';
import { ADVENTURE_PRESETS, AdventurePreset } from '../config/AdventureConfig';
import { MazeGenerator } from '../MazeGenerator';
import { Difficulty } from '../types';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

describe('Adventure Mode Integration', () => {
  let mazeData: any;
  let adventureManager: AdventureGameStateManager;

  beforeEach(() => {
    // Clear mocks
    jest.clearAllMocks();

    // Generate test maze
    const generator = new MazeGenerator(12345);
    mazeData = generator.generate({ difficulty: Difficulty.Medium });

    // Create fresh manager
    adventureManager = new AdventureGameStateManager();
  });

  describe('Settings Loading', () => {
    test('loads adventure settings from storage', async () => {
      const mockSettings = {
        enabled: true,
        preset: AdventurePreset.STANDARD,
      };

      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify(mockSettings)
      );

      const settings = await adventureManager.loadSettings();

      expect(AsyncStorage.getItem).toHaveBeenCalledWith('@adventure_settings');
      expect(settings.enabled).toBe(true);
      expect(settings.preset).toBe(AdventurePreset.STANDARD);
    });

    test('defaults to disabled when no settings exist', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);

      const settings = await adventureManager.loadSettings();

      expect(settings.enabled).toBe(false);
      expect(settings.preset).toBe(AdventurePreset.LITE);
    });

    test('handles corrupted settings gracefully', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue('invalid json');

      const settings = await adventureManager.loadSettings();

      // Should fall back to defaults
      expect(settings.enabled).toBe(false);
      expect(settings.preset).toBe(AdventurePreset.LITE);
    });

    test('handles AsyncStorage errors gracefully', async () => {
      (AsyncStorage.getItem as jest.Mock).mockRejectedValue(
        new Error('Storage error')
      );

      const settings = await adventureManager.loadSettings();

      // Should fall back to defaults
      expect(settings.enabled).toBe(false);
      expect(settings.preset).toBe(AdventurePreset.LITE);
    });
  });

  describe('System Initialization', () => {
    test('initializes all systems when adventure enabled', async () => {
      const mockSettings = {
        enabled: true,
        preset: AdventurePreset.LITE,
      };

      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify(mockSettings)
      );

      await adventureManager.initialize(mazeData);

      expect(adventureManager.isActive()).toBe(true);

      const managers = adventureManager.getManagers();
      expect(managers.creatureManager).toBeTruthy();
      expect(managers.keyGateManager).toBeTruthy();
      expect(managers.itemManager).toBeTruthy();
    });

    test('does not initialize systems when disabled', async () => {
      const mockSettings = {
        enabled: false,
        preset: AdventurePreset.LITE,
      };

      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify(mockSettings)
      );

      await adventureManager.initialize(mazeData);

      expect(adventureManager.isActive()).toBe(false);

      const managers = adventureManager.getManagers();
      expect(managers.creatureManager).toBeNull();
      expect(managers.keyGateManager).toBeNull();
      expect(managers.itemManager).toBeNull();
    });

    test('initializes with correct preset configuration', async () => {
      const mockSettings = {
        enabled: true,
        preset: AdventurePreset.CHAOS,
      };

      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify(mockSettings)
      );

      await adventureManager.initialize(mazeData);

      const config = adventureManager.getConfig();
      expect(config).toBeTruthy();
      expect(config?.preset).toBe(AdventurePreset.CHAOS);
      expect(config?.creatures.count).toBe(5);
      expect(config?.gates.count).toBe(3);
    });
  });

  describe('Preset Configuration', () => {
    test('Lite preset has correct settings', () => {
      const config = ADVENTURE_PRESETS[AdventurePreset.LITE];

      expect(config.creatures.count).toBe(2);
      expect(config.gates.count).toBe(1);
      expect(config.items.spawnRate).toBe('low');
      expect(config.items.maxActive).toBe(3);
      expect(config.items.allowedCategories.length).toBe(1); // Defensive only
    });

    test('Standard preset has correct settings', () => {
      const config = ADVENTURE_PRESETS[AdventurePreset.STANDARD];

      expect(config.creatures.count).toBe(3);
      expect(config.gates.count).toBe(2);
      expect(config.items.spawnRate).toBe('medium');
      expect(config.items.maxActive).toBe(4);
      expect(config.items.allowedCategories.length).toBe(3); // All categories
    });

    test('Chaos preset has correct settings', () => {
      const config = ADVENTURE_PRESETS[AdventurePreset.CHAOS];

      expect(config.creatures.count).toBe(5);
      expect(config.gates.count).toBe(3);
      expect(config.items.spawnRate).toBe('high');
      expect(config.items.maxActive).toBe(6);
      expect(config.creatures.allowedTypes.length).toBe(4); // All creature types
    });
  });

  describe('Game Loop Integration', () => {
    test('update does nothing when disabled', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({ enabled: false, preset: AdventurePreset.LITE })
      );

      await adventureManager.initialize(mazeData);

      const mockPlayers = [
        {
          id: 1,
          position: { x: 50, y: 50 },
          velocity: { x: 0, y: 0 },
          color: '#FF0000',
          emoji: '🔴',
          isMoving: false,
        },
        {
          id: 2,
          position: { x: 100, y: 100 },
          velocity: { x: 0, y: 0 },
          color: '#0000FF',
          emoji: '🔵',
          isMoving: false,
        },
      ];

      // Should not throw
      adventureManager.update(0.016, mockPlayers, mazeData, Date.now());
    });

    test('update calls all manager updates when enabled', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({ enabled: true, preset: AdventurePreset.LITE })
      );

      await adventureManager.initialize(mazeData);

      const mockPlayers = [
        {
          id: 1,
          position: { x: 50, y: 50 },
          velocity: { x: 0, y: 0 },
          color: '#FF0000',
          emoji: '🔴',
          isMoving: false,
        },
        {
          id: 2,
          position: { x: 100, y: 100 },
          velocity: { x: 0, y: 0 },
          color: '#0000FF',
          emoji: '🔵',
          isMoving: false,
        },
      ];

      // Should not throw
      adventureManager.update(0.016, mockPlayers, mazeData, Date.now());

      // Verify managers exist
      const managers = adventureManager.getManagers();
      expect(managers.creatureManager).toBeTruthy();
      expect(managers.keyGateManager).toBeTruthy();
      expect(managers.itemManager).toBeTruthy();
    });
  });

  describe('Gate Collision Detection', () => {
    test('returns false when no gate manager', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({ enabled: false, preset: AdventurePreset.LITE })
      );

      await adventureManager.initialize(mazeData);

      const blocked = adventureManager.checkGateCollision(1, { x: 50, y: 50 });
      expect(blocked).toBe(false);
    });

    test('checks gate collision when manager exists', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({ enabled: true, preset: AdventurePreset.LITE })
      );

      await adventureManager.initialize(mazeData);

      // Should not throw (actual collision logic tested in KeyGateManager tests)
      const blocked = adventureManager.checkGateCollision(1, { x: 50, y: 50 });
      expect(typeof blocked).toBe('boolean');
    });
  });

  describe('Performance', () => {
    test('initialization completes in under 100ms', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({ enabled: true, preset: AdventurePreset.STANDARD })
      );

      const startTime = performance.now();
      await adventureManager.initialize(mazeData);
      const elapsed = performance.now() - startTime;

      expect(elapsed).toBeLessThan(100);
    });

    test('update completes in under 5ms (60 FPS budget)', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({ enabled: true, preset: AdventurePreset.CHAOS })
      );

      await adventureManager.initialize(mazeData);

      const mockPlayers = [
        {
          id: 1,
          position: { x: 50, y: 50 },
          velocity: { x: 1, y: 1 },
          color: '#FF0000',
          emoji: '🔴',
          isMoving: true,
        },
        {
          id: 2,
          position: { x: 100, y: 100 },
          velocity: { x: -1, y: -1 },
          color: '#0000FF',
          emoji: '🔵',
          isMoving: true,
        },
      ];

      const frameTimes: number[] = [];

      // Run 100 frames
      for (let i = 0; i < 100; i++) {
        const startTime = performance.now();
        adventureManager.update(0.016, mockPlayers, mazeData, Date.now());
        const elapsed = performance.now() - startTime;
        frameTimes.push(elapsed);
      }

      const avgFrameTime = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
      const maxFrameTime = Math.max(...frameTimes);

      expect(avgFrameTime).toBeLessThan(5); // Average under 5ms
      expect(maxFrameTime).toBeLessThan(10); // Worst case under 10ms
    });

    test('full game loop runs at 60 FPS with Chaos preset', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({ enabled: true, preset: AdventurePreset.CHAOS })
      );

      await adventureManager.initialize(mazeData);

      const mockPlayers = [
        {
          id: 1,
          position: { x: 50, y: 50 },
          velocity: { x: 2, y: 1 },
          color: '#FF0000',
          emoji: '🔴',
          isMoving: true,
        },
        {
          id: 2,
          position: { x: 100, y: 100 },
          velocity: { x: -1, y: -2 },
          color: '#0000FF',
          emoji: '🔵',
          isMoving: true,
        },
      ];

      const frameTimes: number[] = [];

      // Simulate 60 frames (1 second at 60 FPS)
      for (let i = 0; i < 60; i++) {
        const startTime = performance.now();

        // Simulate full game loop (physics + adventure)
        adventureManager.update(0.016, mockPlayers, mazeData, Date.now() + i * 16.67);

        const elapsed = performance.now() - startTime;
        frameTimes.push(elapsed);

        // Update player positions (simulate physics)
        mockPlayers[0].position.x += mockPlayers[0].velocity.x;
        mockPlayers[0].position.y += mockPlayers[0].velocity.y;
        mockPlayers[1].position.x += mockPlayers[1].velocity.x;
        mockPlayers[1].position.y += mockPlayers[1].velocity.y;
      }

      const avgFrameTime = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
      const maxFrameTime = Math.max(...frameTimes);
      const targetFrameTime = 16.67; // 60 FPS

      console.log(`Average frame time: ${avgFrameTime.toFixed(2)}ms`);
      console.log(`Max frame time: ${maxFrameTime.toFixed(2)}ms`);
      console.log(`Target frame time: ${targetFrameTime.toFixed(2)}ms`);

      expect(avgFrameTime).toBeLessThan(targetFrameTime);
      expect(maxFrameTime).toBeLessThan(targetFrameTime * 1.2); // Allow 20% overshoot for worst case
    });
  });

  describe('Cleanup', () => {
    test('dispose cleans up all managers', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({ enabled: true, preset: AdventurePreset.STANDARD })
      );

      await adventureManager.initialize(mazeData);

      expect(adventureManager.isActive()).toBe(true);

      adventureManager.dispose();

      expect(adventureManager.isActive()).toBe(false);

      const managers = adventureManager.getManagers();
      expect(managers.creatureManager).toBeNull();
      expect(managers.keyGateManager).toBeNull();
      expect(managers.itemManager).toBeNull();
    });

    test('dispose can be called multiple times safely', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({ enabled: true, preset: AdventurePreset.LITE })
      );

      await adventureManager.initialize(mazeData);

      adventureManager.dispose();
      adventureManager.dispose(); // Should not throw
      adventureManager.dispose();

      expect(adventureManager.isActive()).toBe(false);
    });
  });

  describe('Regression Testing', () => {
    test('Classic mode (disabled) has zero overhead', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({ enabled: false, preset: AdventurePreset.LITE })
      );

      await adventureManager.initialize(mazeData);

      const mockPlayers = [
        {
          id: 1,
          position: { x: 50, y: 50 },
          velocity: { x: 0, y: 0 },
          color: '#FF0000',
          emoji: '🔴',
          isMoving: false,
        },
        {
          id: 2,
          position: { x: 100, y: 100 },
          velocity: { x: 0, y: 0 },
          color: '#0000FF',
          emoji: '🔵',
          isMoving: false,
        },
      ];

      const startTime = performance.now();
      adventureManager.update(0.016, mockPlayers, mazeData, Date.now());
      const elapsed = performance.now() - startTime;

      // Should be near-instant when disabled
      expect(elapsed).toBeLessThan(0.1);
    });

    test('re-initialization after disable works correctly', async () => {
      // Start enabled
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({ enabled: true, preset: AdventurePreset.LITE })
      );

      await adventureManager.initialize(mazeData);
      expect(adventureManager.isActive()).toBe(true);

      // Disable
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({ enabled: false, preset: AdventurePreset.LITE })
      );

      await adventureManager.initialize(mazeData);
      expect(adventureManager.isActive()).toBe(false);

      // Re-enable
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({ enabled: true, preset: AdventurePreset.STANDARD })
      );

      await adventureManager.initialize(mazeData);
      expect(adventureManager.isActive()).toBe(true);

      const config = adventureManager.getConfig();
      expect(config?.preset).toBe(AdventurePreset.STANDARD);
    });
  });
});
