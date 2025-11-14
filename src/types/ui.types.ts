/**
 * UI Component Type Definitions
 * Shared types for UI components across Maze Legends
 *
 * This file contains type definitions for UI-related data structures
 * to eliminate 'any' type usage and improve type safety.
 */

/**
 * Daily Challenge data structure
 */
export interface DailyChallenge {
  /** ISO date string of when the challenge was created */
  date: string;

  /** Challenge configuration */
  challenge: {
    /** Challenge name/description */
    name: string;
    /** Difficulty level */
    difficulty: 'easy' | 'medium' | 'hard';
    /** XP reward for completion */
    reward: number;
    /** Maze size for the challenge */
    mazeSize?: number;
    /** Time limit in seconds (optional) */
    timeLimit?: number;
  };

  /** Whether the challenge has been completed */
  completed: boolean;

  /** Timestamp when completed (optional) */
  completedAt?: number;
}

/**
 * Achievement data structure
 */
export interface Achievement {
  /** Unique achievement identifier */
  id: string;

  /** Display name */
  name: string;

  /** Achievement description */
  description: string;

  /** Whether the achievement has been unlocked */
  unlocked: boolean;

  /** Timestamp when unlocked (optional) */
  unlockedAt?: number;

  /** Emoji or icon identifier */
  icon: string;

  /** Achievement category */
  category: 'gameplay' | 'progression' | 'social' | 'special';

  /** Achievement rarity */
  rarity: 'common' | 'rare' | 'epic' | 'legendary';

  /** Optional progress tracking */
  progress?: {
    current: number;
    target: number;
  };
}

/**
 * XP Reward event
 */
export interface XPReward {
  /** Amount of XP awarded */
  amount: number;

  /** Source of the XP reward */
  source:
    | 'game_win'
    | 'achievement'
    | 'daily_challenge'
    | 'time_trial'
    | 'campaign'
    | 'ai_win'
    | 'perfect_run'
    | 'speedrun';

  /** Timestamp of the reward */
  timestamp: number;

  /** Optional bonus multiplier applied */
  bonusMultiplier?: number;

  /** Optional metadata */
  metadata?: {
    difficulty?: string;
    timeSeconds?: number;
    stars?: number;
  };
}

/**
 * Player statistics summary
 */
export interface StatsSummary {
  /** Total games played */
  totalGames: number;

  /** Total wins */
  wins: number;

  /** Total losses */
  losses: number;

  /** Win rate (0-1) */
  winRate: number;

  /** Total XP earned */
  totalXP: number;

  /** Current win streak */
  currentStreak: number;

  /** Longest win streak ever */
  longestStreak: number;

  /** Recent XP rewards (last 10) */
  recentXP: XPReward[];

  /** Best times by maze size */
  bestTimes: {
    size10: number | null;
    size15: number | null;
    size20: number | null;
    size25: number | null;
    size30: number | null;
  };

  /** Additional statistics */
  totalPlayTime?: number;
  perfectRuns?: number;
  creatureCollisions?: number;
  itemsCollected?: number;
  keysCollected?: number;
}

/**
 * Game mode configuration
 */
export interface GameModeConfig {
  /** Game mode type */
  mode: 'multiplayer' | 'single_player' | 'campaign' | 'time_trial';

  /** Difficulty level */
  difficulty: 'easy' | 'medium' | 'hard';

  /** Player emojis */
  player1Emoji: string;
  player2Emoji?: string;

  /** AI difficulty (for single player) */
  aiDifficulty?: 'easy' | 'medium' | 'hard' | 'expert' | 'adaptive';

  /** Campaign level ID (for campaign mode) */
  campaignLevel?: number;

  /** Time trial maze size (for time trial mode) */
  timeTrialSize?: number;

  /** Daily challenge ID (for daily challenges) */
  challengeId?: string;
}

/**
 * Leaderboard entry
 */
export interface LeaderboardEntry {
  /** Player name or emoji */
  playerName: string;

  /** Player emoji */
  playerEmoji: string;

  /** Time in seconds */
  timeSeconds: number;

  /** Rank position */
  rank: number;

  /** Whether this is the current player */
  isCurrentPlayer?: boolean;

  /** Timestamp of the record */
  timestamp: number;
}

/**
 * Settings configuration
 */
export interface AppSettings {
  /** Sound effects enabled */
  soundEnabled: boolean;

  /** Music enabled */
  musicEnabled: boolean;

  /** Music volume (0-1) */
  musicVolume: number;

  /** Sound effects volume (0-1) */
  soundVolume: number;

  /** Haptic feedback enabled */
  hapticsEnabled: boolean;

  /** Show tutorial on first launch */
  showTutorial: boolean;

  /** Selected theme */
  selectedTheme: string;

  /** Selected trail effect */
  selectedTrail: string;

  /** Selected sound pack */
  selectedSoundPack: string;
}

/**
 * Party Mode room information
 */
export interface PartyRoomInfo {
  /** Room code */
  roomCode: string;

  /** Host player name */
  hostName: string;

  /** Number of players in room */
  playerCount: number;

  /** Maximum players allowed */
  maxPlayers: number;

  /** Room status */
  status: 'waiting' | 'starting' | 'playing' | 'finished';

  /** Players in room */
  players: Array<{
    id: string;
    name: string;
    emoji: string;
    ready: boolean;
  }>;
}
