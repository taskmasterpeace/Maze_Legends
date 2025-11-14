/**
 * TimeTrialTimer Component
 *
 * Displays a precision timer for time trial mode.
 * Shows time in seconds with millisecond precision.
 */

import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { COLORS, SPACING, RADIUS } from '../utils/constants';

interface TimeTrialTimerProps {
  time: number; // milliseconds
  style?: ViewStyle;
}

export const TimeTrialTimer: React.FC<TimeTrialTimerProps> = ({ time, style }) => {
  const formatTime = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const milliseconds = Math.floor((ms % 1000) / 10);

    if (minutes > 0) {
      return `${minutes}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;
    }
    return `${seconds}.${milliseconds.toString().padStart(2, '0')}s`;
  };

  return (
    <View style={[styles.container, style]}>
      <View style={styles.timerBox}>
        <Text style={styles.label}>TIME</Text>
        <Text style={styles.time}>{formatTime(time)}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 20,
    alignSelf: 'center',
    zIndex: 200,
  },
  timerBox: {
    backgroundColor: COLORS.UI.OVERLAY_DARK,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: RADIUS.LG,
    borderWidth: 2,
    borderColor: COLORS.PRIMARY.ELECTRIC_BLUE,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  label: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.TEXT.SECONDARY,
    letterSpacing: 1,
    marginBottom: 2,
  },
  time: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.PRIMARY.SUNSHINE_YELLOW,
    fontFamily: 'monospace',
    textShadowColor: COLORS.PRIMARY.ELECTRIC_BLUE,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
});

export default TimeTrialTimer;
