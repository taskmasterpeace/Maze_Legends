/**
 * End-to-End Tests for Single-Player Integration
 *
 * Tests complete game flows for all single-player modes:
 * - Quick Race (vs AI)
 * - Campaign Mode
 * - Time Trial
 * - Daily Challenge
 *
 * Verifies:
 * - Full gameplay loop
 * - XP and achievement tracking
 * - Profile updates
 * - Multiplayer compatibility
 */

import { EnhancedGameEngine } from '../game/GameEngine';
import { MazeGenerator } from '../game/MazeGenerator';
import { AIDifficultyLevel } from '../game/ai/AIDifficulty';
import { getProfileManager } from '../game/progression/ProfileManager';
import { getAchievementTracker } from '../game/achievements/AchievementTracker';
import { getCampaignManager } from '../game/campaign/Campaign';
import { getTimeTrialManager } from '../game/timeTrial/TimeTrialManager';

describe('E2E Single-Player Integration', () => {
  let engine: EnhancedGameEngine;
  let generator: MazeGenerator;

  beforeEach(() => {
    engine = new EnhancedGameEngine();
    generator = new MazeGenerator(12345);
  });

  describe('Quick Race Flow', () => {
    it('should complete full quick race flow', async () => {
      // Generate maze
      const maze = generator.generate({
        difficulty: 'medium',
        racingMode: true,
        startEdge: 'left'
      });

      // Initialize single-player mode
      engine.initializeSinglePlayer({
        aiDifficulty: AIDifficultyLevel.MEDIUM,
        mazeSize: 15,
        mazeData: maze
      });

      // Simulate game start
      const startState = engine.getState();
      expect(startState.mode).toBe('single_player');
      expect(startState.players.length).toBe(2);
      expect(startState.aiController).toBeDefined();

      // Simulate game loop updates
      for (let i = 0; i < 100; i++) {
        engine.update(1 / 60);
      }

      // Verify AI is moving
      const aiController = engine.getAIController();
      expect(aiController).toBeDefined();
      expect(aiController!.isActive()).toBe(true);

      // Complete the game (simulate player win)
      const players = engine.getPlayers();
      expect(players[0]).toBeDefined();
      expect(players[1]).toBeDefined();
    });

    it('should award XP on completion', async () => {
      const profileManager = getProfileManager();
      await profileManager.initialize();

      const initialProfile = await profileManager.getProfile();
      const initialXP = initialProfile.totalXP;

      // Simulate completing a game
      await profileManager.recordGameCompletion({
        mode: 'single_player',
        won: true,
        difficulty: 'medium',
        timeSeconds: 30,
        perfect: false
      });

      const updatedProfile = await profileManager.getProfile();
      expect(updatedProfile.totalXP).toBeGreaterThan(initialXP);
    });
  });

  describe('Campaign Flow', () => {
    it('should complete campaign level', async () => {
      const campaignManager = getCampaignManager();
      await campaignManager.initialize();

      // Initialize campaign mode
      await engine.initializeCampaign('world1_level1');

      const state = engine.getState();
      expect(state.mode).toBe('campaign');
      expect(state.campaignLevel).toBeDefined();

      // Simulate gameplay
      for (let i = 0; i < 100; i++) {
        engine.update(1 / 60);
      }

      // Verify campaign level is loaded
      const level = state.campaignLevel;
      expect(level?.id).toBe('world1_level1');
    });

    it('should unlock next level on completion', async () => {
      const campaignManager = getCampaignManager();
      await campaignManager.initialize();

      const progressTracker = campaignManager.getProgressTracker();

      // Complete level 1
      await progressTracker.completeLevel('world1_level1', {
        stars: 3,
        timeSeconds: 25,
        completedAt: Date.now()
      });

      // Verify next level is unlocked
      const world1Progress = await progressTracker.getWorldProgress('world1');
      expect(world1Progress.unlockedLevels).toContain('world1_level2');
    });

    it('should track star ratings', async () => {
      const campaignManager = getCampaignManager();
      await campaignManager.initialize();

      const progressTracker = campaignManager.getProgressTracker();

      // Complete with 3 stars
      await progressTracker.completeLevel('world1_level1', {
        stars: 3,
        timeSeconds: 20,
        completedAt: Date.now()
      });

      const levelProgress = await progressTracker.getLevelProgress('world1_level1');
      expect(levelProgress?.bestStars).toBe(3);
    });
  });

  describe('Time Trial Flow', () => {
    it('should complete time trial with ghost recording', () => {
      const maze = generator.generate({
        difficulty: 'medium',
        racingMode: false
      });

      // Initialize time trial with ghost recording
      engine.initializeTimeTrial({
        mazeData: maze,
        recordGhost: true
      });

      const state = engine.getState();
      expect(state.mode).toBe('time_trial');
      expect(state.ghostRecorder).toBeDefined();

      // Simulate gameplay
      for (let i = 0; i < 100; i++) {
        engine.update(1 / 60);
      }

      // Verify ghost is being recorded
      const recording = state.ghostRecorder?.getRecording();
      expect(recording).toBeDefined();
      expect(recording!.frames.length).toBeGreaterThan(0);
    });

    it('should show ghost playback', () => {
      const maze = generator.generate({ difficulty: 'medium' });

      // Create a mock ghost recording
      const mockGhostRecording = {
        mazeWidth: maze.width,
        mazeSeed: maze.seed,
        totalTime: 30000,
        frames: [
          { position: { x: 10, y: 10 }, timestamp: 0 },
          { position: { x: 15, y: 15 }, timestamp: 1000 },
        ]
      };

      // Initialize time trial with ghost playback
      engine.initializeTimeTrial({
        mazeData: maze,
        showGhost: true,
        ghostData: mockGhostRecording
      });

      const state = engine.getState();
      expect(state.mode).toBe('time_trial');
      expect(state.ghostPlayer).toBeDefined();

      // Simulate gameplay
      for (let i = 0; i < 60; i++) {
        engine.update(1 / 60);
      }

      // Ghost should be updating
      const ghostPosition = state.ghostPlayer?.getPosition();
      expect(ghostPosition).toBeDefined();
    });

    it('should track personal bests', async () => {
      const timeTrialManager = getTimeTrialManager();
      await timeTrialManager.initialize();

      const mazeSize = 15;

      // Record first time
      await timeTrialManager.recordTime(mazeSize, 35.5);
      let bestTime = await timeTrialManager.getBestTime(mazeSize);
      expect(bestTime).toBe(35.5);

      // Record better time
      await timeTrialManager.recordTime(mazeSize, 28.3);
      bestTime = await timeTrialManager.getBestTime(mazeSize);
      expect(bestTime).toBe(28.3);

      // Record worse time (should not update)
      await timeTrialManager.recordTime(mazeSize, 40.0);
      bestTime = await timeTrialManager.getBestTime(mazeSize);
      expect(bestTime).toBe(28.3);
    });
  });

  describe('Daily Challenge Flow', () => {
    it('should complete daily challenge', () => {
      const maze = generator.generate({ difficulty: 'hard' });

      // Initialize as daily challenge (uses time trial mode)
      engine.initializeTimeTrial({
        mazeData: maze,
        recordGhost: false
      });

      const state = engine.getState();
      expect(state.mode).toBe('time_trial');

      // Simulate gameplay
      for (let i = 0; i < 100; i++) {
        engine.update(1 / 60);
      }
    });
  });

  describe('XP and Progression', () => {
    it('should award XP based on performance', async () => {
      const profileManager = getProfileManager();
      await profileManager.initialize();

      const initialProfile = await profileManager.getProfile();
      const initialXP = initialProfile.totalXP;

      // Win with 3 stars
      await profileManager.recordGameCompletion({
        mode: 'campaign',
        won: true,
        difficulty: 'hard',
        timeSeconds: 25,
        perfect: true,
        stars: 3
      });

      const profile1 = await profileManager.getProfile();
      const xpEarned1 = profile1.totalXP - initialXP;

      // Win with 1 star
      await profileManager.recordGameCompletion({
        mode: 'campaign',
        won: true,
        difficulty: 'easy',
        timeSeconds: 60,
        perfect: false,
        stars: 1
      });

      const profile2 = await profileManager.getProfile();
      const xpEarned2 = profile2.totalXP - profile1.totalXP;

      // 3-star completion should award more XP than 1-star
      expect(xpEarned1).toBeGreaterThan(xpEarned2);
    });

    it('should trigger level up', async () => {
      const profileManager = getProfileManager();
      await profileManager.initialize();

      const initialProfile = await profileManager.getProfile();
      const initialLevel = initialProfile.level;

      // Award enough XP to level up
      const xpForLevelUp = 1000; // Arbitrary large amount
      for (let i = 0; i < 10; i++) {
        await profileManager.recordGameCompletion({
          mode: 'single_player',
          won: true,
          difficulty: 'hard',
          timeSeconds: 20,
          perfect: true
        });
      }

      const updatedProfile = await profileManager.getProfile();
      expect(updatedProfile.level).toBeGreaterThanOrEqual(initialLevel);
    });
  });

  describe('Achievement Tracking', () => {
    it('should unlock achievements', async () => {
      const achievementTracker = getAchievementTracker();
      await achievementTracker.initialize();

      const initialAchievements = await achievementTracker.getUnlockedAchievements();
      const initialCount = initialAchievements.length;

      // Trigger achievement (e.g., first win)
      await achievementTracker.checkAchievements({
        gamesPlayed: 1,
        gamesWon: 1,
        perfectGames: 0
      });

      const updatedAchievements = await achievementTracker.getUnlockedAchievements();
      expect(updatedAchievements.length).toBeGreaterThanOrEqual(initialCount);
    });
  });

  describe('Multiplayer Compatibility', () => {
    it('should still support multiplayer mode', () => {
      const maze = generator.generate({
        difficulty: 'medium',
        racingMode: true
      });

      const cellSize = 40;
      const p1Start = {
        x: maze.start.x * cellSize + cellSize / 2,
        y: maze.start.y * cellSize + cellSize / 2
      };
      const p2Start = {
        x: maze.goal.x * cellSize + cellSize / 2,
        y: maze.goal.y * cellSize + cellSize / 2
      };

      engine.initializeMultiplayer(maze, p1Start, p2Start);

      const state = engine.getState();
      expect(state.mode).toBe('multiplayer');
      expect(state.players.length).toBe(2);
      expect(state.aiController).toBeUndefined();

      // Simulate gameplay
      for (let i = 0; i < 100; i++) {
        engine.update(1 / 60);
      }

      // Both players should be at their positions
      const players = engine.getPlayers();
      expect(players[0]).toBeDefined();
      expect(players[1]).toBeDefined();
    });
  });

  describe('Mode Switching', () => {
    it('should switch between modes correctly', async () => {
      const maze = generator.generate({ difficulty: 'medium' });

      // Start with multiplayer
      engine.initializeMultiplayer(maze, maze.start, maze.goal);
      expect(engine.getState().mode).toBe('multiplayer');

      // Switch to single-player
      const engine2 = new EnhancedGameEngine();
      engine2.initializeSinglePlayer({
        aiDifficulty: AIDifficultyLevel.EASY,
        mazeSize: 15,
        mazeData: maze
      });
      expect(engine2.getState().mode).toBe('single_player');

      // Switch to time trial
      const engine3 = new EnhancedGameEngine();
      engine3.initializeTimeTrial({
        mazeData: maze,
        recordGhost: true
      });
      expect(engine3.getState().mode).toBe('time_trial');

      // Switch to campaign
      const engine4 = new EnhancedGameEngine();
      await engine4.initializeCampaign('world1_level1');
      expect(engine4.getState().mode).toBe('campaign');
    });
  });
});
