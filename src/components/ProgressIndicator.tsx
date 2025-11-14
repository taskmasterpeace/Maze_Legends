/**
 * ProgressIndicator Component
 *
 * Displays real-time progress for both players during gameplay.
 * Shows:
 * - Player's own progress percentage
 * - Visual progress bar
 * - Opponent's progress percentage
 *
 * Performance optimized with React.memo and throttled updates.
 */

import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../utils/constants';

export interface ProgressIndicatorProps {
  /** Current player's progress (0-100) */
  progress: number;
  /** Opponent's progress (0-100) */
  opponentProgress: number;
  /** Player ID (1 or 2) for determining gradient colors */
  playerId: 1 | 2;
  /** Position on screen ('top-left' for bottom player, 'bottom-left' for top player) */
  position?: 'top-left' | 'bottom-left';
  /** Optional style override */
  style?: ViewStyle;
}

/**
 * Helper function to calculate distance between two points
 */
export const getDistance = (p1: { x: number; y: number }, p2: { x: number; y: number }): number => {
  return Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);
};

/**
 * Helper function to calculate progress percentage
 * @param startPos Starting position (maze start)
 * @param currentPos Current player position
 * @param goalPos Goal position (maze end)
 * @returns Progress percentage (0-100)
 */
export const calculateProgress = (
  startPos: { x: number; y: number },
  currentPos: { x: number; y: number },
  goalPos: { x: number; y: number }
): number => {
  const totalDistance = getDistance(startPos, goalPos);

  // Avoid division by zero
  if (totalDistance === 0) return 100;

  const currentDistance = getDistance(startPos, currentPos);
  const progress = (currentDistance / totalDistance) * 100;

  // Clamp between 0 and 100
  return Math.min(100, Math.max(0, progress));
};

/**
 * ProgressIndicator Component
 * Memoized for performance - only re-renders when props change
 */
const ProgressIndicator: React.FC<ProgressIndicatorProps> = React.memo(({
  progress,
  opponentProgress,
  playerId,
  position = 'top-left',
  style,
}) => {
  // Format progress to 0 decimal places
  const formattedProgress = Math.round(progress);
  const formattedOpponentProgress = Math.round(opponentProgress);

  const positionStyle = position === 'top-left'
    ? styles.positionTopLeft
    : styles.positionBottomLeft;

  // Select gradient colors based on player ID
  const gradientColors = playerId === 1
    ? COLORS.GRADIENTS.PROGRESS_PLAYER_1
    : COLORS.GRADIENTS.PROGRESS_PLAYER_2;

  return (
    <View style={[styles.container, positionStyle, style]}>
      {/* Player's own progress */}
      <Text style={styles.progressText}>
        You: {formattedProgress}%
      </Text>

      {/* Visual progress bar */}
      <View style={styles.progressBarContainer}>
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[
            styles.progressBarFill,
            {
              width: `${formattedProgress}%`,
            }
          ]}
        />
      </View>

      {/* Opponent's progress */}
      <Text style={styles.opponentText}>
        Them: {formattedOpponentProgress}%
      </Text>
    </View>
  );
});

ProgressIndicator.displayName = 'ProgressIndicator';

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: 120,
    backgroundColor: COLORS.UI.OVERLAY_MEDIUM,
    borderRadius: 8,
    padding: 8,
    zIndex: 50,
  },
  positionTopLeft: {
    top: 20,
    left: 20,
  },
  positionBottomLeft: {
    bottom: 20,
    left: 20,
  },
  progressText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
    marginBottom: 4,
  },
  progressBarContainer: {
    width: '100%',
    height: 20,
    backgroundColor: COLORS.UI.OVERLAY_MEDIUM,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 10,
  },
  opponentText: {
    fontSize: 12,
    color: COLORS.TEXT.PRIMARY,
  },
});

export default ProgressIndicator;
