/**
 * Haptic Feedback Manager for Maze Legends
 *
 * Provides cross-platform haptic feedback with intensity levels.
 * Uses Vibration API as react-native-haptic-feedback requires native linking.
 * Can be enabled/disabled for kids sensitive to haptics.
 */

import { Vibration, Platform } from 'react-native';

type HapticIntensity = 'light' | 'medium' | 'heavy' | 'success';

/**
 * Haptic patterns for different intensities (in milliseconds)
 * iOS doesn't support custom vibration patterns, so we use simple durations
 */
const HAPTIC_PATTERNS = {
  light: Platform.OS === 'ios' ? 10 : [0, 10],
  medium: Platform.OS === 'ios' ? 20 : [0, 20],
  heavy: Platform.OS === 'ios' ? 40 : [0, 40],
  success: Platform.OS === 'ios' ? 30 : [0, 15, 10, 15], // Double tap pattern
};

class HapticManager {
  private enabled: boolean = true;

  /**
   * Trigger haptic feedback with specified intensity
   */
  private trigger(intensity: HapticIntensity): void {
    if (!this.enabled) return;

    const pattern = HAPTIC_PATTERNS[intensity];

    try {
      if (Platform.OS === 'ios') {
        // iOS: Use duration-based vibration
        Vibration.vibrate(pattern as number);
      } else {
        // Android: Use pattern array
        Vibration.vibrate(pattern as number[]);
      }
    } catch (error) {
      // Haptic feedback error - silently ignore
    }
  }

  /**
   * Light haptic for subtle feedback (swipe gestures)
   */
  light(): void {
    this.trigger('light');
  }

  /**
   * Medium haptic for important events (collisions)
   */
  medium(): void {
    this.trigger('medium');
  }

  /**
   * Heavy haptic for major events (winning)
   */
  heavy(): void {
    this.trigger('heavy');
  }

  /**
   * Success pattern for celebrations (double tap feel)
   */
  success(): void {
    this.trigger('success');
  }

  /**
   * Enable/disable all haptic feedback
   */
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  /**
   * Check if haptics are enabled
   */
  isEnabled(): boolean {
    return this.enabled;
  }

  /**
   * Cancel any ongoing vibration
   */
  cancel(): void {
    Vibration.cancel();
  }
}

// Export singleton instance
export const hapticManager = new HapticManager();
