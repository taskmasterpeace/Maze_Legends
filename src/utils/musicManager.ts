/**
 * Music Manager for Maze Legends
 *
 * Manages background music with crossfading, volume control, and context-aware track selection.
 * Uses react-native-sound for cross-platform audio support.
 *
 * Features:
 * - Singleton pattern for global music control
 * - Smooth crossfading between tracks
 * - Volume control with persistence
 * - Loop support for background music
 * - Graceful failure when MP3 files are missing
 * - AsyncStorage persistence for settings
 */

import Sound from 'react-native-sound';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Enable playback in silence mode (iOS)
Sound.setCategory('Playback');

/**
 * Music track identifiers
 * Format: 'category/filename' (without .mp3 extension)
 */
export const MUSIC_TRACKS = {
  // Menus
  MAIN_MENU: 'menu/main_menu',
  SINGLE_PLAYER_MENU: 'menu/single_player_menu',
  SETTINGS: 'menu/settings_menu',

  // Gameplay
  RACING_EASY: 'gameplay/racing_easy',
  RACING_MEDIUM: 'gameplay/racing_medium',
  RACING_HARD: 'gameplay/racing_hard',
  ADVENTURE_LITE: 'gameplay/adventure_lite',
  ADVENTURE_STANDARD: 'gameplay/adventure_standard',
  ADVENTURE_CHAOS: 'gameplay/adventure_chaos',

  // Campaign
  WORLD_1: 'campaign/world1_theme',
  WORLD_2: 'campaign/world2_theme',
  WORLD_3: 'campaign/world3_theme',
  WORLD_4: 'campaign/world4_theme',
  WORLD_5: 'campaign/world5_theme',
  BOSS_BATTLE: 'campaign/boss_battle',

  // Time Trial
  TIME_TRIAL: 'time_trial/speedrun_mode',
  GHOST_RACE: 'time_trial/ghost_race',

  // Results
  VICTORY: 'result/victory',
  DEFEAT: 'result/defeat',
  LEVEL_COMPLETE: 'result/level_complete',

  // Special (short jingles)
  ACHIEVEMENT: 'special/achievement_unlock',
  LEVEL_UP: 'special/level_up',
  DAILY_CHALLENGE: 'special/daily_challenge'
} as const;

export type MusicTrackId = keyof typeof MUSIC_TRACKS;

/**
 * Options for playing music tracks
 */
export interface MusicOptions {
  loop?: boolean;
  volume?: number;
  fadeInMs?: number;
}

/**
 * Storage keys for persistence
 */
const STORAGE_KEYS = {
  MUSIC_ENABLED: '@music_enabled',
  MUSIC_VOLUME: '@music_volume',
  MUSIC_PACK: '@music_pack',
};

/**
 * MusicManager - Singleton class for managing background music
 */
class MusicManager {
  private static instance: MusicManager | null = null;

  private currentTrack: Sound | null = null;
  private currentTrackId: string | null = null;
  private fadingTrack: Sound | null = null;

  private enabled: boolean = true;
  private volume: number = 0.7;
  private musicPack: string = 'default';

  private loadedTracks: Map<string, Sound> = new Map();
  private fadeIntervals: Map<Sound, NodeJS.Timeout> = new Map();

  private isInitialized: boolean = false;

  /**
   * Private constructor for singleton pattern
   */
  private constructor() {}

  /**
   * Get the singleton instance
   */
  static getInstance(): MusicManager {
    if (!MusicManager.instance) {
      MusicManager.instance = new MusicManager();
    }
    return MusicManager.instance;
  }

  /**
   * Initialize music manager and load settings from storage
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Load settings from AsyncStorage
      const enabledStr = await AsyncStorage.getItem(STORAGE_KEYS.MUSIC_ENABLED);
      const volumeStr = await AsyncStorage.getItem(STORAGE_KEYS.MUSIC_VOLUME);
      const packStr = await AsyncStorage.getItem(STORAGE_KEYS.MUSIC_PACK);

      if (enabledStr !== null) {
        this.enabled = JSON.parse(enabledStr);
      }
      if (volumeStr !== null) {
        this.volume = parseFloat(volumeStr);
      }
      if (packStr !== null) {
        this.musicPack = packStr;
      }

      this.isInitialized = true;
      if (__DEV__) {
        console.log(`MusicManager initialized: enabled=${this.enabled}, volume=${this.volume}`);
      }
    } catch (error) {
      console.warn('Failed to load music settings:', error);
      this.isInitialized = true;
    }
  }

  /**
   * Load a music track from assets
   */
  private async loadTrack(trackId: string): Promise<Sound | null> {
    return new Promise((resolve) => {
      // Check if already loaded
      if (this.loadedTracks.has(trackId)) {
        resolve(this.loadedTracks.get(trackId)!);
        return;
      }

      // Construct filename: trackId is 'category/filename', we need 'filename.mp3'
      const filename = `${trackId}.mp3`;

      const sound = new Sound(filename, Sound.MAIN_BUNDLE, (error) => {
        if (error) {
          if (__DEV__) {
            console.warn(`Failed to load music track "${trackId}":`, error);
            console.log(`Make sure ${filename} exists in assets/audio/music/`);
          }
          resolve(null);
          return;
        }

        // Track loaded successfully
        this.loadedTracks.set(trackId, sound);
        if (__DEV__) {
          console.log(`Loaded music track: ${trackId}`);
        }
        resolve(sound);
      });
    });
  }

