# Single-Player Mode - Comprehensive Design

**Date**: 2025-11-13
**Target**: Complete single-player experience for Maze Legends

---

## Executive Summary

A comprehensive single-player mode that transforms Maze Legends from a local multiplayer game into a full-featured solo experience with AI opponents, progression, campaigns, and unlockables.

**Core Pillars**:
1. **AI Opponent System** - Smart bot that provides competitive challenge
2. **Campaign Mode** - Structured progression through difficulty levels
3. **Time Trial Mode** - Solo speedrunning challenges
4. **Progression System** - XP, levels, and unlockables
5. **Daily Challenges** - Fresh content every day
6. **Achievements** - Milestone tracking and rewards

---

## 1. AI Opponent System

### Design Philosophy
The AI should feel like playing against a real person - making mistakes, adapting to difficulty, and providing satisfying competition without feeling unfair.

### AI Difficulty Levels

**Easy** (Ages 8-9):
- Movement speed: 0.7× player speed
- Makes intentional mistakes (15% chance to take wrong turn)
- Reaction delay: 500ms
- No advanced techniques
- **Win rate target**: Player wins 70%

**Medium** (Ages 10-11):
- Movement speed: 0.85× player speed
- Makes occasional mistakes (8% chance)
- Reaction delay: 300ms
- Uses basic pathfinding
- **Win rate target**: Player wins 55%

**Hard** (Ages 11-12):
- Movement speed: 0.95× player speed
- Rarely makes mistakes (3% chance)
- Reaction delay: 150ms
- Uses optimal pathfinding
- **Win rate target**: Player wins 45%

**Expert** (Challenge mode):
- Movement speed: 1.0× player speed
- Almost perfect play (1% mistake chance)
- Reaction delay: 50ms
- Perfect A* pathfinding
- **Win rate target**: Player wins 30%

**Adaptive** (Recommended default):
- Starts at Medium difficulty
- Adjusts based on last 5 games:
  - Player wins >70%: Increase difficulty
  - Player wins <30%: Decrease difficulty
- Smooth difficulty transitions (no sudden jumps)

### AI Behaviors

**Movement Patterns**:
```typescript
- Follows A* path to goal with configured accuracy
- Simulates "thinking" with reaction delays
- Occasionally "overshoots" turns (humanlike)
- Slows down at intersections (decision making)
```

**Adventure Mode AI**:
```typescript
- Creatures: Avoids creatures with same logic as player would
- Keys: Prioritizes key collection when near gate
- Items: 60% chance to use defensive items optimally, 40% to waste them
- Gates: Waits at locked gates (doesn't path through them)
```

**Personality Traits** (for variety):
- **Aggressive**: Rushes forward, takes risks, uses offensive items
- **Cautious**: Plays safe, prefers defensive items, avoids creatures
- **Balanced**: Mix of both strategies

### AI Names & Avatars

**Kid-Friendly Bot Names**:
```
Easy Tier:
- "Speedy Snail 🐌"
- "Sleepy Turtle 🐢"
- "Dizzy Duckling 🦆"

Medium Tier:
- "Racing Rabbit 🐰"
- "Clever Fox 🦊"
- "Swift Squirrel 🐿️"

Hard Tier:
- "Lightning Cheetah 🐆"
- "Eagle Eye 🦅"
- "Turbo Tiger 🐯"

Expert Tier:
- "Maze Master 👑"
- "The Champion 🏆"
- "Legend 💫"
```

---

## 2. Campaign Mode

### Structure: "Journey to Maze Mastery"

**5 Worlds, 10 Levels Each = 50 Total Levels**

### World 1: "Training Grounds" (Levels 1-10)
**Theme**: Learning the basics
**Difficulty**: Easy AI, small mazes
**Unlocks**: Basic emojis, Easy AI opponent

**Level Progression**:
```
Level 1: 10×10 maze, no Adventure Mode, Easy AI
Level 2: 12×12 maze, no Adventure Mode, Easy AI
Level 3: 14×14 maze, introduce 1 creature (Adventure Lite)
Level 4: 16×16 maze, 1 creature + 1 gate
Level 5: 18×18 maze, 2 creatures + 1 gate
Level 6-10: Gradually increase to 20×20 with Adventure Lite
```

**Unlock**: World 2 + Medium AI

---

### World 2: "The Enchanted Forest" (Levels 11-20)
**Theme**: Nature-themed mazes with more creatures
**Difficulty**: Medium AI, medium mazes
**Unlocks**: Nature emojis (🌲🌳🍄🌸), Medium AI

