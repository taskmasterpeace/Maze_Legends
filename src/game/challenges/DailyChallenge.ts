/**
 * Daily Challenge System
 *
 * Rotating challenge types based on day of week.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { AIDifficultyLevel } from '../ai/AIDifficulty';

const STORAGE_KEY = '@daily_challenge';

export enum ChallengeType {
  SPEED_RUN = 'speed_run',
  PERFECT_RUN = 'perfect_run',
  HARD_AI = 'hard_ai',
  TIME_TRIAL = 'time_trial',
  BIG_MAZE = 'big_maze',
  SMALL_MAZE_SPEED = 'small_maze_speed',
  ENDURANCE = 'endurance',
}

export interface DailyChallenge {
  id: string;
  date: string;
  type: ChallengeType;
  description: string;
  reward: number;
  completed: boolean;
  completedAt?: number;
}

const CHALLENGE_CONFIGS: Record<ChallengeType, { description: string; reward: number }> = {
  [ChallengeType.SPEED_RUN]: { description: 'Complete any maze in under 20 seconds', reward: 200 },
  [ChallengeType.PERFECT_RUN]: { description: 'Win without hitting walls or backtracking', reward: 250 },
  [ChallengeType.HARD_AI]: { description: 'Defeat a Hard AI opponent', reward: 300 },
  [ChallengeType.TIME_TRIAL]: { description: 'Complete 3 time trials', reward: 200 },
  [ChallengeType.BIG_MAZE]: { description: 'Complete a 25x25 maze', reward: 250 },
  [ChallengeType.SMALL_MAZE_SPEED]: { description: 'Complete 10x10 maze in under 15 seconds', reward: 200 },
  [ChallengeType.ENDURANCE]: { description: 'Win 5 games today', reward: 300 },
};

/**
 * Generate challenge for today
 */
export function generateDailyChallenge(): DailyChallenge {
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0-6

  // Rotate challenge types by day of week
  const types = Object.values(ChallengeType);
  const type = types[dayOfWeek % types.length];
  const config = CHALLENGE_CONFIGS[type];

  return {
    id: `${today.toISOString().split('T')[0]}_${type}`,
    date: today.toISOString(),
    type,
    description: config.description,
    reward: config.reward,
    completed: false,
  };
}

/**
 * Load or create today's challenge
 */
export async function getTodaysChallenge(): Promise<DailyChallenge> {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    if (saved) {
      const challenge: DailyChallenge = JSON.parse(saved);
      const savedDate = new Date(challenge.date).toDateString();
      const today = new Date().toDateString();

      if (savedDate === today) {
        return challenge;
      }
    }

    // Generate new challenge for today
    const newChallenge = generateDailyChallenge();
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newChallenge));
    return newChallenge;
  } catch (error) {
    console.error('Failed to get daily challenge:', error);
    return generateDailyChallenge();
  }
}

/**
 * Mark challenge as completed
 */
export async function completeDailyChallenge(): Promise<void> {
  try {
    const challenge = await getTodaysChallenge();
    challenge.completed = true;
    challenge.completedAt = Date.now();
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(challenge));
  } catch (error) {
    console.error('Failed to complete daily challenge:', error);
  }
}

/**
 * Check if challenge is completed
 */
export async function isChallengeCompleted(): Promise<boolean> {
  const challenge = await getTodaysChallenge();
  return challenge.completed;
}
