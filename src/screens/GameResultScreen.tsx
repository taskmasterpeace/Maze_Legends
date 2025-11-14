/**
 * GameResultScreen - Result screen for single-player modes
 *
 * Shows results with XP earned, stars, level-up notifications, etc.
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GameResultScreenProps } from '../navigation/AppNavigator';
import { COLORS, SPACING, RADIUS } from '../utils/constants';
import { hapticManager } from '../utils/hapticManager';
import { soundManager } from '../utils/soundManager';

const GameResultScreen: React.FC<GameResultScreenProps> = ({ route, navigation }) => {
  const { mode, won, timeSeconds, stars, xpEarned, leveledUp, newLevel, nextLevelId, personalBest } = route.params;

  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (won) {
      soundManager.playWin();
      hapticManager.heavy();
    }

    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleNextLevel = () => {
    if (nextLevelId) {
      navigation.replace('Game', {
        mode: 'campaign',
        campaignLevel: nextLevelId,
        player1Emoji: '😎',
        aiEmoji: '🤖',
      });
    }
  };

  const handleRetry = () => {
    navigation.goBack();
  };

  const handleMenu = () => {
    navigation.navigate('Home');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = (seconds % 60).toFixed(2);
    return mins > 0 ? `${mins}:${secs.padStart(5, '0')}` : `${secs}s`;
  };

  return (
    <LinearGradient
      colors={won ? COLORS.GRADIENTS.SUCCESS : COLORS.GRADIENTS.BACKGROUND_DARK}
      style={styles.container}
    >
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Result Icon */}
        <Text style={styles.resultIcon}>{won ? '🎉' : '😔'}</Text>

        {/* Result Title */}
        <Text style={styles.resultTitle}>
          {won ? 'Victory!' : 'Try Again'}
        </Text>

        {/* Time */}
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Time</Text>
          <Text style={styles.statValue}>{formatTime(timeSeconds)}</Text>
          {personalBest && (
            <Text style={styles.personalBest}>🏆 Personal Best!</Text>
          )}
        </View>

        {/* Stars (Campaign mode) */}
        {mode === 'campaign' && stars !== undefined && (
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Stars Earned</Text>
            <Text style={styles.stars}>
              {Array.from({ length: 3 }, (_, i) => (
                i < stars ? '⭐' : '☆'
              )).join(' ')}
            </Text>
          </View>
        )}

        {/* XP Earned */}
        {xpEarned !== undefined && (
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>XP Earned</Text>
            <Text style={styles.xpValue}>+{xpEarned} XP</Text>
          </View>
        )}

        {/* Level Up */}
        {leveledUp && newLevel && (
          <View style={[styles.statCard, styles.levelUpCard]}>
            <Text style={styles.levelUpText}>🎊 Level Up! 🎊</Text>
            <Text style={styles.newLevelText}>Level {newLevel}</Text>
          </View>
        )}

        {/* Buttons */}
        <View style={styles.buttonContainer}>
          {mode === 'campaign' && won && nextLevelId && (
            <TouchableOpacity style={[styles.button, styles.primaryButton]} onPress={handleNextLevel}>
              <Text style={styles.buttonText}>Next Level →</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={handleRetry}>
            <Text style={styles.buttonText}>
              {won ? 'Play Again' : 'Retry'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.button, styles.tertiaryButton]} onPress={handleMenu}>
            <Text style={[styles.buttonText, styles.tertiaryButtonText]}>Menu</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: SPACING.LG },
  content: { width: '100%', maxWidth: 500, alignItems: 'center' },
  resultIcon: { fontSize: 100, marginBottom: SPACING.LG },
  resultTitle: { fontSize: 48, fontWeight: 'bold', color: COLORS.TEXT.PRIMARY, marginBottom: SPACING.XL },
  statCard: { backgroundColor: COLORS.BACKGROUNDS.MEDIUM, padding: SPACING.LG, borderRadius: RADIUS.LG, marginBottom: SPACING.MD, width: '100%', alignItems: 'center' },
  statLabel: { fontSize: 16, color: COLORS.TEXT.SECONDARY, marginBottom: SPACING.SM },
  statValue: { fontSize: 36, fontWeight: 'bold', color: COLORS.TEXT.PRIMARY },
  stars: { fontSize: 40 },
  xpValue: { fontSize: 32, fontWeight: 'bold', color: COLORS.PRIMARY.SUNSHINE_YELLOW },
  personalBest: { fontSize: 14, fontWeight: 'bold', color: COLORS.PRIMARY.SUNSHINE_YELLOW, marginTop: SPACING.SM },
  levelUpCard: { backgroundColor: COLORS.PRIMARY.ELECTRIC_BLUE, borderWidth: 3, borderColor: COLORS.PRIMARY.SUNSHINE_YELLOW },
  levelUpText: { fontSize: 24, fontWeight: 'bold', color: '#FFFFFF', marginBottom: SPACING.SM },
  newLevelText: { fontSize: 32, fontWeight: 'bold', color: '#FFFFFF' },
  buttonContainer: { width: '100%', marginTop: SPACING.LG },
  button: { padding: SPACING.MD, borderRadius: RADIUS.LG, marginBottom: SPACING.SM, alignItems: 'center' },
  primaryButton: { backgroundColor: COLORS.PRIMARY.ELECTRIC_BLUE },
  secondaryButton: { backgroundColor: COLORS.PRIMARY.SKY_BLUE },
  tertiaryButton: { backgroundColor: 'transparent', borderWidth: 2, borderColor: COLORS.UI.BORDER_LIGHT },
  buttonText: { fontSize: 20, fontWeight: 'bold', color: '#FFFFFF' },
  tertiaryButtonText: { color: COLORS.TEXT.PRIMARY },
});

export default GameResultScreen;
