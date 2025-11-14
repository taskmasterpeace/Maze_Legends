/**
 * Campaign Level Configuration
 *
 * Defines all 50 campaign levels across 5 worlds:
 * - World 1: Training Grounds (levels 1-10)
 * - World 2: Enchanted Forest (levels 11-20)
 * - World 3: Crystal Caverns (levels 21-30)
 * - World 4: Sky Palace (levels 31-40)
 * - World 5: Legend's Trial (levels 41-50)
 */

import { Difficulty } from '../types';
import { AIDifficultyLevel } from '../ai/AIDifficulty';
import { AdventurePreset } from '../config/AdventureConfig';

/**
 * Campaign level definition
 */
export interface CampaignLevel {
  id: string; // "world1_level1"
  worldId: number; // 1-5
  levelNumber: number; // 1-10 within world
  absoluteLevel: number; // 1-50 overall

  // Display
  name: string;
  description: string;

  // Maze configuration
  mazeSize: number; // 10-40
  difficulty: Difficulty;

  // AI configuration
  aiDifficulty: AIDifficultyLevel;
  aiCount: number; // 1 for normal, 3-5 for boss

  // Adventure Mode
  adventureMode: boolean;
  adventurePreset?: AdventurePreset;

  // Special constraints
  timeLimit?: number; // seconds (optional)
  perfectRunRequired?: boolean;
  noCreatureHitsRequired?: boolean;
  specificAIRequired?: AIDifficultyLevel;

  // Rewards
  xpReward: number; // Base XP
  bonusXP?: number; // Bonus for special objectives
  starThresholds: {
    gold: number; // Under X seconds = 3 stars
    silver: number; // Under Y seconds = 2 stars
    bronze: number; // Complete = 1 star
  };

  // Unlocks
  unlocksOnComplete?: string[]; // Item IDs, worlds, etc.

  // Boss level flag
  isBoss: boolean;
}

/**
 * World theme configuration
 */
export interface WorldTheme {
  id: number;
  name: string;
  theme: string;
  emoji: string;
  color: string;
  description: string;
  difficulty: string;
}

/**
 * World themes
 */
export const WORLD_THEMES: WorldTheme[] = [
  {
    id: 1,
    name: 'Training Grounds',
    theme: 'forest',
    emoji: '🌳',
    color: '#4CAF50',
    description: 'Master the basics and learn to navigate simple mazes',
    difficulty: 'Beginner'
  },
  {
    id: 2,
    name: 'Enchanted Forest',
    theme: 'enchanted',
    emoji: '🌲',
    color: '#9C27B0',
    description: 'Face mystical challenges with gates and creatures',
    difficulty: 'Intermediate'
  },
  {
    id: 3,
    name: 'Crystal Caverns',
    theme: 'crystal',
    emoji: '💎',
    color: '#00BCD4',
    description: 'Navigate treacherous underground passages',
    difficulty: 'Advanced'
  },
  {
    id: 4,
    name: 'Sky Palace',
    theme: 'sky',
    emoji: '☁️',
    color: '#03A9F4',
    description: 'Conquer the floating citadel in the clouds',
    difficulty: 'Expert'
  },
  {
    id: 5,
    name: "Legend's Trial",
    theme: 'legend',
    emoji: '⭐',
    color: '#FFC107',
    description: 'The ultimate test for true maze masters',
    difficulty: 'Master'
  }
];

/**
 * All 50 campaign levels
 */
