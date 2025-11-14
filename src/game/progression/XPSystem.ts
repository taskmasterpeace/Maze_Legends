/**
 * XP System - Experience Point Calculation and Tracking
 *
 * Handles all XP-related calculations, bonuses, and persistence
 * for the Maze Legends progression system.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Difficulty } from '../types';

/**
 * Storage key for XP data
 */
const XP_STORAGE_KEY = '@player_xp';

/**
 * Game event types that award XP
 */
export enum GameEventType {
  AI_WIN = 'ai_win',
  CAMPAIGN_COMPLETE = 'campaign_complete',
  DAILY_CHALLENGE = 'daily_challenge',
  TIME_TRIAL_PB = 'time_trial_pb',
  ACHIEVEMENT_UNLOCK = 'achievement_unlock',
  CUSTOM = 'custom'
}

/**
 * AI difficulty levels
 */
export enum AIDifficulty {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard',
  EXPERT = 'expert',
  ADAPTIVE = 'adaptive'
}

/**
 * Bonus XP conditions
 */
export interface XPBonus {
  name: string;
  amount: number;
}

/**
 * Game event data for XP calculation
 */
export interface GameEvent {
  type: GameEventType;
  difficulty?: AIDifficulty | Difficulty;
  bonuses?: {
    perfectRun?: boolean;
    noCreatureHits?: boolean;
    allKeys?: boolean;
    fastCompletion?: boolean;
    firstTry?: boolean;
  };
  customAmount?: number; // For achievement unlocks or custom events
  metadata?: Record<string, any>;
}

/**
 * XP reward breakdown
 */
export interface XPReward {
  amount: number;
  baseAmount: number;
  source: string;
  bonuses: XPBonus[];
  timestamp: number;
}

/**
 * Persistent XP data
 */
interface XPData {
  totalXP: number;
  currentLevelXP: number;
  level: number;
  history: XPReward[];
  lastUpdated: number;
}

/**
 * Base XP rewards for different event types
 */
const BASE_XP_REWARDS = {
  [AIDifficulty.EASY]: 50,
  [AIDifficulty.MEDIUM]: 100,
  [AIDifficulty.HARD]: 150,
  [AIDifficulty.EXPERT]: 200,
  [AIDifficulty.ADAPTIVE]: 250,
  [GameEventType.CAMPAIGN_COMPLETE]: 500,
  [GameEventType.DAILY_CHALLENGE]: 200,
  [GameEventType.TIME_TRIAL_PB]: 100,
};

/**
 * Bonus XP amounts
 */
const BONUS_XP = {
  perfectRun: 25,
  noCreatureHits: 50,
  allKeys: 30,
  fastCompletion: 40,
  firstTry: 35,
};

/**
 * XP System Class
 *
 * Manages experience points, calculations, and persistence.
 */
export class XPSystem {
  private data: XPData;
  private listeners: Array<(data: XPData) => void> = [];

  constructor() {
    this.data = {
      totalXP: 0,
      currentLevelXP: 0,
      level: 1,
      history: [],
      lastUpdated: Date.now(),
    };
  }

  /**
   * Initialize the XP system by loading saved data
   */
  async initialize(): Promise<void> {
    await this.load();
  }

