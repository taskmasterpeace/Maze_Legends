/**
 * Adaptive AI System for Maze Legends
 *
 * Tracks player performance and adjusts AI difficulty to maintain
 * balanced, engaging matches.
 *
 * Features:
 * - Tracks last 5 games
 * - Adjusts difficulty based on player win rate
 * - Smooth transitions (no sudden jumps)
 * - Persists adjustments to AsyncStorage
 * - Aims for 50% player win rate
 *
 * @module AdaptiveAI
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AIDifficultyLevel,
  DifficultyConfig,
  getDifficultyConfig,
  interpolateDifficulty,
  getDifficultyFromWinRate
} from './AIDifficulty';

/**
 * Game result
 */
export interface GameResult {
  playerWon: boolean;
  timestamp: number;
  playerTime?: number;
  aiTime?: number;
  mazeDifficulty: string;
}

/**
 * Adaptive AI state
 */
export interface AdaptiveAIState {
  currentDifficulty: AIDifficultyLevel;
  customConfig: DifficultyConfig | null;
  gameHistory: GameResult[];
  totalGames: number;
  playerWins: number;
  adjustmentFactor: number;  // 0 to 1 (0 = easier, 1 = harder)
  lastAdjustmentTime: number;
}

/**
 * Adaptive AI configuration
 */
export interface AdaptiveAIConfig {
  targetWinRate: number;       // 0.5 = 50% player wins
  historySize: number;          // Number of games to track
  adjustmentSpeed: number;      // 0.1 to 1.0 (slow to fast)
  minAdjustmentInterval: number; // Min time between adjustments (ms)
  smoothingFactor: number;      // 0.1 to 0.5 (interpolation smoothness)
}

/**
 * Default configuration
 */
const DEFAULT_CONFIG: AdaptiveAIConfig = {
  targetWinRate: 0.50,           // Aim for balanced 50/50
  historySize: 5,                 // Track last 5 games
  adjustmentSpeed: 0.3,           // Moderate adjustment speed
  minAdjustmentInterval: 60000,  // 1 minute between adjustments
  smoothingFactor: 0.2            // Smooth transitions
};

/**
 * Storage key
 */
const STORAGE_KEY = '@adaptive_ai_state';

/**
 * Adaptive AI Manager
 */
export class AdaptiveAI {
  private state: AdaptiveAIState;
  private config: AdaptiveAIConfig;

  constructor(config: Partial<AdaptiveAIConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };

