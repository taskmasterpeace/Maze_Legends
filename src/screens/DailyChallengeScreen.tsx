/**
 * Daily Challenge Screen
 *
 * Shows today's challenge with streak and rewards.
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
import { COLORS, SPACING, RADIUS } from '../utils/constants';
import { getTodaysChallenge, DailyChallenge } from '../game/challenges/DailyChallenge';
import { getProfileManager } from '../game/progression/ProfileManager';

type DailyChallengeScreenProps = NativeStackScreenProps<RootStackParamList, 'DailyChallenge'>;

const DailyChallengeScreen: React.FC<DailyChallengeScreenProps> = ({ navigation }) => {
  const [challenge, setChallenge] = useState<DailyChallenge | null>(null);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    loadChallenge();
  }, []);

  const loadChallenge = async () => {
    const todaysChallenge = await getTodaysChallenge();
    setChallenge(todaysChallenge);

    const profileManager = getProfileManager();
    const profile = profileManager.getProfile();
    setStreak(profile.currentStreak);
  };

  const handlePlayNow = () => {
    if (!challenge) return;

    // Navigate to appropriate game mode based on challenge type
    navigation.navigate('Game', {
      mode: 'daily_challenge',
      challengeId: challenge.id,
      player1Emoji: '😎',
      aiEmoji: '🤖',
    });
  };

  if (!challenge) {
    return (
      <LinearGradient colors={COLORS.GRADIENTS.BACKGROUND_DARK} style={styles.container}>
        <Text style={styles.loading}>Loading challenge...</Text>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={COLORS.GRADIENTS.BACKGROUND_DARK} style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header */}
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Daily Challenge</Text>

        {/* Challenge Card */}
        <LinearGradient
          colors={challenge.completed ? [COLORS.PRIMARY.MINT_GREEN, COLORS.PRIMARY.SKY_BLUE] : [COLORS.PRIMARY.CORAL, COLORS.PRIMARY.SUNSHINE_YELLOW]}
          style={styles.challengeCard}
        >
          <View style={styles.challengeHeader}>
            <Text style={styles.challengeIcon}>
              {challenge.completed ? '✓' : '🎯'}
            </Text>
            <Text style={styles.challengeStatus}>
              {challenge.completed ? 'Completed!' : 'New Challenge'}
            </Text>
          </View>

          <Text style={styles.challengeDescription}>{challenge.description}</Text>

          <View style={styles.rewardBadge}>
            <Text style={styles.rewardText}>+{challenge.reward} XP</Text>
          </View>
        </LinearGradient>

        {/* Streak */}
        {streak > 0 && (
          <View style={styles.streakCard}>
            <Text style={styles.streakIcon}>🔥</Text>
            <View>
              <Text style={styles.streakValue}>{streak} Day Streak</Text>
              <Text style={styles.streakSubtext}>Keep it going!</Text>
            </View>
          </View>
        )}

        {/* Instructions */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>How it works:</Text>
          <Text style={styles.infoText}>• Complete the challenge before midnight</Text>
          <Text style={styles.infoText}>• Build your streak by completing daily</Text>
          <Text style={styles.infoText}>• New challenge every day at midnight</Text>
          <Text style={styles.infoText}>• Earn bonus XP and maintain streaks</Text>
        </View>

        {/* Play Button */}
        {!challenge.completed && (
          <TouchableOpacity style={styles.playButton} onPress={handlePlayNow}>
            <Text style={styles.playButtonText}>Play Now</Text>
          </TouchableOpacity>
        )}

        {challenge.completed && (
          <View style={styles.completedMessage}>
            <Text style={styles.completedText}>✓ Challenge Complete!</Text>
            <Text style={styles.completedSubtext}>Come back tomorrow for a new challenge</Text>
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: SPACING.LG, paddingTop: 50 },
  backButton: { marginBottom: SPACING.LG },
  backText: { fontSize: 18, color: COLORS.PRIMARY.SKY_BLUE, fontWeight: '600' },
  title: { fontSize: 32, fontWeight: 'bold', color: COLORS.TEXT.PRIMARY, marginBottom: SPACING.XL },
  loading: { fontSize: 18, color: COLORS.TEXT.SECONDARY, textAlign: 'center', marginTop: 100 },
  challengeCard: { padding: SPACING.LG, borderRadius: RADIUS.XL, marginBottom: SPACING.LG, borderWidth: 3, borderColor: '#FFFFFF' },
  challengeHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.MD },
  challengeIcon: { fontSize: 40, marginRight: SPACING.MD },
  challengeStatus: { fontSize: 18, fontWeight: 'bold', color: '#FFFFFF' },
  challengeDescription: { fontSize: 20, color: '#FFFFFF', marginBottom: SPACING.LG, lineHeight: 28 },
  rewardBadge: { alignSelf: 'flex-start', backgroundColor: '#FFFFFF33', paddingHorizontal: 16, paddingVertical: 8, borderRadius: RADIUS.MD },
  rewardText: { fontSize: 16, fontWeight: 'bold', color: '#FFFFFF' },
  streakCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.BACKGROUNDS.MEDIUM, padding: SPACING.LG, borderRadius: RADIUS.LG, marginBottom: SPACING.LG },
  streakIcon: { fontSize: 48, marginRight: SPACING.MD },
  streakValue: { fontSize: 24, fontWeight: 'bold', color: COLORS.PRIMARY.CORAL },
  streakSubtext: { fontSize: 14, color: COLORS.TEXT.SECONDARY },
  infoCard: { backgroundColor: COLORS.BACKGROUNDS.MEDIUM, padding: SPACING.LG, borderRadius: RADIUS.LG, marginBottom: SPACING.LG },
  infoTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.TEXT.PRIMARY, marginBottom: SPACING.MD },
  infoText: { fontSize: 15, color: COLORS.TEXT.SECONDARY, marginBottom: SPACING.SM, lineHeight: 22 },
  playButton: { backgroundColor: COLORS.PRIMARY.ELECTRIC_BLUE, padding: SPACING.LG, borderRadius: RADIUS.XL, alignItems: 'center' },
  playButtonText: { fontSize: 24, fontWeight: 'bold', color: '#FFFFFF' },
  completedMessage: { backgroundColor: COLORS.PRIMARY.MINT_GREEN, padding: SPACING.LG, borderRadius: RADIUS.XL, alignItems: 'center' },
  completedText: { fontSize: 24, fontWeight: 'bold', color: '#FFFFFF', marginBottom: SPACING.SM },
  completedSubtext: { fontSize: 16, color: '#FFFFFFDD' },
});

export default DailyChallengeScreen;
