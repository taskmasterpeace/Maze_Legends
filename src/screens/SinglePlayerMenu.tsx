/**
 * SinglePlayerMenu Screen
 *
 * Menu for selecting single-player game modes.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import GameModeCard from '../components/GameModeCard';
import { COLORS, SPACING } from '../utils/constants';
import { getProfileManager } from '../game/progression/ProfileManager';
import AsyncStorage from '@react-native-async-storage/async-storage';

type SinglePlayerMenuProps = NativeStackScreenProps<RootStackParamList, 'SinglePlayerMenu'>;

const SinglePlayerMenu: React.FC<SinglePlayerMenuProps> = ({ navigation }) => {
  const [campaignProgress, setCampaignProgress] = useState({ current: 1, total: 50, completion: 0 });
  const [playerLevel, setPlayerLevel] = useState(1);
  const [dailyChallengeCompleted, setDailyChallengeCompleted] = useState(false);

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      const profileManager = getProfileManager();
      const profile = profileManager.getProfile();
      setPlayerLevel(profile.level);

      // Load campaign progress
      const campaignData = await AsyncStorage.getItem('@campaign_progress');
      if (campaignData) {
        const progress = JSON.parse(campaignData);
        setCampaignProgress({
          current: progress.currentLevel || 1,
          total: 50,
          completion: (progress.currentLevel || 1) / 50,
        });
      }

      // Check daily challenge
      const challengeData = await AsyncStorage.getItem('@daily_challenge');
      if (challengeData) {
        const challenge = JSON.parse(challengeData);
        const today = new Date().toDateString();
        if (new Date(challenge.date).toDateString() === today) {
          setDailyChallengeCompleted(challenge.completed || false);
        }
      }
    } catch (error) {
      console.error('Failed to load progress:', error);
    }
  };

  const handleQuickRace = () => {
    navigation.navigate('AIDifficultySelect');
  };

  const handleCampaign = () => {
    navigation.navigate('CampaignLevels');
  };

  const handleTimeTrial = () => {
    if (playerLevel >= 20) {
      navigation.navigate('TimeTrialSelect');
    }
  };

  const handleDailyChallenge = () => {
    navigation.navigate('DailyChallenge');
  };

  const handleAchievements = () => {
    navigation.navigate('Achievements');
  };

  const handlePartyMode = () => {
    navigation.navigate('PartyModeSelect');
  };

  const handleBack = () => {
    navigation.goBack();
  };

  return (
    <LinearGradient
      colors={COLORS.GRADIENTS.BACKGROUND_DARK}
      style={styles.container}
    >
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={handleBack}
            style={styles.backButton}
            accessibilityLabel="Go back"
            accessibilityRole="button"
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Single Player</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Game Modes */}
        <View style={styles.modesContainer}>
          <GameModeCard
            icon="⚡"
            title="Quick Race"
            description="Race vs AI opponent"
            onPress={handleQuickRace}
            highlighted
            accessibilityLabel="Quick Race"
            accessibilityHint="Start a quick race against an AI opponent"
          />

          <GameModeCard
            icon="🗺️"
            title="Campaign"
            description={`Level ${campaignProgress.current}/50`}
            progress={campaignProgress.completion}
            onPress={handleCampaign}
            accessibilityLabel="Campaign Mode"
            accessibilityHint="Play through 50 progressive campaign levels"
          />

          <GameModeCard
            icon="⏱️"
            title="Time Trial"
            description="Beat your best time"
            onPress={handleTimeTrial}
            locked={playerLevel < 20}
            accessibilityLabel="Time Trial Mode"
            accessibilityHint={playerLevel < 20 ? 'Unlock at level 20' : 'Race against the clock and your ghost'}
          />

          <GameModeCard
            icon="🎯"
            title="Daily Challenge"
            description="New challenge every day!"
            badge={dailyChallengeCompleted ? '✓' : 'NEW'}
            onPress={handleDailyChallenge}
            accessibilityLabel="Daily Challenge"
            accessibilityHint="Complete today's special challenge for bonus XP"
          />

          <GameModeCard
            icon="🏆"
            title="Achievements"
            description="Track your progress"
            onPress={handleAchievements}
            accessibilityLabel="Achievements"
            accessibilityHint="View and track all achievements"
          />

          <GameModeCard
            icon="🎉"
            title="Party Mode"
            description="Multi-device racing"
            onPress={handlePartyMode}
            accessibilityLabel="Party Mode"
            accessibilityHint="Connect multiple devices for real-time racing"
          />
        </View>

        {/* Tips Section */}
        <View style={styles.tipContainer}>
          <Text style={styles.tipIcon}>💡</Text>
          <Text style={styles.tipText}>
            Complete campaign levels to unlock harder difficulties and earn stars!
          </Text>
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.LG,
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.XL,
  },
  backButton: {
    padding: SPACING.SM,
  },
  backButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.PRIMARY.SKY_BLUE,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
  },
  placeholder: {
    width: 80, // Same width as back button for centering
  },
  modesContainer: {
    marginBottom: SPACING.LG,
  },
  tipContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    padding: SPACING.MD,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.PRIMARY.SUNSHINE_YELLOW,
    marginTop: SPACING.MD,
  },
  tipIcon: {
    fontSize: 24,
    marginRight: SPACING.SM,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.TEXT.SECONDARY,
    lineHeight: 20,
  },
});

export default SinglePlayerMenu;
