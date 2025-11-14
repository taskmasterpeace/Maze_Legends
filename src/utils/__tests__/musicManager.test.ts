/**
 * Tests for MusicManager
 *
 * Tests the music management system including:
 * - Singleton pattern
 * - Play/pause/stop/resume functionality
 * - Volume control
 * - Settings persistence
 * - Crossfade logic
 * - Graceful failure when MP3 files are missing
 */

import { MusicManager, MUSIC_TRACKS } from '../musicManager';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Sound from 'react-native-sound';

// Mock react-native-sound
jest.mock('react-native-sound');

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}));

describe('MusicManager', () => {
  let musicManager: MusicManager;
  let mockSound: any;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();

    // Create mock sound instance
    mockSound = {
      play: jest.fn((callback) => callback?.(true)),
      stop: jest.fn(),
      pause: jest.fn(),
      setVolume: jest.fn(),
      getVolume: jest.fn(() => 0.7),
      setNumberOfLoops: jest.fn(),
      isPlaying: jest.fn(() => true),
      release: jest.fn(),
    };

    // Mock Sound constructor
    (Sound as any).mockImplementation((filename: string, basePath: string, callback: Function) => {
      // Simulate successful load
      setTimeout(() => callback(null), 0);
      return mockSound;
    });

    // Mock Sound static methods
    Sound.setCategory = jest.fn();
    Sound.MAIN_BUNDLE = 'MAIN_BUNDLE';

    // Get fresh instance
    musicManager = MusicManager.getInstance();
  });

  afterEach(() => {
    musicManager.cleanup();
  });

  describe('Singleton Pattern', () => {
    test('should return the same instance', () => {
      const instance1 = MusicManager.getInstance();
      const instance2 = MusicManager.getInstance();

      expect(instance1).toBe(instance2);
    });

    test('should set sound category on construction', () => {
      expect(Sound.setCategory).toHaveBeenCalledWith('Playback');
    });
  });

  describe('Initialization', () => {
    test('should initialize successfully', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);

      await musicManager.initialize();

      expect(AsyncStorage.getItem).toHaveBeenCalled();
    });

    test('should load settings from AsyncStorage', async () => {
      (AsyncStorage.getItem as jest.Mock)
        .mockResolvedValueOnce(JSON.stringify(false)) // music_enabled
        .mockResolvedValueOnce('0.5') // music_volume
        .mockResolvedValueOnce('custom_pack'); // music_pack

      await musicManager.initialize();

      expect(musicManager.isEnabled()).toBe(false);
      expect(musicManager.getVolume()).toBe(0.5);
      expect(musicManager.getMusicPack()).toBe('custom_pack');
    });

    test('should handle initialization errors gracefully', async () => {
      (AsyncStorage.getItem as jest.Mock).mockRejectedValue(new Error('Storage error'));

      await expect(musicManager.initialize()).resolves.not.toThrow();
    });
  });

  describe('Play Track', () => {
    beforeEach(async () => {
      await musicManager.initialize();
      musicManager.enable();
    });

    test('should play a track', async () => {
      await musicManager.playTrack('MAIN_MENU');

      expect(Sound).toHaveBeenCalledWith(
        expect.stringContaining('main_menu.mp3'),
        Sound.MAIN_BUNDLE,
        expect.any(Function)
      );
      expect(mockSound.play).toHaveBeenCalled();
    });

    test('should set loop mode', async () => {
      await musicManager.playTrack('MAIN_MENU', { loop: true });

      expect(mockSound.setNumberOfLoops).toHaveBeenCalledWith(-1);
    });

    test('should set volume', async () => {
      await musicManager.playTrack('MAIN_MENU', { volume: 0.5 });

      expect(mockSound.setVolume).toHaveBeenCalledWith(0.5);
    });

    test('should not play when disabled', async () => {
      musicManager.disable();

      await musicManager.playTrack('MAIN_MENU');

      expect(mockSound.play).not.toHaveBeenCalled();
    });

    test('should not restart if already playing same track', async () => {
      await musicManager.playTrack('MAIN_MENU');
      mockSound.play.mockClear();

      await musicManager.playTrack('MAIN_MENU');

      expect(mockSound.play).not.toHaveBeenCalled();
    });

    test('should handle missing track gracefully', async () => {
      // Mock Sound to fail loading
      (Sound as any).mockImplementationOnce((filename: string, basePath: string, callback: Function) => {
        setTimeout(() => callback(new Error('File not found')), 0);
        return mockSound;
      });

      await expect(musicManager.playTrack('MAIN_MENU')).resolves.not.toThrow();
    });
  });

  describe('Stop Track', () => {
    beforeEach(async () => {
      await musicManager.initialize();
      musicManager.enable();
      await musicManager.playTrack('MAIN_MENU');
    });

    test('should stop current track', async () => {
      await musicManager.stopCurrentTrack();

      expect(mockSound.stop).toHaveBeenCalled();
    });

    test('should fade out when duration specified', async () => {
      await musicManager.stopCurrentTrack(1000);

      expect(mockSound.setVolume).toHaveBeenCalled();
      expect(mockSound.stop).toHaveBeenCalled();
    });

    test('should do nothing if no track playing', async () => {
      await musicManager.stopCurrentTrack();
      mockSound.stop.mockClear();

      await musicManager.stopCurrentTrack();

      expect(mockSound.stop).not.toHaveBeenCalled();
    });
  });

  describe('Pause and Resume', () => {
    beforeEach(async () => {
      await musicManager.initialize();
      musicManager.enable();
      await musicManager.playTrack('MAIN_MENU');
    });

    test('should pause music', () => {
      musicManager.pauseMusic();

      expect(mockSound.pause).toHaveBeenCalled();
    });

    test('should resume music', () => {
      musicManager.resumeMusic();

      expect(mockSound.play).toHaveBeenCalled();
    });

    test('should handle pause when no track playing', () => {
      musicManager.cleanup();

      expect(() => musicManager.pauseMusic()).not.toThrow();
    });

    test('should handle resume when no track playing', () => {
      musicManager.cleanup();

      expect(() => musicManager.resumeMusic()).not.toThrow();
    });
  });

  describe('Volume Control', () => {
    beforeEach(async () => {
      await musicManager.initialize();
    });

    test('should set volume', () => {
      musicManager.setVolume(0.5);

      expect(musicManager.getVolume()).toBe(0.5);
    });

    test('should clamp volume to 0-1 range', () => {
      musicManager.setVolume(1.5);
      expect(musicManager.getVolume()).toBe(1);

      musicManager.setVolume(-0.5);
      expect(musicManager.getVolume()).toBe(0);
    });

    test('should update current track volume', async () => {
      musicManager.enable();
      await musicManager.playTrack('MAIN_MENU');

      musicManager.setVolume(0.3);

      expect(mockSound.setVolume).toHaveBeenCalledWith(0.3);
    });

    test('should persist volume to storage', async () => {
      musicManager.setVolume(0.8);

      await new Promise(resolve => setTimeout(resolve, 100)); // Wait for async storage

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '@music_volume',
        '0.8'
      );
    });
  });

  describe('Enable and Disable', () => {
    beforeEach(async () => {
      await musicManager.initialize();
    });

    test('should enable music', () => {
      musicManager.enable();

      expect(musicManager.isEnabled()).toBe(true);
    });

    test('should disable music', () => {
      musicManager.disable();

      expect(musicManager.isEnabled()).toBe(false);
    });

    test('should stop music when disabled', async () => {
      musicManager.enable();
      await musicManager.playTrack('MAIN_MENU');

      musicManager.disable();

      expect(mockSound.stop).toHaveBeenCalled();
    });

    test('should persist enabled state', async () => {
      musicManager.enable();

      await new Promise(resolve => setTimeout(resolve, 100));

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '@music_enabled',
        JSON.stringify(true)
      );
    });
  });

  describe('Playing State', () => {
    beforeEach(async () => {
      await musicManager.initialize();
      musicManager.enable();
    });

    test('should return false when not playing', () => {
      expect(musicManager.isPlaying()).toBe(false);
    });

    test('should return true when playing', async () => {
      await musicManager.playTrack('MAIN_MENU');

      expect(musicManager.isPlaying()).toBe(true);
    });

    test('should return current track ID', async () => {
      await musicManager.playTrack('MAIN_MENU');

      expect(musicManager.getCurrentTrack()).toBe('menu/main_menu');
    });

    test('should return null when no track playing', () => {
      expect(musicManager.getCurrentTrack()).toBe(null);
    });
  });

  describe('Crossfade', () => {
    beforeEach(async () => {
      await musicManager.initialize();
      musicManager.enable();
    });

    test('should crossfade between tracks', async () => {
      await musicManager.playTrack('MAIN_MENU');
      const firstSound = mockSound;

      // Create new mock for second track
      const secondSound = { ...mockSound };
      (Sound as any).mockImplementationOnce((filename: string, basePath: string, callback: Function) => {
        setTimeout(() => callback(null), 0);
        return secondSound;
      });

      await musicManager.crossfadeToTrack('RACING_EASY', 1000);

      expect(firstSound.setVolume).toHaveBeenCalled(); // Fade out
      expect(secondSound.play).toHaveBeenCalled(); // Fade in
    });

    test('should not crossfade to same track', async () => {
      await musicManager.playTrack('MAIN_MENU');
      mockSound.play.mockClear();

      await musicManager.crossfadeToTrack('MAIN_MENU', 1000);

      expect(mockSound.play).not.toHaveBeenCalled();
    });

    test('should not crossfade when disabled', async () => {
      musicManager.disable();

      await musicManager.crossfadeToTrack('MAIN_MENU', 1000);

      expect(mockSound.play).not.toHaveBeenCalled();
    });
  });

  describe('Music Pack', () => {
    beforeEach(async () => {
      await musicManager.initialize();
    });

    test('should set music pack', () => {
      musicManager.setMusicPack('retro');

      expect(musicManager.getMusicPack()).toBe('retro');
    });

    test('should persist music pack', async () => {
      musicManager.setMusicPack('orchestral');

      await new Promise(resolve => setTimeout(resolve, 100));

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '@music_pack',
        'orchestral'
      );
    });

    test('should default to "default" pack', () => {
      expect(musicManager.getMusicPack()).toBe('default');
    });
  });

  describe('Cleanup', () => {
    beforeEach(async () => {
      await musicManager.initialize();
      musicManager.enable();
    });

    test('should stop all tracks', async () => {
      await musicManager.playTrack('MAIN_MENU');

      musicManager.cleanup();

      expect(mockSound.stop).toHaveBeenCalled();
    });

    test('should release all sounds', async () => {
      await musicManager.playTrack('MAIN_MENU');

      musicManager.cleanup();

      expect(mockSound.release).toHaveBeenCalled();
    });

    test('should clear current track reference', async () => {
      await musicManager.playTrack('MAIN_MENU');

      musicManager.cleanup();

      expect(musicManager.getCurrentTrack()).toBe(null);
    });
  });

  describe('Track IDs', () => {
    test('should have all required track IDs defined', () => {
      const requiredTracks = [
        'MAIN_MENU',
        'SINGLE_PLAYER_MENU',
        'SETTINGS',
        'RACING_EASY',
        'RACING_MEDIUM',
        'RACING_HARD',
        'ADVENTURE_LITE',
        'ADVENTURE_STANDARD',
        'ADVENTURE_CHAOS',
        'WORLD_1',
        'WORLD_2',
        'WORLD_3',
        'WORLD_4',
        'WORLD_5',
        'BOSS_BATTLE',
        'TIME_TRIAL',
        'GHOST_RACE',
        'VICTORY',
        'DEFEAT',
        'LEVEL_COMPLETE',
        'ACHIEVEMENT',
        'LEVEL_UP',
        'DAILY_CHALLENGE',
      ];

      requiredTracks.forEach(trackId => {
        expect(MUSIC_TRACKS).toHaveProperty(trackId);
      });
    });

    test('should map track IDs to correct paths', () => {
      expect(MUSIC_TRACKS.MAIN_MENU).toBe('menu/main_menu');
      expect(MUSIC_TRACKS.RACING_EASY).toBe('gameplay/racing_easy');
      expect(MUSIC_TRACKS.WORLD_1).toBe('campaign/world1_theme');
      expect(MUSIC_TRACKS.VICTORY).toBe('result/victory');
    });
  });
});
