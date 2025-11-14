/**
 * Progress Tracker
 *
 * Manages and persists campaign progress to AsyncStorage.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { StarRating } from './Campaign';

/**
 * Storage key for campaign progress
 */
const CAMPAIGN_PROGRESS_KEY = '@campaign_progress';

/**
 * Level progress data
 */
export interface LevelProgress {
  completed: boolean;
  stars: StarRating;
  bestTime: number;
  attempts: number;
  completedAt: number; // timestamp
}

/**
 * World progress data
 */
export interface WorldProgress {
  starsEarned: number; // 0-30 (10 levels × 3 stars)
  levelsCompleted: number; // 0-10
  unlocked: boolean;
}

/**
 * Complete campaign progress data
 */
export interface CampaignProgress {
  currentWorld: number; // 1-5
  currentLevel: number; // 1-10 within world

  completedLevels: {
    [levelId: string]: LevelProgress;
  };

  worldProgress: {
    [worldId: number]: WorldProgress;
  };

  totalStars: number; // 0-150 (50 levels × 3 stars)

  // Metadata
  lastPlayed: number; // timestamp
  createdAt: number; // timestamp
}

/**
 * Default campaign progress
 */
const DEFAULT_PROGRESS: CampaignProgress = {
  currentWorld: 1,
  currentLevel: 1,
  completedLevels: {},
  worldProgress: {
    1: { starsEarned: 0, levelsCompleted: 0, unlocked: true },
    2: { starsEarned: 0, levelsCompleted: 0, unlocked: false },
    3: { starsEarned: 0, levelsCompleted: 0, unlocked: false },
    4: { starsEarned: 0, levelsCompleted: 0, unlocked: false },
    5: { starsEarned: 0, levelsCompleted: 0, unlocked: false }
  },
  totalStars: 0,
  lastPlayed: Date.now(),
  createdAt: Date.now()
};

/**
 * Progress Tracker Class
 */
export class ProgressTracker {
  private progress: CampaignProgress;
  private initialized: boolean = false;

  constructor() {
    this.progress = { ...DEFAULT_PROGRESS };
  }

  /**
   * Initialize progress tracker (load from storage)
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    await this.loadProgress();
    this.initialized = true;
  }

  /**
   * Get current progress
   */
  getProgress(): CampaignProgress {
    return { ...this.progress };
  }

  /**
   * Get progress for a specific level
   */
  getLevelProgress(levelId: string): LevelProgress | null {
    return this.progress.completedLevels[levelId] || null;
  }

  /**
   * Get progress for a specific world
   */
  getWorldProgress(worldId: number): WorldProgress | null {
    return this.progress.worldProgress[worldId] || null;
  }

  /**
   * Update level progress
   */
  async updateLevelProgress(levelId: string, levelProgress: LevelProgress): Promise<void> {
    const previousProgress = this.progress.completedLevels[levelId];

    // Update level progress
    this.progress.completedLevels[levelId] = { ...levelProgress };

    // Update last played
    this.progress.lastPlayed = Date.now();

    // Recalculate world progress
    await this.recalculateWorldProgress();

    // Update total stars
    this.updateTotalStars();

    // Update current world/level if this is a new completion
    if (!previousProgress?.completed && levelProgress.completed) {
      this.updateCurrentPosition(levelId);
    }

    // Save to storage
    await this.saveProgress();
  }

  /**
   * Recalculate world progress based on level completions
   */
  private async recalculateWorldProgress(): Promise<void> {
    for (let worldId = 1; worldId <= 5; worldId++) {
      const worldLevels = Object.keys(this.progress.completedLevels).filter(levelId =>
        levelId.startsWith(`world${worldId}_`)
      );

      let starsEarned = 0;
      let levelsCompleted = 0;

      worldLevels.forEach(levelId => {
        const levelProgress = this.progress.completedLevels[levelId];
        if (levelProgress.completed) {
          levelsCompleted++;
          starsEarned += levelProgress.stars;
        }
      });

      // Check if world is unlocked
      let unlocked = worldId === 1; // World 1 always unlocked
      if (worldId > 1) {
        // Check if previous world's boss (level 10) is completed
        const previousBossId = `world${worldId - 1}_level10`;
        unlocked = this.progress.completedLevels[previousBossId]?.completed || false;
      }

      this.progress.worldProgress[worldId] = {
        starsEarned,
        levelsCompleted,
        unlocked
      };
    }
  }

  /**
   * Update total stars count
   */
  private updateTotalStars(): void {
    this.progress.totalStars = Object.values(this.progress.completedLevels).reduce(
      (total, levelProgress) => total + levelProgress.stars,
      0
    );
  }

  /**
   * Update current world/level position
   */
  private updateCurrentPosition(completedLevelId: string): void {
    // Extract world and level from ID (e.g., "world1_level5")
    const match = completedLevelId.match(/world(\d+)_level(\d+)/);
    if (!match) return;

    const worldId = parseInt(match[1], 10);
    const levelNumber = parseInt(match[2], 10);

    // If this is the last level of a world, move to next world
    if (levelNumber === 10 && worldId < 5) {
      this.progress.currentWorld = worldId + 1;
      this.progress.currentLevel = 1;
    } else if (levelNumber < 10) {
      // Move to next level in same world
      this.progress.currentWorld = worldId;
      this.progress.currentLevel = levelNumber + 1;
    }
    // If world 5 level 10, stay at that position (campaign complete)
  }

