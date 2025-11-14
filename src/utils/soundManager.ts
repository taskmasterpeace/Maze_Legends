/**
 * Sound Manager for Maze Legends
 *
 * Manages game audio with proper loading, playing, and cleanup.
 * Uses react-native-sound for cross-platform audio support.
 *
 * Features:
 * - Directional swipe sounds (up, down, left, right)
 * - Game event sounds (collisions, collections, UI)
 * - Volume control with persistence
 * - Graceful failure when sound files are missing
 */

import Sound from 'react-native-sound';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Enable playback in silence mode (iOS)
Sound.setCategory('Playback');

/**
 * Sound effect identifiers
 */
const SOUNDS = {
  // Directional swipes
  SWIPE_UP: 'swipe_up.mp3',
  SWIPE_DOWN: 'swipe_down.mp3',
  SWIPE_LEFT: 'swipe_left.mp3',
  SWIPE_RIGHT: 'swipe_right.mp3',

  // Legacy swipe (fallback)
  SWIPE: 'swipe.mp3',

  // Collision/Impact
  WALL_HIT: 'wall_hit.mp3',
  CREATURE_HIT: 'creature_hit.mp3',
  COLLISION: 'collision.mp3', // Legacy

  // Collection sounds
  KEY_COLLECT: 'key_collect.mp3',
  GATE_UNLOCK: 'gate_unlock.mp3',
  ITEM_COLLECT: 'item_collect.mp3',

  // Game events
  WIN: 'win.mp3',
  COUNTDOWN: 'countdown.mp3',
  GOAL: 'goal.mp3',

  // UI sounds
  TAP: 'tap.mp3',
  BUTTON_PRESS: 'button_press.mp3',
  MENU_OPEN: 'menu_open.mp3',
  MENU_CLOSE: 'menu_close.mp3',
  ACHIEVEMENT_POPUP: 'achievement_popup.mp3',
  LEVEL_UP_POPUP: 'level_up_popup.mp3',
} as const;

type SoundKey = keyof typeof SOUNDS;

/**
 * Storage keys
 */
const STORAGE_KEYS = {
  SOUND_ENABLED: '@sound_enabled',
  SOUND_VOLUME: '@sound_volume',
};

class SoundManager {
  private sounds: Map<string, Sound> = new Map();
  private enabled: boolean = true;
  private volume: number = 0.7;
  private isInitialized: boolean = false;

  /**
   * Initialize sound manager and preload all sounds
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Load settings from AsyncStorage
      const enabledStr = await AsyncStorage.getItem(STORAGE_KEYS.SOUND_ENABLED);
      const volumeStr = await AsyncStorage.getItem(STORAGE_KEYS.SOUND_VOLUME);

      if (enabledStr !== null) {
        this.enabled = JSON.parse(enabledStr);
      }
      if (volumeStr !== null) {
        this.volume = parseFloat(volumeStr);
      }

      // Preload all sound effects
      const soundEntries = Object.entries(SOUNDS);

      for (const [key, filename] of soundEntries) {
        await this.loadSound(key, filename);
      }

      this.isInitialized = true;
      if (__DEV__) {
        console.log(`SoundManager initialized: ${this.sounds.size} sounds loaded, enabled=${this.enabled}`);
      }
    } catch (error) {
      console.warn('Failed to initialize sound manager:', error);
      this.isInitialized = true;
    }
  }

  /**
   * Load a single sound file
   */
  private loadSound(key: string, filename: string): Promise<void> {
    return new Promise((resolve) => {
      const sound = new Sound(filename, Sound.MAIN_BUNDLE, (error) => {
        if (error) {
          if (__DEV__) {
            console.warn(`Failed to load sound "${key}" (${filename}):`, error);
            console.log(`Consider adding ${filename} to assets/audio/sfx/`);
          }
          // Don't add to map if failed to load
          resolve();
          return;
        }

        this.sounds.set(key, sound);
        if (__DEV__) {
          console.log(`Loaded sound: ${key}`);
        }
        resolve();
      });
    });
  }

  /**
   * Play a sound effect by key
   */
  private playSound(soundKey: SoundKey, volumeMultiplier: number = 1.0): void {
    if (!this.enabled) return;

    const sound = this.sounds.get(soundKey);
    if (sound) {
      const finalVolume = Math.min(1.0, this.volume * volumeMultiplier);
      sound.setVolume(finalVolume);
      sound.play((success) => {
        if (!success) {
          if (__DEV__) {
            console.log(`${soundKey} playback failed`);
          }
        }
      });
    } else {
      if (__DEV__) {
        console.warn(`Sound "${soundKey}" not loaded, cannot play`);
      }
    }
  }

  /**
   * Legacy play method (for backwards compatibility)
   */
  play(soundName: string, volume: number = 1.0): void {
    if (!this.enabled) return;

    const sound = this.sounds.get(soundName);
    if (sound) {
      sound.setVolume(volume * this.volume);
      sound.play((success) => {
        if (!success) {
          if (__DEV__) {
            console.log(`${soundName} playback failed`);
          }
        }
      });
    }
  }

