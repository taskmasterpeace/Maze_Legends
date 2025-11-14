/**
 * SplitScreen Component
 *
 * Container for split-screen layout with 50/50 horizontal split.
 * Top half is rotated 180 degrees for head-to-head gameplay.
 */

import React from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  ViewStyle,
} from 'react-native';
import { COLORS } from '../utils/constants';

interface SplitScreenProps {
  topContent: React.ReactNode;
  bottomContent: React.ReactNode;
  style?: ViewStyle;
}

/**
 * SplitScreen provides a 50/50 horizontal split layout with rotation
 * for two-player head-to-head gameplay.
 */
const SplitScreen: React.FC<SplitScreenProps> = React.memo(({
  topContent,
  bottomContent,
  style,
}) => {
  const { height } = Dimensions.get('window');
  const halfHeight = height / 2;

  return (
    <View style={[styles.container, style]}>
      {/* Top half - rotated 180 degrees */}
      <View style={[styles.half, { height: halfHeight, transform: [{ rotate: '180deg' }] }]}>
        {topContent}
      </View>

      {/* Divider line */}
      <View style={styles.divider} />

      {/* Bottom half - normal orientation */}
      <View style={[styles.half, { height: halfHeight }]}>
        {bottomContent}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUNDS.MAZE,
  },
  half: {
    width: '100%',
    backgroundColor: COLORS.BACKGROUNDS.MAZE,
  },
  divider: {
    height: 2,
    backgroundColor: COLORS.UI.DIVIDER,
    width: '100%',
  },
});

SplitScreen.displayName = 'SplitScreen';

export default SplitScreen;
