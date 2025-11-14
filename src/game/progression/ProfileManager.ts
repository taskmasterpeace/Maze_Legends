/**
 * Profile Manager - Central Player Profile Management
 *
 * Manages player profile, stats, customization, and integrates
 * all progression systems.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { getXPSystem, XPSystem, GameEvent, XPReward } from './XPSystem';
import { getLevelSystem, LevelSystem, LevelUpEvent } from './LevelSystem';
import { getUnlockablesManager, UnlockablesManager } from './Unlockables';

/**
 * Storage key for profile data
 */
const PROFILE_STORAGE_KEY = '@player_profile';
const STATS_STORAGE_KEY = '@player_stats';

/**
 * Player profile data structure
 */
export interface PlayerProfile {
  // Identity
  playerName: string;
  selectedEmoji: string;
  createdAt: number;
  lastPlayedDate: string;

  // Progression
  level: number;
  totalXP: number;
  currentLevelXP: number;
  xpToNextLevel: number;

  // Stats
  totalGames: number;
  wins: number;
  losses: number;
  winRate: number;

  // Best times by maze size
  bestTime10x10: number | null;
  bestTime15x15: number | null;
  bestTime20x20: number | null;
  bestTime25x25: number | null;
  bestTime30x30: number | null;

  // Streaks
  currentStreak: number;
  longestStreak: number;

  // Customization
  unlockedEmojis: string[];
  unlockedTrails: string[];
  unlockedThemes: string[];
  unlockedSoundPacks: string[];

  selectedTrail: string;
  selectedTheme: string;
  selectedSoundPack: string;

  // Additional stats
  totalPlayTime: number; // seconds
  fastestWin: number | null; // seconds
  perfectRuns: number;
  creatureCollisions: number;
}

/**
 * Game result for recording
 */
export interface GameResult {
  won: boolean;
  timeSeconds: number;
  mazeSize: string; // e.g., '10x10', '15x15'
  difficulty?: string;
  perfectRun?: boolean;
  noCreatureHits?: boolean;
  allKeysCollected?: boolean;
  timestamp?: number;
}

/**
 * Persistent profile data
 */
interface ProfileData {
  playerName: string;
  selectedEmoji: string;
  createdAt: number;
  lastPlayedDate: string;

  selectedTrail: string;
  selectedTheme: string;
  selectedSoundPack: string;
}

/**
 * Persistent stats data
 */
interface StatsData {
  totalGames: number;
  wins: number;
  losses: number;

  bestTime10x10: number | null;
  bestTime15x15: number | null;
  bestTime20x20: number | null;
  bestTime25x25: number | null;
  bestTime30x30: number | null;

  currentStreak: number;
  longestStreak: number;
  lastWinDate: string | null;

  totalPlayTime: number;
  fastestWin: number | null;
  perfectRuns: number;
  creatureCollisions: number;
}

/**
 * Profile Manager Class
 *
 * Central manager for player profile, stats, and progression.
 */
export class ProfileManager {
  private profile: ProfileData;
  private stats: StatsData;
  private xpSystem: XPSystem;
  private levelSystem: LevelSystem;
  private unlockablesManager: UnlockablesManager;
  private listeners: Array<(profile: PlayerProfile) => void> = [];

  constructor() {
    this.xpSystem = getXPSystem();
    this.levelSystem = getLevelSystem();
    this.unlockablesManager = getUnlockablesManager();

    this.profile = {
      playerName: 'Player',
      selectedEmoji: '😀',
      createdAt: Date.now(),
      lastPlayedDate: new Date().toISOString().split('T')[0],
      selectedTrail: 'none',
      selectedTheme: 'default',
      selectedSoundPack: 'default',
    };

    this.stats = {
      totalGames: 0,
      wins: 0,
      losses: 0,
      bestTime10x10: null,
      bestTime15x15: null,
      bestTime20x20: null,
      bestTime25x25: null,
      bestTime30x30: null,
      currentStreak: 0,
      longestStreak: 0,
      lastWinDate: null,
      totalPlayTime: 0,
      fastestWin: null,
      perfectRuns: 0,
      creatureCollisions: 0,
    };
  }

  /**
   * Initialize the profile manager
   */
  async initialize(): Promise<void> {
    await Promise.all([
      this.loadProfile(),
      this.loadStats(),
      this.xpSystem.initialize(),
      this.levelSystem.initialize(),
      this.unlockablesManager.initialize(),
    ]);

    // Sync unlockables with current level
    const level = this.levelSystem.getCurrentLevel();
    await this.unlockablesManager.unlockByLevel(level);
  }

