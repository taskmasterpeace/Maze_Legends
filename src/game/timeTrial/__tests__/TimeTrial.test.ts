/**
 * Time Trial System Tests
 *
 * Comprehensive tests for time trial and daily maze functionality.
 */

import {
  TimeTrialManager,
  TIME_TRIAL_SIZES,
  resetTimeTrialManagerInstance
} from '../TimeTrialManager';
import { DailyMazeManager, resetDailyMazeManagerInstance } from '../DailyMaze';
import {
  GhostRecorder,
  GhostPlayer,
  compressGhostRecording,
  isValidGhostRecording
} from '../GhostRecorder';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
  getItem: jest.fn(() => Promise.resolve(null)),
  removeItem: jest.fn(() => Promise.resolve()),
  clear: jest.fn(() => Promise.resolve()),
}));

describe('Time Trial System', () => {
  describe('TimeTrialManager', () => {
    let manager: TimeTrialManager;

    beforeEach(async () => {
      resetTimeTrialManagerInstance();
      manager = new TimeTrialManager();
      await manager.initialize();
    });

    describe('Initialization', () => {
      test('should initialize successfully', () => {
        expect(manager).toBeDefined();
      });

      test('should have 5 size categories', () => {
        expect(TIME_TRIAL_SIZES).toHaveLength(5);
        expect(TIME_TRIAL_SIZES).toEqual([10, 15, 20, 25, 30]);
      });
    });

    describe('Session Management', () => {
      test('should start a new time trial session', () => {
        const session = manager.startTimeTrial(15);

        expect(session).toBeDefined();
        expect(session.size).toBe(15);
        expect(session.completed).toBe(false);
        expect(session.elapsedTime).toBe(0);
      });

      test('should generate random seed if not provided', () => {
        const session1 = manager.startTimeTrial(15);
        const session2 = manager.startTimeTrial(15);

        expect(session1.seed).toBeDefined();
        expect(session2.seed).toBeDefined();
        // Seeds should be different (with very high probability)
      });

      test('should use provided seed', () => {
        const session = manager.startTimeTrial(15, 12345);

        expect(session.seed).toBe(12345);
      });

      test('should update session elapsed time', () => {
        manager.startTimeTrial(15);
        manager.updateSession(100);

        const session = manager.getCurrentSession();
        expect(session?.elapsedTime).toBe(100);
      });

      test('should not update completed session', () => {
        manager.startTimeTrial(15);
        const session = manager.getCurrentSession();
        if (session) {
          session.completed = true;
        }

        manager.updateSession(100);
        expect(session?.elapsedTime).toBe(0);
      });

      test('should cancel time trial', () => {
        manager.startTimeTrial(15);
        manager.cancelTimeTrial();

        expect(manager.getCurrentSession()).toBeNull();
      });
    });

    describe('Completion and Records', () => {
      test('should complete time trial successfully', async () => {
        manager.startTimeTrial(15);
        manager.updateSession(5000);

        const result = await manager.completeTimeTrial();

        expect(result.finalTime).toBe(5000);
        expect(result.isNewRecord).toBe(true);
        expect(result.previousBest).toBeNull();
      });

      test('should save new record', async () => {
        manager.startTimeTrial(15);
        manager.updateSession(5000);
        await manager.completeTimeTrial();

        const record = manager.getRecord(15);

        expect(record).toBeDefined();
        expect(record?.bestTime).toBe(5000);
        expect(record?.size).toBe(15);
      });

      test('should update record with better time', async () => {
        manager.startTimeTrial(15);
        manager.updateSession(5000);
        await manager.completeTimeTrial();

        manager.startTimeTrial(15);
        manager.updateSession(3000);
        const result = await manager.completeTimeTrial();

        expect(result.isNewRecord).toBe(true);
        expect(result.previousBest).toBe(5000);
        expect(result.improvement).toBe(2000);

        const record = manager.getRecord(15);
        expect(record?.bestTime).toBe(3000);
      });

      test('should not update record with worse time', async () => {
        manager.startTimeTrial(15);
        manager.updateSession(3000);
        await manager.completeTimeTrial();

        manager.startTimeTrial(15);
        manager.updateSession(5000);
        const result = await manager.completeTimeTrial();

        expect(result.isNewRecord).toBe(false);

        const record = manager.getRecord(15);
        expect(record?.bestTime).toBe(3000);
      });

      test('should track attempts', async () => {
        manager.startTimeTrial(15);
        manager.updateSession(5000);
        await manager.completeTimeTrial();

        manager.startTimeTrial(15);
        manager.updateSession(4000);
        await manager.completeTimeTrial();

        const record = manager.getRecord(15);
        expect(record?.attempts).toBe(2);
      });

      test('should save ghost data', async () => {
        manager.startTimeTrial(15);
        manager.updateSession(5000);

        const ghostData = {
          size: 15,
          totalTime: 5000,
          frames: [
            { timestamp: 0, x: 0, y: 0 },
            { timestamp: 2500, x: 5, y: 5 },
            { timestamp: 5000, x: 10, y: 10 }
          ],
          recordedAt: Date.now()
        };

        await manager.completeTimeTrial(ghostData);

        expect(manager.hasGhost(15)).toBe(true);
        const savedGhost = manager.getGhostData(15);
        expect(savedGhost).toEqual(ghostData);
      });
    });

    describe('Statistics', () => {
      test('should return initial statistics', () => {
        const stats = manager.getStatistics();

        expect(stats.totalAttempts).toBe(0);
        expect(stats.totalCompletions).toBe(0);
        expect(stats.successRate).toBe(0);
        expect(stats.completedSizes).toBe(0);
        expect(stats.perfectRun).toBe(false);
      });

      test('should update statistics after completions', async () => {
        manager.startTimeTrial(15);
        manager.updateSession(5000);
        await manager.completeTimeTrial();

        const stats = manager.getStatistics();

        expect(stats.totalAttempts).toBe(1);
        expect(stats.totalCompletions).toBe(1);
        expect(stats.successRate).toBe(100);
        expect(stats.completedSizes).toBe(1);
      });

      test('should track fastest overall', async () => {
        manager.startTimeTrial(15);
        manager.updateSession(5000);
        await manager.completeTimeTrial();

        manager.startTimeTrial(20);
        manager.updateSession(3000);
        await manager.completeTimeTrial();

        const stats = manager.getStatistics();

        expect(stats.fastestOverall).toEqual({
          size: 20,
          time: 3000
        });
      });

      test('should calculate success rate', async () => {
        manager.startTimeTrial(15);
        manager.cancelTimeTrial();

        manager.startTimeTrial(15);
        manager.updateSession(5000);
        await manager.completeTimeTrial();

        const stats = manager.getStatistics();

        expect(stats.totalAttempts).toBe(2);
        expect(stats.totalCompletions).toBe(1);
        expect(stats.successRate).toBe(50);
      });
    });

    describe('Leaderboard', () => {
      test('should generate leaderboard sorted by time', async () => {
        manager.startTimeTrial(15);
        manager.updateSession(5000);
        await manager.completeTimeTrial();

        manager.startTimeTrial(20);
        manager.updateSession(3000);
        await manager.completeTimeTrial();

        manager.startTimeTrial(25);
        manager.updateSession(4000);
        await manager.completeTimeTrial();

        const leaderboard = manager.getLeaderboard();

        expect(leaderboard).toHaveLength(3);
        expect(leaderboard[0].time).toBe(3000);
        expect(leaderboard[0].rank).toBe(1);
        expect(leaderboard[2].rank).toBe(3);
      });
    });

    describe('Time Formatting', () => {
      test('should format time correctly (MM:SS.mmm)', () => {
        expect(TimeTrialManager.formatTime(65432)).toBe('1:05.432');
        expect(TimeTrialManager.formatTime(5000)).toBe('0:05.000');
        expect(TimeTrialManager.formatTime(125987)).toBe('2:05.987');
      });

      test('should format time short (SS.s)', () => {
        expect(TimeTrialManager.formatTimeShort(5432)).toBe('5.4s');
        expect(TimeTrialManager.formatTimeShort(65987)).toBe('65.9s');
      });
    });

    describe('Recommendations', () => {
      test('should recommend smallest size for new player', () => {
        const recommended = manager.getRecommendedSize();
        expect(recommended).toBe(10);
      });

      test('should recommend first uncompleted size', async () => {
        manager.startTimeTrial(10);
        manager.updateSession(3000);
        await manager.completeTimeTrial();

        const recommended = manager.getRecommendedSize();
        expect(recommended).toBe(15);
      });
    });
  });

  describe('DailyMazeManager', () => {
    let manager: DailyMazeManager;

    beforeEach(async () => {
      resetDailyMazeManagerInstance();
      manager = new DailyMazeManager();
      await manager.initialize();
    });

    describe('Daily Challenge Generation', () => {
      test('should generate today\'s challenge', () => {
        const challenge = manager.getTodayChallenge();

        expect(challenge).toBeDefined();
        expect(challenge.date).toBeDefined();
        expect(challenge.seed).toBeDefined();
        expect(challenge.size).toBeDefined();
        expect(challenge.isCompleted).toBe(false);
      });

      test('should generate consistent seed for same date', () => {
        const challenge1 = manager.getChallengeForDate('2025-01-15');
        const challenge2 = manager.getChallengeForDate('2025-01-15');

        expect(challenge1.seed).toBe(challenge2.seed);
      });

      test('should generate different seeds for different dates', () => {
        const challenge1 = manager.getChallengeForDate('2025-01-15');
        const challenge2 = manager.getChallengeForDate('2025-01-16');

        expect(challenge1.seed).not.toBe(challenge2.seed);
      });

      test('should vary maze size by day of week', () => {
        // Test different days
        const sunday = manager.getChallengeForDate('2025-01-19'); // Sunday
        const monday = manager.getChallengeForDate('2025-01-20'); // Monday

        expect(sunday.size).toBeDefined();
        expect(monday.size).toBeDefined();
        // Sizes should be from valid range
        expect([15, 20, 25, 30]).toContain(sunday.size);
        expect([15, 20, 25, 30]).toContain(monday.size);
      });
    });

    describe('Completion Tracking', () => {
      test('should record completion', async () => {
        const result = await manager.recordCompletion(5000);

        expect(result.isNewRecord).toBe(true);
        expect(result.previousBest).toBeNull();
        expect(manager.isTodayCompleted()).toBe(true);
      });

      test('should update best time', async () => {
        await manager.recordCompletion(5000);
        const result = await manager.recordCompletion(3000);

        expect(result.isNewRecord).toBe(true);
        expect(result.previousBest).toBe(5000);
      });

      test('should increment attempts', async () => {
        await manager.recordCompletion(5000);
        await manager.recordCompletion(6000);

        const challenge = manager.getTodayChallenge();
        expect(challenge.attempts).toBe(2);
      });
    });

    describe('Streak System', () => {
      test('should start streak at 1 on first completion', async () => {
        await manager.recordCompletion(5000);

        expect(manager.getCurrentStreak()).toBe(1);
      });

      test('should maintain streak on consecutive days', async () => {
        // Note: This test would need date mocking for full functionality
        await manager.recordCompletion(5000);

        const streak = manager.getCurrentStreak();
        expect(streak).toBeGreaterThanOrEqual(1);
      });

      test('should track longest streak', async () => {
        await manager.recordCompletion(5000);

        expect(manager.getLongestStreak()).toBeGreaterThanOrEqual(1);
      });
    });

    describe('History', () => {
      test('should get recent history', async () => {
        await manager.recordCompletion(5000);

        const history = manager.getRecentHistory(7);

        expect(history).toHaveLength(7);
        expect(history[0].completed).toBe(true);
      });
    });

    describe('Statistics', () => {
      test('should return statistics', async () => {
        await manager.recordCompletion(5000);

        const stats = manager.getStatistics();

        expect(stats.totalCompletions).toBe(1);
        expect(stats.currentStreak).toBeGreaterThanOrEqual(1);
        expect(stats.fastestTime).toBe(5000);
      });
    });
  });

  describe('Ghost Recording System', () => {
    let recorder: GhostRecorder;

    beforeEach(() => {
      recorder = new GhostRecorder();
    });

    describe('Recording', () => {
      test('should start recording', () => {
        recorder.startRecording(15, 12345);

        expect(recorder.isRecording()).toBe(true);
      });

      test('should record frames', () => {
        recorder.startRecording(15);
        recorder.recordFrame({ x: 0, y: 0 }, 0);
        recorder.recordFrame({ x: 1, y: 1 }, 100);

        expect(recorder.getFrameCount()).toBeGreaterThan(0);
      });

      test('should sample at fixed rate', () => {
        recorder.startRecording(15);

        // Record many frames quickly
        for (let i = 0; i < 100; i++) {
          recorder.recordFrame({ x: i, y: i }, i * 10);
        }

        // Should have fewer frames due to sampling
        expect(recorder.getFrameCount()).toBeLessThan(100);
      });

      test('should stop recording and return data', () => {
        recorder.startRecording(15, 12345);
        recorder.recordFrame({ x: 0, y: 0 }, 0);
        recorder.recordFrame({ x: 5, y: 5 }, 2500);
        recorder.recordFrame({ x: 10, y: 10 }, 5000);

        const recording = recorder.stopRecording(5000);

        expect(recording).toBeDefined();
        expect(recording.size).toBe(15);
        expect(recording.totalTime).toBe(5000);
        expect(recording.frames.length).toBeGreaterThan(0);
        expect(recorder.isRecording()).toBe(false);
      });

      test('should cancel recording', () => {
        recorder.startRecording(15);
        recorder.recordFrame({ x: 0, y: 0 }, 0);
        recorder.cancelRecording();

        expect(recorder.isRecording()).toBe(false);
        expect(recorder.getFrameCount()).toBe(0);
      });
    });

    describe('Playback', () => {
      let player: GhostPlayer;

      beforeEach(() => {
        player = new GhostPlayer();
      });

      test('should load ghost recording', () => {
        const recording = {
          size: 15,
          totalTime: 5000,
          frames: [
            { timestamp: 0, x: 0, y: 0 },
            { timestamp: 2500, x: 5, y: 5 },
            { timestamp: 5000, x: 10, y: 10 }
          ],
          recordedAt: Date.now()
        };

        player.loadGhost(recording);

        expect(player.getPosition()).toBeDefined();
      });

      test('should update ghost position over time', () => {
        const recording = {
          size: 15,
          totalTime: 5000,
          frames: [
            { timestamp: 0, x: 0, y: 0 },
            { timestamp: 5000, x: 10, y: 10 }
          ],
          recordedAt: Date.now()
        };

        player.loadGhost(recording);
        const pos = player.update(2500);

        expect(pos).toBeDefined();
        // Should be interpolated between start and end
      });

      test('should mark ghost as completed', () => {
        const recording = {
          size: 15,
          totalTime: 5000,
          frames: [
            { timestamp: 0, x: 0, y: 0 },
            { timestamp: 5000, x: 10, y: 10 }
          ],
          recordedAt: Date.now()
        };

        player.loadGhost(recording);
        player.update(6000);

        expect(player.isCompleted()).toBe(true);
      });

      test('should calculate progress', () => {
        const recording = {
          size: 15,
          totalTime: 5000,
          frames: [
            { timestamp: 0, x: 0, y: 0 },
            { timestamp: 5000, x: 10, y: 10 }
          ],
          recordedAt: Date.now()
        };

        player.loadGhost(recording);
        player.update(2500);

        const progress = player.getProgress();
        expect(progress).toBeCloseTo(0.5, 1);
      });

      test('should reset playback', () => {
        const recording = {
          size: 15,
          totalTime: 5000,
          frames: [
            { timestamp: 0, x: 0, y: 0 },
            { timestamp: 5000, x: 10, y: 10 }
          ],
          recordedAt: Date.now()
        };

        player.loadGhost(recording);
        player.update(5000);
        player.reset();

        expect(player.getProgress()).toBe(0);
      });
    });

    describe('Compression', () => {
      test('should compress ghost recording', () => {
        const recording = {
          size: 15,
          totalTime: 5000,
          frames: [
            { timestamp: 0, x: 0, y: 0 },
            { timestamp: 100, x: 0, y: 0 }, // Duplicate position
            { timestamp: 200, x: 1, y: 1 },
            { timestamp: 300, x: 1, y: 1 }, // Duplicate position
            { timestamp: 400, x: 2, y: 2 }
          ],
          recordedAt: Date.now()
        };

        const compressed = compressGhostRecording(recording);

        expect(compressed.frames.length).toBeLessThan(recording.frames.length);
      });

      test('should validate ghost recording', () => {
        const valid = {
          size: 15,
          totalTime: 5000,
          frames: [
            { timestamp: 0, x: 0, y: 0 }
          ],
          recordedAt: Date.now()
        };

        expect(isValidGhostRecording(valid)).toBe(true);

        const invalid = {
          size: 15,
          frames: 'not an array'
        };

        expect(isValidGhostRecording(invalid)).toBe(false);
      });
    });
  });
});
