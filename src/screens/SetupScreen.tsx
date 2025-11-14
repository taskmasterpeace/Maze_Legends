/**
 * SetupScreen Component
 *
 * Game setup UI for Maze Legends.
 * Players select difficulty and their emojis before starting the game.
 */

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SetupScreenProps } from '../navigation/AppNavigator';
import { Difficulty } from '../types/game.types';
import { AVAILABLE_EMOJIS, DIFFICULTY_CONFIG, PLAYER_COLORS, COLORS, SPACING, RADIUS } from '../utils/constants';

/**
 * AnimatedButton - Button with press animation
 */
const AnimatedButton: React.FC<{
  onPress: () => void;
  style?: any;
  children: React.ReactNode;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}> = ({ onPress, style, children, accessibilityLabel, accessibilityHint }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.92,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={1}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
    >
      <Animated.View style={[style, { transform: [{ scale: scaleAnim }] }]}>
        {children}
      </Animated.View>
    </TouchableOpacity>
  );
};

/**
 * SetupScreen allows players to configure game settings
 * and select their emojis before starting.
 */
const SetupScreen: React.FC<SetupScreenProps> = ({ navigation }) => {
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.Medium);
  const [player1Emoji, setPlayer1Emoji] = useState<string>(AVAILABLE_EMOJIS[0]);
  const [player2Emoji, setPlayer2Emoji] = useState<string>(AVAILABLE_EMOJIS[1]);

  const handleStartGame = () => {
    navigation.navigate('Game', {
      difficulty,
      player1Emoji,
      player2Emoji,
    });
  };

  const difficulties: Difficulty[] = [Difficulty.Easy, Difficulty.Medium, Difficulty.Hard];

  return (
    <LinearGradient
      colors={COLORS.GRADIENTS.BACKGROUND_DARK}
      style={styles.container}
    >
      {/* Top half - Player 2 (rotated) */}
      <View style={styles.topHalf}>
        <View style={styles.rotatedContent}>
          <Text style={[styles.playerTitle, { color: PLAYER_COLORS[2] }]}>
            Player 2
          </Text>
          <Text style={styles.sectionTitle}>Choose Your Character</Text>
          <View style={styles.emojiGrid}>
            {AVAILABLE_EMOJIS.map((emoji) => (
              <AnimatedButton
                key={`p2-${emoji}`}
                onPress={() => setPlayer2Emoji(emoji)}
                style={[
                  styles.emojiButton,
                  player2Emoji === emoji && {
                    borderColor: COLORS.PRIMARY.ELECTRIC_BLUE,
                  },
                ]}
                accessibilityLabel={`Select ${emoji} emoji for Player 2`}
                accessibilityHint="Tap to choose this character for Player 2"
              >
                <Text style={styles.emoji}>{emoji}</Text>
              </AnimatedButton>
            ))}
          </View>
        </View>
      </View>

      {/* Center divider with difficulty selector */}
      <View style={styles.centerSection}>
        <View style={styles.divider} />
        <View style={styles.difficultyContainer}>
          <Text style={styles.difficultyTitle}>Difficulty</Text>
          <View style={styles.difficultyButtons}>
            {difficulties.map((diff) => (
              <AnimatedButton
                key={diff}
                onPress={() => setDifficulty(diff)}
                style={[
                  styles.difficultyButton,
                  difficulty === diff && styles.difficultyButtonActive,
                ]}
                accessibilityLabel={`Select ${DIFFICULTY_CONFIG[diff].label} difficulty`}
                accessibilityHint={`Maze size will be ${DIFFICULTY_CONFIG[diff].gridWidth} by ${DIFFICULTY_CONFIG[diff].gridHeight}`}
              >
                <Text
                  style={[
                    styles.difficultyText,
                    difficulty === diff && styles.difficultyTextActive,
                  ]}
                >
                  {DIFFICULTY_CONFIG[diff].label}
                </Text>
                <Text style={styles.difficultyDetails}>
                  {DIFFICULTY_CONFIG[diff].gridWidth}x{DIFFICULTY_CONFIG[diff].gridHeight}
                </Text>
              </AnimatedButton>
            ))}
          </View>
          <AnimatedButton
            style={styles.startButtonWrapper}
            onPress={handleStartGame}
            accessibilityLabel="Start Game"
            accessibilityHint="Begins the maze race with selected settings"
          >
            <LinearGradient
              colors={COLORS.GRADIENTS.BUTTON_SUCCESS}
              style={styles.startButton}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.startButtonText}>Start Game</Text>
            </LinearGradient>
          </AnimatedButton>
        </View>
        <View style={styles.divider} />
      </View>

      {/* Bottom half - Player 1 */}
      <View style={styles.bottomHalf}>
        <Text style={[styles.playerTitle, { color: PLAYER_COLORS[1] }]}>
          Player 1
        </Text>
        <Text style={styles.sectionTitle}>Choose Your Character</Text>
        <View style={styles.emojiGrid}>
          {AVAILABLE_EMOJIS.map((emoji) => (
            <AnimatedButton
              key={`p1-${emoji}`}
              onPress={() => setPlayer1Emoji(emoji)}
              style={[
                styles.emojiButton,
                player1Emoji === emoji && {
                  borderColor: COLORS.PRIMARY.ELECTRIC_BLUE,
                },
              ]}
              accessibilityLabel={`Select ${emoji} emoji for Player 1`}
              accessibilityHint="Tap to choose this character for Player 1"
            >
              <Text style={styles.emoji}>{emoji}</Text>
            </AnimatedButton>
          ))}
        </View>
      </View>
    </LinearGradient>
  );
};

