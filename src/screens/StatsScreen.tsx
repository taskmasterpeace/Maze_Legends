/**
 * Stats Screen
 *
 * Detailed statistics and achievements display.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { getProfileManager } from '../game/progression/ProfileManager';
import { getUnlockablesManager } from '../game/progression/Unlockables';
import { getLevelSystem } from '../game/progression/LevelSystem';
import { getXPSystem } from '../game/progression/XPSystem';
import { StatCard } from '../components/StatCard';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { XPReward } from '../types/ui.types';

interface StatsScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Stats'>;
}

interface DetailedStats {
  profile: any;
  detailed: any;
  unlocks: any;
  xp: any;
  recentXP: XPReward[];
}

export const StatsScreen: React.FC<StatsScreenProps> = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DetailedStats | null>(null);

  const profileManager = getProfileManager();
  const unlockablesManager = getUnlockablesManager();
  const levelSystem = getLevelSystem();
  const xpSystem = getXPSystem();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      await profileManager.initialize();

      const detailedStats = profileManager.getDetailedStats();
      const profile = profileManager.getProfile();
      const unlockStats = unlockablesManager.getUnlockStats();
      const xpStats = xpSystem.getStatistics();
      const recentHistory = xpSystem.getRecentHistory(5);

      setStats({
        profile,
        detailed: detailedStats,
        unlocks: unlockStats,
        xp: xpStats,
        recentXP: recentHistory,
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>Loading Statistics...</Text>
      </View>
    );
  }

  const formatTime = (seconds: number | null): string => {
    if (seconds === null) return 'N/A';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatPlayTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${mins}m`;
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Detailed Statistics</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Overview */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Overview</Text>
        <View style={styles.overviewCard}>
          <View style={styles.overviewRow}>
            <Text style={styles.overviewEmoji}>{stats.profile.selectedEmoji}</Text>
            <View style={styles.overviewInfo}>
              <Text style={styles.overviewName}>{stats.profile.playerName}</Text>
              <Text style={styles.overviewLevel}>
                Level {stats.profile.level} • {levelSystem.getCurrentTitle()}
              </Text>
              <Text style={styles.overviewXP}>
                {stats.profile.totalXP.toLocaleString()} Total XP
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Game Statistics */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Game Performance</Text>
        <View style={styles.statsGrid}>
          <StatCard
            icon="🎮"
            label="Total Games"
            value={stats.detailed.games.total}
            color="#4A90E2"
          />
          <StatCard
            icon="🏆"
            label="Wins"
            value={stats.detailed.games.wins}
            color="#4CAF50"
          />
          <StatCard
            icon="❌"
            label="Losses"
            value={stats.detailed.games.losses}
            color="#FF6B6B"
          />
          <StatCard
            icon="📊"
            label="Win Rate"
            value={`${stats.detailed.games.winRate}%`}
            color="#FFD700"
          />
        </View>
      </View>

      {/* Time Statistics */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Time Performance</Text>
        <View style={styles.statsGrid}>
          <StatCard
            icon="⏱️"
            label="Total Play Time"
            value={formatPlayTime(stats.detailed.times.total)}
            color="#9C27B0"
          />
          <StatCard
            icon="⚡"
            label="Fastest Win"
            value={formatTime(stats.detailed.times.fastest)}
            color="#FF8C42"
          />
          <StatCard
            icon="📈"
            label="Average Time"
            value={formatTime(stats.detailed.times.average)}
            color="#00BCD4"
          />
        </View>

        {/* Best Times by Size */}
        <View style={styles.bestTimesContainer}>
          <Text style={styles.subsectionTitle}>Best Times by Maze Size</Text>
          {Object.entries(stats.detailed.times.bestBySize).map(([size, time]) => (
            <View key={size} style={styles.bestTimeRow}>
              <Text style={styles.bestTimeSize}>{size}</Text>
              <Text style={styles.bestTimeValue}>{formatTime(time as number)}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Streaks */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Streaks</Text>
        <View style={styles.statsGrid}>
          <StatCard
            icon="🔥"
            label="Current Streak"
            value={`${stats.detailed.streaks.current} day${
              stats.detailed.streaks.current !== 1 ? 's' : ''
            }`}
            color="#FF5722"
          />
          <StatCard
            icon="🏅"
            label="Longest Streak"
            value={`${stats.detailed.streaks.longest} day${
              stats.detailed.streaks.longest !== 1 ? 's' : ''
            }`}
            color="#FFD700"
          />
        </View>
      </View>

      {/* Achievements */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Achievements</Text>
        <View style={styles.statsGrid}>
          <StatCard
            icon="✨"
            label="Perfect Runs"
            value={stats.detailed.achievements.perfectRuns}
            color="#FFD700"
          />
          <StatCard
            icon="💥"
            label="Creature Hits"
            value={stats.detailed.achievements.creatureCollisions}
            color="#FF6B6B"
          />
        </View>
      </View>

      {/* Progression */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Progression</Text>
        <View style={styles.progressCard}>
          <View style={styles.progressRow}>
            <Text style={styles.progressLabel}>Level Progress</Text>
            <Text style={styles.progressValue}>{stats.detailed.progression.xpProgress}%</Text>
          </View>
          <View style={styles.progressBarContainer}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${stats.detailed.progression.xpProgress}%` },
              ]}
            />
          </View>

          <View style={styles.progressRow}>
            <Text style={styles.progressLabel}>Collection Progress</Text>
            <Text style={styles.progressValue}>
              {stats.detailed.progression.unlocksProgress}%
            </Text>
          </View>
          <View style={styles.progressBarContainer}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${stats.detailed.progression.unlocksProgress}%`, backgroundColor: '#9C27B0' },
              ]}
            />
          </View>
        </View>
      </View>

      {/* Unlockables */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Unlockables</Text>
        <View style={styles.statsGrid}>
          <StatCard
            icon="😊"
            label="Emojis"
            value={`${stats.unlocks.unlockedEmojis}/${stats.unlocks.totalEmojis}`}
            color="#FFD700"
          />
          <StatCard
            icon="✨"
            label="Trails"
            value={`${stats.unlocks.unlockedTrails}/${stats.unlocks.totalTrails}`}
            color="#9C27B0"
          />
          <StatCard
            icon="🎨"
            label="Themes"
            value={`${stats.unlocks.unlockedThemes}/${stats.unlocks.totalThemes}`}
            color="#4CAF50"
          />
          <StatCard
            icon="🔊"
            label="Sound Packs"
            value={`${stats.unlocks.unlockedSoundPacks}/${stats.unlocks.totalSoundPacks}`}
            color="#FF8C42"
          />
        </View>
      </View>

      {/* XP Statistics */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Experience Points</Text>
        <View style={styles.statsGrid}>
          <StatCard
            icon="⭐"
            label="Total XP"
            value={stats.xp.totalXP.toLocaleString()}
            color="#FFD700"
          />
          <StatCard
            icon="📊"
            label="Avg Reward"
            value={stats.xp.averageReward}
            color="#4A90E2"
          />
          <StatCard
            icon="🎁"
            label="Total Rewards"
            value={stats.xp.totalRewards}
            color="#9C27B0"
          />
          <StatCard
            icon="✨"
            label="Bonus XP"
            value={stats.xp.totalBonusXP}
            color="#FF8C42"
          />
        </View>

        {/* Recent XP */}
        {stats.recentXP.length > 0 && (
          <View style={styles.recentXPContainer}>
            <Text style={styles.subsectionTitle}>Recent XP Gains</Text>
            {stats.recentXP.map((reward: XPReward, index: number) => (
              <View key={index} style={styles.xpRewardRow}>
                <Text style={styles.xpSource}>{reward.source}</Text>
                <Text style={styles.xpAmount}>+{reward.amount} XP</Text>
              </View>
            ))}
          </View>
        )}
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
  backButton: {
    fontSize: 16,
    color: '#4A90E2',
    fontWeight: '600',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  section: {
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
  subsectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
    marginBottom: 12,
  },
  overviewCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
  },
  overviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  overviewEmoji: {
    fontSize: 64,
    marginRight: 20,
  },
  overviewInfo: {
    flex: 1,
  },
  overviewName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  overviewLevel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 4,
  },
  overviewXP: {
    fontSize: 14,
    color: '#4A90E2',
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginHorizontal: -6,
  },
  bestTimesContainer: {
    marginTop: 16,
  },
  bestTimeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  bestTimeSize: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  bestTimeValue: {
    fontSize: 16,
    color: '#4A90E2',
    fontWeight: 'bold',
  },
  progressCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 14,
    color: '#666',
  },
  progressValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 16,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#4A90E2',
    borderRadius: 4,
  },
  recentXPContainer: {
    marginTop: 16,
  },
  xpRewardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  xpSource: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  xpAmount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  bottomSpacer: {
    height: 20,
  },
});
