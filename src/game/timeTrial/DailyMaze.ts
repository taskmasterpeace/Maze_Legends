/**
 * Daily Maze System
 *
 * Generates a consistent daily maze challenge using date-based seeding.
 * Same maze for all players on the same day.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Storage key for daily maze data
 */
const DAILY_MAZE_DATA_KEY = '@daily_maze_data';

/**
 * Daily maze size rotation (varies by day of week)
 */
const DAILY_SIZES = [15, 20, 25, 20, 30, 25, 20] as const; // Sun-Sat
export type DailyMazeSize = typeof DAILY_SIZES[number];

/**
 * Daily maze completion record
 */
export interface DailyCompletion {
  date: string; // YYYY-MM-DD
  completed: boolean;
  bestTime: number; // milliseconds
  attempts: number;
  seed: number;
  size: DailyMazeSize;
  completedAt?: number; // timestamp
}

/**
 * Daily maze history
 */
export interface DailyMazeHistory {
  completions: { [date: string]: DailyCompletion };
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  averageTime: number;
  lastPlayedDate: string | null;
}

/**
 * Daily maze challenge info
 */
export interface DailyChallenge {
  date: string;
  seed: number;
  size: DailyMazeSize;
  dayOfWeek: string;
  isCompleted: boolean;
  bestTime: number | null;
  attempts: number;
}

/**
 * Default history
 */
const DEFAULT_HISTORY: DailyMazeHistory = {
  completions: {},
  currentStreak: 0,
  longestStreak: 0,
  totalCompletions: 0,
  averageTime: 0,
  lastPlayedDate: null
};

/**
 * Daily Maze Manager Class
 */
export class DailyMazeManager {
  private history: DailyMazeHistory;
  private initialized: boolean = false;

  constructor() {
    this.history = { ...DEFAULT_HISTORY };
  }

  /**
   * Initialize daily maze manager
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    await this.loadHistory();
    this.initialized = true;
  }

  /**
   * Get today's challenge
   */
  getTodayChallenge(): DailyChallenge {
    const today = this.getTodayString();
    const seed = this.generateSeedForDate(today);
    const size = this.getSizeForDate(today);
    const completion = this.history.completions[today];

    return {
      date: today,
      seed,
      size,
      dayOfWeek: this.getDayOfWeek(today),
      isCompleted: completion?.completed || false,
      bestTime: completion?.bestTime || null,
      attempts: completion?.attempts || 0
    };
  }

  /**
   * Get challenge for specific date
   */
  getChallengeForDate(dateString: string): DailyChallenge {
    const seed = this.generateSeedForDate(dateString);
    const size = this.getSizeForDate(dateString);
    const completion = this.history.completions[dateString];

    return {
      date: dateString,
      seed,
      size,
      dayOfWeek: this.getDayOfWeek(dateString),
      isCompleted: completion?.completed || false,
      bestTime: completion?.bestTime || null,
      attempts: completion?.attempts || 0
    };
  }

  /**
   * Record completion of today's maze
   */
  async recordCompletion(time: number): Promise<{
    isNewRecord: boolean;
    previousBest: number | null;
    streakIncreased: boolean;
    newStreak: number;
  }> {
    const today = this.getTodayString();
    const seed = this.generateSeedForDate(today);
    const size = this.getSizeForDate(today);

    const existingCompletion = this.history.completions[today];
    const previousBest = existingCompletion?.bestTime || null;
    const isNewRecord = !existingCompletion || time < existingCompletion.bestTime;

    // Update or create completion record
    this.history.completions[today] = {
      date: today,
      completed: true,
      bestTime: isNewRecord ? time : (existingCompletion?.bestTime || time),
      attempts: (existingCompletion?.attempts || 0) + 1,
      seed,
      size,
      completedAt: Date.now()
    };

    // Update total completions if first time completing today
    if (!existingCompletion?.completed) {
      this.history.totalCompletions++;
    }

    // Update streak
    const streakResult = this.updateStreak(today);

    // Update average time
    this.updateAverageTime();

    // Update last played
    this.history.lastPlayedDate = today;

    // Save
    await this.saveHistory();

    return {
      isNewRecord,
      previousBest,
      streakIncreased: streakResult.increased,
      newStreak: streakResult.current
    };
  }

  /**
   * Get current streak
   */
  getCurrentStreak(): number {
    return this.history.currentStreak;
  }

  /**
   * Get longest streak
   */
  getLongestStreak(): number {
    return this.history.longestStreak;
  }

  /**
   * Get completion history (last N days)
   */
  getRecentHistory(days: number = 7): DailyCompletion[] {
    const result: DailyCompletion[] = [];
    const today = new Date();

    for (let i = 0; i < days; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateString = this.dateToString(date);

      const completion = this.history.completions[dateString];
      if (completion) {
        result.push(completion);
      } else {
        // Add placeholder for missed day
        result.push({
          date: dateString,
          completed: false,
          bestTime: 0,
          attempts: 0,
          seed: this.generateSeedForDate(dateString),
          size: this.getSizeForDate(dateString)
        });
      }
    }

    return result;
  }

