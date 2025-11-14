/**
 * Campaign Manager
 *
 * Core campaign mode logic for Maze Legends.
 * Manages progression through 50 levels across 5 worlds.
 */

import {
  CAMPAIGN_LEVELS,
  CampaignLevel,
  getLevelById,
  getLevelByNumber,
  getLevelsForWorld,
  getBossLevelForWorld,
  isLevelUnlocked as checkLevelUnlocked,
  isWorldUnlocked as checkWorldUnlocked,
  WORLD_THEMES,
  WorldTheme
} from './LevelConfig';
import { ProgressTracker, CampaignProgress, LevelProgress } from './ProgressTracker';
import { getProfileManager } from '../progression/ProfileManager';

/**
 * Star rating enum
 */
export enum StarRating {
  NONE = 0,
  BRONZE = 1,
  SILVER = 2,
  GOLD = 3
}

/**
 * Level completion result
 */
export interface LevelCompletionResult {
  levelId: string;
  completed: boolean;
  stars: StarRating;
  time: number;
  isNewBest: boolean;
  previousStars: StarRating;
  xpEarned: number;
  bonusXP: number;
  unlockedItems: string[];
  nextLevelUnlocked?: string;
  worldUnlocked?: number;
}

/**
 * Campaign statistics
 */
export interface CampaignStats {
  totalLevels: number;
  completedLevels: number;
  totalStars: number;
  maxStars: number;
  completionPercentage: number;
  worldProgress: Array<{
    worldId: number;
    levelsCompleted: number;
    totalLevels: number;
    starsEarned: number;
    maxStars: number;
    unlocked: boolean;
  }>;
  currentWorld: number;
  currentLevel: number;
}

/**
 * Campaign Manager Class
 */
export class CampaignManager {
  private progressTracker: ProgressTracker;
  private initialized: boolean = false;

  constructor() {
    this.progressTracker = new ProgressTracker();
  }

  /**
   * Initialize the campaign manager
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    await this.progressTracker.initialize();
    this.initialized = true;
  }

  /**
   * Get campaign progress
   */
  getProgress(): CampaignProgress {
    return this.progressTracker.getProgress();
  }

  /**
   * Get level progress
   */
  getLevelProgress(levelId: string): LevelProgress | null {
    return this.progressTracker.getLevelProgress(levelId);
  }

  /**
   * Check if level is unlocked
   */
  isLevelUnlocked(levelId: string): boolean {
    const progress = this.progressTracker.getProgress();
    const completedLevels = Object.keys(progress.completedLevels).filter(
      id => progress.completedLevels[id].completed
    );
    return checkLevelUnlocked(levelId, completedLevels);
  }

  /**
   * Check if world is unlocked
   */
  isWorldUnlocked(worldId: number): boolean {
    const progress = this.progressTracker.getProgress();
    const completedLevels = Object.keys(progress.completedLevels).filter(
      id => progress.completedLevels[id].completed
    );
    return checkWorldUnlocked(worldId, completedLevels);
  }

  /**
   * Calculate star rating based on completion time
   */
  calculateStars(level: CampaignLevel, completionTime: number): StarRating {
    const { gold, silver, bronze } = level.starThresholds;

    if (completionTime <= gold) {
      return StarRating.GOLD;
    } else if (completionTime <= silver) {
      return StarRating.SILVER;
    } else if (completionTime <= bronze) {
      return StarRating.BRONZE;
    }

    // If over bronze threshold, still give 1 star for completion
    return StarRating.BRONZE;
  }

