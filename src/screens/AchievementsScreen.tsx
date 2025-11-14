/**
 * Achievements Screen
 *
 * Display all achievements with filtering, progress tracking, and categories.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { COLORS, SPACING, RADIUS } from '../utils/constants';
import { Achievement, AchievementCategory, getAllCategories } from '../game/achievements/Achievement';
import { getAchievementTracker } from '../game/achievements/AchievementTracker';

type AchievementsScreenProps = NativeStackScreenProps<RootStackParamList, 'Achievements'>;

const AchievementsScreen: React.FC<AchievementsScreenProps> = ({ navigation }) => {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [filter, setFilter] = useState<AchievementCategory | 'all'>('all');
  const [sortBy, setSortBy] = useState<'progress' | 'category' | 'recent'>('category');

  useEffect(() => {
    loadAchievements();
  }, [filter, sortBy]);

  const loadAchievements = async () => {
    const tracker = getAchievementTracker();
    await tracker.initialize();
    let allAchievements = tracker.getAllAchievements();

    // Filter
    if (filter !== 'all') {
      allAchievements = allAchievements.filter(a => a.category === filter);
    }

    // Sort
    if (sortBy === 'progress') {
      allAchievements.sort((a, b) => {
        const progressA = a.currentProgress / a.maxProgress;
        const progressB = b.currentProgress / b.maxProgress;
        return progressB - progressA;
      });
    } else if (sortBy === 'recent') {
      allAchievements.sort((a, b) => (b.unlockedAt || 0) - (a.unlockedAt || 0));
    }

    // Show unlocked achievements first
    allAchievements.sort((a, b) => {
      if (a.unlocked && !b.unlocked) return -1;
      if (!a.unlocked && b.unlocked) return 1;
      return 0;
    });

    setAchievements(allAchievements);
  };

  const renderAchievement = ({ item }: { item: Achievement }) => {
    const progressPercent = (item.currentProgress / item.maxProgress) * 100;

    // Hide details if hidden and not unlocked
    if (item.hidden && !item.unlocked) {
      return (
        <View style={[styles.achievementCard, styles.lockedCard]}>
          <Text style={styles.achievementIcon}>❓</Text>
          <View style={styles.achievementContent}>
            <Text style={styles.achievementName}>Hidden Achievement</Text>
            <Text style={styles.achievementDescription}>Complete to reveal</Text>
          </View>
        </View>
      );
    }

    return (
      <View style={[styles.achievementCard, item.unlocked && styles.unlockedCard]}>
        <View style={styles.iconContainer}>
          <Text style={styles.achievementIcon}>{item.icon}</Text>
          {item.unlocked && (
            <View style={styles.checkmark}>
              <Text style={styles.checkmarkText}>✓</Text>
            </View>
          )}
        </View>

        <View style={styles.achievementContent}>
          <Text style={[styles.achievementName, item.unlocked && styles.unlockedText]}>
            {item.name}
          </Text>
          <Text style={[styles.achievementDescription, item.unlocked && styles.unlockedDescription]}>
            {item.description}
          </Text>

          {/* Progress bar for multi-step achievements */}
          {item.maxProgress > 1 && !item.unlocked && (
            <View style={styles.progressContainer}>
              <View style={styles.progressBackground}>
                <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
              </View>
              <Text style={styles.progressText}>
                {item.currentProgress}/{item.maxProgress}
              </Text>
            </View>
          )}

          <View style={styles.rewardContainer}>
            <Text style={styles.rewardText}>+{item.xpReward} XP</Text>
          </View>
        </View>
      </View>
    );
  };

  const categories = ['all', ...getAllCategories()];
  const tracker = getAchievementTracker();
  const unlockPercent = tracker.getUnlockPercentage();

  return (
    <LinearGradient colors={COLORS.GRADIENTS.BACKGROUND_DARK} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Achievements</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <Text style={styles.statsText}>
          {achievements.filter(a => a.unlocked).length}/{achievements.length} Unlocked
        </Text>
        <Text style={styles.statsText}>{Math.round(unlockPercent)}% Complete</Text>
      </View>

      {/* Filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
        {categories.map(cat => (
          <TouchableOpacity
            key={cat}
            style={[styles.filterButton, filter === cat && styles.filterButtonActive]}
            onPress={() => setFilter(cat as any)}
          >
            <Text style={[styles.filterText, filter === cat && styles.filterTextActive]}>
              {cat === 'all' ? 'All' : cat.replace('_', ' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Achievement List */}
      <FlatList
        data={achievements}
        keyExtractor={item => item.id}
        renderItem={renderAchievement}
        contentContainerStyle={styles.listContent}
      />
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACING.LG, paddingTop: 50 },
  backText: { fontSize: 18, color: COLORS.PRIMARY.SKY_BLUE, fontWeight: '600' },
  title: { fontSize: 28, fontWeight: 'bold', color: COLORS.TEXT.PRIMARY },
  statsContainer: { flexDirection: 'row', justifyContent: 'space-around', padding: SPACING.MD, backgroundColor: COLORS.BACKGROUNDS.MEDIUM, marginHorizontal: SPACING.LG, borderRadius: RADIUS.MD },
  statsText: { fontSize: 16, fontWeight: '600', color: COLORS.TEXT.PRIMARY },
  filterContainer: { maxHeight: 50, marginVertical: SPACING.MD, paddingHorizontal: SPACING.LG },
  filterButton: { paddingHorizontal: SPACING.MD, paddingVertical: SPACING.SM, backgroundColor: COLORS.BACKGROUNDS.MEDIUM, borderRadius: RADIUS.LG, marginRight: SPACING.SM },
  filterButtonActive: { backgroundColor: COLORS.PRIMARY.ELECTRIC_BLUE },
  filterText: { fontSize: 14, color: COLORS.TEXT.SECONDARY, textTransform: 'capitalize' },
  filterTextActive: { color: '#FFFFFF', fontWeight: 'bold' },
  listContent: { padding: SPACING.LG },
  achievementCard: { flexDirection: 'row', backgroundColor: COLORS.BACKGROUNDS.MEDIUM, padding: SPACING.MD, borderRadius: RADIUS.LG, marginBottom: SPACING.MD, opacity: 0.7 },
  unlockedCard: { opacity: 1, borderWidth: 2, borderColor: COLORS.PRIMARY.SUNSHINE_YELLOW },
  lockedCard: { opacity: 0.5 },
  iconContainer: { width: 60, height: 60, borderRadius: 30, backgroundColor: COLORS.UI.OVERLAY_LIGHT, justifyContent: 'center', alignItems: 'center', marginRight: SPACING.MD, position: 'relative' },
  achievementIcon: { fontSize: 32 },
  checkmark: { position: 'absolute', bottom: -4, right: -4, width: 24, height: 24, borderRadius: 12, backgroundColor: COLORS.PRIMARY.MINT_GREEN, justifyContent: 'center', alignItems: 'center' },
  checkmarkText: { fontSize: 14, color: '#FFFFFF', fontWeight: 'bold' },
  achievementContent: { flex: 1 },
  achievementName: { fontSize: 18, fontWeight: 'bold', color: COLORS.TEXT.PRIMARY, marginBottom: 4 },
  unlockedText: { color: COLORS.PRIMARY.SUNSHINE_YELLOW },
  achievementDescription: { fontSize: 14, color: COLORS.TEXT.SECONDARY, marginBottom: 8 },
  unlockedDescription: { color: COLORS.TEXT.PRIMARY },
  progressContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  progressBackground: { flex: 1, height: 6, backgroundColor: COLORS.UI.OVERLAY_DARK, borderRadius: 3 },
  progressFill: { height: '100%', backgroundColor: COLORS.PRIMARY.ELECTRIC_BLUE, borderRadius: 3 },
  progressText: { fontSize: 12, color: COLORS.TEXT.SECONDARY, marginLeft: 8, minWidth: 50 },
  rewardContainer: { alignSelf: 'flex-start', backgroundColor: COLORS.UI.OVERLAY_LIGHT, paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.SM },
  rewardText: { fontSize: 12, fontWeight: 'bold', color: COLORS.TEXT.PRIMARY },
});

export default AchievementsScreen;
