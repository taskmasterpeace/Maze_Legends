/**
 * PartyClientGame
 *
 * iPhone game screen for party mode.
 * Shows personal zoomed-in view with swipe controls.
 * Includes mini-map, HUD, and real-time leaderboard.
 */

import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useResponsiveLayout } from '../../hooks/useResponsiveLayout';
import { COLORS, SPACING, RADIUS } from '../../utils/constants';
import { PartyPlayerState, PartyGameState } from '../../types/party.types';

type PartyClientGameProps = NativeStackScreenProps<
  RootStackParamList,
  'PartyClientGame'
>;

const PartyClientGame: React.FC<PartyClientGameProps> = ({ navigation, route }) => {
  const layout = useResponsiveLayout();
  const [localState, setLocalState] = useState<PartyPlayerState | null>(null);
  const [gameState, setGameState] = useState<PartyGameState | null>(null);
  const [rank, setRank] = useState(1);

  useEffect(() => {
    // TODO: Listen for server state updates
    // TODO: Implement client-side prediction
    // TODO: Handle input and send to server
    // TODO: Reconcile with server updates

    return () => {
      // Clean up listeners
    };
  }, []);

  const handleSwipe = (direction: 'up' | 'down' | 'left' | 'right') => {
    // TODO: Predict local movement
    // TODO: Send input to server
  };

  const formatTime = (ms: number): string => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  if (!localState || !gameState) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>Starting race...</Text>
      </View>
    );
  }

  return (
    <View style={[
      styles.container,
      layout.isPortrait && styles.portraitLayout,
      layout.isLandscape && styles.landscapeLayout,
    ]}>
      {/* Top HUD */}
      <View style={[styles.hud, layout.isLandscape && styles.hudLandscape]}>
        <View style={styles.rankContainer}>
          <Text style={styles.rankText}>{rank}</Text>
          <Text style={styles.rankLabel}>Place</Text>
        </View>

        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[styles.progressFill, { width: `${localState.progress}%` }]}
            />
          </View>
          <Text style={styles.progressText}>{Math.round(localState.progress)}%</Text>
        </View>

        <View style={styles.timerContainer}>
          <Text style={styles.timerText}>{formatTime(gameState.elapsedTime)}</Text>
        </View>
      </View>

      {/* Mini Map */}
      <View style={[styles.miniMap, layout.isLandscape && styles.miniMapLandscape]}>
        <Text style={styles.miniMapLabel}>MAP</Text>
        {/* TODO: Mini map renderer */}
        <View style={styles.miniMapPlaceholder} />
      </View>

      {/* Main Game View */}
      <View style={styles.gameView}>
        {/* TODO: MazeRenderer with player-centered view */}
        <Text style={styles.placeholder}>Game View</Text>
      </View>

      {/* Swipe Control Area */}
      <View style={styles.controlArea}>
        {/* TODO: GestureDetector for swipes */}
      </View>

      {/* Position Indicator */}
      <View style={styles.positionIndicator}>
        <Text style={styles.emojiIndicator}>{localState.emoji}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUNDS.MAZE,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUNDS.DARK,
  },
  loadingText: {
    fontSize: 18,
    color: COLORS.TEXT.PRIMARY,
  },
  portraitLayout: {
    // Portrait-specific styles
  },
  landscapeLayout: {
    // Landscape-specific styles
  },
  hud: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    backgroundColor: COLORS.BACKGROUNDS.DARK + 'E6',
  },
  hudLandscape: {
    paddingHorizontal: SPACING.SM,
    paddingVertical: SPACING.XS,
  },
  rankContainer: {
    alignItems: 'center',
    minWidth: 60,
  },
  rankText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.PRIMARY.GOLDEN_TROPHY,
  },
  rankLabel: {
    fontSize: 12,
    color: COLORS.TEXT.SECONDARY,
    textTransform: 'uppercase',
  },
  progressContainer: {
    flex: 1,
    marginHorizontal: SPACING.MD,
  },
  progressBar: {
    height: 24,
    backgroundColor: COLORS.UI.BORDER_LIGHT,
    borderRadius: RADIUS.LG,
    overflow: 'hidden',
    marginBottom: SPACING.XXS,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.PRIMARY.SUNSHINE_YELLOW,
  },
  progressText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.TEXT.SECONDARY,
    textAlign: 'center',
  },
  timerContainer: {
    alignItems: 'center',
    minWidth: 80,
  },
  timerText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.PRIMARY.SKY_BLUE,
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace' }),
  },
  miniMap: {
    position: 'absolute',
    top: 80,
    right: SPACING.MD,
    width: 120,
    backgroundColor: COLORS.BACKGROUNDS.DARK + 'E6',
    borderRadius: RADIUS.MD,
    padding: SPACING.SM,
    borderWidth: 2,
    borderColor: COLORS.PRIMARY.ELECTRIC_BLUE,
  },
  miniMapLandscape: {
    width: 100,
    right: SPACING.SM,
  },
  miniMapLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.TEXT.SECONDARY,
    marginBottom: SPACING.XXS,
  },
  miniMapPlaceholder: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: COLORS.BACKGROUNDS.MAZE,
    borderRadius: RADIUS.SM,
  },
  gameView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholder: {
    fontSize: 16,
    color: COLORS.TEXT.SECONDARY,
  },
  controlArea: {
    ...StyleSheet.absoluteFillObject,
    // Transparent overlay for gesture detection
  },
  positionIndicator: {
    position: 'absolute',
    bottom: SPACING.LG,
    left: SPACING.LG,
    backgroundColor: COLORS.BACKGROUNDS.DARK + 'E6',
    padding: SPACING.SM,
    borderRadius: RADIUS.MD,
  },
  emojiIndicator: {
    fontSize: 32,
  },
});

export default PartyClientGame;
