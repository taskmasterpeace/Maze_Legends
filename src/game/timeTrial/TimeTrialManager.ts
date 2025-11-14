/**
 * Time Trial Manager
 *
 * Manages speedrunning challenges with personal best tracking.
 * No AI opponents - pure solo racing against the clock.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Position } from '../types';
import { GhostRecording } from './GhostRecorder';

/**
 * Storage key for time trial records
 */
const TIME_TRIAL_RECORDS_KEY = '@time_trial_records';

/**
 * Time trial size categories
 */
export const TIME_TRIAL_SIZES = [10, 15, 20, 25, 30] as const;
export type TimeTrialSize = typeof TIME_TRIAL_SIZES[number];

/**
 * Time trial record for a specific size
 */
export interface TimeTrialRecord {
  size: TimeTrialSize;
  bestTime: number; // milliseconds
  achievedAt: number; // timestamp
  attempts: number;
  ghostData?: GhostRecording;
  seed?: number; // Optional: seed used for this record
}

/**
 * All time trial records
 */
export interface TimeTrialRecords {
  [size: number]: TimeTrialRecord;
  totalAttempts: number;
  totalCompletions: number;
  averageTime: number; // Average completion time across all sizes
  fastestOverall: {
    size: TimeTrialSize;
    time: number;
  } | null;
}

/**
 * Time trial session (in-progress)
 */
export interface TimeTrialSession {
  size: TimeTrialSize;
  seed: number;
  startTime: number;
  elapsedTime: number; // milliseconds
  completed: boolean;
  finalTime?: number;
  isNewRecord?: boolean;
}

/**
 * Time Trial Manager Class
 */
export class TimeTrialManager {
  private records: TimeTrialRecords;
  private currentSession: TimeTrialSession | null = null;
  private initialized: boolean = false;

  constructor() {
    this.records = {
      totalAttempts: 0,
      totalCompletions: 0,
      averageTime: 0,
      fastestOverall: null
    };
  }

  /**
   * Initialize the time trial manager
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    await this.loadRecords();
    this.initialized = true;
  }

  /**
   * Start a new time trial session
   */
  startTimeTrial(size: TimeTrialSize, seed?: number): TimeTrialSession {
    const sessionSeed = seed || Math.floor(Math.random() * 1000000);

    this.currentSession = {
      size,
      seed: sessionSeed,
      startTime: Date.now(),
      elapsedTime: 0,
      completed: false
    };

    // Increment attempt count
    this.records.totalAttempts++;

    return this.currentSession;
  }

  /**
   * Update current session (called each frame)
   */
  updateSession(deltaTime: number): void {
    if (!this.currentSession || this.currentSession.completed) return;

    this.currentSession.elapsedTime += deltaTime;
  }

  /**
   * Complete current time trial
   */
  async completeTimeTrial(ghostData?: GhostRecording): Promise<{
    finalTime: number;
    isNewRecord: boolean;
    previousBest: number | null;
    improvement: number | null;
  }> {
    if (!this.currentSession) {
      throw new Error('No active time trial session');
    }

    const finalTime = this.currentSession.elapsedTime;
    this.currentSession.completed = true;
    this.currentSession.finalTime = finalTime;

    // Check if new record
    const currentRecord = this.records[this.currentSession.size];
    const previousBest = currentRecord?.bestTime || null;
    const isNewRecord = !currentRecord || finalTime < currentRecord.bestTime;

    let improvement: number | null = null;
    if (previousBest) {
      improvement = previousBest - finalTime; // Positive = improvement
    }

    // Update record if new best
    if (isNewRecord) {
      const newRecord: TimeTrialRecord = {
        size: this.currentSession.size,
        bestTime: finalTime,
        achievedAt: Date.now(),
        attempts: (currentRecord?.attempts || 0) + 1,
        ghostData,
        seed: this.currentSession.seed
      };

      this.records[this.currentSession.size] = newRecord;
      this.currentSession.isNewRecord = true;

      // Update fastest overall
      if (!this.records.fastestOverall || finalTime < this.records.fastestOverall.time) {
        this.records.fastestOverall = {
          size: this.currentSession.size,
          time: finalTime
        };
      }
    } else if (currentRecord) {
      // Update attempt count even if not new record
      currentRecord.attempts++;
    }

    // Update statistics
    this.records.totalCompletions++;
    this.updateAverageTime();

    // Save records
    await this.saveRecords();

    return {
      finalTime,
      isNewRecord,
      previousBest,
      improvement
    };
  }

  /**
   * Cancel current time trial
   */
  cancelTimeTrial(): void {
    this.currentSession = null;
  }

  /**
   * Get current session
   */
  getCurrentSession(): TimeTrialSession | null {
    return this.currentSession;
  }

  /**
   * Get record for a specific size
   */
  getRecord(size: TimeTrialSize): TimeTrialRecord | null {
    return this.records[size] || null;
  }

  /**
   * Get all records
   */
  getAllRecords(): TimeTrialRecords {
    return { ...this.records };
  }

  /**
   * Get leaderboard (sorted by time)
   */
  getLeaderboard(): Array<{
    size: TimeTrialSize;
    time: number;
    achievedAt: number;
    rank: number;
  }> {
    const entries = TIME_TRIAL_SIZES.map(size => {
      const record = this.records[size];
      return record ? {
        size,
        time: record.bestTime,
        achievedAt: record.achievedAt,
        rank: 0
      } : null;
    }).filter((entry): entry is NonNullable<typeof entry> => entry !== null);

    // Sort by time (fastest first)
    entries.sort((a, b) => a.time - b.time);

    // Assign ranks
    entries.forEach((entry, index) => {
      entry.rank = index + 1;
    });

    return entries;
  }

