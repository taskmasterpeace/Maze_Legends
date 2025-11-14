/**
 * Achievement Tracker - Monitors game events and unlocks achievements
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Achievement, ACHIEVEMENTS, getAchievement } from './Achievement';
import { getProfileManager } from '../progression/ProfileManager';

const STORAGE_KEY = '@achievements';

export type AchievementEvent =
  | 'ai_win'
  | 'campaign_complete'
  | 'time_trial_complete'
  | 'speedster'
  | 'perfect_run'
  | 'gold_star'
  | 'beat_pb'
  | 'ghost_beat'
  | 'streak_increment'
  | 'level_up'
  | 'unlock_item'
  | 'first_win'
  | 'game_complete';

interface EventData {
  [key: string]: any;
}

/**
 * Achievement Tracker Singleton
 */
class AchievementTrackerClass {
  private achievements: Map<string, Achievement>;
  private listeners: Array<(achievement: Achievement) => void>;
  private initialized: boolean;

  constructor() {
    this.achievements = new Map();
    this.listeners = [];
    this.initialized = false;
  }

  /**
   * Initialize tracker and load saved progress
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      if (saved) {
        const savedAchievements = JSON.parse(saved);
        // Merge with definitions
        ACHIEVEMENTS.forEach(def => {
          const saved = savedAchievements[def.id];
          if (saved) {
            this.achievements.set(def.id, { ...def, ...saved });
          } else {
            this.achievements.set(def.id, { ...def });
          }
        });
      } else {
        // First time - initialize with defaults
        ACHIEVEMENTS.forEach(def => {
          this.achievements.set(def.id, { ...def });
        });
      }

      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize achievements:', error);
      // Fallback to defaults
      ACHIEVEMENTS.forEach(def => {
        this.achievements.set(def.id, { ...def });
      });
      this.initialized = true;
    }
  }

  /**
   * Save achievements to storage
   */
  private async save(): Promise<void> {
    try {
      const toSave: any = {};
      this.achievements.forEach((achievement, id) => {
        toSave[id] = achievement;
      });
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (error) {
      console.error('Failed to save achievements:', error);
    }
  }

  /**
   * Record a game event and check for achievement unlocks
   */
  async recordEvent(event: AchievementEvent, data: EventData = {}): Promise<Achievement[]> {
    if (!this.initialized) await this.initialize();

    const unlocked: Achievement[] = [];

    switch (event) {
      case 'first_win':
        unlocked.push(...await this.checkAndUnlock('first_win'));
        break;

      case 'ai_win':
        unlocked.push(...await this.incrementProgress('ai_wins_10'));
        unlocked.push(...await this.incrementProgress('ai_wins_50'));

        if (data.difficulty === 'easy') {
          unlocked.push(...await this.checkAndUnlock('beat_easy_ai'));
        } else if (data.difficulty === 'medium') {
          unlocked.push(...await this.checkAndUnlock('beat_medium_ai'));
        } else if (data.difficulty === 'hard') {
          unlocked.push(...await this.checkAndUnlock('beat_hard_ai'));
        }

        if (data.timeSeconds < 30) {
          unlocked.push(...await this.checkAndUnlock('speedster'));
        }
        if (data.timeSeconds < 25) {
          unlocked.push(...await this.checkAndUnlock('ai_quick_win'));
        }
        break;

      case 'speedster':
        unlocked.push(...await this.checkAndUnlock('speedster'));
        if (data.timeSeconds < 20) {
          unlocked.push(...await this.checkAndUnlock('speed_demon'));
        }
        if (data.timeSeconds < 15) {
          unlocked.push(...await this.checkAndUnlock('lightning_fast'));
        }
        break;

      case 'perfect_run':
        unlocked.push(...await this.checkAndUnlock('perfect_run'));
        unlocked.push(...await this.incrementProgress('perfect_10'));
        break;

      case 'gold_star':
        unlocked.push(...await this.checkAndUnlock('first_3_star'));
        unlocked.push(...await this.incrementProgress('ten_3_stars'));
        unlocked.push(...await this.incrementProgress('all_3_stars'));
        break;

      case 'campaign_complete':
        const campaignLevel = data.levelId || 1;
        if (campaignLevel === 1) unlocked.push(...await this.checkAndUnlock('campaign_level_1'));
        if (campaignLevel === 10) unlocked.push(...await this.checkAndUnlock('campaign_level_10'));
        if (campaignLevel === 25) unlocked.push(...await this.checkAndUnlock('campaign_level_25'));
        if (campaignLevel === 50) unlocked.push(...await this.checkAndUnlock('campaign_level_50'));
        break;

      case 'beat_pb':
        unlocked.push(...await this.checkAndUnlock('beat_personal_best'));
        unlocked.push(...await this.incrementProgress('beat_pb_10_times'));
        break;

      case 'ghost_beat':
        unlocked.push(...await this.checkAndUnlock('beat_ghost'));
        break;

      case 'time_trial_complete':
        unlocked.push(...await this.checkAndUnlock('first_time_trial'));
        unlocked.push(...await this.incrementProgress('time_trial_10'));
        unlocked.push(...await this.incrementProgress('time_trial_50'));
        break;

      case 'level_up':
        const playerLevel = data.level || 1;
        if (playerLevel === 10) unlocked.push(...await this.checkAndUnlock('reach_level_10'));
        if (playerLevel === 25) unlocked.push(...await this.checkAndUnlock('reach_level_25'));
        if (playerLevel === 50) unlocked.push(...await this.checkAndUnlock('reach_level_50'));
        if (playerLevel === 100) unlocked.push(...await this.checkAndUnlock('reach_level_100'));
        break;
    }

    // Save after processing
    if (unlocked.length > 0) {
      await this.save();

      // Notify listeners
      unlocked.forEach(achievement => {
        this.notifyListeners(achievement);
      });

      // Award XP for achievements
      const profileManager = getProfileManager();
      const totalXP = unlocked.reduce((sum, a) => sum + a.xpReward, 0);
      if (totalXP > 0) {
        await profileManager.addXP(totalXP, 'achievement');
      }
    }

    return unlocked;
  }

  /**
   * Check and unlock a single-step achievement
   */
  private async checkAndUnlock(achievementId: string): Promise<Achievement[]> {
    const achievement = this.achievements.get(achievementId);
    if (!achievement || achievement.unlocked) return [];

    achievement.currentProgress = achievement.maxProgress;
    achievement.unlocked = true;
    achievement.unlockedAt = Date.now();
    this.achievements.set(achievementId, achievement);

    return [achievement];
  }

  /**
   * Increment progress on multi-step achievement
   */
  private async incrementProgress(achievementId: string): Promise<Achievement[]> {
    const achievement = this.achievements.get(achievementId);
    if (!achievement || achievement.unlocked) return [];

    achievement.currentProgress = Math.min(
      achievement.currentProgress + 1,
      achievement.maxProgress
    );

    if (achievement.currentProgress >= achievement.maxProgress) {
      achievement.unlocked = true;
      achievement.unlockedAt = Date.now();
    }

    this.achievements.set(achievementId, achievement);

    return achievement.unlocked ? [achievement] : [];
  }

  /**
   * Get all achievements
   */
  getAllAchievements(): Achievement[] {
    return Array.from(this.achievements.values());
  }

  /**
   * Get achievement by ID
   */
  getAchievement(id: string): Achievement | undefined {
    return this.achievements.get(id);
  }

  /**
   * Get unlock percentage
   */
  getUnlockPercentage(): number {
    const total = this.achievements.size;
    const unlocked = Array.from(this.achievements.values()).filter(a => a.unlocked).length;
    return total > 0 ? (unlocked / total) * 100 : 0;
  }

  /**
   * Subscribe to achievement unlocks
   */
  subscribe(callback: (achievement: Achievement) => void): () => void {
    this.listeners.push(callback);
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) this.listeners.splice(index, 1);
    };
  }

  /**
   * Notify all listeners
   */
  private notifyListeners(achievement: Achievement): void {
    this.listeners.forEach(callback => callback(achievement));
  }

  /**
   * Reset all achievements (dev only)
   */
  async reset(): Promise<void> {
    ACHIEVEMENTS.forEach(def => {
      this.achievements.set(def.id, { ...def, currentProgress: 0, unlocked: false });
    });
    await this.save();
  }
}

// Singleton instance
let achievementTracker: AchievementTrackerClass | null = null;

export function getAchievementTracker(): AchievementTrackerClass {
  if (!achievementTracker) {
    achievementTracker = new AchievementTrackerClass();
  }
  return achievementTracker;
}

export const AchievementTracker = getAchievementTracker();
