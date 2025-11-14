/**
 * Level System - Player Leveling and Rewards
 *
 * Manages player levels, level-up notifications, and reward distribution.
 */

import { getXPSystem, XPSystem } from './XPSystem';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Storage key for level data
 */
const LEVEL_STORAGE_KEY = '@player_level';

/**
 * Reward types that can be unlocked
 */
export enum RewardType {
  AI_DIFFICULTY = 'ai_difficulty',
  ADVENTURE_PRESET = 'adventure_preset',
  GAME_MODE = 'game_mode',
  TRAIL = 'trail',
  THEME = 'theme',
  SOUND_PACK = 'sound_pack',
  EMOJIS = 'emojis',
  TITLE = 'title',
}

/**
 * Individual reward item
 */
export interface Reward {
  unlock: string;
  type: RewardType;
  trail?: string;
  theme?: string;
  emojis?: string[];
  soundPack?: string;
}

/**
 * Level milestone configuration
 */
export interface LevelMilestone {
  level: number;
  rewards: Reward[];
  title?: string;
  description?: string;
}

/**
 * Level-up event
 */
export interface LevelUpEvent {
  oldLevel: number;
  newLevel: number;
  rewards: Reward[];
  timestamp: number;
}

/**
 * Level configuration defining rewards at each milestone
 */
const LEVEL_REWARDS: Record<number, Reward[]> = {
  5: [
    { unlock: 'Medium AI', type: RewardType.AI_DIFFICULTY },
    { unlock: 'Starter Emojis', type: RewardType.EMOJIS, emojis: ['🏃', '💨', '🚀'] },
  ],
  10: [
    { unlock: 'Adventure Standard', type: RewardType.ADVENTURE_PRESET },
    { unlock: 'Forest Emojis', type: RewardType.EMOJIS, emojis: ['🌲', '🌳', '🍄', '🌸', '🦋'] },
  ],
  15: [
    { unlock: 'Hard AI', type: RewardType.AI_DIFFICULTY },
    { unlock: 'Sparkle Trail', type: RewardType.TRAIL, trail: 'sparkle' },
  ],
  20: [
    { unlock: 'Time Trial Mode', type: RewardType.GAME_MODE },
    { unlock: 'Forest Theme', type: RewardType.THEME, theme: 'forest' },
    { unlock: 'Crystal Emojis', type: RewardType.EMOJIS, emojis: ['💎', '💠', '🔮', '✨', '⭐'] },
  ],
  25: [
    { unlock: 'Expert AI', type: RewardType.AI_DIFFICULTY },
    { unlock: 'Fire Trail', type: RewardType.TRAIL, trail: 'fire' },
  ],
  30: [
    { unlock: 'Adventure Chaos', type: RewardType.ADVENTURE_PRESET },
    { unlock: 'Crystal Theme', type: RewardType.THEME, theme: 'crystal' },
    { unlock: 'Sky Emojis', type: RewardType.EMOJIS, emojis: ['☁️', '⛅', '🌈', '🌟', '💫'] },
  ],
  35: [
    { unlock: 'Daily Challenges', type: RewardType.GAME_MODE },
    { unlock: 'Sky Theme', type: RewardType.THEME, theme: 'sky' },
    { unlock: 'Rainbow Trail', type: RewardType.TRAIL, trail: 'rainbow' },
  ],
  40: [
    { unlock: 'Adaptive AI', type: RewardType.AI_DIFFICULTY },
    { unlock: 'Lightning Trail', type: RewardType.TRAIL, trail: 'lightning' },
    { unlock: 'Champion Emojis', type: RewardType.EMOJIS, emojis: ['👑', '🏆', '🎖️', '💪', '🦸'] },
  ],
  45: [
    { unlock: 'Champion Mode', type: RewardType.GAME_MODE },
    { unlock: 'Lava Theme', type: RewardType.THEME, theme: 'lava' },
    { unlock: 'Nature Sound Pack', type: RewardType.SOUND_PACK, soundPack: 'nature' },
  ],
  50: [
    { unlock: 'Maze Legend Title', type: RewardType.TITLE },
    { unlock: 'Galaxy Trail', type: RewardType.TRAIL, trail: 'galaxy' },
    { unlock: 'Galaxy Theme', type: RewardType.THEME, theme: 'galaxy' },
    { unlock: 'Legendary Emojis', type: RewardType.EMOJIS, emojis: ['🐉', '🦄', '🌌', '🔱', '👾'] },
    { unlock: 'Orchestra Sound Pack', type: RewardType.SOUND_PACK, soundPack: 'orchestra' },
  ],
};