  /**
   * Get complete player profile
   */
  getProfile(): PlayerProfile {
    const xpStats = this.xpSystem.getStatistics();
    const unlockedEmojis = this.unlockablesManager.getUnlockedEmojis();
    const unlockedTrails = this.unlockablesManager.getUnlockedTrails().map(t => t.id);
    const unlockedThemes = this.unlockablesManager.getUnlockedThemes().map(t => t.id);
    const unlockedSoundPacks = this.unlockablesManager
      .getUnlockedSoundPacks()
      .map(p => p.id);

    const winRate = this.stats.totalGames > 0
      ? Math.round((this.stats.wins / this.stats.totalGames) * 100)
      : 0;

    return {
      // Identity
      playerName: this.profile.playerName,
      selectedEmoji: this.profile.selectedEmoji,
      createdAt: this.profile.createdAt,
      lastPlayedDate: this.profile.lastPlayedDate,

      // Progression
      level: xpStats.level,
      totalXP: xpStats.totalXP,
      currentLevelXP: this.xpSystem.getCurrentLevelXP(),
      xpToNextLevel: xpStats.xpToNextLevel,

      // Stats
      totalGames: this.stats.totalGames,
      wins: this.stats.wins,
      losses: this.stats.losses,
      winRate,

      // Best times
      bestTime10x10: this.stats.bestTime10x10,
      bestTime15x15: this.stats.bestTime15x15,
      bestTime20x20: this.stats.bestTime20x20,
      bestTime25x25: this.stats.bestTime25x25,
      bestTime30x30: this.stats.bestTime30x30,

      // Streaks
      currentStreak: this.stats.currentStreak,
      longestStreak: this.stats.longestStreak,

      // Customization
      unlockedEmojis,
      unlockedTrails,
      unlockedThemes,
      unlockedSoundPacks,
      selectedTrail: this.profile.selectedTrail,
      selectedTheme: this.profile.selectedTheme,
      selectedSoundPack: this.profile.selectedSoundPack,

      // Additional stats
      totalPlayTime: this.stats.totalPlayTime,
      fastestWin: this.stats.fastestWin,
      perfectRuns: this.stats.perfectRuns,
      creatureCollisions: this.stats.creatureCollisions,
    };
  }

  /**
   * Update player name
   */
  async setPlayerName(name: string): Promise<void> {
    this.profile.playerName = name.trim() || 'Player';
    await this.saveProfile();
    this.notifyListeners();
  }

  /**
   * Update selected emoji
   */
  async setSelectedEmoji(emoji: string): Promise<void> {
    if (this.unlockablesManager.isEmojiUnlocked(emoji)) {
      this.profile.selectedEmoji = emoji;
      await this.saveProfile();
      this.notifyListeners();
    } else {
      throw new Error('Emoji not unlocked');
    }
  }

  /**
   * Update selected trail
   */
  async setSelectedTrail(trailId: string): Promise<void> {
    if (this.unlockablesManager.isTrailUnlocked(trailId)) {
      this.profile.selectedTrail = trailId;
      await this.saveProfile();
      this.notifyListeners();
    } else {
      throw new Error('Trail not unlocked');
    }
  }

  /**
   * Update selected theme
   */
  async setSelectedTheme(themeId: string): Promise<void> {
    if (this.unlockablesManager.isThemeUnlocked(themeId)) {
      this.profile.selectedTheme = themeId;
      await this.saveProfile();
      this.notifyListeners();
    } else {
      throw new Error('Theme not unlocked');
    }
  }

  /**
   * Update selected sound pack
   */
  async setSelectedSoundPack(packId: string): Promise<void> {
    if (this.unlockablesManager.isSoundPackUnlocked(packId)) {
      this.profile.selectedSoundPack = packId;
      await this.saveProfile();
      this.notifyListeners();
    } else {
      throw new Error('Sound pack not unlocked');
    }
  }

  /**
   * Add XP and check for level up
   */
  async addXP(amount: number, source: string): Promise<{
    xpReward: { newTotal: number; leveledUp: boolean; newLevel?: number };
    levelUpEvent?: LevelUpEvent;
    newUnlocks?: string[];
  }> {
    const xpReward = await this.xpSystem.addXP(amount, source);

    if (xpReward.leveledUp && xpReward.newLevel) {
      const levelUpEvent = await this.levelSystem.checkLevelUp();
      const newUnlocks = await this.unlockablesManager.unlockByLevel(xpReward.newLevel);

      this.notifyListeners();

      return {
        xpReward,
        levelUpEvent: levelUpEvent || undefined,
        newUnlocks: newUnlocks.length > 0 ? newUnlocks : undefined,
      };
    }

    return { xpReward };
  }