  /**
   * Play a music track
   */
  async playTrack(
    trackId: MusicTrackId | string,
    options: MusicOptions = {}
  ): Promise<void> {
    if (!this.enabled) {
      if (__DEV__) {
        console.log('Music is disabled, not playing');
      }
      return;
    }

    const {
      loop = true,
      volume = this.volume,
      fadeInMs = 0,
    } = options;

    // Get track path
    const trackPath = typeof trackId === 'string'
      ? MUSIC_TRACKS[trackId as MusicTrackId] || trackId
      : trackId;

    // Don't restart if already playing
    if (this.currentTrackId === trackPath && this.currentTrack) {
      if (__DEV__) {
        console.log(`Track "${trackPath}" already playing`);
      }
      return;
    }

    // Stop current track
    if (this.currentTrack) {
      await this.stopCurrentTrack(fadeInMs > 0 ? fadeInMs : 0);
    }

    // Load track
    const sound = await this.loadTrack(trackPath);
    if (!sound) {
      if (__DEV__) {
        console.warn(`Cannot play track "${trackPath}" - failed to load`);
      }
      return;
    }

    // Set track properties
    sound.setNumberOfLoops(loop ? -1 : 0);

    // Apply fade-in if requested
    if (fadeInMs > 0) {
      sound.setVolume(0);
      this.fadeIn(sound, volume, fadeInMs);
    } else {
      sound.setVolume(volume);
    }

    // Play the track
    sound.play((success) => {
      if (!success) {
        console.warn(`Playback failed for track "${trackPath}"`);
      }
    });

    this.currentTrack = sound;
    this.currentTrackId = trackPath;
    if (__DEV__) {
      console.log(`Now playing: ${trackPath}`);
    }
  }

  /**
   * Stop the current track
   */
  async stopCurrentTrack(fadeOutMs: number = 0): Promise<void> {
    if (!this.currentTrack) return;

    const track = this.currentTrack;

    if (fadeOutMs > 0) {
      // Fade out then stop
      await this.fadeOut(track, fadeOutMs);
      track.stop();
    } else {
      // Stop immediately
      track.stop();
    }

    // Clear fade interval if exists
    const interval = this.fadeIntervals.get(track);
    if (interval) {
      clearInterval(interval);
      this.fadeIntervals.delete(track);
    }

    this.currentTrack = null;
    this.currentTrackId = null;
  }

  /**
   * Pause current music
   */
  pauseMusic(): void {
    if (this.currentTrack) {
      this.currentTrack.pause();
      if (__DEV__) {
        console.log('Music paused');
      }
    }
  }

  /**
   * Resume current music
   */
  resumeMusic(): void {
    if (this.currentTrack) {
      this.currentTrack.play();
      if (__DEV__) {
        console.log('Music resumed');
      }
    }
  }