  /**
   * Complete a campaign level
   */
  async completeLevel(
    levelId: string,
    completionTime: number,
    specialConditionsMet: {
      perfectRun?: boolean;
      noCreatureHits?: boolean;
    } = {}
  ): Promise<LevelCompletionResult> {
    const level = getLevelById(levelId);
    if (!level) {
      throw new Error(`Level not found: ${levelId}`);
    }

    // Check if level is unlocked
    if (!this.isLevelUnlocked(levelId)) {
      throw new Error(`Level not unlocked: ${levelId}`);
    }

    // Check special requirements
    if (level.perfectRunRequired && !specialConditionsMet.perfectRun) {
      throw new Error('Perfect run required for this level');
    }

    if (level.noCreatureHitsRequired && !specialConditionsMet.noCreatureHits) {
      throw new Error('No creature hits required for this level');
    }

    // Calculate stars
    const stars = this.calculateStars(level, completionTime);

    // Get previous progress
    const previousProgress = this.getLevelProgress(levelId);
    const previousStars = previousProgress?.stars || StarRating.NONE;
    const isNewBest = !previousProgress || completionTime < previousProgress.bestTime;

    // Update progress
    await this.progressTracker.updateLevelProgress(levelId, {
      completed: true,
      stars,
      bestTime: isNewBest ? completionTime : previousProgress?.bestTime || completionTime,
      attempts: (previousProgress?.attempts || 0) + 1,
      completedAt: Date.now()
    });

    // Calculate XP
    let xpEarned = level.xpReward;
    let bonusXP = 0;

    // Bonus XP for special conditions
    if (level.bonusXP) {
      if (specialConditionsMet.perfectRun || specialConditionsMet.noCreatureHits) {
        bonusXP += level.bonusXP;
      }
    }

    // Award XP
    const profileManager = getProfileManager();
    await profileManager.addXP(xpEarned + bonusXP, 'campaign_complete');

    // Check for unlocks
    const unlockedItems = level.unlocksOnComplete || [];

    // Check if next level unlocked
    let nextLevelUnlocked: string | undefined;
    const nextLevel = getLevelByNumber(level.absoluteLevel + 1);
    if (nextLevel && this.isLevelUnlocked(nextLevel.id)) {
      nextLevelUnlocked = nextLevel.id;
    }

    // Check if world unlocked
    let worldUnlocked: number | undefined;
    if (level.isBoss) {
      const nextWorldId = level.worldId + 1;
      if (nextWorldId <= 5 && this.isWorldUnlocked(nextWorldId)) {
        worldUnlocked = nextWorldId;
      }
    }

    return {
      levelId,
      completed: true,
      stars,
      time: completionTime,
      isNewBest,
      previousStars,
      xpEarned,
      bonusXP,
      unlockedItems,
      nextLevelUnlocked,
      worldUnlocked
    };
  }

  /**
   * Get campaign statistics
   */
  getCampaignStats(): CampaignStats {
    const progress = this.progressTracker.getProgress();
    const completedCount = Object.values(progress.completedLevels).filter(
      lp => lp.completed
    ).length;
    const totalStars = Object.values(progress.completedLevels).reduce(
      (sum, lp) => sum + lp.stars,
      0
    );

    // Calculate world progress
    const worldProgress = WORLD_THEMES.map(theme => {
      const worldLevels = getLevelsForWorld(theme.id);
      const completedLevels = worldLevels.filter(
        level => progress.completedLevels[level.id]?.completed
      ).length;
      const starsEarned = worldLevels.reduce(
        (sum, level) => sum + (progress.completedLevels[level.id]?.stars || 0),
        0
      );
      const unlocked = this.isWorldUnlocked(theme.id);

      return {
        worldId: theme.id,
        levelsCompleted: completedLevels,
        totalLevels: worldLevels.length,
        starsEarned,
        maxStars: worldLevels.length * 3,
        unlocked
      };
    });

    return {
      totalLevels: CAMPAIGN_LEVELS.length,
      completedLevels: completedCount,
      totalStars,
      maxStars: CAMPAIGN_LEVELS.length * 3,
      completionPercentage: Math.round((completedCount / CAMPAIGN_LEVELS.length) * 100),
      worldProgress,
      currentWorld: progress.currentWorld,
      currentLevel: progress.currentLevel
    };
  }