const { height } = Dimensions.get('window');
const halfHeight = height / 2;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topHalf: {
    height: halfHeight - 80,
    transform: [{ rotate: '180deg' }],
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.LG,
  },
  rotatedContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomHalf: {
    height: halfHeight - 80,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.LG,
  },
  centerSection: {
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
  },
  divider: {
    height: 2,
    width: '100%',
    backgroundColor: COLORS.UI.DIVIDER,
  },
  difficultyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.LG,
  },
  playerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: SPACING.MD,
  },
  sectionTitle: {
    fontSize: 20,
    color: COLORS.TEXT.PRIMARY,
    marginBottom: SPACING.LG,
    fontWeight: '600',
  },
  emojiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.SM,
    maxWidth: 400,
  },
  emojiButton: {
    width: 70,
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    borderRadius: RADIUS.LG,
    borderWidth: 3,
    borderColor: COLORS.UI.BORDER_LIGHT,
  },
  emoji: {
    fontSize: 40,
  },
  difficultyTitle: {
    fontSize: 24,
    color: COLORS.TEXT.PRIMARY,
    fontWeight: 'bold',
    marginBottom: SPACING.MD,
  },
  difficultyButtons: {
    flexDirection: 'row',
    gap: SPACING.MD,
    marginBottom: SPACING.LG,
  },
  difficultyButton: {
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.SM,
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    borderRadius: RADIUS.SM,
    borderWidth: 2,
    borderColor: COLORS.UI.BORDER_LIGHT,
    minWidth: 100,
    alignItems: 'center',
  },
  difficultyButtonActive: {
    backgroundColor: COLORS.PRIMARY.ELECTRIC_BLUE,
    borderColor: COLORS.PRIMARY.ELECTRIC_BLUE,
  },
  difficultyText: {
    fontSize: 16,
    color: COLORS.TEXT.SECONDARY,
    fontWeight: '600',
  },
  difficultyTextActive: {
    color: COLORS.TEXT.DARK_PRIMARY,
    fontWeight: 'bold',
  },
  difficultyDetails: {
    fontSize: 12,
    color: COLORS.TEXT.TERTIARY,
    marginTop: SPACING.XXS,
  },
  startButtonWrapper: {
    elevation: 5,
    shadowColor: COLORS.PRIMARY.GOLDEN_TROPHY,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  startButton: {
    paddingHorizontal: SPACING.XXL,
    paddingVertical: SPACING.MD,
    borderRadius: RADIUS.XXL,
  },
  startButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.TEXT.DARK_PRIMARY,
  },
});

export default SetupScreen;
