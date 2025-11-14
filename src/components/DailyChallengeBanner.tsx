/**
 * DailyChallengeBanner Component
 *
 * Banner displaying today's challenge with streak information.
 */

import React, { useRef, useEffect } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  StyleSheet,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS } from '../utils/constants';

interface DailyChallenge {
  id: string;
  type: string;
  description: string;
  reward: number;
  completed: boolean;
}

interface DailyChallengeBannerProps {
  challenge: DailyChallenge;
  streak?: number;
  onPress: () => void;
}

const DailyChallengeBanner: React.FC<DailyChallengeBannerProps> = ({
  challenge,
  streak = 0,
  onPress,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Pulse animation for incomplete challenges
  useEffect(() => {
    if (!challenge.completed) {
      const pulse = Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]);

      Animated.loop(pulse).start();
    }

    return () => {
      pulseAnim.stopAnimation();
    };
  }, [challenge.completed]);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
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

  const gradientColors = challenge.completed
    ? [COLORS.PRIMARY.MINT_GREEN, COLORS.PRIMARY.SKY_BLUE]
    : [COLORS.PRIMARY.CORAL, COLORS.PRIMARY.SUNSHINE_YELLOW];

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={1}
      accessibilityLabel="Daily Challenge"
      accessibilityHint={challenge.completed ? 'View completed challenge' : 'Play daily challenge'}
      accessibilityRole="button"
      style={styles.touchable}
    >
      <Animated.View
        style={[
          styles.container,
          {
            transform: [
              { scale: scaleAnim },
              { scale: challenge.completed ? 1 : pulseAnim },
            ],
          },
        ]}
      >
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradient}
        >
          <View style={styles.content}>
            {/* Icon & Title */}
            <View style={styles.leftSection}>
              <View style={styles.iconContainer}>
                <Text style={styles.icon}>
                  {challenge.completed ? '✓' : '🎯'}
                </Text>
              </View>
              <View style={styles.textContainer}>
                <Text style={styles.title}>
                  {challenge.completed ? 'Challenge Complete!' : 'Daily Challenge'}
                </Text>
                <Text style={styles.description} numberOfLines={1}>
                  {challenge.description}
                </Text>
              </View>
            </View>

            {/* Streak & Reward */}
            <View style={styles.rightSection}>
              {streak > 0 && (
                <View style={styles.streakContainer}>
                  <Text style={styles.streakIcon}>🔥</Text>
                  <Text style={styles.streakText}>{streak}</Text>
                </View>
              )}
              <View style={styles.rewardContainer}>
                <Text style={styles.rewardText}>+{challenge.reward} XP</Text>
              </View>
            </View>
          </View>

          {/* New badge if not completed */}
          {!challenge.completed && (
            <View style={styles.newBadge}>
              <Text style={styles.newBadgeText}>NEW</Text>
            </View>
          )}
        </LinearGradient>
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  touchable: {
    marginHorizontal: SPACING.LG,
    marginBottom: SPACING.MD,
  },
  container: {
    borderRadius: RADIUS.XL,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  gradient: {
    borderRadius: RADIUS.XL,
    borderWidth: 3,
    borderColor: '#FFFFFF44',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.MD,
    minHeight: 80,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFFFFF33',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.MD,
  },
  icon: {
    fontSize: 26,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  description: {
    fontSize: 13,
    color: '#FFFFFFDD',
  },
  rightSection: {
    alignItems: 'flex-end',
    marginLeft: SPACING.SM,
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF33',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.MD,
    marginBottom: 6,
  },
  streakIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  streakText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  rewardContainer: {
    backgroundColor: '#FFFFFF22',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.MD,
  },
  rewardText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  newBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: COLORS.PRIMARY.ELECTRIC_BLUE,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.SM,
  },
  newBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});

export default DailyChallengeBanner;