  /**
   * Add XP from game event
   */
  async addXPFromEvent(event: GameEvent): Promise<{
    reward: XPReward;
    xpReward: { newTotal: number; leveledUp: boolean; newLevel?: number };
    levelUpEvent?: LevelUpEvent;
    newUnlocks?: string[];
  }> {
    const reward = this.xpSystem.calculateReward(event);
    const result = await this.addXP(reward.amount, reward.source);

    return {
      reward,
      ...result,
    };
  }

  /**
   * Record a game result
   */
  async recordGameResult(result: GameResult): Promise<void> {
    const today = new Date().toISOString().split('T')[0];

    // Update play time
    this.stats.totalPlayTime += result.timeSeconds;

    // Update game count
    this.stats.totalGames++;

    if (result.won) {
      // Record win
      this.stats.wins++;

      // Update streak
      if (this.stats.lastWinDate === today) {
        // Same day, don't increment streak
      } else {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        if (this.stats.lastWinDate === yesterdayStr) {
          // Consecutive day
          this.stats.currentStreak++;
        } else {
          // Streak broken
          this.stats.currentStreak = 1;
        }

        if (this.stats.currentStreak > this.stats.longestStreak) {
          this.stats.longestStreak = this.stats.currentStreak;
        }
      }

      this.stats.lastWinDate = today;

      // Update fastest win
      if (this.stats.fastestWin === null || result.timeSeconds < this.stats.fastestWin) {
        this.stats.fastestWin = result.timeSeconds;
      }

      // Update best time for maze size
      this.updateBestTime(result.mazeSize, result.timeSeconds);

      // Track perfect runs
      if (result.perfectRun) {
        this.stats.perfectRuns++;
      }
    } else {
      // Record loss
      this.stats.losses++;
    }

    // Update last played date
    this.profile.lastPlayedDate = today;

    // Save all data
    await Promise.all([this.saveProfile(), this.saveStats()]);
    this.notifyListeners();
  }

  /**
   * Update best time for a specific maze size
   */
  private updateBestTime(mazeSize: string, timeSeconds: number): void {
    const sizeKey = `bestTime${mazeSize.replace('x', 'x')}` as keyof StatsData;

    if (sizeKey in this.stats) {
      const currentBest = this.stats[sizeKey] as number | null;
      if (currentBest === null || timeSeconds < currentBest) {
        (this.stats as any)[sizeKey] = timeSeconds;
      }
    }
  }

  /**
   * Record creature collision
   */
  async recordCreatureCollision(): Promise<void> {
    this.stats.creatureCollisions++;
    await this.saveStats();
  }

  /**
   * Get detailed statistics
   */
  getDetailedStats(): {
    games: { total: number; wins: number; losses: number; winRate: number };
    times: {
      total: number;
      average: number;
      fastest: number | null;
      bestBySize: Record<string, number | null>;
    };
    streaks: { current: number; longest: number };
    achievements: { perfectRuns: number; creatureCollisions: number };
    progression: {
      level: number;
      totalXP: number;
      xpProgress: number;
      unlocksProgress: number;
    };
  } {
    const winRate = this.stats.totalGames > 0
      ? Math.round((this.stats.wins / this.stats.totalGames) * 100)
      : 0;

    const averageTime = this.stats.wins > 0
      ? Math.round(this.stats.totalPlayTime / this.stats.wins)
      : 0;

    const xpStats = this.xpSystem.getStatistics();
    const unlockStats = this.unlockablesManager.getUnlockStats();

    return {
      games: {
        total: this.stats.totalGames,
        wins: this.stats.wins,
        losses: this.stats.losses,
        winRate,
      },
      times: {
        total: this.stats.totalPlayTime,
        average: averageTime,
        fastest: this.stats.fastestWin,
        bestBySize: {
          '10x10': this.stats.bestTime10x10,
          '15x15': this.stats.bestTime15x15,
          '20x20': this.stats.bestTime20x20,
          '25x25': this.stats.bestTime25x25,
          '30x30': this.stats.bestTime30x30,
        },
      },
      streaks: {
        current: this.stats.currentStreak,
        longest: this.stats.longestStreak,
      },
      achievements: {
        perfectRuns: this.stats.perfectRuns,
        creatureCollisions: this.stats.creatureCollisions,
      },
      progression: {
        level: xpStats.level,
        totalXP: xpStats.totalXP,
        xpProgress: xpStats.progressPercent,
        unlocksProgress: unlockStats.overallProgress,
      },
    };
  }