/**
 * Additional level titles for flavor
 */
const LEVEL_TITLES: Record<number, string> = {
  1: 'Maze Novice',
  10: 'Maze Explorer',
  20: 'Maze Adventurer',
  30: 'Maze Champion',
  40: 'Maze Master',
  50: 'Maze Legend',
};

/**
 * Persistent level data
 */
interface LevelData {
  currentLevel: number;
  unlockedRewards: string[];
  levelUpHistory: LevelUpEvent[];
  lastUpdated: number;
}

/**
 * Level System Class
 *
 * Manages player levels, rewards, and level-up notifications.
 */
export class LevelSystem {
  private data: LevelData;
  private xpSystem: XPSystem;
  private listeners: Array<(event: LevelUpEvent) => void> = [];

  constructor(xpSystem?: XPSystem) {
    this.xpSystem = xpSystem || getXPSystem();
    this.data = {
      currentLevel: 1,
      unlockedRewards: [],
      levelUpHistory: [],
      lastUpdated: Date.now(),
    };
  }

  /**
   * Initialize the level system
   */
  async initialize(): Promise<void> {
    await this.load();
    await this.xpSystem.initialize();

    // Sync with XP system
    const xpLevel = this.xpSystem.getLevel();
    if (xpLevel !== this.data.currentLevel) {
      await this.syncWithXPSystem();
    }
  }

  /**
   * Sync level data with XP system
   */
  private async syncWithXPSystem(): Promise<void> {
    const xpLevel = this.xpSystem.getLevel();
    const oldLevel = this.data.currentLevel;

    if (xpLevel > oldLevel) {
      // Player leveled up while offline or system was out of sync
      const events: LevelUpEvent[] = [];

      for (let level = oldLevel + 1; level <= xpLevel; level++) {
        const rewards = this.getRewardsForLevel(level);
        const event: LevelUpEvent = {
          oldLevel: level - 1,
          newLevel: level,
          rewards,
          timestamp: Date.now(),
        };

        events.push(event);
        this.data.levelUpHistory.push(event);

        // Unlock rewards
        rewards.forEach(reward => {
          if (!this.data.unlockedRewards.includes(reward.unlock)) {
            this.data.unlockedRewards.push(reward.unlock);
          }
        });
      }

      this.data.currentLevel = xpLevel;
      await this.save();

      // Notify listeners for the most recent level up
      if (events.length > 0) {
        this.notifyListeners(events[events.length - 1]);
      }
    } else if (xpLevel < oldLevel) {
      // XP was reset or data corrupted, sync down
      this.data.currentLevel = xpLevel;
      await this.save();
    }
  }

  /**
   * Check if player leveled up and process rewards
   */
  async checkLevelUp(): Promise<LevelUpEvent | null> {
    const xpLevel = this.xpSystem.getLevel();
    const oldLevel = this.data.currentLevel;

    if (xpLevel > oldLevel) {
      // Level up occurred
      const rewards = this.getRewardsForLevel(xpLevel);

      const event: LevelUpEvent = {
        oldLevel,
        newLevel: xpLevel,
        rewards,
        timestamp: Date.now(),
      };

      this.data.currentLevel = xpLevel;
      this.data.levelUpHistory.push(event);

      // Keep only last 50 level-ups
      if (this.data.levelUpHistory.length > 50) {
        this.data.levelUpHistory = this.data.levelUpHistory.slice(-50);
      }

      // Unlock rewards
      rewards.forEach(reward => {
        if (!this.data.unlockedRewards.includes(reward.unlock)) {
          this.data.unlockedRewards.push(reward.unlock);
        }
      });

      this.data.lastUpdated = Date.now();
      await this.save();

      // Notify listeners
      this.notifyListeners(event);

      return event;
    }

    return null;
  }

  /**
   * Get rewards for a specific level
   */
  getRewardsForLevel(level: number): Reward[] {
    return LEVEL_REWARDS[level] || [];
  }

  /**
   * Get all level milestones
   */
  getLevelMilestones(): LevelMilestone[] {
    return Object.entries(LEVEL_REWARDS).map(([level, rewards]) => ({
      level: parseInt(level),
      rewards,
      title: LEVEL_TITLES[parseInt(level)],
      description: this.getMilestoneDescription(parseInt(level)),
    }));
  }