  /**
   * Get next available level to play
   */
  getNextLevel(): CampaignLevel | null {
    const progress = this.progressTracker.getProgress();

    // Find first uncompleted level
    for (const level of CAMPAIGN_LEVELS) {
      if (!progress.completedLevels[level.id]?.completed) {
        // Check if unlocked
        if (this.isLevelUnlocked(level.id)) {
          return level;
        }
      }
    }

    // All levels completed
    return null;
  }

  /**
   * Get recommended level (first uncompleted or first with less than 3 stars)
   */
  getRecommendedLevel(): CampaignLevel | null {
    const progress = this.progressTracker.getProgress();

    // First, look for uncompleted levels
    for (const level of CAMPAIGN_LEVELS) {
      if (!progress.completedLevels[level.id]?.completed) {
        if (this.isLevelUnlocked(level.id)) {
          return level;
        }
      }
    }

    // Then, look for levels with less than 3 stars
    for (const level of CAMPAIGN_LEVELS) {
      const levelProgress = progress.completedLevels[level.id];
      if (levelProgress && levelProgress.stars < StarRating.GOLD) {
        return level;
      }
    }

    // All levels completed with 3 stars
    return null;
  }

  /**
   * Get levels for a specific world with progress
   */
  getWorldLevels(worldId: number): Array<{
    level: CampaignLevel;
    progress: LevelProgress | null;
    unlocked: boolean;
  }> {
    const levels = getLevelsForWorld(worldId);
    return levels.map(level => ({
      level,
      progress: this.getLevelProgress(level.id),
      unlocked: this.isLevelUnlocked(level.id)
    }));
  }

  /**
   * Get boss level for a world with progress
   */
  getBossLevel(worldId: number): {
    level: CampaignLevel;
    progress: LevelProgress | null;
    unlocked: boolean;
  } | null {
    const bossLevel = getBossLevelForWorld(worldId);
    if (!bossLevel) return null;

    return {
      level: bossLevel,
      progress: this.getLevelProgress(bossLevel.id),
      unlocked: this.isLevelUnlocked(bossLevel.id)
    };
  }

  /**
   * Retry a level (increment attempts)
   */
  async retryLevel(levelId: string): Promise<void> {
    const level = getLevelById(levelId);
    if (!level) {
      throw new Error(`Level not found: ${levelId}`);
    }

    if (!this.isLevelUnlocked(levelId)) {
      throw new Error(`Level not unlocked: ${levelId}`);
    }

    const progress = this.getLevelProgress(levelId);
    if (progress) {
      await this.progressTracker.updateLevelProgress(levelId, {
        ...progress,
        attempts: progress.attempts + 1
      });
    }
  }

  /**
   * Reset campaign progress (for testing or new game)
   */
  async resetProgress(): Promise<void> {
    await this.progressTracker.reset();
  }

  /**
   * Get world theme
   */
  getWorldTheme(worldId: number): WorldTheme | undefined {
    return WORLD_THEMES.find(theme => theme.id === worldId);
  }

  /**
   * Get all world themes
   */
  getAllWorldThemes(): WorldTheme[] {
    return WORLD_THEMES;
  }

  /**
   * Check if campaign is complete (all levels with 3 stars)
   */
  isCampaignComplete(): boolean {
    const progress = this.progressTracker.getProgress();
    return CAMPAIGN_LEVELS.every(
      level => progress.completedLevels[level.id]?.stars === StarRating.GOLD
    );
  }

  /**
   * Get completion percentage for a world
   */
  getWorldCompletionPercentage(worldId: number): number {
    const levels = getLevelsForWorld(worldId);
    const progress = this.progressTracker.getProgress();

    const completedCount = levels.filter(
      level => progress.completedLevels[level.id]?.completed
    ).length;

    return Math.round((completedCount / levels.length) * 100);
  }

