/**
 * Progression System - Entry Point
 *
 * Exports all progression system components.
 */

// XP System
export {
  XPSystem,
  getXPSystem,
  resetXPSystemInstance,
  GameEventType,
  AIDifficulty,
  type GameEvent,
  type XPReward,
  type XPBonus,
} from './XPSystem';

// Level System
export {
  LevelSystem,
  getLevelSystem,
  resetLevelSystemInstance,
  RewardType,
  type Reward,
  type LevelMilestone,
  type LevelUpEvent,
} from './LevelSystem';

// Unlockables
export {
  UnlockablesManager,
  getUnlockablesManager,
  resetUnlockablesManagerInstance,
  UnlockableCategory,
  type EmojiCollection,
  type Trail,
  type Theme,
  type SoundPack,
} from './Unlockables';

// Profile Manager
export {
  ProfileManager,
  getProfileManager,
  resetProfileManagerInstance,
  type PlayerProfile,
  type GameResult,
} from './ProfileManager';