  /**
   * Get milestone description
   */
  private getMilestoneDescription(level: number): string {
    const rewards = LEVEL_REWARDS[level];
    if (!rewards || rewards.length === 0) return '';

    const unlockNames = rewards.map(r => r.unlock).join(', ');
    return `Unlock: ${unlockNames}`;
  }

  /**
   * Get next milestone level
   */
  getNextMilestone(): LevelMilestone | null {
    const currentLevel = this.data.currentLevel;
    const milestones = this.getLevelMilestones();

    for (const milestone of milestones) {
      if (milestone.level > currentLevel) {
        return milestone;
      }
    }

    return null;
  }

  /**
   * Get progress to next milestone
   */
  getMilestoneProgress(): {
    currentLevel: number;
    nextMilestone: number | null;
    levelsRemaining: number;
    percentToMilestone: number;
  } {
    const nextMilestone = this.getNextMilestone();
    const currentLevel = this.data.currentLevel;

    if (!nextMilestone) {
      return {
        currentLevel,
        nextMilestone: null,
        levelsRemaining: 0,
        percentToMilestone: 100,
      };
    }

    const levelsRemaining = nextMilestone.level - currentLevel;
    const percentToMilestone = Math.max(0, 100 - (levelsRemaining / nextMilestone.level) * 100);

    return {
      currentLevel,
      nextMilestone: nextMilestone.level,
      levelsRemaining,
      percentToMilestone: Math.round(percentToMilestone),
    };
  }

  /**
   * Check if a reward is unlocked
   */
  isRewardUnlocked(rewardName: string): boolean {
    return this.data.unlockedRewards.includes(rewardName);
  }

  /**
   * Get all unlocked rewards
   */
  getUnlockedRewards(): string[] {
    return [...this.data.unlockedRewards];
  }

  /**
   * Get current level
   */
  getCurrentLevel(): number {
    return this.data.currentLevel;
  }

  /**
   * Get current level title
   */
  getCurrentTitle(): string {
    const level = this.data.currentLevel;

    // Find the highest title at or below current level
    const titleLevels = Object.keys(LEVEL_TITLES)
      .map(l => parseInt(l))
      .filter(l => l <= level)
      .sort((a, b) => b - a);

    if (titleLevels.length > 0) {
      return LEVEL_TITLES[titleLevels[0]];
    }

    return LEVEL_TITLES[1]; // Default to Novice
  }

  /**
   * Get level-up history
   */
  getLevelUpHistory(count: number = 10): LevelUpEvent[] {
    return this.data.levelUpHistory.slice(-count);
  }

  /**
   * Subscribe to level-up events
   */
  subscribe(listener: (event: LevelUpEvent) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Notify all listeners of level-up
   */
  private notifyListeners(event: LevelUpEvent): void {
    this.listeners.forEach(listener => listener(event));
  }

  /**
   * Get all level data
   */
  getData(): LevelData {
    return { ...this.data };
  }

  /**
   * Save level data to AsyncStorage
   */
  async save(): Promise<void> {
    try {
      const jsonData = JSON.stringify(this.data);
      await AsyncStorage.setItem(LEVEL_STORAGE_KEY, jsonData);
    } catch (error) {
      console.error('Failed to save level data:', error);
      throw error;
    }
  }

  /**
   * Load level data from AsyncStorage
   */
  async load(): Promise<void> {
    try {
      const jsonData = await AsyncStorage.getItem(LEVEL_STORAGE_KEY);
      if (jsonData) {
        const loadedData = JSON.parse(jsonData);

        this.data = {
          currentLevel: loadedData.currentLevel || 1,
          unlockedRewards: Array.isArray(loadedData.unlockedRewards)
            ? loadedData.unlockedRewards
            : [],
          levelUpHistory: Array.isArray(loadedData.levelUpHistory)
            ? loadedData.levelUpHistory
            : [],
          lastUpdated: loadedData.lastUpdated || Date.now(),
        };
      }
    } catch (error) {
      console.error('Failed to load level data:', error);
      // Continue with default data
    }
  }

  /**
   * Reset all level data
   */
  async reset(): Promise<void> {
    this.data = {
      currentLevel: 1,
      unlockedRewards: [],
      levelUpHistory: [],
      lastUpdated: Date.now(),
    };
    await this.save();
  }
}

/**
 * Singleton instance
 */
let instance: LevelSystem | null = null;

/**
 * Get singleton level system instance
 */
export function getLevelSystem(): LevelSystem {
  if (!instance) {
    instance = new LevelSystem();
  }
  return instance;
}

/**
 * Reset singleton (for testing)
 */
export function resetLevelSystemInstance(): void {
  instance = null;
}
