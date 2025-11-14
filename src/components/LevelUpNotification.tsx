/**
 * Level Up Notification Component
 *
 * Animated modal that appears when the player levels up.
 */

import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import type { LevelUpEvent } from '../game/progression/LevelSystem';

interface LevelUpNotificationProps {
  visible: boolean;
  levelUpEvent: LevelUpEvent | null;
  onClose: () => void;
}

const { width, height } = Dimensions.get('window');

export const LevelUpNotification: React.FC<LevelUpNotificationProps> = ({
  visible,
  levelUpEvent,
  onClose,
}) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible && levelUpEvent) {
      // Animate in
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Reset
      scaleAnim.setValue(0);
      fadeAnim.setValue(0);
    }
  }, [visible, levelUpEvent, scaleAnim, fadeAnim]);

  if (!levelUpEvent) return null;

  const animatedStyle = {
    transform: [{ scale: scaleAnim }],
    opacity: fadeAnim,
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Animated.View style={[styles.card, animatedStyle]}>
          {/* Celebration Header */}
          <View style={styles.header}>
            <Text style={styles.celebration}>🎉 LEVEL UP! 🎉</Text>
          </View>

          {/* New Level Display */}
          <View style={styles.levelContainer}>
            <Text style={styles.levelLabel}>Level</Text>
            <Text style={styles.newLevel}>{levelUpEvent.newLevel}</Text>
          </View>

          {/* Rewards Section */}
          {levelUpEvent.rewards.length > 0 && (
            <View style={styles.rewardsSection}>
              <Text style={styles.rewardsTitle}>✨ New Unlocks ✨</Text>
              <View style={styles.rewardsList}>
                {levelUpEvent.rewards.map((reward, index) => (
                  <View key={index} style={styles.rewardItem}>
                    <Text style={styles.rewardIcon}>
                      {getRewardIcon(reward.type)}
                    </Text>
                    <Text style={styles.rewardText}>{reward.unlock}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Close Button */}
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
            activeOpacity={0.8}
          >
            <Text style={styles.closeButtonText}>Awesome!</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
};

/**
 * Get icon for reward type
 */
function getRewardIcon(type: string): string {
  switch (type) {
    case 'ai_difficulty':
      return '🤖';
    case 'adventure_preset':
      return '🗺️';
    case 'game_mode':
      return '🎮';
    case 'trail':
      return '✨';
    case 'theme':
      return '🎨';
    case 'sound_pack':
      return '🔊';
    case 'emojis':
      return '😊';
    case 'title':
      return '👑';
    default:
      return '🎁';
  }
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: Math.min(width * 0.9, 400),
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  header: {
    marginBottom: 20,
  },
  celebration: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FF6B6B',
    textAlign: 'center',
  },
  levelContainer: {
    alignItems: 'center',
    marginBottom: 30,
    paddingVertical: 20,
    paddingHorizontal: 40,
    backgroundColor: '#F0F4FF',
    borderRadius: 15,
    borderWidth: 3,
    borderColor: '#4A90E2',
  },
  levelLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  newLevel: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#4A90E2',
  },
  rewardsSection: {
    width: '100%',
    marginBottom: 25,
  },
  rewardsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 15,
  },
  rewardsList: {
    width: '100%',
  },
  rewardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
  },
  rewardIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  rewardText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
    flex: 1,
  },
  closeButton: {
    backgroundColor: '#4A90E2',
    paddingVertical: 15,
    paddingHorizontal: 50,
    borderRadius: 25,
    shadowColor: '#4A90E2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  closeButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
