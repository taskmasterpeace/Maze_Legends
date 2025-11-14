/**
 * Profile Screen
 *
 * Main player profile UI with stats, customization, and unlockables.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { getProfileManager, type PlayerProfile } from '../game/progression/ProfileManager';
import { getUnlockablesManager, type EmojiCollection } from '../game/progression/Unlockables';
import { getLevelSystem } from '../game/progression/LevelSystem';
import { StatCard } from '../components/StatCard';
import { EmojiGrid } from '../components/EmojiGrid';
import { TrailPreview } from '../components/TrailPreview';
import { ThemePreview } from '../components/ThemePreview';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';

interface ProfileScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Profile'>;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState('');
  const [emojiCollections, setEmojiCollections] = useState<EmojiCollection[]>([]);

  const profileManager = getProfileManager();
  const unlockablesManager = getUnlockablesManager();
  const levelSystem = getLevelSystem();

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      await profileManager.initialize();
      const profileData = profileManager.getProfile();
      const collections = unlockablesManager.getEmojiCollections();

      setProfile(profileData);
      setNewName(profileData.playerName);
      setEmojiCollections(collections);
    } catch (error) {
      console.error('Failed to load profile:', error);
      Alert.alert('Error', 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveName = async () => {
    try {
      await profileManager.setPlayerName(newName);
      setProfile(profileManager.getProfile());
      setEditingName(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to save name');
    }
  };

  const handleSelectEmoji = async (emoji: string) => {
    try {
      await profileManager.setSelectedEmoji(emoji);
      setProfile(profileManager.getProfile());
    } catch (error) {
      Alert.alert('Locked', 'This emoji is not unlocked yet!');
    }
  };

  const handleSelectTrail = async (trailId: string) => {
    try {
      await profileManager.setSelectedTrail(trailId);
      setProfile(profileManager.getProfile());
    } catch (error) {
      Alert.alert('Locked', 'This trail is not unlocked yet!');
    }
  };

  const handleSelectTheme = async (themeId: string) => {
    try {
      await profileManager.setSelectedTheme(themeId);
      setProfile(profileManager.getProfile());
    } catch (error) {
      Alert.alert('Locked', 'This theme is not unlocked yet!');
    }
  };

  if (loading || !profile) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>Loading Profile...</Text>
      </View>
    );
  }

  const progressPercent = profile.xpToNextLevel > 0
    ? ((profile.currentLevelXP / (profile.currentLevelXP + profile.xpToNextLevel)) * 100)
    : 100;

  const nextMilestone = levelSystem.getNextMilestone();
  const title = levelSystem.getCurrentTitle();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Player Profile</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.closeButton}>✕</Text>
        </TouchableOpacity>
      </View>

      {/* Avatar Section */}
      <View style={styles.avatarSection}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarEmoji}>{profile.selectedEmoji}</Text>
        </View>

        {/* Name */}
        {editingName ? (
          <View style={styles.nameEditContainer}>
            <TextInput
              style={styles.nameInput}
              value={newName}
              onChangeText={setNewName}
              maxLength={20}
              autoFocus
            />
            <TouchableOpacity onPress={handleSaveName} style={styles.saveButton}>
              <Text style={styles.saveButtonText}>Save</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.nameContainer}>
            <Text style={styles.playerName}>{profile.playerName}</Text>
            <TouchableOpacity onPress={() => setEditingName(true)}>
              <Text style={styles.editIcon}>✏️</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Title */}
        <Text style={styles.playerTitle}>{title}</Text>
      </View>

      {/* Level Progress */}
      <View style={styles.levelSection}>
        <View style={styles.levelHeader}>
          <Text style={styles.levelText}>Level {profile.level}</Text>
          <Text style={styles.xpText}>
            {profile.currentLevelXP} / {profile.currentLevelXP + profile.xpToNextLevel} XP
          </Text>
        </View>

        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
        </View>

        {nextMilestone && (
          <Text style={styles.nextMilestoneText}>
            Next milestone at Level {nextMilestone.level}
          </Text>
        )}
      </View>

      {/* Stats Grid */}
      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>Statistics</Text>
        <View style={styles.statsGrid}>
          <StatCard
            icon="🏆"
            label="Win Rate"
            value={`${profile.winRate}%`}
            color="#FFD700"
          />
          <StatCard
            icon="🎮"
            label="Games"
            value={profile.totalGames}
            color="#4A90E2"
          />
          <StatCard
            icon="⏱️"
            label="Best Time"
            value={profile.fastestWin ? `${profile.fastestWin}s` : 'N/A'}
            color="#FF6B6B"
          />
          <StatCard
            icon="🔥"
            label="Streak"
            value={`${profile.currentStreak} day${profile.currentStreak !== 1 ? 's' : ''}`}
            color="#FF8C42"
          />
        </View>
      </View>

      {/* Emoji Collections */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Emoji Collections</Text>
          <Text style={styles.sectionCount}>
            {profile.unlockedEmojis.length} unlocked
          </Text>
        </View>

        {emojiCollections.filter(c => c.unlocked).map(collection => (
          <View key={collection.id} style={styles.collectionContainer}>
            <Text style={styles.collectionName}>{collection.name}</Text>
            <EmojiGrid
              emojis={collection.emojis}
              selectedEmoji={profile.selectedEmoji}
              onSelect={handleSelectEmoji}
              columns={6}
            />
          </View>
        ))}
      </View>

      {/* Trails */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Player Trails</Text>
          <Text style={styles.sectionCount}>
            {profile.unlockedTrails.length} / {unlockablesManager.getTrails().length}
          </Text>
        </View>
        <TrailPreview
          trails={unlockablesManager.getTrails()}
          selectedTrail={profile.selectedTrail}
          onSelect={handleSelectTrail}
        />
      </View>

      {/* Themes */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Maze Themes</Text>
          <Text style={styles.sectionCount}>
            {profile.unlockedThemes.length} / {unlockablesManager.getThemes().length}
          </Text>
        </View>
        <ThemePreview
          themes={unlockablesManager.getThemes()}
          selectedTheme={profile.selectedTheme}
          onSelect={handleSelectTheme}
        />
      </View>

      {/* Action Buttons */}
      <View style={styles.actionsSection}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('Stats')}
        >
          <Text style={styles.actionButtonIcon}>📊</Text>
          <Text style={styles.actionButtonText}>Detailed Statistics</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => {
            const nextUnlocks = unlockablesManager.getNextUnlockables(profile.level, 10);
            Alert.alert(
              'Next Unlocks',
              nextUnlocks.length > 0
                ? nextUnlocks
                    .map(
                      item =>
                        `${item.name} (${item.category}) - Level ${item.level} (${item.levelsRemaining} levels away)`
                    )
                    .join('\n\n')
                : 'You have unlocked everything!'
            );
          }}
        >
          <Text style={styles.actionButtonIcon}>🎁</Text>
          <Text style={styles.actionButtonText}>View Next Unlocks</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom Spacing */}
      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  contentContainer: {
    paddingBottom: 30,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    fontSize: 28,
    color: '#666',
    paddingHorizontal: 10,
  },
  avatarSection: {
    alignItems: 'center',
    paddingVertical: 30,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  avatarCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#4A90E2',
    marginBottom: 16,
  },
  avatarEmoji: {
    fontSize: 64,
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  playerName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 8,
  },
  editIcon: {
    fontSize: 20,
  },
  nameEditContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  nameInput: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    borderBottomWidth: 2,
    borderBottomColor: '#4A90E2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 150,
  },
  saveButton: {
    marginLeft: 12,
    backgroundColor: '#4A90E2',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  playerTitle: {
    fontSize: 16,
    color: '#666',
    fontStyle: 'italic',
  },
  levelSection: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    marginTop: 12,
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  levelText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4A90E2',
  },
  xpText: {
    fontSize: 14,
    color: '#666',
  },
  progressBarContainer: {
    height: 12,
    backgroundColor: '#E0E0E0',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#4A90E2',
    borderRadius: 6,
  },
  nextMilestoneText: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  statsSection: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginHorizontal: -6,
  },
  section: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    marginTop: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionCount: {
    fontSize: 14,
    color: '#666',
  },
  collectionContainer: {
    marginBottom: 24,
  },
  collectionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginBottom: 12,
  },
  actionsSection: {
    padding: 20,
    marginTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  actionButtonIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  bottomSpacer: {
    height: 20,
  },
});