  /**
   * Get statistics
   */
  getStatistics(): {
    totalAttempts: number;
    totalCompletions: number;
    successRate: number;
    averageTime: number;
    fastestOverall: { size: TimeTrialSize; time: number } | null;
    completedSizes: number;
    perfectRun: boolean; // All sizes completed
  } {
    const completedSizes = TIME_TRIAL_SIZES.filter(
      size => this.records[size] !== undefined
    ).length;

    const successRate = this.records.totalAttempts > 0
      ? (this.records.totalCompletions / this.records.totalAttempts) * 100
      : 0;

    const perfectRun = completedSizes === TIME_TRIAL_SIZES.length;

    return {
      totalAttempts: this.records.totalAttempts,
      totalCompletions: this.records.totalCompletions,
      successRate: Math.round(successRate),
      averageTime: this.records.averageTime,
      fastestOverall: this.records.fastestOverall,
      completedSizes,
      perfectRun
    };
  }

  /**
   * Check if has record for size
   */
  hasRecord(size: TimeTrialSize): boolean {
    return this.records[size] !== undefined;
  }

  /**
   * Check if has ghost data for size
   */
  hasGhost(size: TimeTrialSize): boolean {
    return this.records[size]?.ghostData !== undefined;
  }

  /**
   * Get ghost data for size
   */
  getGhostData(size: TimeTrialSize): GhostRecording | null {
    return this.records[size]?.ghostData || null;
  }

  /**
   * Format time for display (MM:SS.mmm)
   */
  static formatTime(milliseconds: number): string {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const ms = Math.floor(milliseconds % 1000);

    return `${minutes}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`;
  }

  /**
   * Format time for display (short version: SS.s)
   */
  static formatTimeShort(milliseconds: number): string {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const deciseconds = Math.floor((milliseconds % 1000) / 100);

    return `${totalSeconds}.${deciseconds}s`;
  }

  /**
   * Get recommended size for player skill level
   */
  getRecommendedSize(): TimeTrialSize {
    // Start with smallest if no records
    if (this.records.totalCompletions === 0) {
      return 10;
    }

    // Find first size without a record
    for (const size of TIME_TRIAL_SIZES) {
      if (!this.hasRecord(size)) {
        return size;
      }
    }

    // All sizes completed, find slowest to improve
    let slowestSize: TimeTrialSize = 10;
    let slowestTime = 0;

    for (const size of TIME_TRIAL_SIZES) {
      const record = this.records[size];
      if (record && record.bestTime > slowestTime) {
        slowestTime = record.bestTime;
        slowestSize = size;
      }
    }

    return slowestSize;
  }

  /**
   * Update average time across all completed sizes
   */
  private updateAverageTime(): void {
    const times = TIME_TRIAL_SIZES
      .map(size => this.records[size]?.bestTime)
      .filter((time): time is number => time !== undefined);

    if (times.length === 0) {
      this.records.averageTime = 0;
      return;
    }

    const sum = times.reduce((total, time) => total + time, 0);
    this.records.averageTime = Math.round(sum / times.length);
  }

  /**
   * Save records to AsyncStorage
   */
  private async saveRecords(): Promise<void> {
    try {
      const jsonData = JSON.stringify(this.records);
      await AsyncStorage.setItem(TIME_TRIAL_RECORDS_KEY, jsonData);
    } catch (error) {
      console.error('Failed to save time trial records:', error);
      throw error;
    }
  }

  /**
   * Load records from AsyncStorage
   */
  private async loadRecords(): Promise<void> {
    try {
      const jsonData = await AsyncStorage.getItem(TIME_TRIAL_RECORDS_KEY);

      if (jsonData) {
        const loadedData = JSON.parse(jsonData);

        this.records = {
          totalAttempts: loadedData.totalAttempts || 0,
          totalCompletions: loadedData.totalCompletions || 0,
          averageTime: loadedData.averageTime || 0,
          fastestOverall: loadedData.fastestOverall || null,
          ...loadedData
        };

        // Recalculate average in case data is outdated
        this.updateAverageTime();
      }
    } catch (error) {
      console.error('Failed to load time trial records:', error);
      // Continue with empty records
    }
  }

  /**
   * Reset all records
   */
  async reset(): Promise<void> {
    this.records = {
      totalAttempts: 0,
      totalCompletions: 0,
      averageTime: 0,
      fastestOverall: null
    };
    this.currentSession = null;
    await this.saveRecords();
  }

  /**
   * Export records as JSON
   */
  exportRecords(): string {
    return JSON.stringify(this.records, null, 2);
  }

  /**
   * Import records from JSON
   */
  async importRecords(jsonData: string): Promise<void> {
    try {
      const importedData = JSON.parse(jsonData);

      this.records = {
        totalAttempts: importedData.totalAttempts || 0,
        totalCompletions: importedData.totalCompletions || 0,
        averageTime: importedData.averageTime || 0,
        fastestOverall: importedData.fastestOverall || null,
        ...importedData
      };

      this.updateAverageTime();
      await this.saveRecords();
    } catch (error) {
      console.error('Failed to import time trial records:', error);
      throw error;
    }
  }
}

/**
 * Singleton instance
 */
let instance: TimeTrialManager | null = null;

/**
 * Get singleton time trial manager instance
 */
export function getTimeTrialManager(): TimeTrialManager {
  if (!instance) {
    instance = new TimeTrialManager();
  }
  return instance;
}

/**
 * Reset singleton (for testing)
 */
export function resetTimeTrialManagerInstance(): void {
  instance = null;
}