export const CAMPAIGN_LEVELS: CampaignLevel[] = [
  // ============================================================
  // WORLD 1: TRAINING GROUNDS (Levels 1-10)
  // ============================================================

  {
    id: 'world1_level1',
    worldId: 1,
    levelNumber: 1,
    absoluteLevel: 1,
    name: 'First Steps',
    description: 'Welcome to Maze Legends! Learn the basics.',
    mazeSize: 10,
    difficulty: Difficulty.Easy,
    aiDifficulty: AIDifficultyLevel.EASY,
    aiCount: 1,
    adventureMode: false,
    xpReward: 100,
    starThresholds: { gold: 15, silver: 25, bronze: 40 },
    isBoss: false
  },

  {
    id: 'world1_level2',
    worldId: 1,
    levelNumber: 2,
    absoluteLevel: 2,
    name: 'Path Forward',
    description: 'Find the optimal route through the maze.',
    mazeSize: 12,
    difficulty: Difficulty.Easy,
    aiDifficulty: AIDifficultyLevel.EASY,
    aiCount: 1,
    adventureMode: false,
    xpReward: 125,
    starThresholds: { gold: 20, silver: 30, bronze: 45 },
    isBoss: false
  },

  {
    id: 'world1_level3',
    worldId: 1,
    levelNumber: 3,
    absoluteLevel: 3,
    name: 'Speed Trial',
    description: 'Complete the maze quickly to earn stars.',
    mazeSize: 14,
    difficulty: Difficulty.Easy,
    aiDifficulty: AIDifficultyLevel.EASY,
    aiCount: 1,
    adventureMode: false,
    timeLimit: 60,
    xpReward: 150,
    starThresholds: { gold: 25, silver: 35, bronze: 50 },
    isBoss: false
  },

  {
    id: 'world1_level4',
    worldId: 1,
    levelNumber: 4,
    absoluteLevel: 4,
    name: 'Creature Encounter',
    description: 'Your first adventure mode challenge.',
    mazeSize: 15,
    difficulty: Difficulty.Easy,
    aiDifficulty: AIDifficultyLevel.EASY,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.LITE,
    xpReward: 175,
    starThresholds: { gold: 30, silver: 45, bronze: 60 },
    isBoss: false
  },

  {
    id: 'world1_level5',
    worldId: 1,
    levelNumber: 5,
    absoluteLevel: 5,
    name: 'Medium Challenge',
    description: 'Face a slightly tougher opponent.',
    mazeSize: 16,
    difficulty: Difficulty.Medium,
    aiDifficulty: AIDifficultyLevel.MEDIUM,
    aiCount: 1,
    adventureMode: false,
    xpReward: 200,
    starThresholds: { gold: 30, silver: 45, bronze: 65 },
    isBoss: false
  },

  {
    id: 'world1_level6',
    worldId: 1,
    levelNumber: 6,
    absoluteLevel: 6,
    name: 'Gate Keeper',
    description: 'Collect keys and unlock gates.',
    mazeSize: 17,
    difficulty: Difficulty.Medium,
    aiDifficulty: AIDifficultyLevel.EASY,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.LITE,
    xpReward: 225,
    starThresholds: { gold: 35, silver: 50, bronze: 70 },
    isBoss: false
  },

  {
    id: 'world1_level7',
    worldId: 1,
    levelNumber: 7,
    absoluteLevel: 7,
    name: 'Perfect Run',
    description: 'Complete without hitting any creatures.',
    mazeSize: 18,
    difficulty: Difficulty.Medium,
    aiDifficulty: AIDifficultyLevel.MEDIUM,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.LITE,
    noCreatureHitsRequired: true,
    xpReward: 250,
    bonusXP: 100,
    starThresholds: { gold: 40, silver: 55, bronze: 75 },
    isBoss: false
  },

  {
    id: 'world1_level8',
    worldId: 1,
    levelNumber: 8,
    absoluteLevel: 8,
    name: 'Complex Paths',
    description: 'Navigate through intricate corridors.',
    mazeSize: 19,
    difficulty: Difficulty.Medium,
    aiDifficulty: AIDifficultyLevel.MEDIUM,
    aiCount: 1,
    adventureMode: false,
    xpReward: 275,
    starThresholds: { gold: 40, silver: 60, bronze: 80 },
    isBoss: false
  },

  {
    id: 'world1_level9',
    worldId: 1,
    levelNumber: 9,
    absoluteLevel: 9,
    name: 'Final Preparation',
    description: 'Prepare for the boss battle ahead.',
    mazeSize: 20,
    difficulty: Difficulty.Medium,
    aiDifficulty: AIDifficultyLevel.MEDIUM,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.STANDARD,
    xpReward: 300,
    starThresholds: { gold: 45, silver: 65, bronze: 85 },
    isBoss: false
  },

  {
    id: 'world1_level10',
    worldId: 1,
    levelNumber: 10,
    absoluteLevel: 10,
    name: 'Forest Guardian Boss',
    description: 'Defeat the guardian to unlock World 2!',
    mazeSize: 22,
    difficulty: Difficulty.Medium,
    aiDifficulty: AIDifficultyLevel.MEDIUM,
    aiCount: 3,
    adventureMode: true,
    adventurePreset: AdventurePreset.STANDARD,
    xpReward: 500,
    bonusXP: 200,
    starThresholds: { gold: 60, silver: 80, bronze: 110 },
    unlocksOnComplete: ['world2', 'trail_sparkle'],
    isBoss: true
  },

  // ============================================================
  // WORLD 2: ENCHANTED FOREST (Levels 11-20)
  // ============================================================

  {
    id: 'world2_level1',
    worldId: 2,
    levelNumber: 1,
    absoluteLevel: 11,
    name: 'Mystical Entry',
    description: 'Enter the enchanted forest realm.',
    mazeSize: 20,
    difficulty: Difficulty.Medium,
    aiDifficulty: AIDifficultyLevel.MEDIUM,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.STANDARD,
    xpReward: 350,
    starThresholds: { gold: 50, silver: 70, bronze: 95 },
    isBoss: false
  },

  {
    id: 'world2_level2',
    worldId: 2,
    levelNumber: 2,
    absoluteLevel: 12,
    name: 'Fog Demons',
    description: 'Watch out for fog demon creatures!',
    mazeSize: 21,
    difficulty: Difficulty.Medium,
    aiDifficulty: AIDifficultyLevel.MEDIUM,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.STANDARD,
    xpReward: 375,
    starThresholds: { gold: 55, silver: 75, bronze: 100 },
    isBoss: false
  },

  {
    id: 'world2_level3',
    worldId: 2,
    levelNumber: 3,
    absoluteLevel: 13,
    name: 'Hard Opponent',
    description: 'Face your first hard difficulty AI.',
    mazeSize: 22,
    difficulty: Difficulty.Hard,
    aiDifficulty: AIDifficultyLevel.HARD,
    aiCount: 1,
    adventureMode: false,
    xpReward: 400,
    starThresholds: { gold: 55, silver: 80, bronze: 105 },
    isBoss: false
  },

  {
    id: 'world2_level4',
    worldId: 2,
    levelNumber: 4,
    absoluteLevel: 14,
    name: 'Multiple Gates',
    description: 'Navigate through several locked gates.',
    mazeSize: 23,
    difficulty: Difficulty.Medium,
    aiDifficulty: AIDifficultyLevel.MEDIUM,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.STANDARD,
    xpReward: 425,
    starThresholds: { gold: 60, silver: 85, bronze: 110 },
    isBoss: false
  },

  {
    id: 'world2_level5',
    worldId: 2,
    levelNumber: 5,
    absoluteLevel: 15,
    name: 'Timed Escape',
    description: 'Complete the maze within the time limit.',
    mazeSize: 24,
    difficulty: Difficulty.Hard,
    aiDifficulty: AIDifficultyLevel.HARD,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.STANDARD,
    timeLimit: 120,
    xpReward: 450,
    starThresholds: { gold: 65, silver: 90, bronze: 115 },
    isBoss: false
  },

  {
    id: 'world2_level6',
    worldId: 2,
    levelNumber: 6,
    absoluteLevel: 16,
    name: 'Item Mastery',
    description: 'Use items strategically to win.',
    mazeSize: 25,
    difficulty: Difficulty.Hard,
    aiDifficulty: AIDifficultyLevel.HARD,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.STANDARD,
    xpReward: 475,
    starThresholds: { gold: 70, silver: 95, bronze: 120 },
    isBoss: false
  },

  {
    id: 'world2_level7',
    worldId: 2,
    levelNumber: 7,
    absoluteLevel: 17,
    name: 'Chaos Preview',
    description: 'Get ready for chaos mode intensity.',
    mazeSize: 26,
    difficulty: Difficulty.Hard,
    aiDifficulty: AIDifficultyLevel.HARD,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.CHAOS,
    xpReward: 500,
    starThresholds: { gold: 75, silver: 100, bronze: 130 },
    isBoss: false
  },

  {
    id: 'world2_level8',
    worldId: 2,
    levelNumber: 8,
    absoluteLevel: 18,
    name: 'Large Maze',
    description: 'Navigate through a sprawling maze.',
    mazeSize: 27,
    difficulty: Difficulty.Hard,
    aiDifficulty: AIDifficultyLevel.HARD,
    aiCount: 1,
    adventureMode: false,
    xpReward: 525,
    starThresholds: { gold: 75, silver: 105, bronze: 135 },
    isBoss: false
  },

  {
    id: 'world2_level9',
    worldId: 2,
    levelNumber: 9,
    absoluteLevel: 19,
    name: 'Boss Preparation',
    description: 'Final challenge before the boss.',
    mazeSize: 28,
    difficulty: Difficulty.Hard,
    aiDifficulty: AIDifficultyLevel.HARD,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.CHAOS,
    xpReward: 550,
    starThresholds: { gold: 80, silver: 110, bronze: 140 },
    isBoss: false
  },

  {
    id: 'world2_level10',
    worldId: 2,
    levelNumber: 10,
    absoluteLevel: 20,
    name: 'Enchanted Guardian Boss',
    description: 'Overcome the enchanted forest guardian!',
    mazeSize: 30,
    difficulty: Difficulty.Hard,
    aiDifficulty: AIDifficultyLevel.HARD,
    aiCount: 4,
    adventureMode: true,
    adventurePreset: AdventurePreset.CHAOS,
    xpReward: 750,
    bonusXP: 300,
    starThresholds: { gold: 90, silver: 120, bronze: 160 },
    unlocksOnComplete: ['world3', 'trail_lightning', 'theme_enchanted'],
    isBoss: true
  },

  // ============================================================
  // WORLD 3: CRYSTAL CAVERNS (Levels 21-30)
  // ============================================================

  {
    id: 'world3_level1',
    worldId: 3,
    levelNumber: 1,
    absoluteLevel: 21,
    name: 'Into the Depths',
    description: 'Descend into the crystal caverns.',
    mazeSize: 28,
    difficulty: Difficulty.Hard,
    aiDifficulty: AIDifficultyLevel.HARD,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.CHAOS,
    xpReward: 600,
    starThresholds: { gold: 85, silver: 115, bronze: 145 },
    isBoss: false
  },

  {
    id: 'world3_level2',
    worldId: 3,
    levelNumber: 2,
    absoluteLevel: 22,
    name: 'Crystal Reflections',
    description: 'Confusing pathways await.',
    mazeSize: 29,
    difficulty: Difficulty.Hard,
    aiDifficulty: AIDifficultyLevel.HARD,
    aiCount: 1,
    adventureMode: false,
    xpReward: 625,
    starThresholds: { gold: 85, silver: 120, bronze: 150 },
    isBoss: false
  },

  {
    id: 'world3_level3',
    worldId: 3,
    levelNumber: 3,
    absoluteLevel: 23,
    name: 'Expert Challenge',
    description: 'Face an expert AI opponent.',
    mazeSize: 30,
    difficulty: Difficulty.Expert,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 1,
    adventureMode: false,
    xpReward: 650,
    starThresholds: { gold: 90, silver: 125, bronze: 155 },
    isBoss: false
  },

  {
    id: 'world3_level4',
    worldId: 3,
    levelNumber: 4,
    absoluteLevel: 24,
    name: 'Cavern Creatures',
    description: 'Dangerous creatures lurk in the dark.',
    mazeSize: 31,
    difficulty: Difficulty.Expert,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.CHAOS,
    xpReward: 675,
    starThresholds: { gold: 95, silver: 130, bronze: 160 },
    isBoss: false
  },

  {
    id: 'world3_level5',
    worldId: 3,
    levelNumber: 5,
    absoluteLevel: 25,
    name: 'Precision Required',
    description: 'No mistakes allowed - perfect run needed!',
    mazeSize: 32,
    difficulty: Difficulty.Expert,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.STANDARD,
    perfectRunRequired: true,
    noCreatureHitsRequired: true,
    xpReward: 700,
    bonusXP: 300,
    starThresholds: { gold: 100, silver: 135, bronze: 170 },
    isBoss: false
  },

  {
    id: 'world3_level6',
    worldId: 3,
    levelNumber: 6,
    absoluteLevel: 26,
    name: 'Underground Sprint',
    description: 'Race through the caverns quickly.',
    mazeSize: 33,
    difficulty: Difficulty.Expert,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 1,
    adventureMode: false,
    timeLimit: 150,
    xpReward: 725,
    starThresholds: { gold: 105, silver: 140, bronze: 145 },
    isBoss: false
  },

  {
    id: 'world3_level7',
    worldId: 3,
    levelNumber: 7,
    absoluteLevel: 27,
    name: 'All Flashers',
    description: 'Navigate around numerous flasher creatures.',
    mazeSize: 34,
    difficulty: Difficulty.Expert,
    aiDifficulty: AIDifficultyLevel.HARD,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.CHAOS,
    xpReward: 750,
    starThresholds: { gold: 110, silver: 145, bronze: 180 },
    isBoss: false
  },

  {
    id: 'world3_level8',
    worldId: 3,
    levelNumber: 8,
    absoluteLevel: 28,
    name: 'Maximum Maze',
    description: 'One of the largest mazes yet.',
    mazeSize: 35,
    difficulty: Difficulty.Expert,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 1,
    adventureMode: false,
    xpReward: 775,
    starThresholds: { gold: 115, silver: 150, bronze: 190 },
    isBoss: false
  },

  {
    id: 'world3_level9',
    worldId: 3,
    levelNumber: 9,
    absoluteLevel: 29,
    name: 'Ultimate Preparation',
    description: 'Prepare for the toughest boss yet.',
    mazeSize: 36,
    difficulty: Difficulty.Expert,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.CHAOS,
    xpReward: 800,
    starThresholds: { gold: 120, silver: 155, bronze: 195 },
    isBoss: false
  },

  {
    id: 'world3_level10',
    worldId: 3,
    levelNumber: 10,
    absoluteLevel: 30,
    name: 'Crystal Overlord Boss',
    description: 'The crystal caverns overlord awaits!',
    mazeSize: 38,
    difficulty: Difficulty.Expert,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 5,
    adventureMode: true,
    adventurePreset: AdventurePreset.CHAOS,
    xpReward: 1000,
    bonusXP: 400,
    starThresholds: { gold: 130, silver: 170, bronze: 220 },
    unlocksOnComplete: ['world4', 'trail_rainbow', 'theme_crystal'],
    isBoss: true
  },

  // ============================================================
  // WORLD 4: SKY PALACE (Levels 31-40)
  // ============================================================

  {
    id: 'world4_level1',
    worldId: 4,
    levelNumber: 1,
    absoluteLevel: 31,
    name: 'Ascension',
    description: 'Rise to the sky palace.',
    mazeSize: 34,
    difficulty: Difficulty.Expert,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.CHAOS,
    xpReward: 850,
    starThresholds: { gold: 125, silver: 160, bronze: 200 },
    isBoss: false
  },

  {
    id: 'world4_level2',
    worldId: 4,
    levelNumber: 2,
    absoluteLevel: 32,
    name: 'Cloud Corridors',
    description: 'Navigate through floating passages.',
    mazeSize: 35,
    difficulty: Difficulty.Expert,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 1,
    adventureMode: false,
    xpReward: 875,
    starThresholds: { gold: 130, silver: 165, bronze: 205 },
    isBoss: false
  },

  {
    id: 'world4_level3',
    worldId: 4,
    levelNumber: 3,
    absoluteLevel: 33,
    name: 'Insane Difficulty',
    description: 'The hardest maze complexity yet.',
    mazeSize: 36,
    difficulty: Difficulty.Insane,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 1,
    adventureMode: false,
    xpReward: 900,
    starThresholds: { gold: 135, silver: 170, bronze: 210 },
    isBoss: false
  },

  {
    id: 'world4_level4',
    worldId: 4,
    levelNumber: 4,
    absoluteLevel: 34,
    name: 'Adaptive AI',
    description: 'Face an AI that adapts to your play style.',
    mazeSize: 36,
    difficulty: Difficulty.Expert,
    aiDifficulty: AIDifficultyLevel.ADAPTIVE,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.CHAOS,
    xpReward: 925,
    starThresholds: { gold: 135, silver: 175, bronze: 215 },
    isBoss: false
  },

  {
    id: 'world4_level5',
    worldId: 4,
    levelNumber: 5,
    absoluteLevel: 35,
    name: 'Sky Trials',
    description: 'Prove your worth in the clouds.',
    mazeSize: 37,
    difficulty: Difficulty.Insane,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.CHAOS,
    timeLimit: 180,
    xpReward: 950,
    starThresholds: { gold: 140, silver: 180, bronze: 175 },
    isBoss: false
  },

  {
    id: 'world4_level6',
    worldId: 4,
    levelNumber: 6,
    absoluteLevel: 36,
    name: 'Perfect Palace',
    description: 'Perfect run required - no errors!',
    mazeSize: 38,
    difficulty: Difficulty.Insane,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.STANDARD,
    perfectRunRequired: true,
    noCreatureHitsRequired: true,
    xpReward: 975,
    bonusXP: 400,
    starThresholds: { gold: 145, silver: 185, bronze: 230 },
    isBoss: false
  },

  {
    id: 'world4_level7',
    worldId: 4,
    levelNumber: 7,
    absoluteLevel: 37,
    name: 'Elite Challenge',
    description: 'Only the best can pass this test.',
    mazeSize: 39,
    difficulty: Difficulty.Insane,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.CHAOS,
    xpReward: 1000,
    starThresholds: { gold: 150, silver: 190, bronze: 235 },
    isBoss: false
  },

  {
    id: 'world4_level8',
    worldId: 4,
    levelNumber: 8,
    absoluteLevel: 38,
    name: 'Maximum Size',
    description: 'Navigate the largest maze: 40x40!',
    mazeSize: 40,
    difficulty: Difficulty.Insane,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 1,
    adventureMode: false,
    xpReward: 1025,
    starThresholds: { gold: 155, silver: 195, bronze: 240 },
    isBoss: false
  },

  {
    id: 'world4_level9',
    worldId: 4,
    levelNumber: 9,
    absoluteLevel: 39,
    name: 'Final Guardian',
    description: 'The last challenge before the final boss.',
    mazeSize: 40,
    difficulty: Difficulty.Insane,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.CHAOS,
    xpReward: 1050,
    starThresholds: { gold: 160, silver: 200, bronze: 250 },
    isBoss: false
  },

  {
    id: 'world4_level10',
    worldId: 4,
    levelNumber: 10,
    absoluteLevel: 40,
    name: 'Sky Emperor Boss',
    description: 'Defeat the sky emperor to unlock the final world!',
    mazeSize: 40,
    difficulty: Difficulty.Insane,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 5,
    adventureMode: true,
    adventurePreset: AdventurePreset.CHAOS,
    xpReward: 1500,
    bonusXP: 500,
    starThresholds: { gold: 170, silver: 215, bronze: 270 },
    unlocksOnComplete: ['world5', 'trail_fire', 'theme_sky'],
    isBoss: true
  },

  // ============================================================
  // WORLD 5: LEGEND'S TRIAL (Levels 41-50)
  // ============================================================

  {
    id: 'world5_level1',
    worldId: 5,
    levelNumber: 1,
    absoluteLevel: 41,
    name: "Legend's Path",
    description: 'Begin the ultimate trial.',
    mazeSize: 38,
    difficulty: Difficulty.Insane,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.CHAOS,
    xpReward: 1100,
    starThresholds: { gold: 165, silver: 205, bronze: 255 },
    isBoss: false
  },

  {
    id: 'world5_level2',
    worldId: 5,
    levelNumber: 2,
    absoluteLevel: 42,
    name: 'Mastery Test',
    description: 'Show complete mastery of all skills.',
    mazeSize: 39,
    difficulty: Difficulty.Insane,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.CHAOS,
    xpReward: 1150,
    starThresholds: { gold: 170, silver: 210, bronze: 260 },
    isBoss: false
  },

  {
    id: 'world5_level3',
    worldId: 5,
    levelNumber: 3,
    absoluteLevel: 43,
    name: 'Speed Legend',
    description: 'Complete in record time.',
    mazeSize: 40,
    difficulty: Difficulty.Insane,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 1,
    adventureMode: false,
    timeLimit: 200,
    xpReward: 1200,
    starThresholds: { gold: 165, silver: 190, bronze: 195 },
    isBoss: false
  },

  {
    id: 'world5_level4',
    worldId: 5,
    levelNumber: 4,
    absoluteLevel: 44,
    name: 'Perfect Legend',
    description: 'Perfection is the only path.',
    mazeSize: 40,
    difficulty: Difficulty.Insane,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.CHAOS,
    perfectRunRequired: true,
    noCreatureHitsRequired: true,
    xpReward: 1250,
    bonusXP: 500,
    starThresholds: { gold: 175, silver: 220, bronze: 275 },
    isBoss: false
  },

  {
    id: 'world5_level5',
    worldId: 5,
    levelNumber: 5,
    absoluteLevel: 45,
    name: 'Adaptive Master',
    description: 'Face the most advanced adaptive AI.',
    mazeSize: 40,
    difficulty: Difficulty.Insane,
    aiDifficulty: AIDifficultyLevel.ADAPTIVE,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.CHAOS,
    xpReward: 1300,
    starThresholds: { gold: 180, silver: 225, bronze: 280 },
    isBoss: false
  },

  {
    id: 'world5_level6',
    worldId: 5,
    levelNumber: 6,
    absoluteLevel: 46,
    name: 'Chaos Mastery',
    description: 'Master the ultimate chaos mode.',
    mazeSize: 40,
    difficulty: Difficulty.Insane,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.CHAOS,
    xpReward: 1350,
    starThresholds: { gold: 185, silver: 230, bronze: 285 },
    isBoss: false
  },

  {
    id: 'world5_level7',
    worldId: 5,
    levelNumber: 7,
    absoluteLevel: 47,
    name: 'Trial of Wisdom',
    description: 'Strategic thinking required.',
    mazeSize: 40,
    difficulty: Difficulty.Insane,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.CHAOS,
    xpReward: 1400,
    starThresholds: { gold: 190, silver: 235, bronze: 290 },
    isBoss: false
  },

  {
    id: 'world5_level8',
    worldId: 5,
    levelNumber: 8,
    absoluteLevel: 48,
    name: 'Trial of Speed',
    description: 'Raw speed and precision.',
    mazeSize: 40,
    difficulty: Difficulty.Insane,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 1,
    adventureMode: false,
    timeLimit: 180,
    xpReward: 1450,
    starThresholds: { gold: 160, silver: 175, bronze: 175 },
    isBoss: false
  },

  {
    id: 'world5_level9',
    worldId: 5,
    levelNumber: 9,
    absoluteLevel: 49,
    name: 'Trial of Perfection',
    description: 'The ultimate test of skill.',
    mazeSize: 40,
    difficulty: Difficulty.Insane,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 1,
    adventureMode: true,
    adventurePreset: AdventurePreset.CHAOS,
    perfectRunRequired: true,
    noCreatureHitsRequired: true,
    timeLimit: 240,
    xpReward: 1500,
    bonusXP: 600,
    starThresholds: { gold: 180, silver: 220, bronze: 235 },
    isBoss: false
  },

  {
    id: 'world5_level10',
    worldId: 5,
    levelNumber: 10,
    absoluteLevel: 50,
    name: 'FINAL BOSS: Maze Legend',
    description: 'Become the ultimate Maze Legend!',
    mazeSize: 40,
    difficulty: Difficulty.Insane,
    aiDifficulty: AIDifficultyLevel.EXPERT,
    aiCount: 5,
    adventureMode: true,
    adventurePreset: AdventurePreset.CHAOS,
    xpReward: 2500,
    bonusXP: 1000,
    starThresholds: { gold: 200, silver: 250, bronze: 320 },
    unlocksOnComplete: ['master_badge', 'trail_galaxy', 'theme_legend'],
    isBoss: true
  }
];

