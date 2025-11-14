/**
 * TutorialOverlay Component
 *
 * Contextual tutorial overlays for different game modes and features.
 */

import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS } from '../utils/constants';

export type TutorialType = 'campaign' | 'timeTrial' | 'dailyChallenge' | 'achievements' | 'aiOpponent';

interface TutorialContent {
  title: string;
  icon: string;
  steps: string[];
  tips?: string[];
}

interface TutorialOverlayProps {
  type: TutorialType;
  onClose: () => void;
  onSkip?: () => void;
}

const TUTORIAL_CONTENT: Record<TutorialType, TutorialContent> = {
  campaign: {
    title: 'Campaign Mode',
    icon: '🗺️',
    steps: [
      'Complete 50 progressively challenging levels',
      'Earn 1-3 stars based on completion time',
      'Unlock new levels by earning stars',
      'Face tougher AI opponents as you progress',
    ],
    tips: [
      'Each star earned gives you bonus XP!',
      'Try to get 3 stars on every level',
    ],
  },
  timeTrial: {
    title: 'Time Trial Mode',
    icon: '⏱️',
    steps: [
      'Race against the clock solo',
      'Beat your personal best times',
      'Save ghost recordings of your runs',
      'Race against your own ghost',
    ],
    tips: [
      'Every millisecond counts!',
      'Study your ghost to find faster routes',
    ],
  },
  dailyChallenge: {
    title: 'Daily Challenge',
    icon: '🎯',
    steps: [
      'New challenge every day at midnight',
      'Complete for bonus XP rewards',
      'Build your streak for extra rewards',
      '7 different challenge types rotate',
    ],
    tips: [
      'Don\'t break your streak!',
      'Challenges reset daily',
    ],
  },
  achievements: {
    title: 'Achievements',
    icon: '🏆',
    steps: [
      'Complete challenges to unlock achievements',
      'Track your progress on each achievement',
      'Earn XP for each achievement unlocked',
      'Filter by category to find specific goals',
    ],
    tips: [
      'Some achievements are hidden!',
      'Check back often for progress',
    ],
  },
  aiOpponent: {
    title: 'AI Opponent',
    icon: '🤖',
    steps: [
      'Face off against an AI racer',
      'AI adapts to your skill level',
      'Choose from Easy, Medium, or Hard difficulty',
      'AI gets smarter as you play',
    ],
    tips: [
      'Start with Easy to learn the ropes',
      'AI uses the same physics as you',
    ],
  },
};

const TutorialOverlay: React.FC<TutorialOverlayProps> = ({
  type,
  onClose,
  onSkip,
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }),
    ]).start();
  }, []);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 50,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose();
    });
  };

  const content = TUTORIAL_CONTENT[type];

  return (
    <Animated.View
      style={[
        styles.overlay,
        {
          opacity: fadeAnim,
        },
      ]}
    >
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={handleClose}
      />
      <Animated.View
        style={[
          styles.modal,
          {
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <LinearGradient
          colors={COLORS.GRADIENTS.BACKGROUND_DARK}
          style={styles.gradient}
        >
          <ScrollView style={styles.scrollView}>
            <View style={styles.content}>
              {/* Header */}
              <View style={styles.header}>
                <Text style={styles.icon}>{content.icon}</Text>
                <Text style={styles.title}>{content.title}</Text>
              </View>

              {/* Steps */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>How it works:</Text>
                {content.steps.map((step, index) => (
                  <View key={index} style={styles.stepRow}>
                    <View style={styles.stepNumber}>
                      <Text style={styles.stepNumberText}>{index + 1}</Text>
                    </View>
                    <Text style={styles.stepText}>{step}</Text>
                  </View>
                ))}
              </View>

              {/* Tips */}
              {content.tips && content.tips.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Tips:</Text>
                  {content.tips.map((tip, index) => (
                    <View key={index} style={styles.tipRow}>
                      <Text style={styles.tipIcon}>💡</Text>
                      <Text style={styles.tipText}>{tip}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Buttons */}
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[styles.button, styles.primaryButton]}
                  onPress={handleClose}
                  accessibilityLabel="Got it"
                  accessibilityRole="button"
                >
                  <Text style={styles.primaryButtonText}>Got it!</Text>
                </TouchableOpacity>

                {onSkip && (
                  <TouchableOpacity
                    style={[styles.button, styles.secondaryButton]}
                    onPress={() => {
                      onSkip();
                      handleClose();
                    }}
                    accessibilityLabel="Don't show again"
                    accessibilityRole="button"
                  >
                    <Text style={styles.secondaryButtonText}>
                      Don't show again
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </ScrollView>
        </LinearGradient>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.UI.OVERLAY_DARK,
  },
  modal: {
    width: '85%',
    maxWidth: 500,
    maxHeight: '80%',
    borderRadius: RADIUS.XL,
    overflow: 'hidden',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  gradient: {
    borderRadius: RADIUS.XL,
    borderWidth: 2,
    borderColor: COLORS.PRIMARY.ELECTRIC_BLUE,
  },
  scrollView: {
    maxHeight: '100%',
  },
  content: {
    padding: SPACING.XL,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.LG,
  },
  icon: {
    fontSize: 60,
    marginBottom: SPACING.SM,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
    textAlign: 'center',
  },
  section: {
    marginBottom: SPACING.LG,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.PRIMARY.SKY_BLUE,
    marginBottom: SPACING.MD,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.MD,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.PRIMARY.ELECTRIC_BLUE,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.SM,
  },
  stepNumberText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  stepText: {
    flex: 1,
    fontSize: 15,
    color: COLORS.TEXT.SECONDARY,
    lineHeight: 22,
    paddingTop: 4,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    padding: SPACING.MD,
    borderRadius: RADIUS.MD,
    marginBottom: SPACING.SM,
  },
  tipIcon: {
    fontSize: 18,
    marginRight: SPACING.SM,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.TEXT.SECONDARY,
    lineHeight: 20,
  },
  buttonContainer: {
    marginTop: SPACING.MD,
  },
  button: {
    padding: SPACING.MD,
    borderRadius: RADIUS.LG,
    alignItems: 'center',
    marginBottom: SPACING.SM,
  },
  primaryButton: {
    backgroundColor: COLORS.PRIMARY.ELECTRIC_BLUE,
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: COLORS.UI.BORDER_LIGHT,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.TEXT.SECONDARY,
  },
});

export default TutorialOverlay;