  /**
   * Calculate XP reward for a game event
   */
  calculateReward(event: GameEvent): XPReward {
    let baseAmount = 0;
    let source = '';

    // Determine base XP amount
    switch (event.type) {
      case GameEventType.AI_WIN:
        baseAmount = BASE_XP_REWARDS[event.difficulty as AIDifficulty] || 0;
        source = `AI Win (${event.difficulty})`;
        break;

      case GameEventType.CAMPAIGN_COMPLETE:
        baseAmount = BASE_XP_REWARDS[GameEventType.CAMPAIGN_COMPLETE];
        source = 'Campaign Level Complete';
        break;

      case GameEventType.DAILY_CHALLENGE:
        baseAmount = BASE_XP_REWARDS[GameEventType.DAILY_CHALLENGE];
        source = 'Daily Challenge';
        break;

      case GameEventType.TIME_TRIAL_PB:
        baseAmount = BASE_XP_REWARDS[GameEventType.TIME_TRIAL_PB];
        source = 'Time Trial Personal Best';
        break;

      case GameEventType.ACHIEVEMENT_UNLOCK:
        baseAmount = event.customAmount || 100;
        source = event.metadata?.achievementName || 'Achievement Unlocked';
        break;

      case GameEventType.CUSTOM:
        baseAmount = event.customAmount || 0;
        source = event.metadata?.source || 'Custom Event';
        break;
    }

    // Calculate bonuses
    const bonuses: XPBonus[] = [];
    let totalBonus = 0;

    if (event.bonuses) {
      if (event.bonuses.perfectRun) {
        bonuses.push({ name: 'Perfect Run', amount: BONUS_XP.perfectRun });
        totalBonus += BONUS_XP.perfectRun;
      }

      if (event.bonuses.noCreatureHits) {
        bonuses.push({ name: 'No Creature Hits', amount: BONUS_XP.noCreatureHits });
        totalBonus += BONUS_XP.noCreatureHits;
      }

      if (event.bonuses.allKeys) {
        bonuses.push({ name: 'All Keys Collected', amount: BONUS_XP.allKeys });
        totalBonus += BONUS_XP.allKeys;
      }

      if (event.bonuses.fastCompletion) {
        bonuses.push({ name: 'Fast Completion', amount: BONUS_XP.fastCompletion });
        totalBonus += BONUS_XP.fastCompletion;
      }

      if (event.bonuses.firstTry) {
        bonuses.push({ name: 'First Try', amount: BONUS_XP.firstTry });
        totalBonus += BONUS_XP.firstTry;
      }
    }

    const totalAmount = baseAmount + totalBonus;

    return {
      amount: totalAmount,
      baseAmount,
      source,
      bonuses,
      timestamp: Date.now(),
    };
  }

  /**
   * Add XP to the player's total
   */
  async addXP(amount: number, source: string, bonuses: XPBonus[] = []): Promise<{
    newTotal: number;
    leveledUp: boolean;
    newLevel?: number;
  }> {
    const oldLevel = this.data.level;
    const oldTotal = this.data.totalXP;

    // Add XP
    this.data.totalXP += amount;
    this.data.currentLevelXP += amount;

    // Record in history
    const reward: XPReward = {
      amount,
      baseAmount: amount - bonuses.reduce((sum, b) => sum + b.amount, 0),
      source,
      bonuses,
      timestamp: Date.now(),
    };
    this.data.history.push(reward);

    // Keep only last 100 entries to prevent excessive storage
    if (this.data.history.length > 100) {
      this.data.history = this.data.history.slice(-100);
    }

    this.data.lastUpdated = Date.now();

    // Check for level up
    const xpForNextLevel = this.getXPForNextLevel(this.data.level);
    let leveledUp = false;
    let newLevel = this.data.level;

    while (this.data.currentLevelXP >= xpForNextLevel && xpForNextLevel > 0) {
      this.data.currentLevelXP -= xpForNextLevel;
      this.data.level++;
      newLevel = this.data.level;
      leveledUp = true;
    }

    // Save to storage
    await this.save();

    // Notify listeners
    this.notifyListeners();

    return {
      newTotal: this.data.totalXP,
      leveledUp,
      newLevel: leveledUp ? newLevel : undefined,
    };
  }

  /**
   * Get XP required for next level
   * Formula: XP_required(level) = 100 * level + 50 * (level - 1)
   */
  getXPForNextLevel(currentLevel: number): number {
    return 100 * currentLevel + 50 * (currentLevel - 1);
  }

  /**
   * Get total XP required to reach a specific level
   */
  getTotalXPForLevel(targetLevel: number): number {
    let total = 0;
    for (let level = 1; level < targetLevel; level++) {
      total += this.getXPForNextLevel(level);
    }
    return total;
  }

  /**
   * Calculate level from total XP
   */
  calculateLevelFromXP(totalXP: number): { level: number; currentLevelXP: number } {
    let level = 1;
    let remainingXP = totalXP;

    while (remainingXP >= this.getXPForNextLevel(level)) {
      remainingXP -= this.getXPForNextLevel(level);
      level++;
    }

    return {
      level,
      currentLevelXP: remainingXP,
    };
  }

