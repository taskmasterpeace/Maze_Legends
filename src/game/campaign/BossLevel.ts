/**
 * Boss Level System
 *
 * Special mechanics and features for boss levels (10, 20, 30, 40, 50).
 * Boss levels have multiple AI opponents and enhanced challenges.
 */

import { CampaignLevel } from './LevelConfig';
import { AIDifficultyLevel } from '../ai/AIDifficulty';

/**
 * Boss level configuration
 */
export interface BossLevelConfig {
  levelId: string;
  bossName: string;
  bossEmoji: string;
  bossDescription: string;

  // AI configuration
  aiOpponents: Array<{
    name: string;
    emoji: string;
    difficulty: AIDifficultyLevel;
    personality?: string;
  }>;

  // Special mechanics
  specialMechanics?: BossSpecialMechanics;

  // Rewards
  victoryMessage: string;
  unlockMessage?: string;
}

/**
 * Special boss mechanics
 */
export interface BossSpecialMechanics {
  // Enhanced creature spawning
  extraCreatures?: number;
  eliteCreatures?: boolean;

  // Environmental hazards
  movingWalls?: boolean;
  fogOfWar?: boolean;

  // Time pressure
  countdownTimer?: number;
  intermittentDarkness?: boolean;

  // Special conditions
  mustCollectAllKeys?: boolean;
  surviveMechanic?: boolean; // Must survive X seconds before goal unlocks
}

/**
 * Boss battle state
 */
export interface BossBattleState {
  phase: 'intro' | 'battle' | 'victory' | 'defeat';
  startTime: number;
  elapsedTime: number;
  defeatedOpponents: string[]; // AI IDs that reached goal but player is still racing
  playerPosition: number; // 1st, 2nd, 3rd, etc.
}

/**
 * All boss level configurations
 */