  /**
   * Set music volume (0-1)
   */
  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));

    // Update current track volume
    if (this.currentTrack) {
      this.currentTrack.setVolume(this.volume);
    }

    // Persist to storage
    AsyncStorage.setItem(STORAGE_KEYS.MUSIC_VOLUME, this.volume.toString())
      .catch(err => {
        if (__DEV__) {
          console.warn('Failed to save music volume:', err);
        }
      });

    if (__DEV__) {
      console.log(`Music volume set to: ${this.volume}`);
    }
  }

  /**
   * Get current volume
   */
  getVolume(): number {
    return this.volume;
  }

  /**
   * Enable music
   */
  enable(): void {
    this.enabled = true;
    AsyncStorage.setItem(STORAGE_KEYS.MUSIC_ENABLED, JSON.stringify(true))
      .catch(err => {
        if (__DEV__) {
          console.warn('Failed to save music enabled state:', err);
        }
      });
    if (__DEV__) {
      console.log('Music enabled');
    }
  }

  /**
   * Disable music
   */
  disable(): void {
    this.enabled = false;
    this.stopCurrentTrack(500);
    AsyncStorage.setItem(STORAGE_KEYS.MUSIC_ENABLED, JSON.stringify(false))
      .catch(err => {
        if (__DEV__) {
          console.warn('Failed to save music enabled state:', err);
        }
      });
    if (__DEV__) {
      console.log('Music disabled');
    }
  }

  /**
   * Check if music is enabled
   */
  isEnabled(): boolean {
    return this.enabled;
  }

  /**
   * Check if music is currently playing
   */
  isPlaying(): boolean {
    if (!this.currentTrack) return false;
    return this.currentTrack.isPlaying();
  }

  /**
   * Get current track ID
   */
  getCurrentTrack(): string | null {
    return this.currentTrackId;
  }

  /**
   * Crossfade from current track to a new track
   */
  async crossfadeToTrack(
    trackId: MusicTrackId | string,
    durationMs: number = 1500
  ): Promise<void> {
    if (!this.enabled) return;

    const trackPath = typeof trackId === 'string'
      ? MUSIC_TRACKS[trackId as MusicTrackId] || trackId
      : trackId;

    // Don't crossfade to same track
    if (this.currentTrackId === trackPath) {
      if (__DEV__) {
        console.log(`Already playing "${trackPath}", skipping crossfade`);
      }
      return;
    }

    // Load new track
    const newTrack = await this.loadTrack(trackPath);
    if (!newTrack) {
      if (__DEV__) {
        console.warn(`Cannot crossfade to "${trackPath}" - failed to load`);
      }
      return;
    }

    // Start fading out current track
    if (this.currentTrack) {
      this.fadingTrack = this.currentTrack;
      this.fadeOut(this.fadingTrack, durationMs).then(() => {
        if (this.fadingTrack) {
          this.fadingTrack.stop();
          this.fadingTrack = null;
        }
      });
    }

    // Start new track with fade-in
    newTrack.setNumberOfLoops(-1); // Loop by default
    newTrack.setVolume(0);
    newTrack.play();

    this.fadeIn(newTrack, this.volume, durationMs);

    this.currentTrack = newTrack;
    this.currentTrackId = trackPath;
    if (__DEV__) {
      console.log(`Crossfading to: ${trackPath}`);
    }
  }

  /**
   * Set music pack (for future feature)
   */
  setMusicPack(packId: string): void {
    this.musicPack = packId;
    AsyncStorage.setItem(STORAGE_KEYS.MUSIC_PACK, packId)
      .catch(err => {
        if (__DEV__) {
          console.warn('Failed to save music pack:', err);
        }
      });
    if (__DEV__) {
      console.log(`Music pack set to: ${packId}`);
    }
  }

  /**
   * Get current music pack
   */
  getMusicPack(): string {
    return this.musicPack;
  }

  /**
   * Fade in a track
   */
  private fadeIn(sound: Sound, targetVolume: number, durationMs: number): void {
    const steps = 20;
    const stepDuration = durationMs / steps;
    const volumeIncrement = targetVolume / steps;
    let currentVolume = 0;

    const interval = setInterval(() => {
      currentVolume += volumeIncrement;

      if (currentVolume >= targetVolume) {
        sound.setVolume(targetVolume);
        clearInterval(interval);
        this.fadeIntervals.delete(sound);
      } else {
        sound.setVolume(currentVolume);
      }
    }, stepDuration);

    this.fadeIntervals.set(sound, interval);
  }

  /**
   * Fade out a track
   */
  private fadeOut(sound: Sound, durationMs: number): Promise<void> {
    return new Promise((resolve) => {
      const steps = 20;
      const stepDuration = durationMs / steps;
      let currentVolume = sound.getVolume();
      const volumeDecrement = currentVolume / steps;

      const interval = setInterval(() => {
        currentVolume -= volumeDecrement;

        if (currentVolume <= 0) {
          sound.setVolume(0);
          clearInterval(interval);
          this.fadeIntervals.delete(sound);
          resolve();
        } else {
          sound.setVolume(currentVolume);
        }
      }, stepDuration);

      this.fadeIntervals.set(sound, interval);
    });
  }

  /**
   * Clean up all resources
   */
  cleanup(): void {
    // Stop current track
    if (this.currentTrack) {
      this.currentTrack.stop();
      this.currentTrack = null;
    }

    // Stop fading track
    if (this.fadingTrack) {
      this.fadingTrack.stop();
      this.fadingTrack = null;
    }

    // Clear all intervals
    this.fadeIntervals.forEach(interval => clearInterval(interval));
    this.fadeIntervals.clear();

    // Release all loaded tracks
    this.loadedTracks.forEach(sound => {
      sound.release();
    });
    this.loadedTracks.clear();

    this.currentTrackId = null;
    if (__DEV__) {
      console.log('MusicManager cleaned up');
    }
  }
}

// Export singleton instance
export const musicManager = MusicManager.getInstance();

// Initialize on import
musicManager.initialize().catch(err => {
  console.warn('Failed to initialize music manager:', err);
});