  /**
   * Get current total XP
   */
  getTotalXP(): number {
    return this.data.totalXP;
  }

  /**
   * Get current level
   */
  getLevel(): number {
    return this.data.level;
  }

  /**
   * Get XP progress in current level
   */
  getCurrentLevelXP(): number {
    return this.data.currentLevelXP;
  }

  /**
   * Get XP progress as percentage (0-100)
   */
  getLevelProgress(): number {
    const xpNeeded = this.getXPForNextLevel(this.data.level);
    if (xpNeeded === 0) return 100;
    return Math.min(100, (this.data.currentLevelXP / xpNeeded) * 100);
  }

  /**
   * Get recent XP history
   */
  getRecentHistory(count: number = 10): XPReward[] {
    return this.data.history.slice(-count);
  }

  /**
   * Get all XP data
   */
  getData(): XPData {
    return { ...this.data };
  }

  /**
   * Subscribe to XP changes
   */
  subscribe(listener: (data: XPData) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Notify all listeners of changes
   */
  private notifyListeners(): void {
    this.listeners.forEach(listener => listener({ ...this.data }));
  }

  /**
   * Save XP data to AsyncStorage
   */
  async save(): Promise<void> {
    try {
      const jsonData = JSON.stringify(this.data);
      await AsyncStorage.setItem(XP_STORAGE_KEY, jsonData);
    } catch (error) {
      console.error('Failed to save XP data:', error);
      throw error;
    }
  }

  /**
   * Load XP data from AsyncStorage
   */
  async load(): Promise<void> {
    try {
      const jsonData = await AsyncStorage.getItem(XP_STORAGE_KEY);
      if (jsonData) {
        const loadedData = JSON.parse(jsonData);

        // Validate and migrate data if necessary
        this.data = {
          totalXP: loadedData.totalXP || 0,
          currentLevelXP: loadedData.currentLevelXP || 0,
          level: loadedData.level || 1,
          history: Array.isArray(loadedData.history) ? loadedData.history : [],
          lastUpdated: loadedData.lastUpdated || Date.now(),
        };

        // Recalculate level if data seems inconsistent
        const calculated = this.calculateLevelFromXP(this.data.totalXP);
        if (calculated.level !== this.data.level) {
          console.warn('XP data inconsistent, recalculating level');
          this.data.level = calculated.level;
          this.data.currentLevelXP = calculated.currentLevelXP;
          await this.save();
        }
      }
    } catch (error) {
      console.error('Failed to load XP data:', error);
      // Continue with default data
    }
  }

  /**
   * Reset all XP data (for testing or new game)
   */
  async reset(): Promise<void> {
    this.data = {
      totalXP: 0,
      currentLevelXP: 0,
      level: 1,
      history: [],
      lastUpdated: Date.now(),
    };
    await this.save();
    this.notifyListeners();
  }

  /**
   * Get XP statistics
   */
  getStatistics(): {
    totalXP: number;
    level: number;
    xpToNextLevel: number;
    progressPercent: number;
    totalRewards: number;
    totalBonusXP: number;
    averageReward: number;
  } {
    const xpToNextLevel = this.getXPForNextLevel(this.data.level) - this.data.currentLevelXP;
    const totalBonusXP = this.data.history.reduce(
      (sum, reward) => sum + reward.bonuses.reduce((bSum, bonus) => bSum + bonus.amount, 0),
      0
    );
    const averageReward = this.data.history.length > 0
      ? this.data.totalXP / this.data.history.length
      : 0;

    return {
      totalXP: this.data.totalXP,
      level: this.data.level,
      xpToNextLevel,
      progressPercent: this.getLevelProgress(),
      totalRewards: this.data.history.length,
      totalBonusXP,
      averageReward: Math.round(averageReward),
    };
  }
}

/**
 * Singleton instance
 */
let instance: XPSystem | null = null;

/**
 * Get singleton XP system instance
 */
export function getXPSystem(): XPSystem {
  if (!instance) {
    instance = new XPSystem();
  }
  return instance;
}

/**
 * Reset singleton (for testing)
 */
export function resetXPSystemInstance(): void {
  instance = null;
}
