# Maze Legends Single-Player Systems

Complete documentation for Campaign Mode and Time Trial features.

## Table of Contents

1. [Campaign Mode](#campaign-mode)
2. [Time Trial Mode](#time-trial-mode)
3. [Integration Guide](#integration-guide)
4. [AsyncStorage Schema](#asyncstorage-schema)
5. [Testing](#testing)

---

## Campaign Mode

### Overview

Campaign Mode offers a structured progression through 50 levels across 5 themed worlds. Players unlock levels sequentially, earn stars based on performance, and face challenging boss battles.

### Features

- **50 Campaign Levels** across 5 worlds (10 levels per world)
- **Star Rating System** (1-3 stars based on completion time)
- **Progressive Difficulty** from Easy (World 1) to Insane (World 5)
- **Boss Battles** at levels 10, 20, 30, 40, and 50 with multiple AI opponents
- **Unlock System** requiring completion of previous levels
- **XP Rewards** integrated with progression system
- **AsyncStorage Persistence** for progress tracking

### World Structure

#### World 1: Training Grounds 🌳
- **Difficulty**: Beginner
- **Levels**: 1-10
- **Theme**: Forest
- **Boss**: Forest Guardian (3 AI opponents)
- **Unlocks**: World 2, Sparkle Trail

#### World 2: Enchanted Forest 🌲
- **Difficulty**: Intermediate
- **Levels**: 11-20
- **Theme**: Enchanted
- **Boss**: Enchanted Guardian (4 AI opponents)
- **Unlocks**: World 3, Lightning Trail, Enchanted Theme

#### World 3: Crystal Caverns 💎
- **Difficulty**: Advanced
- **Levels**: 21-30
- **Theme**: Crystal
- **Boss**: Crystal Overlord (5 AI opponents)
- **Unlocks**: World 4, Rainbow Trail, Crystal Theme

#### World 4: Sky Palace ☁️
- **Difficulty**: Expert
- **Levels**: 31-40
- **Theme**: Sky
- **Boss**: Sky Emperor (5 AI opponents)
- **Unlocks**: World 5, Fire Trail, Sky Theme

#### World 5: Legend's Trial ⭐
- **Difficulty**: Master
- **Levels**: 41-50
- **Theme**: Legend
- **Boss**: The Maze Legend (5 AI opponents)
- **Unlocks**: Master Badge, Galaxy Trail, Legend Theme

### Star Rating System

Stars are awarded based on completion time:

```typescript
interface StarThresholds {
  gold: number;    // 3 stars - Complete under this time
  silver: number;  // 2 stars - Complete under this time
  bronze: number;  // 1 star - Complete under this time (or any completion)
}
```

**Example (World 1, Level 1)**:
- Gold: Complete in under 15 seconds
- Silver: Complete in under 25 seconds
- Bronze: Complete in under 40 seconds

### Level Configuration

Each level is defined with:

```typescript
interface CampaignLevel {
  id: string;                    // "world1_level1"
  worldId: number;               // 1-5
  levelNumber: number;           // 1-10 within world
  absoluteLevel: number;         // 1-50 overall

  name: string;                  // Display name
  description: string;           // Level description

  mazeSize: number;             // 10-40
  difficulty: Difficulty;        // Easy to Insane

  aiDifficulty: AIDifficultyLevel;
  aiCount: number;              // 1 for normal, 3-5 for boss

  adventureMode: boolean;
  adventurePreset?: AdventurePreset;

  timeLimit?: number;           // Optional time limit
  perfectRunRequired?: boolean; // No creature hits

  xpReward: number;
  bonusXP?: number;
  starThresholds: StarThresholds;

  unlocksOnComplete?: string[];
  isBoss: boolean;
}
```

### Usage Examples

#### Initialize Campaign Manager

```typescript
import { getCampaignManager } from '@/game/campaign';

const campaignManager = getCampaignManager();
await campaignManager.initialize();
```

#### Get Next Available Level

```typescript
const nextLevel = campaignManager.getNextLevel();

if (nextLevel) {
  console.log(`Play ${nextLevel.name}`);
  console.log(`Maze Size: ${nextLevel.mazeSize}x${nextLevel.mazeSize}`);
  console.log(`AI Opponents: ${nextLevel.aiCount}`);
}
```

#### Complete a Level

```typescript
const result = await campaignManager.completeLevel(
  'world1_level1',
  18.5, // completion time in seconds
  {
    perfectRun: true,
    noCreatureHits: true
  }
);

console.log(`Stars earned: ${result.stars}`);
console.log(`XP earned: ${result.xpEarned}`);
console.log(`New best: ${result.isNewBest}`);

if (result.nextLevelUnlocked) {
  console.log(`Unlocked: ${result.nextLevelUnlocked}`);
}

if (result.worldUnlocked) {
  console.log(`World ${result.worldUnlocked} unlocked!`);
}
```

#### Get Campaign Statistics

```typescript
const stats = campaignManager.getCampaignStats();

console.log(`Completed: ${stats.completedLevels}/${stats.totalLevels}`);
console.log(`Stars: ${stats.totalStars}/${stats.maxStars}`);
console.log(`Completion: ${stats.completionPercentage}%`);

stats.worldProgress.forEach(world => {
  console.log(`World ${world.worldId}: ${world.starsEarned}/${world.maxStars} stars`);
});
```

#### Check Achievements

```typescript
const achievements = campaignManager.getAchievements();

achievements.forEach(achievement => {
  if (achievement.unlocked) {
    console.log(`✓ ${achievement.name}: ${achievement.description}`);
  } else {
    console.log(`✗ ${achievement.name}: ${achievement.description}`);
    if (achievement.progress) {
      console.log(`  Progress: ${achievement.progress}`);
    }
  }
});
```

### Boss Level System

Boss levels feature multiple AI opponents and special mechanics:

```typescript
interface BossLevelConfig {
  levelId: string;
  bossName: string;
  bossEmoji: string;
  bossDescription: string;

  aiOpponents: Array<{
    name: string;
    emoji: string;
    difficulty: AIDifficultyLevel;
    personality?: string;
  }>;

  specialMechanics?: {
    extraCreatures?: number;
    eliteCreatures?: boolean;
    fogOfWar?: boolean;
    countdownTimer?: number;
    mustCollectAllKeys?: boolean;
  };

  victoryMessage: string;
  unlockMessage?: string;
}
```

**Boss Battle Flow**:

1. **Initialize**: `bossManager.initializeBossBattle(level)`
2. **Start**: `bossManager.startBattle()`
3. **Update**: `bossManager.updateBattle(deltaTime)`
4. **Track Opponents**: `bossManager.recordOpponentFinish(opponentId)`
5. **Complete**: `bossManager.recordVictory()` or `recordDefeat()`

### Progress Tracking

Progress is automatically saved to AsyncStorage:

```typescript
interface CampaignProgress {
  currentWorld: number;
  currentLevel: number;

  completedLevels: {
    [levelId: string]: {
      completed: boolean;
      stars: StarRating;
      bestTime: number;
      attempts: number;
      completedAt: number;
    };
  };

  worldProgress: {
    [worldId: number]: {
      starsEarned: number;
      levelsCompleted: number;
      unlocked: boolean;
    };
  };

  totalStars: number;
  lastPlayed: number;
  createdAt: number;
}
```

---

## Time Trial Mode

### Overview

Time Trial Mode focuses on speedrunning challenges. Players race against the clock on randomly generated mazes, track personal bests, and compete against ghost recordings.

### Features

- **5 Size Categories**: 10×10, 15×15, 20×20, 25×25, 30×30
- **Personal Best Tracking** with millisecond precision
- **Ghost Recording & Playback** to race against your best runs
- **Daily Maze Challenge** with streak tracking
- **No AI Opponents** - pure speedrunning
- **Leaderboard** for all size categories

### Size Categories

| Size  | Difficulty | Typical Time |
|-------|-----------|--------------|
| 10×10 | Beginner  | 5-15 seconds |
| 15×15 | Easy      | 15-30 seconds |
| 20×20 | Medium    | 30-60 seconds |
| 25×25 | Hard      | 60-90 seconds |
| 30×30 | Expert    | 90-120 seconds |

### Usage Examples

#### Initialize Time Trial Manager

```typescript
import { getTimeTrialManager } from '@/game/timeTrial';

const timeTrialManager = getTimeTrialManager();
await timeTrialManager.initialize();
```

#### Start a Time Trial

```typescript
const session = timeTrialManager.startTimeTrial(
  20, // maze size
  12345 // optional seed
);

console.log(`Size: ${session.size}×${session.size}`);
console.log(`Seed: ${session.seed}`);
```

#### Update Session (Called Each Frame)

```typescript
// In game loop
const deltaTime = 16.67; // milliseconds
timeTrialManager.updateSession(deltaTime);

const session = timeTrialManager.getCurrentSession();
const elapsed = TimeTrialManager.formatTime(session.elapsedTime);
console.log(`Time: ${elapsed}`);
```

#### Complete Time Trial

```typescript
const ghostData = ghostRecorder.stopRecording(finalTime);

const result = await timeTrialManager.completeTimeTrial(ghostData);

console.log(`Final Time: ${TimeTrialManager.formatTime(result.finalTime)}`);
console.log(`New Record: ${result.isNewRecord}`);

if (result.previousBest) {
  console.log(`Previous Best: ${TimeTrialManager.formatTime(result.previousBest)}`);
  console.log(`Improvement: ${TimeTrialManager.formatTimeShort(result.improvement!)}`);
}
```

#### Get Personal Bests

```typescript
const records = timeTrialManager.getAllRecords();

TIME_TRIAL_SIZES.forEach(size => {
  const record = timeTrialManager.getRecord(size);
  if (record) {
    console.log(`${size}×${size}: ${TimeTrialManager.formatTime(record.bestTime)}`);
    console.log(`  Attempts: ${record.attempts}`);
    console.log(`  Has Ghost: ${!!record.ghostData}`);
  } else {
    console.log(`${size}×${size}: Not completed`);
  }
});
```

#### Get Statistics

```typescript
const stats = timeTrialManager.getStatistics();

console.log(`Total Attempts: ${stats.totalAttempts}`);
console.log(`Total Completions: ${stats.totalCompletions}`);
console.log(`Success Rate: ${stats.successRate}%`);
console.log(`Completed Sizes: ${stats.completedSizes}/5`);
console.log(`Perfect Run: ${stats.perfectRun}`);

if (stats.fastestOverall) {
  console.log(`Fastest: ${stats.fastestOverall.size}×${stats.fastestOverall.size}`);
  console.log(`  Time: ${TimeTrialManager.formatTime(stats.fastestOverall.time)}`);
}
```

### Ghost Recording System

Record and replay your best runs:

#### Recording

```typescript
import { GhostRecorder } from '@/game/timeTrial';

const recorder = new GhostRecorder();

// Start recording
recorder.startRecording(mazeSize, seed);

// In game loop
recorder.recordFrame(playerPosition, currentTime);

// On completion
const ghostData = recorder.stopRecording(finalTime);
```

#### Playback

```typescript
import { GhostPlayer } from '@/game/timeTrial';

const player = new GhostPlayer();

// Load ghost
const ghostData = timeTrialManager.getGhostData(20);
if (ghostData) {
  player.loadGhost(ghostData);
}

// In game loop
const ghostPosition = player.update(elapsedTime);

if (ghostPosition) {
  // Render ghost at ghostPosition
  const timeDiff = player.getTimeDifference(playerTime);
  if (timeDiff > 0) {
    console.log(`You're ${timeDiff}ms ahead!`);
  } else {
    console.log(`You're ${-timeDiff}ms behind!`);
  }
}

if (player.isCompleted()) {
  console.log('Ghost finished!');
}
```

### Daily Maze Challenge

A consistent daily challenge for all players:

#### Get Today's Challenge

```typescript
import { getDailyMazeManager } from '@/game/timeTrial';

const dailyManager = getDailyMazeManager();
await dailyManager.initialize();

const challenge = dailyManager.getTodayChallenge();

console.log(`Date: ${challenge.date} (${challenge.dayOfWeek})`);
console.log(`Size: ${challenge.size}×${challenge.size}`);
console.log(`Seed: ${challenge.seed}`);
console.log(`Completed: ${challenge.isCompleted}`);

if (challenge.bestTime) {
  console.log(`Best Time: ${TimeTrialManager.formatTime(challenge.bestTime)}`);
}
```

#### Record Completion

```typescript
const result = await dailyManager.recordCompletion(completionTime);

console.log(`New Record: ${result.isNewRecord}`);
console.log(`Streak: ${result.newStreak} days`);

if (result.streakIncreased) {
  console.log('Streak increased! 🔥');
}
```

#### Get Streak Info

```typescript
const currentStreak = dailyManager.getCurrentStreak();
const longestStreak = dailyManager.getLongestStreak();

console.log(`Current Streak: ${currentStreak} days`);
console.log(`Longest Streak: ${longestStreak} days`);
```

#### Get Statistics

```typescript
const stats = dailyManager.getStatistics();

console.log(`Total Completions: ${stats.totalCompletions}`);
console.log(`Current Streak: ${stats.currentStreak}`);
console.log(`Longest Streak: ${stats.longestStreak}`);
console.log(`Completion Rate: ${stats.completionRate}%`);

if (stats.fastestTime) {
  console.log(`Fastest: ${TimeTrialManager.formatTime(stats.fastestTime)}`);
}
```

#### Get Recent History

```typescript
const history = dailyManager.getRecentHistory(7); // Last 7 days

history.forEach(day => {
  console.log(`${day.date}: ${day.completed ? '✓' : '✗'}`);
  if (day.completed) {
    console.log(`  Time: ${TimeTrialManager.formatTime(day.bestTime)}`);
    console.log(`  Attempts: ${day.attempts}`);
  }
});
```

---

## Integration Guide

### Game Screen Integration

#### Starting a Campaign Level

```typescript
import { getCampaignManager } from '@/game/campaign';

const startCampaignLevel = async (levelId: string) => {
  const campaignManager = getCampaignManager();
  const level = getLevelById(levelId);

  if (!level) {
    console.error('Level not found');
    return;
  }

  if (!campaignManager.isLevelUnlocked(levelId)) {
    console.error('Level not unlocked');
    return;
  }

  // Navigate to game with level config
  navigation.navigate('Game', {
    mode: 'campaign',
    levelId: level.id,
    mazeSize: level.mazeSize,
    difficulty: level.difficulty,
    aiDifficulty: level.aiDifficulty,
    aiCount: level.aiCount,
    adventureMode: level.adventureMode,
    adventurePreset: level.adventurePreset,
    timeLimit: level.timeLimit,
    specialConditions: {
      perfectRunRequired: level.perfectRunRequired,
      noCreatureHitsRequired: level.noCreatureHitsRequired
    }
  });
};
```

#### Completing a Campaign Level

```typescript
// In GameScreen.tsx after player wins

if (gameMode === 'campaign') {
  const completionTime = elapsedTime / 1000; // Convert to seconds

  const result = await campaignManager.completeLevel(
    levelId,
    completionTime,
    {
      perfectRun: !hitAnyCreature,
      noCreatureHits: !hitAnyCreature
    }
  );

  // Show completion screen
  showLevelCompleteModal({
    stars: result.stars,
    time: result.time,
    isNewBest: result.isNewBest,
    xpEarned: result.xpEarned + result.bonusXP,
    unlocks: result.unlockedItems,
    nextLevel: result.nextLevelUnlocked,
    worldUnlocked: result.worldUnlocked
  });
}
```

#### Starting a Time Trial

```typescript
import { getTimeTrialManager } from '@/game/timeTrial';
import { GhostRecorder, GhostPlayer } from '@/game/timeTrial';

const startTimeTrial = (size: number, useGhost: boolean) => {
  const timeTrialManager = getTimeTrialManager();
  const session = timeTrialManager.startTimeTrial(size);

  // Setup ghost recorder
  const recorder = new GhostRecorder();
  recorder.startRecording(size, session.seed);

  // Setup ghost playback if enabled
  let player: GhostPlayer | null = null;
  if (useGhost) {
    const ghostData = timeTrialManager.getGhostData(size);
    if (ghostData) {
      player = new GhostPlayer();
      player.loadGhost(ghostData);
    }
  }

  // Navigate to game
  navigation.navigate('Game', {
    mode: 'time_trial',
    mazeSize: size,
    seed: session.seed,
    noAI: true,
    recorder,
    ghostPlayer: player
  });
};
```

#### Completing a Time Trial

```typescript
// In GameScreen.tsx after player finishes

if (gameMode === 'time_trial') {
  const ghostData = recorder.stopRecording(elapsedTime);

  const result = await timeTrialManager.completeTimeTrial(ghostData);

  showTimeTrialCompleteModal({
    finalTime: result.finalTime,
    isNewRecord: result.isNewRecord,
    previousBest: result.previousBest,
    improvement: result.improvement
  });
}
```

### UI Integration

See separate UI documentation for screen implementations:
- `CampaignScreen.tsx` - World selection and overview
- `LevelSelectScreen.tsx` - Level grid for a world
- `TimeTrialScreen.tsx` - Time trial mode selection

---

## AsyncStorage Schema

### Campaign Progress

**Key**: `@campaign_progress`

```json
{
  "currentWorld": 1,
  "currentLevel": 5,
  "completedLevels": {
    "world1_level1": {
      "completed": true,
      "stars": 3,
      "bestTime": 14.5,
      "attempts": 3,
      "completedAt": 1705234567890
    }
  },
  "worldProgress": {
    "1": {
      "starsEarned": 12,
      "levelsCompleted": 4,
      "unlocked": true
    },
    "2": {
      "starsEarned": 0,
      "levelsCompleted": 0,
      "unlocked": false
    }
  },
  "totalStars": 12,
  "lastPlayed": 1705234567890,
  "createdAt": 1705000000000
}
```

### Time Trial Records

**Key**: `@time_trial_records`

```json
{
  "10": {
    "size": 10,
    "bestTime": 8432,
    "achievedAt": 1705234567890,
    "attempts": 5,
    "ghostData": {
      "size": 10,
      "totalTime": 8432,
      "frames": [...],
      "seed": 12345,
      "recordedAt": 1705234567890
    }
  },
  "15": {
    "size": 15,
    "bestTime": 15678,
    "achievedAt": 1705234567890,
    "attempts": 8
  },
  "totalAttempts": 25,
  "totalCompletions": 13,
  "averageTime": 12000,
  "fastestOverall": {
    "size": 10,
    "time": 8432
  }
}
```

### Daily Maze Data

**Key**: `@daily_maze_data`

```json
{
  "completions": {
    "2025-01-14": {
      "date": "2025-01-14",
      "completed": true,
      "bestTime": 18432,
      "attempts": 3,
      "seed": 20250114,
      "size": 20,
      "completedAt": 1705234567890
    }
  },
  "currentStreak": 5,
  "longestStreak": 12,
  "totalCompletions": 45,
  "averageTime": 22000,
  "lastPlayedDate": "2025-01-14"
}
```

---

## Testing

### Running Tests

```bash
# Run all campaign tests
npm test src/game/campaign/__tests__/Campaign.test.ts

# Run all time trial tests
npm test src/game/timeTrial/__tests__/TimeTrial.test.ts

# Run all single-player tests
npm test src/game/campaign src/game/timeTrial
```

### Test Coverage

#### Campaign System (30+ tests)
- Level unlocking
- Star rating calculations
- Level completion
- Boss level mechanics
- Progress tracking
- World progression
- Achievements
- Statistics

#### Time Trial System (25+ tests)
- Session management
- Record tracking
- Ghost recording
- Ghost playback
- Daily maze generation
- Streak tracking
- Leaderboards
- Statistics

### Mock Requirements

Tests use mocked AsyncStorage:

```typescript
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
  getItem: jest.fn(() => Promise.resolve(null)),
  removeItem: jest.fn(() => Promise.resolve()),
  clear: jest.fn(() => Promise.resolve()),
}));
```

---

## Performance Considerations

### Campaign System
- **Initialization**: <100ms
- **Level unlock check**: <1ms
- **Progress save**: <50ms
- **Memory usage**: ~50KB for full progress

### Time Trial System
- **Ghost recording**: <10KB per recording
- **Ghost playback**: 60 FPS with interpolation
- **Daily maze generation**: <500ms (runs once per day)
- **Session update**: <1ms per frame

---

## Future Enhancements

### Potential Features
- Online leaderboards for time trials
- Friend challenges (compare progress)
- Weekly tournaments
- Custom campaign creation
- Replay sharing
- Achievement system expansion
- World-specific power-ups
- Challenge modes (no items, speedrun, etc.)

---

## API Reference

### Campaign Manager

```typescript
class CampaignManager {
  async initialize(): Promise<void>
  getProgress(): CampaignProgress
  isLevelUnlocked(levelId: string): boolean
  isWorldUnlocked(worldId: number): boolean
  calculateStars(level: CampaignLevel, time: number): StarRating
  async completeLevel(levelId: string, time: number, conditions?: SpecialConditions): Promise<LevelCompletionResult>
  getCampaignStats(): CampaignStats
  getNextLevel(): CampaignLevel | null
  getRecommendedLevel(): CampaignLevel | null
  getWorldLevels(worldId: number): WorldLevelInfo[]
  getBossLevel(worldId: number): BossLevelInfo | null
  getAchievements(): Achievement[]
  getPersonalBests(): PersonalBest[]
  async resetProgress(): Promise<void>
}
```

### Time Trial Manager

```typescript
class TimeTrialManager {
  async initialize(): Promise<void>
  startTimeTrial(size: TimeTrialSize, seed?: number): TimeTrialSession
  updateSession(deltaTime: number): void
  async completeTimeTrial(ghostData?: GhostRecording): Promise<CompletionResult>
  cancelTimeTrial(): void
  getRecord(size: TimeTrialSize): TimeTrialRecord | null
  getAllRecords(): TimeTrialRecords
  getLeaderboard(): LeaderboardEntry[]
  getStatistics(): TimeTrialStatistics
  hasRecord(size: TimeTrialSize): boolean
  hasGhost(size: TimeTrialSize): boolean
  getGhostData(size: TimeTrialSize): GhostRecording | null
  static formatTime(ms: number): string
  static formatTimeShort(ms: number): string
  async reset(): Promise<void>
}
```

### Daily Maze Manager

```typescript
class DailyMazeManager {
  async initialize(): Promise<void>
  getTodayChallenge(): DailyChallenge
  getChallengeForDate(date: string): DailyChallenge
  async recordCompletion(time: number): Promise<DailyCompletionResult>
  getCurrentStreak(): number
  getLongestStreak(): number
  getRecentHistory(days: number): DailyCompletion[]
  getStatistics(): DailyStatistics
  isTodayCompleted(): boolean
  async reset(): Promise<void>
}
```

---

## Support

For questions or issues:
1. Check this documentation
2. Review test files for usage examples
3. Check source code comments
4. Contact development team

---

**Last Updated**: 2025-01-14
**Version**: 1.0.0
**Systems**: Campaign Mode, Time Trial Mode, Daily Maze Challenge