  /**
   * Get statistics
   */
  getStatistics(): {
    totalCompletions: number;
    currentStreak: number;
    longestStreak: number;
    averageTime: number;
    completionRate: number; // Percentage of days completed
    fastestTime: number | null;
  } {
    const completions = Object.values(this.history.completions);
    const fastestTime = completions.length > 0
      ? Math.min(...completions.map(c => c.bestTime))
      : null;

    // Calculate completion rate (out of days since first completion)
    let completionRate = 0;
    if (completions.length > 0) {
      const dates = Object.keys(this.history.completions).sort();
      if (dates.length > 0) {
        const firstDate = new Date(dates[0]);
        const today = new Date();
        const daysSinceFirst = Math.floor((today.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        completionRate = Math.round((this.history.totalCompletions / daysSinceFirst) * 100);
      }
    }

    return {
      totalCompletions: this.history.totalCompletions,
      currentStreak: this.history.currentStreak,
      longestStreak: this.history.longestStreak,
      averageTime: this.history.averageTime,
      completionRate,
      fastestTime
    };
  }

  /**
   * Check if today's maze is completed
   */
  isTodayCompleted(): boolean {
    const today = this.getTodayString();
    return this.history.completions[today]?.completed || false;
  }

  /**
   * Generate seed for a specific date
   * Ensures same seed for all players on same day
   */
  private generateSeedForDate(dateString: string): number {
    // Convert date to consistent seed
    // Format: YYYYMMDD -> numeric seed
    const parts = dateString.split('-');
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const day = parseInt(parts[2], 10);

    // Create deterministic seed
    const seed = (year * 10000) + (month * 100) + day;

    return seed;
  }

  /**
   * Get maze size for a specific date
   * Rotates based on day of week
   */
  private getSizeForDate(dateString: string): DailyMazeSize {
    const date = new Date(dateString);
    const dayOfWeek = date.getDay(); // 0 = Sunday, 6 = Saturday
    return DAILY_SIZES[dayOfWeek];
  }

  /**
   * Get day of week name
   */
  private getDayOfWeek(dateString: string): string {
    const date = new Date(dateString);
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[date.getDay()];
  }

  /**
   * Get today's date string (YYYY-MM-DD)
   */
  private getTodayString(): string {
    return this.dateToString(new Date());
  }

  /**
   * Convert date to string (YYYY-MM-DD)
   */
  private dateToString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Update streak based on completion
   */
  private updateStreak(completedDate: string): { current: number; increased: boolean } {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayString = this.dateToString(yesterday);

    const wasStreakActive = this.history.lastPlayedDate === yesterdayString ||
                            this.history.lastPlayedDate === completedDate;

    let increased = false;

    if (wasStreakActive) {
      // Continue streak
      if (this.history.lastPlayedDate !== completedDate) {
        this.history.currentStreak++;
        increased = true;
      }
    } else {
      // Start new streak
      this.history.currentStreak = 1;
      increased = true;
    }

    // Update longest streak
    if (this.history.currentStreak > this.history.longestStreak) {
      this.history.longestStreak = this.history.currentStreak;
    }

    return {
      current: this.history.currentStreak,
      increased
    };
  }

  /**
   * Update average completion time
   */
  private updateAverageTime(): void {
    const completions = Object.values(this.history.completions).filter(c => c.completed);

    if (completions.length === 0) {
      this.history.averageTime = 0;
      return;
    }

    const sum = completions.reduce((total, c) => total + c.bestTime, 0);
    this.history.averageTime = Math.round(sum / completions.length);
  }

  /**
   * Save history to AsyncStorage
   */
  private async saveHistory(): Promise<void> {
    try {
      const jsonData = JSON.stringify(this.history);
      await AsyncStorage.setItem(DAILY_MAZE_DATA_KEY, jsonData);
    } catch (error) {
      console.error('Failed to save daily maze history:', error);
      throw error;
    }
  }

  /**
   * Load history from AsyncStorage
   */
  private async loadHistory(): Promise<void> {
    try {
      const jsonData = await AsyncStorage.getItem(DAILY_MAZE_DATA_KEY);

      if (jsonData) {
        const loadedData = JSON.parse(jsonData);

        this.history = {
          ...DEFAULT_HISTORY,
          ...loadedData,
          completions: loadedData.completions || {}
        };

        // Recalculate stats
        this.updateAverageTime();

        // Verify streak is still valid
        const today = this.getTodayString();
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayString = this.dateToString(yesterday);

        if (this.history.lastPlayedDate &&
            this.history.lastPlayedDate !== today &&
            this.history.lastPlayedDate !== yesterdayString) {
          // Streak broken
          this.history.currentStreak = 0;
        }
      }
    } catch (error) {
      console.error('Failed to load daily maze history:', error);
    }
  }

  /**
   * Reset history
   */
  async reset(): Promise<void> {
    this.history = { ...DEFAULT_HISTORY };
    await this.saveHistory();
  }

  /**
   * Export history as JSON
   */
  exportHistory(): string {
    return JSON.stringify(this.history, null, 2);
  }

  /**
   * Import history from JSON
   */
  async importHistory(jsonData: string): Promise<void> {
    try {
      const importedData = JSON.parse(jsonData);

      this.history = {
        ...DEFAULT_HISTORY,
        ...importedData,
        completions: importedData.completions || {}
      };

      this.updateAverageTime();
      await this.saveHistory();
    } catch (error) {
      console.error('Failed to import daily maze history:', error);
      throw error;
    }
  }
}

/**
 * Singleton instance
 */
let instance: DailyMazeManager | null = null;

/**
 * Get singleton daily maze manager instance
 */
export function getDailyMazeManager(): DailyMazeManager {
  if (!instance) {
    instance = new DailyMazeManager();
  }
  return instance;
}

/**
 * Reset singleton (for testing)
 */
export function resetDailyMazeManagerInstance(): void {
  instance = null;
}