export const BOSS_LEVELS: Record<string, BossLevelConfig> = {
  'world1_level10': {
    levelId: 'world1_level10',
    bossName: 'Forest Guardian',
    bossEmoji: '🌳',
    bossDescription: 'The ancient protector of the training grounds',
    aiOpponents: [
      {
        name: 'Forest Spirit Alpha',
        emoji: '🦊',
        difficulty: AIDifficultyLevel.MEDIUM,
        personality: 'aggressive'
      },
      {
        name: 'Forest Spirit Beta',
        emoji: '🐻',
        difficulty: AIDifficultyLevel.MEDIUM,
        personality: 'balanced'
      },
      {
        name: 'Forest Spirit Gamma',
        emoji: '🦌',
        difficulty: AIDifficultyLevel.MEDIUM,
        personality: 'cautious'
      }
    ],
    specialMechanics: {
      extraCreatures: 1,
      mustCollectAllKeys: false
    },
    victoryMessage: 'Congratulations! You have proven yourself worthy and defeated the Forest Guardian!',
    unlockMessage: 'The Enchanted Forest awaits...'
  },

  'world2_level10': {
    levelId: 'world2_level10',
    bossName: 'Enchanted Guardian',
    bossEmoji: '🧙',
    bossDescription: 'The mystical keeper of the enchanted forest',
    aiOpponents: [
      {
        name: 'Mystic Mage',
        emoji: '🧙',
        difficulty: AIDifficultyLevel.HARD,
        personality: 'aggressive'
      },
      {
        name: 'Shadow Sprite',
        emoji: '👻',
        difficulty: AIDifficultyLevel.HARD,
        personality: 'tactical'
      },
      {
        name: 'Forest Elemental',
        emoji: '🌲',
        difficulty: AIDifficultyLevel.HARD,
        personality: 'balanced'
      },
      {
        name: 'Wind Spirit',
        emoji: '💨',
        difficulty: AIDifficultyLevel.HARD,
        personality: 'fast'
      }
    ],
    specialMechanics: {
      extraCreatures: 2,
      eliteCreatures: true,
      fogOfWar: true
    },
    victoryMessage: 'Amazing! The Enchanted Guardian bows before your skill!',
    unlockMessage: 'Descend into the Crystal Caverns...'
  },

  'world3_level10': {
    levelId: 'world3_level10',
    bossName: 'Crystal Overlord',
    bossEmoji: '💎',
    bossDescription: 'The supreme ruler of the underground realm',
    aiOpponents: [
      {
        name: 'Crystal Sentinel',
        emoji: '💎',
        difficulty: AIDifficultyLevel.EXPERT,
        personality: 'aggressive'
      },
      {
        name: 'Gem Wraith',
        emoji: '👾',
        difficulty: AIDifficultyLevel.EXPERT,
        personality: 'tactical'
      },
      {
        name: 'Shadow Stalker',
        emoji: '🦇',
        difficulty: AIDifficultyLevel.EXPERT,
        personality: 'ambush'
      },
      {
        name: 'Crystal Golem',
        emoji: '🗿',
        difficulty: AIDifficultyLevel.EXPERT,
        personality: 'defensive'
      },
      {
        name: 'Elite Guardian',
        emoji: '⚔️',
        difficulty: AIDifficultyLevel.EXPERT,
        personality: 'balanced'
      }
    ],
    specialMechanics: {
      extraCreatures: 3,
      eliteCreatures: true,
      intermittentDarkness: true,
      mustCollectAllKeys: true
    },
    victoryMessage: 'Incredible! You have conquered the Crystal Overlord!',
    unlockMessage: 'Ascend to the Sky Palace...'
  },

  'world4_level10': {
    levelId: 'world4_level10',
    bossName: 'Sky Emperor',
    bossEmoji: '👑',
    bossDescription: 'The legendary ruler of the clouds',
    aiOpponents: [
      {
        name: 'Imperial Guard',
        emoji: '🛡️',
        difficulty: AIDifficultyLevel.EXPERT,
        personality: 'defensive'
      },
      {
        name: 'Sky Assassin',
        emoji: '🗡️',
        difficulty: AIDifficultyLevel.EXPERT,
        personality: 'aggressive'
      },
      {
        name: 'Cloud Sage',
        emoji: '🧙',
        difficulty: AIDifficultyLevel.EXPERT,
        personality: 'tactical'
      },
      {
        name: 'Thunder Knight',
        emoji: '⚡',
        difficulty: AIDifficultyLevel.EXPERT,
        personality: 'fast'
      },
      {
        name: 'Emperor\'s Champion',
        emoji: '⭐',
        difficulty: AIDifficultyLevel.EXPERT,
        personality: 'perfect'
      }
    ],
    specialMechanics: {
      extraCreatures: 4,
      eliteCreatures: true,
      movingWalls: false,
      countdownTimer: 300,
      intermittentDarkness: true
    },
    victoryMessage: 'Legendary! The Sky Emperor acknowledges your supremacy!',
    unlockMessage: 'Face the Legend\'s Trial...'
  },

  'world5_level10': {
    levelId: 'world5_level10',
    bossName: 'The Maze Legend',
    bossEmoji: '⭐',
    bossDescription: 'The ultimate test - can you become the Maze Legend?',
    aiOpponents: [
      {
        name: 'Grandmaster Alpha',
        emoji: '👑',
        difficulty: AIDifficultyLevel.EXPERT,
        personality: 'perfect'
      },
      {
        name: 'Grandmaster Beta',
        emoji: '🏆',
        difficulty: AIDifficultyLevel.EXPERT,
        personality: 'perfect'
      },
      {
        name: 'Grandmaster Gamma',
        emoji: '💫',
        difficulty: AIDifficultyLevel.EXPERT,
        personality: 'perfect'
      },
      {
        name: 'Grandmaster Delta',
        emoji: '🎖️',
        difficulty: AIDifficultyLevel.EXPERT,
        personality: 'perfect'
      },
      {
        name: 'The Legend',
        emoji: '⭐',
        difficulty: AIDifficultyLevel.EXPERT,
        personality: 'ultimate'
      }
    ],
    specialMechanics: {
      extraCreatures: 5,
      eliteCreatures: true,
      movingWalls: false,
      fogOfWar: true,
      intermittentDarkness: true,
      mustCollectAllKeys: true,
      countdownTimer: 360
    },
    victoryMessage: 'ULTIMATE VICTORY! You are now a TRUE MAZE LEGEND!',
    unlockMessage: 'You have achieved the impossible. Master of all mazes!'
  }
};

/**
 * Boss Level Manager Class
 */
export class BossLevelManager {
  private currentBoss: BossLevelConfig | null = null;
  private battleState: BossBattleState | null = null;

  /**
   * Initialize boss battle
   */
  initializeBossBattle(level: CampaignLevel): BossLevelConfig | null {
    if (!level.isBoss) return null;

    const bossConfig = BOSS_LEVELS[level.id];
    if (!bossConfig) return null;

    this.currentBoss = bossConfig;
    this.battleState = {
      phase: 'intro',
      startTime: Date.now(),
      elapsedTime: 0,
      defeatedOpponents: [],
      playerPosition: 1
    };

    return bossConfig;
  }

  /**
   * Start boss battle (after intro)
   */
  startBattle(): void {
    if (!this.battleState) return;

    this.battleState.phase = 'battle';
    this.battleState.startTime = Date.now();
  }