**Level Progression**:
```
Level 11: 20×20, Medium AI, Adventure Standard
Level 12-15: Introduce all creature types
Level 16-20: Multiple gates, item combos
```

**Boss Level (20)**: Race against 3 AI opponents simultaneously
**Unlock**: World 3 + Hard AI

---

### World 3: "The Crystal Caverns" (Levels 21-30)
**Theme**: Underground mazes with crystal gates
**Difficulty**: Hard AI, large mazes
**Unlocks**: Crystal emojis (💎💠🔮✨), Hard AI

**Level Progression**:
```
Level 21: 25×25, Hard AI, Adventure Standard
Level 22-25: Sequence gates, multiple keys
Level 26-30: Adventure Chaos mode
```

**Boss Level (30)**: Timed race with 5 creatures + 3 gates
**Unlock**: World 4 + Expert AI

---

### World 4: "The Sky Palace" (Levels 31-40)
**Theme**: Floating mazes, cloud aesthetics
**Difficulty**: Expert AI, extra-large mazes
**Unlocks**: Sky emojis (☁️⛅🌈⭐), Expert AI

**Level Progression**:
```
Level 31: 30×30, Expert AI, Adventure Chaos
Level 32-35: Speed challenges (must complete under time limit)
Level 36-40: Perfect runs (no creature hits allowed)
```

**Boss Level (40)**: Ultimate gauntlet - 3 mazes back-to-back
**Unlock**: World 5 + Adaptive AI

---

### World 5: "The Legend's Trial" (Levels 41-50)
**Theme**: Master challenges
**Difficulty**: Adaptive AI, varied challenges
**Unlocks**: Legendary emojis (👑🏆💫🎖️)

**Level Progression**:
```
Level 41-45: Mix of all previous challenges
Level 46-49: Creative challenges (backwards maze, mirror mode, etc.)
Level 50: FINAL BOSS - Ultimate Maze Legend
```

**Final Boss** (Level 50):
- 40×40 maze
- 5 Expert AI opponents racing simultaneously
- Adventure Chaos mode
- 10 creatures, 5 gates, 8 items
- Time limit: 5 minutes
- **Reward**: "Maze Legend" title, exclusive emoji set, "Champion Mode" unlock

---

## 3. Time Trial Mode

### Solo Speedrunning

