/**
 * Adventure Tutorial Component
 *
 * Shows a first-time tutorial when Adventure Mode is enabled.
 * Explains creatures, keys/gates, and items to players.
 *
 * @module AdventureTutorial
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ScrollView,
  Animated
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SPACING, RADIUS } from '../../../utils/constants';

interface AdventureTutorialProps {
  onClose: () => void;
}

/**
 * Adventure Tutorial Component
 */
export const AdventureTutorial: React.FC<AdventureTutorialProps> = ({ onClose }) => {
  const [visible, setVisible] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    checkFirstTime();
  }, []);

  useEffect(() => {
    if (visible) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true
      }).start();
    }
  }, [visible]);

  const checkFirstTime = async () => {
    try {
      const completed = await AsyncStorage.getItem('@adventure_tutorial_completed');
      if (!completed) {
        setVisible(true);
      } else {
        onClose();
      }
    } catch (error) {
      console.error('Failed to check tutorial status:', error);
      onClose();
    }
  };

  const handleComplete = async () => {
    try {
      await AsyncStorage.setItem('@adventure_tutorial_completed', 'true');

      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true
      }).start(() => {
        setVisible(false);
        onClose();
      });
    } catch (error) {
      console.error('Failed to save tutorial completion:', error);
      setVisible(false);
      onClose();
    }
  };

  const handleSkip = () => {
    handleComplete();
  };

  const handleNext = () => {
    if (currentPage < 2) {
      setCurrentPage(currentPage + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const renderPage = () => {
    switch (currentPage) {
      case 0:
        return (
          <View style={styles.pageContent}>
            <Text style={styles.title}>Welcome to Adventure Mode!</Text>
            <Text style={styles.subtitle}>Get ready for new challenges</Text>

            <View style={styles.featureList}>
              <View style={styles.featureItem}>
                <Text style={styles.featureIcon}>🦇</Text>
                <View style={styles.featureText}>
                  <Text style={styles.featureName}>Creatures</Text>
                  <Text style={styles.featureDescription}>
                    AI obstacles that patrol the maze and try to slow you down
                  </Text>
                </View>
              </View>

              <View style={styles.featureItem}>
                <Text style={styles.featureIcon}>🔑</Text>
                <View style={styles.featureText}>
                  <Text style={styles.featureName}>Keys & Gates</Text>
                  <Text style={styles.featureDescription}>
                    Collect keys to unlock gates blocking your path to victory
                  </Text>
                </View>
              </View>

              <View style={styles.featureItem}>
                <Text style={styles.featureIcon}>💎</Text>
                <View style={styles.featureText}>
                  <Text style={styles.featureName}>Power-Up Items</Text>
                  <Text style={styles.featureDescription}>
                    Pick up items to help yourself or hinder your opponent
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.tipBox}>
              <Text style={styles.tipIcon}>💡</Text>
              <Text style={styles.tipText}>
                Tip: Start with "Lite" preset if you're new to Adventure Mode!
              </Text>
            </View>
          </View>
        );

      case 1:
        return (
          <View style={styles.pageContent}>
            <Text style={styles.title}>Creatures & Obstacles</Text>

            <View style={styles.creatureList}>
              <View style={styles.creatureCard}>
                <Text style={styles.creatureIcon}>👻</Text>
                <Text style={styles.creatureName}>Chaser</Text>
                <Text style={styles.creatureDescription}>
                  Chases players in its vision cone. Stuns on contact.
                </Text>
              </View>

              <View style={styles.creatureCard}>
                <Text style={styles.creatureIcon}>🌫️</Text>
                <Text style={styles.creatureName}>Fog Demon</Text>
                <Text style={styles.creatureDescription}>
                  Creates fog around nearby players, reducing visibility.
                </Text>
              </View>

              <View style={styles.creatureCard}>
                <Text style={styles.creatureIcon}>🚧</Text>
                <Text style={styles.creatureName}>Blocker</Text>
                <Text style={styles.creatureDescription}>
                  Blocks passage on a timer. Wait for it to open!
                </Text>
              </View>

              <View style={styles.creatureCard}>
                <Text style={styles.creatureIcon}>⚡</Text>
                <Text style={styles.creatureName}>Flasher</Text>
                <Text style={styles.creatureDescription}>
                  Patrols and flashes your screen when you get close.
                </Text>
              </View>
            </View>

            <View style={styles.tipBox}>
              <Text style={styles.tipIcon}>🛡️</Text>
              <Text style={styles.tipText}>
                Use Shield items to protect yourself from creature attacks!
              </Text>
            </View>
          </View>
        );

      case 2:
        return (
          <View style={styles.pageContent}>
            <Text style={styles.title}>Items & Strategy</Text>

            <View style={styles.itemCategories}>
              <View style={styles.categoryCard}>
                <Text style={styles.categoryIcon}>🛡️</Text>
                <Text style={styles.categoryName}>Defensive</Text>
                <Text style={styles.categoryItems}>
                  Shield Bubble, Speed Boost, Heal Potion
                </Text>
                <Text style={styles.categoryTip}>
                  Protect yourself and move faster
                </Text>
              </View>

              <View style={styles.categoryCard}>
                <Text style={styles.categoryIcon}>⚔️</Text>
                <Text style={styles.categoryName}>Offensive</Text>
                <Text style={styles.categoryItems}>
                  Wall Trap, Fog Cloud, Compass Scramble
                </Text>
                <Text style={styles.categoryTip}>
                  Slow down your opponent
                </Text>
              </View>

              <View style={styles.categoryCard}>
                <Text style={styles.categoryIcon}>🔧</Text>
                <Text style={styles.categoryName}>Utility</Text>
                <Text style={styles.categoryItems}>
                  Key Magnet, Map Reveal, Teleport
                </Text>
                <Text style={styles.categoryTip}>
                  Strategic advantages
                </Text>
              </View>
            </View>

            <View style={styles.tipBox}>
              <Text style={styles.tipIcon}>❓</Text>
              <Text style={styles.tipText}>
                Mystery boxes give random items - losing players get better rewards!
              </Text>
            </View>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleSkip}
    >
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        <View style={styles.container}>
          <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
            {renderPage()}
          </ScrollView>

          {/* Progress dots */}
          <View style={styles.progressContainer}>
            {[0, 1, 2].map((index) => (
              <View
                key={index}
                style={[
                  styles.progressDot,
                  currentPage === index && styles.progressDotActive
                ]}
              />
            ))}
          </View>

          {/* Navigation buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              onPress={handleSkip}
              style={styles.skipButton}
              accessibilityLabel="Skip tutorial"
              accessibilityRole="button"
            >
              <Text style={styles.skipButtonText}>Skip</Text>
            </TouchableOpacity>

            <View style={styles.navButtons}>
              {currentPage > 0 && (
                <TouchableOpacity
                  onPress={handlePrevious}
                  style={styles.navButton}
                  accessibilityLabel="Previous page"
                  accessibilityRole="button"
                >
                  <Text style={styles.navButtonText}>← Back</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                onPress={handleNext}
                style={[styles.navButton, styles.nextButton]}
                accessibilityLabel={currentPage === 2 ? "Finish tutorial" : "Next page"}
                accessibilityRole="button"
              >
                <Text style={styles.nextButtonText}>
                  {currentPage === 2 ? "Let's Play!" : "Next →"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: COLORS.BACKGROUNDS.LIGHT,
    borderRadius: RADIUS.XL,
    width: '90%',
    maxWidth: 700,
    maxHeight: '85%',
    padding: SPACING.XL,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  pageContent: {
    flex: 1,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.TEXT.DARK_PRIMARY,
    marginBottom: SPACING.SM,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: COLORS.TEXT.DARK_SECONDARY,
    marginBottom: SPACING.XL,
    textAlign: 'center',
  },
  featureList: {
    marginBottom: SPACING.LG,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.LG,
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    padding: SPACING.MD,
    borderRadius: RADIUS.MD,
  },
  featureIcon: {
    fontSize: 40,
    marginRight: SPACING.MD,
  },
  featureText: {
    flex: 1,
  },
  featureName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.TEXT.DARK_PRIMARY,
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: COLORS.TEXT.DARK_SECONDARY,
    lineHeight: 20,
  },
  creatureList: {
    marginBottom: SPACING.LG,
  },
  creatureCard: {
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    padding: SPACING.MD,
    borderRadius: RADIUS.MD,
    marginBottom: SPACING.MD,
    alignItems: 'center',
  },
  creatureIcon: {
    fontSize: 48,
    marginBottom: SPACING.SM,
  },
  creatureName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT.DARK_PRIMARY,
    marginBottom: 4,
  },
  creatureDescription: {
    fontSize: 13,
    color: COLORS.TEXT.DARK_SECONDARY,
    textAlign: 'center',
    lineHeight: 18,
  },
  itemCategories: {
    marginBottom: SPACING.LG,
  },
  categoryCard: {
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    padding: SPACING.MD,
    borderRadius: RADIUS.MD,
    marginBottom: SPACING.MD,
    alignItems: 'center',
  },
  categoryIcon: {
    fontSize: 40,
    marginBottom: SPACING.SM,
  },
  categoryName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT.DARK_PRIMARY,
    marginBottom: 4,
  },
  categoryItems: {
    fontSize: 12,
    color: COLORS.TEXT.DARK_SECONDARY,
    marginBottom: 4,
    textAlign: 'center',
  },
  categoryTip: {
    fontSize: 13,
    color: COLORS.PRIMARY.ELECTRIC_BLUE,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  tipBox: {
    flexDirection: 'row',
    backgroundColor: COLORS.PRIMARY.SUNSHINE_YELLOW + '20',
    padding: SPACING.MD,
    borderRadius: RADIUS.MD,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.PRIMARY.SUNSHINE_YELLOW,
    marginTop: SPACING.LG,
  },
  tipIcon: {
    fontSize: 20,
    marginRight: SPACING.SM,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.TEXT.DARK_PRIMARY,
    lineHeight: 20,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: SPACING.LG,
  },
  progressDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.UI.BORDER_LIGHT,
    marginHorizontal: 5,
  },
  progressDotActive: {
    backgroundColor: COLORS.PRIMARY.ELECTRIC_BLUE,
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  skipButton: {
    padding: SPACING.MD,
  },
  skipButtonText: {
    fontSize: 16,
    color: COLORS.TEXT.DARK_SECONDARY,
  },
  navButtons: {
    flexDirection: 'row',
    gap: SPACING.SM,
  },
  navButton: {
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.MD,
    borderRadius: RADIUS.MD,
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
  },
  nextButton: {
    backgroundColor: COLORS.PRIMARY.ELECTRIC_BLUE,
  },
  navButtonText: {
    fontSize: 16,
    color: COLORS.TEXT.DARK_PRIMARY,
    fontWeight: '600',
  },
  nextButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
