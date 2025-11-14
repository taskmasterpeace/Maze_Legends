/**
 * WinScreen Component
 *
 * Split-screen victory celebration displayed when a game ends.
 * Shows results for both players simultaneously with proper rotation for Player 2.
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { WinScreenProps } from '../navigation/AppNavigator';
import { PLAYER_COLORS, COLORS, SPACING, RADIUS } from '../utils/constants';
import Confetti from '../components/Confetti';

interface PlayerResultProps {
  isWinner: boolean;
  playerNumber: 1 | 2;
  score: number;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

/**
 * PlayerResult displays the result for a single player
 */
const PlayerResult: React.FC<PlayerResultProps> = ({
  isWinner,
  playerNumber,
  score,
  onPlayAgain,
  onMainMenu,
}) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Emoji animation
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1.2,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 100,
        useNativeDriver: true,
      }),
    ]).start();

    // Fade in buttons
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      delay: 300,
      useNativeDriver: true,
    }).start();
  }, [scaleAnim, fadeAnim]);

  const emoji = isWinner ? '🎉' : '😊';
  const message = isWinner ? 'YOU WIN!' : 'Nice Try!';
  const playerColor = PLAYER_COLORS[playerNumber];

  return (
    <View style={styles.playerContainer}>
      {/* Background - gradient for winner, solid for loser */}
      {isWinner ? (
        <LinearGradient
          colors={COLORS.GRADIENTS.WIN_CELEBRATION}
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: COLORS.BACKGROUNDS.MEDIUM }]} />
      )}

      {/* Confetti only for winner */}
      {isWinner && <Confetti count={25} />}

      {/* Main content */}
      <View style={styles.contentContainer}>
        {/* Emoji and message */}
        <Animated.View
          style={[
            styles.resultContainer,
            { transform: [{ scale: scaleAnim }] },
          ]}
        >
          <Text style={styles.resultEmoji}>{emoji}</Text>
          <Text style={[
            styles.resultMessage,
            { color: isWinner ? COLORS.TEXT.PRIMARY : COLORS.TEXT.SECONDARY }
          ]}>
            {message}
          </Text>
        </Animated.View>

        {/* Player identification and score */}
        <View style={styles.scoreContainer}>
          <Text style={[styles.playerLabel, { color: playerColor }]}>
            Player {playerNumber}
          </Text>
          <Text style={styles.scoreValue}>{score} points</Text>
        </View>

        {/* Action buttons */}
        <Animated.View style={[styles.buttonsContainer, { opacity: fadeAnim }]}>
          <TouchableOpacity
            style={styles.button}
            onPress={onPlayAgain}
          >
            <LinearGradient
              colors={COLORS.GRADIENTS.BUTTON_SUCCESS}
              style={styles.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.buttonText}>Play Again</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.menuButton]}
            onPress={onMainMenu}
          >
            <Text style={styles.buttonText}>Main Menu</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
};

/**
 * WinScreen displays results for both players in split-screen format
 */
const WinScreen: React.FC<WinScreenProps> = ({ route, navigation }) => {
  const { winner, scores } = route.params;

  const handlePlayAgain = () => {
    navigation.navigate('Setup');
  };

  const handleMainMenu = () => {
    navigation.navigate('Setup');
  };

  const { height } = Dimensions.get('window');
  const halfHeight = height / 2;

  return (
    <View style={styles.container}>
      {/* Top half - Player 2 (rotated 180 degrees) */}
      <View style={[styles.half, { height: halfHeight, transform: [{ rotate: '180deg' }] }]}>
        <PlayerResult
          isWinner={winner === 2}
          playerNumber={2}
          score={scores.player2}
          onPlayAgain={handlePlayAgain}
          onMainMenu={handleMainMenu}
        />
      </View>

      {/* Divider line */}
      <View style={styles.divider} />

      {/* Bottom half - Player 1 (normal orientation) */}
      <View style={[styles.half, { height: halfHeight }]}>
        <PlayerResult
          isWinner={winner === 1}
          playerNumber={1}
          score={scores.player1}
          onPlayAgain={handlePlayAgain}
          onMainMenu={handleMainMenu}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  half: {
    width: '100%',
  },
  divider: {
    height: 2,
    backgroundColor: '#333',
    width: '100%',
  },
  playerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.LG,
  },
  contentContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  resultContainer: {
    alignItems: 'center',
    marginBottom: SPACING.XL,
  },
  resultEmoji: {
    fontSize: 80,
    marginBottom: SPACING.SM,
  },
  resultMessage: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
    textAlign: 'center',
  },
  scoreContainer: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: RADIUS.XL,
    padding: SPACING.LG,
    marginBottom: SPACING.XL,
    minWidth: 200,
  },
  playerLabel: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: SPACING.XS,
  },
  scoreValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
  },
  buttonsContainer: {
    gap: SPACING.MD,
    alignItems: 'center',
  },
  button: {
    borderRadius: RADIUS.XXL,
    minWidth: 200,
    overflow: 'hidden',
    elevation: 5,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  buttonGradient: {
    paddingHorizontal: 40,
    paddingVertical: SPACING.MD,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuButton: {
    backgroundColor: COLORS.PRIMARY.SKY_BLUE,
    shadowColor: COLORS.PRIMARY.SKY_BLUE,
    paddingHorizontal: 40,
    paddingVertical: SPACING.MD,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.TEXT.DARK_PRIMARY,
  },
});

export default WinScreen;
