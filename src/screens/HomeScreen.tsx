/**
 * HomeScreen Component
 *
 * Main menu for Maze Legends with single-player, multiplayer, and profile access.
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
import MenuButton from '../components/MenuButton';
import DailyChallengeBanner from '../components/DailyChallengeBanner';
import LoadingScreen from '../components/LoadingScreen';
import { COLORS, SPACING, RADIUS } from '../utils/constants';
import { getProfileManager, PlayerProfile } from '../game/progression/ProfileManager';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { musicManager } from '../utils/musicManager';
import { DailyChallenge, Achievement } from '../types/ui.types';

type HomeScreenProps = NativeStackScreenProps<RootStackParamList, 'Home'>;

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [achievementsUnlocked, setAchievementsUnlocked] = useState(0);
  const [dailyChallenge, setDailyChallenge] = useState<DailyChallenge | null>(null);

  useEffect(() => {
    loadProfile();
    checkDailyChallenge();

    // Start main menu music when screen loads
    const startMusic = async () => {
      if (musicManager.isEnabled()) {
        await musicManager.playTrack('MAIN_MENU', {
          loop: true,
          fadeInMs: 1000
        });
      }
    };

    startMusic();

    // Music continues when navigating away (transitions handled by other screens)
    return () => {
      // Don't stop music here - let navigation handle transitions
    };
  }, []);

  const loadProfile = async () => {
    try {
      const profileManager = getProfileManager();
      await profileManager.initialize();
      const playerProfile = profileManager.getProfile();
      setProfile(playerProfile);

      // Load achievement count
      const achievementData = await AsyncStorage.getItem('@achievements');
      if (achievementData) {
        const achievements = JSON.parse(achievementData) as Record<string, Achievement>;
        const unlocked = Object.values(achievements).filter(
          (a: Achievement) => a.unlocked
        ).length;
        setAchievementsUnlocked(unlocked);
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
      // Create default profile on error
      setProfile({
        playerName: 'Player',
        selectedEmoji: '😎',
        level: 1,
        totalXP: 0,
        currentLevelXP: 0,
        xpToNextLevel: 100,
        totalGames: 0,
        wins: 0,
        losses: 0,
        winRate: 0,
        bestTime10x10: null,
        bestTime15x15: null,
        bestTime20x20: null,
        bestTime25x25: null,
        bestTime30x30: null,
        currentStreak: 0,
        longestStreak: 0,
        unlockedEmojis: ['😎'],
        unlockedTrails: ['default'],
        unlockedThemes: ['default'],
        unlockedSoundPacks: ['default'],
        selectedTrail: 'default',
        selectedTheme: 'default',
        selectedSoundPack: 'default',
        totalPlayTime: 0,
        fastestWin: null,
        perfectRuns: 0,
        creatureCollisions: 0,
        createdAt: Date.now(),
        lastPlayedDate: new Date().toISOString(),
      });
    } finally {
      setLoading(false);
    }
  };

  const checkDailyChallenge = async () => {
    try {
      const challengeData = await AsyncStorage.getItem('@daily_challenge');
      if (challengeData) {
        const challenge = JSON.parse(challengeData);
        const today = new Date().toDateString();
        // Check if challenge is from today
        if (new Date(challenge.date).toDateString() === today) {
          setDailyChallenge(challenge);
        }
      }
    } catch (error) {
      console.error('Failed to load daily challenge:', error);
    }
  };

  const handleSinglePlayer = () => {
    navigation.navigate('SinglePlayerMenu');
  };

  const handleMultiplayer = () => {
    navigation.navigate('Setup');
  };

  const handleProfile = () => {
    navigation.navigate('Profile');
  };

  const handleAchievements = () => {
    navigation.navigate('Achievements');
  };

  const handleDailyChallenge = () => {
    navigation.navigate('DailyChallenge');
  };

  const handleSettings = () => {
    navigation.navigate('Settings');
  };

  const handlePartyMode = () => {
    navigation.navigate('PartyModeSelect');
  };

  if (loading || !profile) {
    return (
      <LoadingScreen
        message="Loading Profile..."
        submessage="Preparing your maze adventure"
      />
    );
  }

  return (
    <LinearGradient
      colors={COLORS.GRADIENTS.BACKGROUND_DARK}
      style={styles.container}
    >
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header with Profile */}
        <View style={styles.header}>
          <Text style={styles.title}>MAZE LEGENDS</Text>
          <TouchableOpacity
            onPress={handleProfile}
            style={styles.profileButton}
            accessibilityLabel="View profile"
            accessibilityHint="View your profile and stats"
            accessibilityRole="button"
          >
            <View style={styles.profileContent}>
              <Text style={styles.emoji}>{profile.selectedEmoji}</Text>
              <View style={styles.profileInfo}>
                <Text style={styles.playerName}>{profile.playerName}</Text>
                <Text style={styles.level}>Level {profile.level}</Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Daily Challenge Banner */}
        {dailyChallenge && (
          <DailyChallengeBanner
            challenge={dailyChallenge}
            streak={profile.currentStreak}
            onPress={handleDailyChallenge}
          />
        )}

        {/* Main Menu Buttons */}
        <View style={styles.menu}>
          <MenuButton
            icon="🎮"
            title="SINGLE PLAYER"
            subtitle="Play solo vs AI"
            onPress={handleSinglePlayer}
            featured
            accessibilityLabel="Single Player Mode"
            accessibilityHint="Play against AI opponents, campaign, time trials, and daily challenges"
          />

          <MenuButton
            icon="👥"
            title="MULTIPLAYER"
            subtitle="Face-to-face racing"
            onPress={handleMultiplayer}
            accessibilityLabel="Multiplayer Mode"
            accessibilityHint="Play split-screen with a friend on the same device"
          />

          <MenuButton
            icon="🎉"
            title="PARTY MODE"
            subtitle="Multi-device racing"
            onPress={handlePartyMode}
            accessibilityLabel="Party Mode"
            accessibilityHint="Connect multiple devices and race together in real-time"
          />

          <MenuButton
            icon="🏆"
            title="ACHIEVEMENTS"
            subtitle={`${achievementsUnlocked}/100 unlocked`}
            onPress={handleAchievements}
            accessibilityLabel="Achievements"
            accessibilityHint="View and track your achievements"
          />

          <MenuButton
            icon="⚙️"
            title="SETTINGS"
            subtitle="Customize your game"
            onPress={handleSettings}
            accessibilityLabel="Settings"
            accessibilityHint="Adjust sound, haptics, and game preferences"
          />
        </View>

        {/* Footer Stats */}
        <View style={styles.footer}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{profile.totalGames}</Text>
            <Text style={styles.statLabel}>Games</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{profile.wins}</Text>
            <Text style={styles.statLabel}>Wins</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>
              {profile.totalGames > 0 ? Math.round(profile.winRate * 100) : 0}%
            </Text>
            <Text style={styles.statLabel}>Win Rate</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{profile.currentStreak}</Text>
            <Text style={styles.statLabel}>Streak</Text>
          </View>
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
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.PRIMARY.ELECTRIC_BLUE,
    textShadowColor: COLORS.PRIMARY.SKY_BLUE,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  profileButton: {
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    borderRadius: RADIUS.LG,
    borderWidth: 2,
    borderColor: COLORS.PRIMARY.SKY_BLUE,
    overflow: 'hidden',
  },
  profileContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  emoji: {
    fontSize: 32,
    marginRight: 8,
  },
  profileInfo: {
    alignItems: 'flex-start',
  },
  playerName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.TEXT.PRIMARY,
  },
  level: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.PRIMARY.SKY_BLUE,
  },
  menu: {
    marginTop: SPACING.MD,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: SPACING.XL,
    padding: SPACING.LG,
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    borderRadius: RADIUS.LG,
    borderWidth: 1,
    borderColor: COLORS.UI.BORDER_LIGHT,
  },
  statBox: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.PRIMARY.SUNSHINE_YELLOW,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.TEXT.SECONDARY,
    textTransform: 'uppercase',
  },
});

export default HomeScreen;