/**
 * Get level by ID
 */
export function getLevelById(levelId: string): CampaignLevel | undefined {
  return CAMPAIGN_LEVELS.find(level => level.id === levelId);
}

/**
 * Get level by absolute number (1-50)
 */
export function getLevelByNumber(levelNumber: number): CampaignLevel | undefined {
  return CAMPAIGN_LEVELS.find(level => level.absoluteLevel === levelNumber);
}

/**
 * Get all levels for a world
 */
export function getLevelsForWorld(worldId: number): CampaignLevel[] {
  return CAMPAIGN_LEVELS.filter(level => level.worldId === worldId);
}

/**
 * Get boss level for a world
 */
export function getBossLevelForWorld(worldId: number): CampaignLevel | undefined {
  return CAMPAIGN_LEVELS.find(level => level.worldId === worldId && level.isBoss);
}

/**
 * Check if a level is unlocked based on previous level completion
 */
export function isLevelUnlocked(levelId: string, completedLevels: string[]): boolean {
  const level = getLevelById(levelId);
  if (!level) return false;

  // First level is always unlocked
  if (level.absoluteLevel === 1) return true;

  // Check if previous level is completed
  const previousLevel = getLevelByNumber(level.absoluteLevel - 1);
  if (!previousLevel) return false;

  return completedLevels.includes(previousLevel.id);
}

/**
 * Check if a world is unlocked
 */
export function isWorldUnlocked(worldId: number, completedLevels: string[]): boolean {
  // World 1 is always unlocked
  if (worldId === 1) return true;

  // Check if previous world's boss is completed
  const previousWorldBoss = getBossLevelForWorld(worldId - 1);
  if (!previousWorldBoss) return false;

  return completedLevels.includes(previousWorldBoss.id);
}

/**
 * Get world theme by ID
 */
export function getWorldTheme(worldId: number): WorldTheme | undefined {
  return WORLD_THEMES.find(theme => theme.id === worldId);
}

/**
 * Calculate total XP available in campaign
 */
export function getTotalAvailableXP(): number {
  return CAMPAIGN_LEVELS.reduce((total, level) => {
    return total + level.xpReward + (level.bonusXP || 0);
  }, 0);
}

/**
 * Calculate total stars available
 */
export function getTotalStarsAvailable(): number {
  return CAMPAIGN_LEVELS.length * 3; // 150 stars
}