  /**
   * Subscribe to profile changes
   */
  subscribe(listener: (profile: PlayerProfile) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Notify listeners of changes
   */
  private notifyListeners(): void {
    const profile = this.getProfile();
    this.listeners.forEach(listener => listener(profile));
  }

  /**
   * Save profile data to AsyncStorage
   */
  private async saveProfile(): Promise<void> {
    try {
      const jsonData = JSON.stringify(this.profile);
      await AsyncStorage.setItem(PROFILE_STORAGE_KEY, jsonData);
    } catch (error) {
      console.error('Failed to save profile data:', error);
      throw error;
    }
  }

  /**
   * Load profile data from AsyncStorage
   */
  private async loadProfile(): Promise<void> {
    try {
      const jsonData = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
      if (jsonData) {
        const loadedData = JSON.parse(jsonData);

        this.profile = {
          playerName: loadedData.playerName || 'Player',
          selectedEmoji: loadedData.selectedEmoji || '😀',
          createdAt: loadedData.createdAt || Date.now(),
          lastPlayedDate:
            loadedData.lastPlayedDate || new Date().toISOString().split('T')[0],
          selectedTrail: loadedData.selectedTrail || 'none',
          selectedTheme: loadedData.selectedTheme || 'default',
          selectedSoundPack: loadedData.selectedSoundPack || 'default',
        };
      }
    } catch (error) {
      console.error('Failed to load profile data:', error);
      // Continue with default data
    }
  }

  /**
   * Save stats data to AsyncStorage
   */
  private async saveStats(): Promise<void> {
    try {
      const jsonData = JSON.stringify(this.stats);
      await AsyncStorage.setItem(STATS_STORAGE_KEY, jsonData);
    } catch (error) {
      console.error('Failed to save stats data:', error);
      throw error;
    }
  }

  /**
   * Load stats data from AsyncStorage
   */
  private async loadStats(): Promise<void> {
    try {
      const jsonData = await AsyncStorage.getItem(STATS_STORAGE_KEY);
      if (jsonData) {
        const loadedData = JSON.parse(jsonData);

        this.stats = {
          totalGames: loadedData.totalGames || 0,
          wins: loadedData.wins || 0,
          losses: loadedData.losses || 0,
          bestTime10x10: loadedData.bestTime10x10 || null,
          bestTime15x15: loadedData.bestTime15x15 || null,
          bestTime20x20: loadedData.bestTime20x20 || null,
          bestTime25x25: loadedData.bestTime25x25 || null,
          bestTime30x30: loadedData.bestTime30x30 || null,
          currentStreak: loadedData.currentStreak || 0,
          longestStreak: loadedData.longestStreak || 0,
          lastWinDate: loadedData.lastWinDate || null,
          totalPlayTime: loadedData.totalPlayTime || 0,
          fastestWin: loadedData.fastestWin || null,
          perfectRuns: loadedData.perfectRuns || 0,
          creatureCollisions: loadedData.creatureCollisions || 0,
        };
      }
    } catch (error) {
      console.error('Failed to load stats data:', error);
      // Continue with default data
    }
  }

  /**
   * Reset all profile data (for testing or new profile)
   */
  async reset(): Promise<void> {
    this.profile = {
      playerName: 'Player',
      selectedEmoji: '😀',
      createdAt: Date.now(),
      lastPlayedDate: new Date().toISOString().split('T')[0],
      selectedTrail: 'none',
      selectedTheme: 'default',
      selectedSoundPack: 'default',
    };

    this.stats = {
      totalGames: 0,
      wins: 0,
      losses: 0,
      bestTime10x10: null,
      bestTime15x15: null,
      bestTime20x20: null,
      bestTime25x25: null,
      bestTime30x30: null,
      currentStreak: 0,
      longestStreak: 0,
      lastWinDate: null,
      totalPlayTime: 0,
      fastestWin: null,
      perfectRuns: 0,
      creatureCollisions: 0,
    };

    await Promise.all([
      this.saveProfile(),
      this.saveStats(),
      this.xpSystem.reset(),
      this.levelSystem.reset(),
      this.unlockablesManager.reset(),
    ]);

    this.notifyListeners();
  }
}

/**
 * Singleton instance
 */
let instance: ProfileManager | null = null;

/**
 * Get singleton profile manager instance
 */
export function getProfileManager(): ProfileManager {
  if (!instance) {
    instance = new ProfileManager();
  }
  return instance;
}

/**
 * Reset singleton (for testing)
 */
export function resetProfileManagerInstance(): void {
  instance = null;
}