  /**
   * Update battle state
   */
  updateBattle(deltaTime: number): void {
    if (!this.battleState || this.battleState.phase !== 'battle') return;

    this.battleState.elapsedTime += deltaTime;
  }

  /**
   * Record AI opponent reaching goal
   */
  recordOpponentFinish(opponentId: string): void {
    if (!this.battleState) return;

    if (!this.battleState.defeatedOpponents.includes(opponentId)) {
      this.battleState.defeatedOpponents.push(opponentId);
      this.battleState.playerPosition = this.battleState.defeatedOpponents.length + 1;
    }
  }

  /**
   * Record player victory
   */
  recordVictory(): void {
    if (!this.battleState) return;

    this.battleState.phase = 'victory';
  }

  /**
   * Record player defeat
   */
  recordDefeat(): void {
    if (!this.battleState) return;

    this.battleState.phase = 'defeat';
  }

  /**
   * Get current boss config
   */
  getCurrentBoss(): BossLevelConfig | null {
    return this.currentBoss;
  }

  /**
   * Get battle state
   */
  getBattleState(): BossBattleState | null {
    return this.battleState;
  }

  /**
   * Check if player won (finished before all AI)
   */
  isPlayerVictorious(): boolean {
    if (!this.currentBoss || !this.battleState) return false;

    // Player must finish before at least some AI opponents
    // For boss levels, we can allow up to 1-2 AI to finish first for harder difficulties
    const maxAllowedDefeats = this.currentBoss.levelId === 'world5_level10' ? 0 : 1;

    return this.battleState.defeatedOpponents.length <= maxAllowedDefeats;
  }

  /**
   * Get victory message
   */
  getVictoryMessage(): string {
    return this.currentBoss?.victoryMessage || 'Boss defeated!';
  }

  /**
   * Get unlock message
   */
  getUnlockMessage(): string | undefined {
    return this.currentBoss?.unlockMessage;
  }

  /**
   * Calculate bonus XP based on performance
   */
  calculateBonusXP(baseXP: number): number {
    if (!this.battleState) return 0;

    let bonusMultiplier = 1.0;

    // Bonus for finishing first
    if (this.battleState.playerPosition === 1) {
      bonusMultiplier += 0.5;
    }

    // Bonus for quick completion (under 2 minutes)
    if (this.battleState.elapsedTime < 120000) {
      bonusMultiplier += 0.25;
    }

    // Bonus for defeating all opponents
    if (this.currentBoss && this.battleState.defeatedOpponents.length === 0) {
      bonusMultiplier += 0.5;
    }

    return Math.round(baseXP * (bonusMultiplier - 1));
  }

  /**
   * Reset boss battle
   */
  reset(): void {
    this.currentBoss = null;
    this.battleState = null;
  }

  /**
   * Get special mechanics for current boss
   */
  getSpecialMechanics(): BossSpecialMechanics | undefined {
    return this.currentBoss?.specialMechanics;
  }

  /**
   * Check if special condition is met
   */
  checkSpecialCondition(condition: keyof BossSpecialMechanics): boolean {
    const mechanics = this.getSpecialMechanics();
    if (!mechanics) return false;

    return !!mechanics[condition];
  }
}

/**
 * Get boss configuration by level ID
 */
export function getBossConfig(levelId: string): BossLevelConfig | undefined {
  return BOSS_LEVELS[levelId];
}

/**
 * Check if level is a boss level
 */
export function isBossLevel(levelId: string): boolean {
  return levelId in BOSS_LEVELS;
}

/**
 * Get all boss level IDs
 */
export function getAllBossLevelIds(): string[] {
  return Object.keys(BOSS_LEVELS);
}

/**
 * Get boss intro text
 */
export function getBossIntroText(levelId: string): string {
  const boss = BOSS_LEVELS[levelId];
  if (!boss) return '';

  return `${boss.bossEmoji} ${boss.bossName}\n\n${boss.bossDescription}\n\nOpponents: ${boss.aiOpponents.length}`;
}

/**
 * Get boss difficulty rating (1-5 skulls)
 */
export function getBossDifficultyRating(levelId: string): number {
  const boss = BOSS_LEVELS[levelId];
  if (!boss) return 1;

  // Rating based on level ID
  if (levelId === 'world1_level10') return 2;
  if (levelId === 'world2_level10') return 3;
  if (levelId === 'world3_level10') return 4;
  if (levelId === 'world4_level10') return 4;
  if (levelId === 'world5_level10') return 5;

  return 3;
}