  /**
   * Get star count for a world
   */
  getWorldStars(worldId: number): { earned: number; max: number } {
    const levels = getLevelsForWorld(worldId);
    const progress = this.progressTracker.getProgress();

    const earned = levels.reduce(
      (sum, level) => sum + (progress.completedLevels[level.id]?.stars || 0),
      0
    );

    return {
      earned,
      max: levels.length * 3
    };
  }

  /**
   * Get achievements/milestones
   */
  getAchievements(): Array<{
    id: string;
    name: string;
    description: string;
    unlocked: boolean;
    progress?: number;
  }> {
    const stats = this.getCampaignStats();
    const progress = this.progressTracker.getProgress();

    const achievements = [
      {
        id: 'first_win',
        name: 'First Victory',
        description: 'Complete your first campaign level',
        unlocked: stats.completedLevels >= 1
      },
      {
        id: 'world1_complete',
        name: 'Training Complete',
        description: 'Complete all levels in World 1',
        unlocked: stats.worldProgress[0].levelsCompleted === 10
      },
      {
        id: 'world2_complete',
        name: 'Forest Master',
        description: 'Complete all levels in World 2',
        unlocked: stats.worldProgress[1]?.levelsCompleted === 10
      },
      {
        id: 'world3_complete',
        name: 'Crystal Expert',
        description: 'Complete all levels in World 3',
        unlocked: stats.worldProgress[2]?.levelsCompleted === 10
      },
      {
        id: 'world4_complete',
        name: 'Sky Champion',
        description: 'Complete all levels in World 4',
        unlocked: stats.worldProgress[3]?.levelsCompleted === 10
      },
      {
        id: 'world5_complete',
        name: 'Living Legend',
        description: 'Complete all levels in World 5',
        unlocked: stats.worldProgress[4]?.levelsCompleted === 10
      },
      {
        id: '50_stars',
        name: 'Star Collector',
        description: 'Earn 50 stars',
        unlocked: stats.totalStars >= 50,
        progress: stats.totalStars
      },
      {
        id: '100_stars',
        name: 'Star Master',
        description: 'Earn 100 stars',
        unlocked: stats.totalStars >= 100,
        progress: stats.totalStars
      },
      {
        id: '150_stars',
        name: 'Perfect Campaign',
        description: 'Earn all 150 stars',
        unlocked: stats.totalStars === 150
      },
      {
        id: 'all_bosses',
        name: 'Boss Hunter',
        description: 'Defeat all 5 boss levels',
        unlocked: [10, 20, 30, 40, 50].every(
          num => progress.completedLevels[`world${Math.ceil(num / 10)}_level10`]?.completed
        )
      },
      {
        id: 'speedrunner',
        name: 'Speedrunner',
        description: 'Get gold stars on 10 levels',
        unlocked: Object.values(progress.completedLevels).filter(
          lp => lp.stars === StarRating.GOLD
        ).length >= 10
      },
      {
        id: 'perfectionist',
        name: 'Perfectionist',
        description: 'Get gold stars on all levels',
        unlocked: this.isCampaignComplete()
      }
    ];

    return achievements;
  }

  /**
   * Get leaderboard data (personal bests)
   */
  getPersonalBests(): Array<{
    levelId: string;
    levelName: string;
    bestTime: number;
    stars: StarRating;
  }> {
    const progress = this.progressTracker.getProgress();

    return CAMPAIGN_LEVELS.map(level => {
      const levelProgress = progress.completedLevels[level.id];
      return {
        levelId: level.id,
        levelName: level.name,
        bestTime: levelProgress?.bestTime || 0,
        stars: levelProgress?.stars || StarRating.NONE
      };
    }).filter(entry => entry.bestTime > 0);
  }
}

/**
 * Singleton instance
 */
let instance: CampaignManager | null = null;

/**
 * Get singleton campaign manager instance
 */
export function getCampaignManager(): CampaignManager {
  if (!instance) {
    instance = new CampaignManager();
  }
  return instance;
}

/**
 * Reset singleton (for testing)
 */
export function resetCampaignManagerInstance(): void {
  instance = null;
}