    // Initialize with default state
    this.state = {
      currentDifficulty: AIDifficultyLevel.MEDIUM,
      customConfig: null,
      gameHistory: [],
      totalGames: 0,
      playerWins: 0,
      adjustmentFactor: 0.5,  // Start balanced
      lastAdjustmentTime: 0
    };
  }

  /**
   * Load state from AsyncStorage
   */
  async load(): Promise<void> {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        this.state = {
          currentDifficulty: parsed.currentDifficulty as AIDifficultyLevel,
          customConfig: parsed.customConfig,
          gameHistory: parsed.gameHistory || [],
          totalGames: parsed.totalGames || 0,
          playerWins: parsed.playerWins || 0,
          adjustmentFactor: parsed.adjustmentFactor || 0.5,
          lastAdjustmentTime: parsed.lastAdjustmentTime || 0
        };

        // Adaptive AI loaded
      }
    } catch (error) {
      // Failed to load Adaptive AI state
    }
  }

  /**
   * Save state to AsyncStorage
   */
  async save(): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (error) {
      // Failed to save Adaptive AI state
    }
  }

  /**
   * Record a game result
   */
  async recordGame(result: GameResult): Promise<void> {
    // Add to history
    this.state.gameHistory.push(result);

    // Trim history to max size
    if (this.state.gameHistory.length > this.config.historySize) {
      this.state.gameHistory.shift();
    }

    // Update totals
    this.state.totalGames++;
    if (result.playerWon) {
      this.state.playerWins++;
    }

    // Check if we should adjust difficulty
    await this.adjustDifficulty();

    // Save state
    await this.save();
  }

  /**
   * Adjust difficulty based on recent performance
   */
  private async adjustDifficulty(): Promise<void> {
    // Need enough games to make informed decision
    if (this.state.gameHistory.length < 3) {
      return;
    }

    // Check minimum interval
    const now = Date.now();
    const timeSinceLastAdjustment = now - this.state.lastAdjustmentTime;

    if (timeSinceLastAdjustment < this.config.minAdjustmentInterval) {
      return;
    }

    // Calculate recent win rate
    const recentWinRate = this.calculateRecentWinRate();

    // Calculate adjustment needed
    const winRateDifference = recentWinRate - this.config.targetWinRate;

    // If win rate is too far from target, adjust
    if (Math.abs(winRateDifference) > 0.15) {  // 15% threshold
      // Adjust difficulty factor
      // winRateDifference > 0 = player winning too much = make harder
      // winRateDifference < 0 = player losing too much = make easier
      const adjustment = winRateDifference * this.config.adjustmentSpeed;
      this.state.adjustmentFactor = Math.max(0, Math.min(1,
        this.state.adjustmentFactor + adjustment
      ));

      // Update custom config
      this.updateCustomConfig();

      this.state.lastAdjustmentTime = now;
    }
  }

  /**
   * Calculate recent win rate from history
   */
  private calculateRecentWinRate(): number {
    if (this.state.gameHistory.length === 0) {
      return 0.5;
    }

    const recentWins = this.state.gameHistory.filter(g => g.playerWon).length;
    return recentWins / this.state.gameHistory.length;
  }

  /**
   * Update custom config based on adjustment factor
   */
  private updateCustomConfig(): void {
    // Map adjustment factor to difficulty levels
    // 0.0 = Easy
    // 0.33 = Medium
    // 0.66 = Hard
    // 1.0 = Expert

    const factor = this.state.adjustmentFactor;

    let fromLevel: AIDifficultyLevel;
    let toLevel: AIDifficultyLevel;
    let alpha: number;

    if (factor < 0.33) {
      // Between Easy and Medium
      fromLevel = AIDifficultyLevel.EASY;
      toLevel = AIDifficultyLevel.MEDIUM;
      alpha = factor / 0.33;
    } else if (factor < 0.66) {
      // Between Medium and Hard
      fromLevel = AIDifficultyLevel.MEDIUM;
      toLevel = AIDifficultyLevel.HARD;
      alpha = (factor - 0.33) / 0.33;
    } else {
      // Between Hard and Expert
      fromLevel = AIDifficultyLevel.HARD;
      toLevel = AIDifficultyLevel.EXPERT;
      alpha = (factor - 0.66) / 0.34;
    }

    // Interpolate between difficulty levels
    const fromConfig = getDifficultyConfig(fromLevel);
    const toConfig = getDifficultyConfig(toLevel);

    this.state.customConfig = interpolateDifficulty(
      fromConfig,
      toConfig,
      alpha
    );
  }

  /**
   * Get current difficulty config
   */
  getCurrentConfig(): DifficultyConfig {
    if (this.state.customConfig) {
      return this.state.customConfig;
    }

    return getDifficultyConfig(this.state.currentDifficulty);
  }

  /**
   * Get statistics
   */
  getStatistics(): {
    totalGames: number;
    playerWins: number;
    aiWins: number;
    winRate: number;
    recentWinRate: number;
    adjustmentFactor: number;
    currentDifficulty: string;
  } {
    const recentWinRate = this.calculateRecentWinRate();
    const overallWinRate = this.state.totalGames > 0
      ? this.state.playerWins / this.state.totalGames
      : 0;

    return {
      totalGames: this.state.totalGames,
      playerWins: this.state.playerWins,
      aiWins: this.state.totalGames - this.state.playerWins,
      winRate: overallWinRate,
      recentWinRate,
      adjustmentFactor: this.state.adjustmentFactor,
      currentDifficulty: this.getDifficultyDescription()
    };
  }

  /**
   * Get difficulty description
   */
  private getDifficultyDescription(): string {
    const factor = this.state.adjustmentFactor;

    if (factor < 0.25) return 'Very Easy';
    if (factor < 0.40) return 'Easy';
    if (factor < 0.60) return 'Medium';
    if (factor < 0.75) return 'Hard';
    if (factor < 0.90) return 'Very Hard';
    return 'Expert';
  }

  /**
   * Reset adaptive learning
   */
  async reset(): Promise<void> {
    this.state = {
      currentDifficulty: AIDifficultyLevel.MEDIUM,
      customConfig: null,
      gameHistory: [],
      totalGames: 0,
      playerWins: 0,
      adjustmentFactor: 0.5,
      lastAdjustmentTime: 0
    };

    await this.save();
  }

  /**
   * Set target win rate
   */
  setTargetWinRate(winRate: number): void {
    this.config.targetWinRate = Math.max(0.3, Math.min(0.7, winRate));
  }

  /**
   * Set adjustment speed
   */
  setAdjustmentSpeed(speed: number): void {
    this.config.adjustmentSpeed = Math.max(0.1, Math.min(1.0, speed));
  }

  /**
   * Get game history
   */
  getGameHistory(): GameResult[] {
    return [...this.state.gameHistory];
  }

  /**
   * Export state for debugging
   */
  exportState(): AdaptiveAIState {
    return { ...this.state };
  }

  /**
   * Import state (for testing)
   */
  async importState(state: AdaptiveAIState): Promise<void> {
    this.state = state;
    await this.save();
  }
}

/**
 * Create adaptive AI instance
 */
export function createAdaptiveAI(config?: Partial<AdaptiveAIConfig>): AdaptiveAI {
  return new AdaptiveAI(config);
}

/**
 * Calculate suggested difficulty based on player skill
 *
 * Useful for initial difficulty selection
 */
export function suggestDifficulty(
  playerGamesPlayed: number,
  playerWinRate: number
): AIDifficultyLevel {
  // New players start on Easy
  if (playerGamesPlayed < 3) {
    return AIDifficultyLevel.EASY;
  }

  // Use win rate to suggest difficulty
  return getDifficultyFromWinRate(playerWinRate);
}

/**
 * Calculate expected game duration based on difficulty
 */
export function estimateGameDuration(difficulty: DifficultyConfig): number {
  // Base duration in seconds
  const baseDuration = 60;

  // Harder AI finishes faster
  const speedFactor = difficulty.speedMultiplier;
  const accuracyFactor = difficulty.pathAccuracy;

  const aiCompletionTime = baseDuration / (speedFactor * accuracyFactor);

  // Player assumed to take base duration
  // Return average of both
  return (baseDuration + aiCompletionTime) / 2;
}