  // ============================================
  // DIRECTIONAL SWIPE SOUNDS
  // ============================================

  /**
   * Play directional swipe sound
   */
  playSwipeSound(direction: 'up' | 'down' | 'left' | 'right'): void {
    const soundMap = {
      up: 'SWIPE_UP' as SoundKey,
      down: 'SWIPE_DOWN' as SoundKey,
      left: 'SWIPE_LEFT' as SoundKey,
      right: 'SWIPE_RIGHT' as SoundKey,
    };

    const soundKey = soundMap[direction];

    // If directional sound not available, fall back to generic swipe
    if (!this.sounds.has(soundKey)) {
      this.playSwipe();
      return;
    }

    this.playSound(soundKey, 0.3);
  }

  /**
   * Play generic swipe sound (legacy/fallback)
   */
  playSwipe(): void {
    this.playSound('SWIPE', 0.3);
  }

  // ============================================
  // COLLISION/IMPACT SOUNDS
  // ============================================

  /**
   * Play wall collision sound
   */
  playWallHit(): void {
    this.playSound('WALL_HIT', 0.4);
  }

  /**
   * Play creature collision sound
   */
  playCreatureHit(): void {
    this.playSound('CREATURE_HIT', 0.5);
  }

  /**
   * Play collision sound (legacy)
   */
  playCollision(): void {
    // Try to use wall hit, fall back to legacy collision
    if (this.sounds.has('WALL_HIT')) {
      this.playWallHit();
    } else {
      this.playSound('COLLISION', 0.5);
    }
  }

  // ============================================
  // COLLECTION SOUNDS
  // ============================================

  /**
   * Play key collection sound
   */
  playKeyCollect(): void {
    this.playSound('KEY_COLLECT', 0.6);
  }

  /**
   * Play gate unlock sound
   */
  playGateUnlock(): void {
    this.playSound('GATE_UNLOCK', 0.7);
  }

  /**
   * Play item collection sound
   */
  playItemCollect(): void {
    this.playSound('ITEM_COLLECT', 0.6);
  }

  // ============================================
  // GAME EVENT SOUNDS
  // ============================================

  /**
   * Play win fanfare
   */
  playWin(): void {
    this.playSound('WIN', 0.8);
  }

  /**
   * Play countdown beep
   */
  playCountdown(): void {
    this.playSound('COUNTDOWN', 0.5);
  }

  /**
   * Play goal reached sound
   */
  playGoal(): void {
    this.playSound('GOAL', 0.7);
  }

  // ============================================
  // UI SOUNDS
  // ============================================

  /**
   * Play tap/stop sound
   */
  playTap(): void {
    this.playSound('TAP', 0.4);
  }

  /**
   * Play button press sound
   */
  playButtonPress(): void {
    // Use button press if available, fall back to tap
    if (this.sounds.has('BUTTON_PRESS')) {
      this.playSound('BUTTON_PRESS', 0.4);
    } else {
      this.playTap();
    }
  }

  /**
   * Play menu open sound
   */
  playMenuOpen(): void {
    this.playSound('MENU_OPEN', 0.5);
  }

  /**
   * Play menu close sound
   */
  playMenuClose(): void {
    this.playSound('MENU_CLOSE', 0.5);
  }

  /**
   * Play achievement popup sound
   */
  playAchievementPopup(): void {
    this.playSound('ACHIEVEMENT_POPUP', 0.8);
  }

  /**
   * Play level up popup sound
   */
  playLevelUpPopup(): void {
    this.playSound('LEVEL_UP_POPUP', 0.8);
  }

  // ============================================
  // SETTINGS & CONTROL
  // ============================================

  /**
   * Enable/disable all sounds
   */
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    AsyncStorage.setItem(STORAGE_KEYS.SOUND_ENABLED, JSON.stringify(enabled))
      .catch(err => {
        if (__DEV__) {
          console.warn('Failed to save sound enabled state:', err);
        }
      });
    if (__DEV__) {
      console.log(`Sound effects ${enabled ? 'enabled' : 'disabled'}`);
    }
  }

  /**
   * Check if sounds are enabled
   */
  isEnabled(): boolean {
    return this.enabled;
  }

  /**
   * Set master volume (0-1)
   */
  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    AsyncStorage.setItem(STORAGE_KEYS.SOUND_VOLUME, this.volume.toString())
      .catch(err => {
        if (__DEV__) {
          console.warn('Failed to save sound volume:', err);
        }
      });
    if (__DEV__) {
      console.log(`Sound volume set to: ${this.volume}`);
    }
  }

  /**
   * Get current volume
   */
  getVolume(): number {
    return this.volume;
  }

  /**
   * Release all sound resources
   */
  cleanup(): void {
    this.sounds.forEach(sound => {
      sound.release();
    });
    this.sounds.clear();
    if (__DEV__) {
      console.log('SoundManager cleaned up');
    }
  }
}

// Export singleton instance
export const soundManager = new SoundManager();

// Initialize on import
soundManager.initialize().catch(err => {
  console.warn('Failed to initialize sound manager:', err);
});