**Daily Maze**:
- New procedurally generated maze every day
- Same maze for all players worldwide
- Leaderboard (local device only for kids' safety)
- 3 difficulty tiers: 15×15, 25×25, 35×35

**Personal Best Tracking**:
```typescript
interface TimeTrialStats {
  best10x10: number;
  best15x15: number;
  best20x20: number;
  best25x25: number;
  best30x30: number;
  totalRuns: number;
  averageTime: number;
}
```

**Ghost Mode**:
- Race against your own best time
- See "ghost" trail of previous run
- Helps players improve

**Challenge Types**:
1. **Speed Run**: Fastest time to finish
2. **No Backtrack**: Can't revisit cells (one-shot path)
3. **Blind Maze**: Fog of war (only see 3 cells around you)
4. **Perfect Run**: No wrong turns allowed

---

## 4. Progression System

### XP & Leveling

**XP Sources**:
```typescript
Win vs AI:           +50 XP (Easy), +100 (Medium), +150 (Hard), +200 (Expert)
Complete Campaign:   +500 XP
Daily Challenge:     +200 XP
Time Trial PB:       +100 XP
Achievement:         +50-500 XP
Perfect Finish:      +25 XP bonus
No Creature Hits:    +50 XP bonus
Collected All Keys:  +30 XP bonus
```

**Level Formula**:
```typescript
XP Required = 100 * level + 50 * (level - 1)
Level 1→2: 100 XP
Level 2→3: 250 XP (150 more)
Level 3→4: 450 XP (200 more)
...
Level 50: ~125,000 total XP
```

**Level Rewards**:
```
Level 5: Unlock Medium AI
Level 10: Unlock Adventure Mode Standard preset
Level 15: Unlock Hard AI
Level 20: Unlock Time Trial mode
Level 25: Unlock Expert AI
Level 30: Unlock Adventure Mode Chaos preset
Level 40: Unlock Adaptive AI
Level 50: "Maze Legend" title
```

### Unlockables

**Emojis** (60+ total):
```
Starter (Free): 😀😊😎🎉🏁
World 1: 🏃💨🚀⚡🔥
World 2: 🌲🌳🍄🌸🦋
World 3: 💎💠🔮✨⭐
World 4: ☁️⛅🌈🌟💫
World 5: 👑🏆🎖️💪🦸
Legendary: 🐉🦄🌌🔱👾
```

**Player Trails**:
```
Default: Simple line
Level 10: Sparkle trail ✨
Level 20: Fire trail 🔥
Level 30: Rainbow trail 🌈
Level 40: Lightning trail ⚡
Level 50: Galaxy trail 🌌
```

**Maze Themes**:
```
Default: Classic white/blue
Level 15: Forest (green/brown)
Level 25: Crystal (purple/cyan)
Level 35: Sky (light blue/white)
Level 45: Lava (red/orange)
Level 50: Galaxy (black/purple/stars)
```

**Sound Packs**:
```
Default: Standard beeps
Level 20: Retro 8-bit sounds
Level 30: Nature sounds
Level 40: Sci-fi sounds
Level 50: Orchestra sounds
```

---

## 5. Daily Challenges

### Rotating Challenge Types

**Monday - "Speed Demon"**:
- 20×20 maze
- Win under 60 seconds vs Medium AI
- Reward: +200 XP

**Tuesday - "Creature Dodger"**:
- Adventure Lite
- Finish without creature hits
- Reward: +250 XP

**Wednesday - "Key Collector"**:
- Adventure Standard
- Collect all keys + win
- Reward: +300 XP

**Thursday - "Item Master"**:
- Adventure Chaos
- Use 5 different items + win
- Reward: +350 XP

**Friday - "Perfect Pathfinder"**:
- 25×25 maze
- Complete with <10% extra cells visited
- Reward: +400 XP

**Saturday - "Gauntlet"**:
- 3 mazes back-to-back
- Win all 3
- Reward: +500 XP

**Sunday - "Legend's Challenge"**:
- 30×30 maze, Adventure Chaos, Expert AI
- Reward: +600 XP + exclusive emoji

**Streak Bonuses**:
- 3 days: +50 XP bonus
- 7 days: +200 XP bonus + special emoji
- 30 days: +1000 XP bonus + "Dedicated" badge

---

## 6. Achievement System

### 100+ Achievements

**Race Achievements**:
```
First Steps: Complete your first solo race (10 XP)
Speedster: Win in under 30 seconds (50 XP)
Marathon Runner: Complete 100 races (200 XP)
Unstoppable: Win 10 races in a row (300 XP)
Perfectionist: Win without any backtracks (100 XP)
```

**AI Victories**:
```
Easy Win: Beat Easy AI (25 XP)
Medium Victory: Beat Medium AI (50 XP)
Hard Champion: Beat Hard AI (100 XP)
Expert Slayer: Beat Expert AI (200 XP)
AI Dominator: Beat all AI difficulty levels (500 XP)
```

**Campaign Achievements**:
```
Training Complete: Finish World 1 (100 XP)
Forest Navigator: Finish World 2 (200 XP)
Cave Conqueror: Finish World 3 (300 XP)
Sky Master: Finish World 4 (400 XP)
Legend Ascended: Finish World 5 (1000 XP)
Perfect Campaign: Beat all 50 levels without losing (2000 XP)
```

**Adventure Mode Achievements**:
```
Creature Survivor: Avoid 100 creatures (150 XP)
Key Master: Collect 50 keys (100 XP)
Gate Opener: Unlock 25 gates (100 XP)
Item Hoarder: Use 100 items (200 XP)
Untouchable: Win Adventure Chaos without creature hits (500 XP)
```

**Time Trial Achievements**:
```
Speed Demon: Complete 10×10 under 10 seconds (100 XP)
Time Lord: Complete 25×25 under 60 seconds (300 XP)
Ghost Buster: Beat your own ghost time (100 XP)
Daily Grind: Complete 30 daily mazes (500 XP)
```

**Collection Achievements**:
```
Emoji Collector: Unlock 20 emojis (100 XP)
Theme Master: Unlock all maze themes (500 XP)
Sound Designer: Unlock all sound packs (300 XP)
Trail Blazer: Unlock all player trails (400 XP)
```

**Special Achievements**:
```
First Win Ever: Win your first game (50 XP)
Lucky Number 7: Win 7 games in a row (300 XP)
Century Club: Reach level 100 (1000 XP)
Living Legend: Earn 50,000 total XP (2000 XP)
All Seeing: Discover all achievements (5000 XP)
```

---

## 7. UI/UX Additions

### Main Menu Changes

**Before** (Multiplayer only):
```
┌─────────────────────┐
│   MAZE LEGENDS      │
├─────────────────────┤
│   ▶ PLAY NOW        │
│     Settings        │
│     How to Play     │
└─────────────────────┘
```

**After** (With Single-Player):
```
┌─────────────────────────┐
│   MAZE LEGENDS          │
├─────────────────────────┤
│   ▶ SINGLE PLAYER       │
│     Multiplayer         │
│     Settings            │
│     Achievements        │
│     Profile             │
└─────────────────────────┘
```

### Single-Player Menu

```
┌──────────────────────────────┐
│  SINGLE PLAYER MODE          │
├──────────────────────────────┤
│  🎮 Quick Race               │
│     Race vs AI now           │
│                              │
│  🗺️  Campaign                │
│     Level 15/50 ⭐⭐⭐       │
│                              │
│  ⏱️  Time Trial              │
│     Beat your best time      │
│                              │
│  🎯 Daily Challenge          │
│     New today! 🆕            │
│                              │
│  🏆 Achievements             │
│     42/100 unlocked          │
└──────────────────────────────┘
```

### Profile Screen

```
┌──────────────────────────────┐
│  PLAYER PROFILE              │
├──────────────────────────────┤
│  😎 [Current Emoji]          │
│                              │
│  Level 23 🔷                 │
│  ████████░░ 15,420 / 18,750 XP│
│                              │
│  🏆 Win Rate: 62%            │
│  🎮 Games Played: 156        │
│  ⏱️  Best Time: 23.4s        │
│  🔥 Current Streak: 5 days   │
│                              │
│  📊 View Stats               │
│  🎨 Customize                │
└──────────────────────────────┘
```

---

## 8. Technical Architecture

### New Files to Create

**AI System** (6 files):
```
src/game/ai/AIController.ts           - Main AI logic
src/game/ai/AIPathfinding.ts          - A* with mistakes
src/game/ai/AIDifficulty.ts           - Difficulty configs
src/game/ai/AIPersonality.ts          - Behavior traits
src/game/ai/AdaptiveAI.ts             - Learning system
src/game/ai/__tests__/AIController.test.ts
```

**Campaign System** (8 files):
```
src/game/campaign/Campaign.ts          - World/level structure
src/game/campaign/LevelConfig.ts       - Level definitions
src/game/campaign/ProgressTracker.ts   - Save/load progress
src/game/campaign/BossLevel.ts         - Special boss logic
src/screens/CampaignScreen.tsx         - UI
src/screens/LevelSelectScreen.tsx      - Level picker
src/components/WorldMap.tsx            - Visual progression
src/game/campaign/__tests__/Campaign.test.ts
```

**Progression System** (6 files):
```
src/game/progression/XPSystem.ts       - XP calculation
src/game/progression/LevelSystem.ts    - Leveling logic
src/game/progression/Unlockables.ts    - Unlock management
src/game/progression/ProfileManager.ts - Player profile
src/screens/ProfileScreen.tsx          - Profile UI
src/game/progression/__tests__/XPSystem.test.ts
```

**Time Trial System** (5 files):
```
src/game/timeTrial/TimeTrialManager.ts - Core logic
src/game/timeTrial/DailyMaze.ts        - Daily generation
src/game/timeTrial/GhostRecorder.ts    - Ghost playback
src/screens/TimeTrialScreen.tsx        - UI
src/game/timeTrial/__tests__/TimeTrial.test.ts
```

**Achievement System** (5 files):
```
src/game/achievements/Achievement.ts    - Achievement definitions
src/game/achievements/AchievementTracker.ts - Progress tracking
src/game/achievements/AchievementNotification.tsx - Pop-up UI
src/screens/AchievementsScreen.tsx     - Achievement list
src/game/achievements/__tests__/Achievements.test.ts
```

**Daily Challenges** (4 files):
```
src/game/challenges/DailyChallenge.ts  - Challenge generation
src/game/challenges/ChallengeTracker.ts - Completion tracking
src/screens/DailyChallengeScreen.tsx   - UI
src/game/challenges/__tests__/DailyChallenge.test.ts
```

**Updated Files** (5 files):
```
src/screens/HomeScreen.tsx             - Add single-player menu
src/screens/GameScreen.tsx             - Add AI opponent rendering
src/game/GameEngine.ts                 - Support AI player
src/navigation/AppNavigator.tsx        - Add new screens
src/screens/SettingsScreen.tsx         - Add AI difficulty setting
```

**Total**: 39 new files + 5 modified = 44 files

---

## 9. Data Persistence

### AsyncStorage Schema

```typescript
// Player Profile
@player_profile {
  level: number;
  xp: number;
  totalGames: number;
  wins: number;
  losses: number;
  currentStreak: number;
  longestStreak: number;
  selectedEmoji: string;
  selectedTheme: string;
  selectedTrail: string;
  selectedSoundPack: string;
}

// Campaign Progress
@campaign_progress {
  currentWorld: number;
  currentLevel: number;
  completedLevels: number[];
  worldStars: {
    world1: number; // 0-30 stars (10 levels × 3 stars)
    world2: number;
    world3: number;
    world4: number;
    world5: number;
  };
}

// Achievements
@achievements {
  unlocked: string[]; // Achievement IDs
  progress: {
    [achievementId: string]: number; // Current progress
  };
}

// Unlockables
@unlockables {
  emojis: string[];
  themes: string[];
  trails: string[];
  soundPacks: string[];
}

// Time Trial Records
@time_trial_records {
  best10x10: number;
  best15x15: number;
  best20x20: number;
  best25x25: number;
  best30x30: number;
  dailyCompletion: string[]; // Date strings
}

// Daily Challenge
@daily_challenge {
  lastCompletedDate: string;
  currentStreak: number;
  longestStreak: number;
}
```

---

## 10. Implementation Priority

### Phase 1: Core AI (Week 1)
- ✅ AIController with basic pathfinding
- ✅ Difficulty levels (Easy, Medium, Hard)
- ✅ AI rendering in GameScreen
- ✅ Quick Race mode
- **Deliverable**: Playable vs AI

### Phase 2: Progression (Week 2)
- ✅ XP system
- ✅ Level system
- ✅ Profile screen
- ✅ Basic unlockables (emojis)
- **Deliverable**: Progression feedback

### Phase 3: Campaign (Week 2-3)
- ✅ Campaign structure (5 worlds, 50 levels)
- ✅ Level select UI
- ✅ Progress tracking
- ✅ Boss levels
- **Deliverable**: Full campaign mode

### Phase 4: Time Trial (Week 3)
- ✅ Time trial mode
- ✅ Daily maze generation
- ✅ Personal best tracking
- ✅ Ghost recording (optional)
- **Deliverable**: Time trial challenges

### Phase 5: Daily & Achievements (Week 4)
- ✅ Daily challenge system
- ✅ Achievement tracking
- ✅ Streak system
- ✅ Notification pop-ups
- **Deliverable**: Engagement features

### Phase 6: Polish (Week 4)
- ✅ Adaptive AI tuning
- ✅ Balance testing
- ✅ UI polish
- ✅ Performance optimization
- **Deliverable**: Production-ready

---

## 11. Age Appropriateness

### Ages 8-10
**Recommended**:
- Campaign World 1-2
- Easy/Medium AI
- Time Trial (small mazes)
- Simple achievements

**Avoid**:
- Expert AI (too frustrating)
- Boss levels (too long)
- Complex achievements

### Ages 10-12
**Recommended**:
- Full campaign
- Medium/Hard/Adaptive AI
- All time trial sizes
- Daily challenges
- All achievements

**Focus**:
- Skill progression
- Mastery achievements
- Leaderboards (local only)

---

## 12. Monetization Considerations (Future)

**Free Tier**:
- Full game access
- All 50 campaign levels
- All AI difficulties
- Basic unlockables

**Premium Unlocks** (optional future):
- Exclusive emoji packs
- Premium themes
- Advanced analytics
- Ghost mode replay

**No Ads**: Keep kid-friendly, no advertising

---

## 13. Analytics & Metrics

### Track for Balance:

```typescript
{
  aiWinRate: {
    easy: 0.30,    // Target: 30%
    medium: 0.45,  // Target: 45%
    hard: 0.55,    // Target: 55%
    expert: 0.70   // Target: 70%
  },

  averageRaceTime: {
    '10x10': 15.2,
    '15x15': 28.5,
    '20x20': 42.1
  },

  campaignDropOff: {
    level1: 100%,
    level5: 85%,
    level10: 70%,
    level25: 40%,
    level50: 15%
  },

  dailyChallengeCompletion: 0.35, // 35% of players complete daily
  averageStreak: 4.2 // days
}
```

---

## Summary

**Comprehensive Single-Player Mode Includes**:
1. ✅ AI Opponent (5 difficulty levels + adaptive)
2. ✅ Campaign Mode (5 worlds, 50 levels)
3. ✅ Time Trial Mode (speedrunning + daily mazes)
4. ✅ Progression System (XP, levels, unlockables)
5. ✅ Daily Challenges (7 unique types, streak rewards)
6. ✅ Achievement System (100+ achievements)
7. ✅ Profile System (stats, customization)
8. ✅ Ghost Mode (race against yourself)

**Total Implementation**:
- ~39 new files
- ~10,000+ lines of code
- ~50+ tests
- ~4-6 weeks development time

**Result**: A full-featured single-player experience that rivals the multiplayer mode, providing hundreds of hours of engaging content for kids ages 8-12.