  /**
   * Save progress to AsyncStorage
   */
  private async saveProgress(): Promise<void> {
    try {
      const jsonData = JSON.stringify(this.progress);
      await AsyncStorage.setItem(CAMPAIGN_PROGRESS_KEY, jsonData);
    } catch (error) {
      console.error('Failed to save campaign progress:', error);
      throw error;
    }
  }

  /**
   * Load progress from AsyncStorage
   */
  private async loadProgress(): Promise<void> {
    try {
      const jsonData = await AsyncStorage.getItem(CAMPAIGN_PROGRESS_KEY);

      if (jsonData) {
        const loadedData = JSON.parse(jsonData);

        // Merge with default to handle version updates
        this.progress = {
          ...DEFAULT_PROGRESS,
          ...loadedData,
          worldProgress: {
            ...DEFAULT_PROGRESS.worldProgress,
            ...loadedData.worldProgress
          }
        };

        // Recalculate in case data is outdated
        await this.recalculateWorldProgress();
        this.updateTotalStars();
      } else {
        // No saved data, use default
        this.progress = { ...DEFAULT_PROGRESS };
      }
    } catch (error) {
      console.error('Failed to load campaign progress:', error);
      // Use default progress on error
      this.progress = { ...DEFAULT_PROGRESS };
    }
  }

  /**
   * Reset all progress
   */
  async reset(): Promise<void> {
    this.progress = {
      ...DEFAULT_PROGRESS,
      createdAt: Date.now(),
      lastPlayed: Date.now()
    };
    await this.saveProgress();
  }

  /**
   * Get completion statistics
   */
  getStatistics(): {
    totalLevelsCompleted: number;
    totalStars: number;
    worldsCompleted: number;
    completionPercentage: number;
    averageStarsPerLevel: number;
  } {
    const totalLevelsCompleted = Object.values(this.progress.completedLevels).filter(
      lp => lp.completed
    ).length;

    const worldsCompleted = Object.values(this.progress.worldProgress).filter(
      wp => wp.levelsCompleted === 10
    ).length;

    const completionPercentage = Math.round((totalLevelsCompleted / 50) * 100);

    const averageStarsPerLevel = totalLevelsCompleted > 0
      ? this.progress.totalStars / totalLevelsCompleted
      : 0;

    return {
      totalLevelsCompleted,
      totalStars: this.progress.totalStars,
      worldsCompleted,
      completionPercentage,
      averageStarsPerLevel: Math.round(averageStarsPerLevel * 100) / 100
    };
  }

  /**
   * Export progress as JSON (for backup/sharing)
   */
  exportProgress(): string {
    return JSON.stringify(this.progress, null, 2);
  }

  /**
   * Import progress from JSON (for restore)
   */
  async importProgress(jsonData: string): Promise<void> {
    try {
      const importedData = JSON.parse(jsonData);

      // Validate structure
      if (!importedData.completedLevels || !importedData.worldProgress) {
        throw new Error('Invalid progress data structure');
      }

      this.progress = {
        ...DEFAULT_PROGRESS,
        ...importedData,
        lastPlayed: Date.now()
      };

      await this.recalculateWorldProgress();
      this.updateTotalStars();
      await this.saveProgress();
    } catch (error) {
      console.error('Failed to import progress:', error);
      throw error;
    }
  }

  /**
   * Get recent completions (last N levels completed)
   */
  getRecentCompletions(count: number = 5): Array<{
    levelId: string;
    completedAt: number;
    stars: StarRating;
    time: number;
  }> {
    return Object.entries(this.progress.completedLevels)
      .filter(([_, progress]) => progress.completed)
      .map(([levelId, progress]) => ({
        levelId,
        completedAt: progress.completedAt,
        stars: progress.stars,
        time: progress.bestTime
      }))
      .sort((a, b) => b.completedAt - a.completedAt)
      .slice(0, count);
  }

  /**
   * Get levels that need improvement (completed but not 3 stars)
   */
  getLevelsNeedingImprovement(): Array<{
    levelId: string;
    currentStars: StarRating;
    bestTime: number;
  }> {
    return Object.entries(this.progress.completedLevels)
      .filter(([_, progress]) => progress.completed && progress.stars < StarRating.GOLD)
      .map(([levelId, progress]) => ({
        levelId,
        currentStars: progress.stars,
        bestTime: progress.bestTime
      }));
  }

  /**
   * Check if a milestone is reached
   */
  checkMilestone(milestone: 'world1' | 'world2' | 'world3' | 'world4' | 'world5' | 'all_gold'): boolean {
    switch (milestone) {
      case 'world1':
        return this.progress.worldProgress[1]?.levelsCompleted === 10;
      case 'world2':
        return this.progress.worldProgress[2]?.levelsCompleted === 10;
      case 'world3':
        return this.progress.worldProgress[3]?.levelsCompleted === 10;
      case 'world4':
        return this.progress.worldProgress[4]?.levelsCompleted === 10;
      case 'world5':
        return this.progress.worldProgress[5]?.levelsCompleted === 10;
      case 'all_gold':
        return this.progress.totalStars === 150;
      default:
        return false;
    }
  }
}
