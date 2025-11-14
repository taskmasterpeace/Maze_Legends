/**
 * GameModeCard Component
 *
 * Card component for single player game modes with progress tracking and locked states.
 */

import React, { useRef } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  StyleSheet,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS } from '../utils/constants';

interface GameModeCardProps {
  icon: string;
  title: string;
  description: string;
  onPress: () => void;
  highlighted?: boolean;
  locked?: boolean;
  badge?: string;
  progress?: number; // 0-1 for progress bar
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

const GameModeCard: React.FC<GameModeCardProps> = ({
  icon,
  title,
  description,
  onPress,
  highlighted = false,
  locked = false,
  badge,
  progress,
  accessibilityLabel,
  accessibilityHint,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    if (locked) {
      // Shake animation for locked cards
      Animated.sequence([
        Animated.timing(shakeAnim, {
          toValue: 10,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -10,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 10,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0,
          duration: 50,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.spring(scaleAnim, {
        toValue: 0.97,
        useNativeDriver: true,
        speed: 50,
        bounciness: 4,
      }).start();
    }
  };

  const handlePressOut = () => {
    if (!locked) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        speed: 50,
        bounciness: 4,
      }).start();
    }
  };

  const gradientColors = locked
    ? [COLORS.BACKGROUNDS.DARK, COLORS.BACKGROUNDS.DARK]
    : highlighted
    ? [COLORS.PRIMARY.ELECTRIC_BLUE, COLORS.PRIMARY.SKY_BLUE]
    : [COLORS.BACKGROUNDS.MEDIUM, COLORS.BACKGROUNDS.DARK];

  return (
    <TouchableOpacity
      onPress={locked ? undefined : onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={locked}
      activeOpacity={1}
      accessibilityLabel={accessibilityLabel || title}
      accessibilityHint={locked ? 'This mode is locked' : accessibilityHint}
      accessibilityRole="button"
      accessibilityState={{ disabled: locked }}
      style={styles.touchable}
    >
      <Animated.View
        style={[
          styles.container,
          {
            transform: [
              { scale: scaleAnim },
              { translateX: shakeAnim },
            ],
            opacity: locked ? 0.6 : 1,
          },
        ]}
      >
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.gradient,
            highlighted && styles.highlightedGradient,
            locked && styles.lockedGradient,
          ]}
        >
          <View style={styles.content}>
            {/* Icon */}
            <View style={[
              styles.iconContainer,
              locked && styles.lockedIconContainer,
            ]}>
              <Text style={styles.icon}>
                {locked ? '🔒' : icon}
              </Text>
            </View>

            {/* Text Content */}
            <View style={styles.textContainer}>
              <Text style={[
                styles.title,
                highlighted && styles.highlightedTitle,
                locked && styles.lockedTitle,
              ]}>
                {title}
              </Text>
              <Text style={[
                styles.description,
                highlighted && styles.highlightedDescription,
                locked && styles.lockedDescription,
              ]}>
                {locked ? 'Unlock by reaching level 20' : description}
              </Text>

              {/* Progress Bar */}
              {progress !== undefined && progress > 0 && !locked && (
                <View style={styles.progressContainer}>
                  <View style={styles.progressBackground}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${Math.min(100, progress * 100)}%` },
                      ]}
                    />
                  </View>
                  <Text style={styles.progressText}>
                    {Math.round(progress * 100)}%
                  </Text>
                </View>
              )}
            </View>

            {/* Badge */}
            {badge && !locked && (
              <View style={[
                styles.badge,
                badge === 'NEW' && styles.badgeNew,
                badge === '✓' && styles.badgeComplete,
              ]}>
                <Text style={styles.badgeText}>{badge}</Text>
              </View>
            )}

            {/* Arrow */}
            {!locked && (
              <Text style={[
                styles.arrow,
                highlighted && styles.highlightedArrow,
              ]}>
                ›
              </Text>
            )}
          </View>
        </LinearGradient>
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  touchable: {
    marginBottom: SPACING.MD,
  },
  container: {
    borderRadius: RADIUS.LG,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  gradient: {
    borderRadius: RADIUS.LG,
    borderWidth: 2,
    borderColor: COLORS.UI.BORDER_LIGHT,
  },
  highlightedGradient: {
    borderColor: COLORS.PRIMARY.SUNSHINE_YELLOW,
    borderWidth: 3,
  },
  lockedGradient: {
    borderColor: COLORS.UI.BORDER_DARK,
    borderStyle: 'dashed',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.MD,
    minHeight: 100,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.UI.OVERLAY_LIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.MD,
  },
  lockedIconContainer: {
    backgroundColor: COLORS.UI.OVERLAY_DARK,
  },
  icon: {
    fontSize: 30,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
    marginBottom: 4,
  },
  highlightedTitle: {
    fontSize: 22,
    color: '#FFFFFF',
  },
  lockedTitle: {
    color: COLORS.TEXT.TERTIARY,
  },
  description: {
    fontSize: 13,
    color: COLORS.TEXT.SECONDARY,
    lineHeight: 18,
  },
  highlightedDescription: {
    fontSize: 14,
    color: '#FFFFFFCC',
  },
  lockedDescription: {
    color: COLORS.TEXT.TERTIARY,
    fontStyle: 'italic',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  progressBackground: {
    flex: 1,
    height: 6,
    backgroundColor: COLORS.UI.OVERLAY_DARK,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.PRIMARY.SUNSHINE_YELLOW,
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.TEXT.SECONDARY,
    marginLeft: 8,
    minWidth: 40,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.SM,
    backgroundColor: COLORS.PRIMARY.ELECTRIC_BLUE,
    marginLeft: SPACING.SM,
  },
  badgeNew: {
    backgroundColor: COLORS.PRIMARY.CORAL,
  },
  badgeComplete: {
    backgroundColor: COLORS.PRIMARY.MINT_GREEN,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  arrow: {
    fontSize: 36,
    fontWeight: '300',
    color: COLORS.TEXT.TERTIARY,
    marginLeft: SPACING.SM,
  },
  highlightedArrow: {
    color: '#FFFFFF',
  },
});

export default GameModeCard;
