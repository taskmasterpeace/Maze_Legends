/**
 * Comprehensive Racing Mode Validation Tests
 *
 * This test suite validates correctness, fairness, and statistical properties
 * of racing mode maze generation.
 */

import { MazeGenerator } from '../MazeGenerator';
import { Difficulty, StartEdge, MazeData } from '../types';
import { findPath } from '../utils/pathfinding';

describe('Racing Mode Validation - Comprehensive', () => {
  let generator: MazeGenerator;

  beforeEach(() => {
    generator = new MazeGenerator(42); // Different seed for variety
  });

  describe('1. Start Position Validation', () => {
    test('LEFT edge: start.x should be 0', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Medium,
        racingMode: true,
        startEdge: 'left'
      });

      expect(maze.start.x).toBe(0);
      expect(maze.start.y).toBeGreaterThanOrEqual(0);
      expect(maze.start.y).toBeLessThan(maze.height);
    });

    test('RIGHT edge: start.x should be width-1', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Medium,
        racingMode: true,
        startEdge: 'right'
      });

      expect(maze.start.x).toBe(maze.width - 1);
      expect(maze.start.y).toBeGreaterThanOrEqual(0);
      expect(maze.start.y).toBeLessThan(maze.height);
    });

    test('TOP edge: start.y should be 0', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Medium,
        racingMode: true,
        startEdge: 'top'
      });

      expect(maze.start.y).toBe(0);
      expect(maze.start.x).toBeGreaterThanOrEqual(0);
      expect(maze.start.x).toBeLessThan(maze.width);
    });

    test('BOTTOM edge: start.y should be height-1', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Medium,
        racingMode: true,
        startEdge: 'bottom'
      });

      expect(maze.start.y).toBe(maze.height - 1);
      expect(maze.start.x).toBeGreaterThanOrEqual(0);
      expect(maze.start.x).toBeLessThan(maze.width);
    });
  });

  describe('2. Start Position Randomization', () => {
    test('should randomize start position along edge', () => {
      const positions = new Set<string>();
      const iterations = 50;

      for (let i = 0; i < iterations; i++) {
        const gen = new MazeGenerator(1000 + i);
        const maze = gen.generate({
          difficulty: Difficulty.Medium,
          racingMode: true,
          startEdge: 'left'
        });
        positions.add(`${maze.start.x},${maze.start.y}`);
      }

      // Should have at least 5 different positions out of 50 mazes
      expect(positions.size).toBeGreaterThanOrEqual(5);
    });

    test('should vary positions across all four edges', () => {
      const edges: StartEdge[] = ['left', 'top', 'right', 'bottom'];
      const edgePositions: Record<string, Set<string>> = {
        left: new Set(),
        top: new Set(),
        right: new Set(),
        bottom: new Set()
      };

      edges.forEach(edge => {
        for (let i = 0; i < 20; i++) {
          const gen = new MazeGenerator(2000 + i);
          const maze = gen.generate({
            difficulty: Difficulty.Medium,
            racingMode: true,
            startEdge: edge
          });
          edgePositions[edge].add(`${maze.start.x},${maze.start.y}`);
        }
      });

      // Each edge should have multiple different positions
      edges.forEach(edge => {
        expect(edgePositions[edge].size).toBeGreaterThanOrEqual(3);
      });
    });
  });

  describe('3. Goal Position Validation', () => {
    test('should place goal different from start', () => {
      const edges: StartEdge[] = ['left', 'top', 'right', 'bottom'];

      edges.forEach(edge => {
        const maze = generator.generate({
          difficulty: Difficulty.Medium,
          racingMode: true,
          startEdge: edge
        });

        const same = maze.goal.x === maze.start.x && maze.goal.y === maze.start.y;
        expect(same).toBe(false);
      });
    });

    test('should place goal at reasonable distance from start', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Medium,
        racingMode: true,
        startEdge: 'left'
      });

      const manhattanDistance = Math.abs(maze.goal.x - maze.start.x) +
                                Math.abs(maze.goal.y - maze.start.y);

      // For 12x15 maze, expect goal to be at least 5 steps away
      expect(manhattanDistance).toBeGreaterThanOrEqual(5);
    });

    test('goal should be reachable from start', () => {
      const edges: StartEdge[] = ['left', 'top', 'right', 'bottom'];

      edges.forEach(edge => {
        const maze = generator.generate({
          difficulty: Difficulty.Medium,
          racingMode: true,
          startEdge: edge
        });

        expect(maze.solutionPath).toBeDefined();
        expect(maze.solutionPath.length).toBeGreaterThan(0);
        expect(maze.solutionPath[0]).toEqual(maze.start);
        expect(maze.solutionPath[maze.solutionPath.length - 1]).toEqual(maze.goal);
      });
    });
  });

  describe('4. Maze Solvability', () => {
    test('all difficulties should generate solvable mazes', () => {
      const difficulties = [
        Difficulty.Easy,
        Difficulty.Medium,
        Difficulty.Hard,
        Difficulty.Expert,
        Difficulty.Insane
      ];

      difficulties.forEach(difficulty => {
        const maze = generator.generate({
          difficulty,
          racingMode: true,
          startEdge: 'left'
        });

        expect(maze.solutionPath).toBeDefined();
        expect(maze.solutionPath.length).toBeGreaterThan(0);

        // Verify path continuity
        for (let i = 0; i < maze.solutionPath.length - 1; i++) {
          const current = maze.solutionPath[i];
          const next = maze.solutionPath[i + 1];
          const distance = Math.abs(next.x - current.x) + Math.abs(next.y - current.y);
          expect(distance).toBe(1); // Adjacent cells
        }
      });
    });

    test('should have valid path (no wall crossing)', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Medium,
        racingMode: true,
        startEdge: 'left'
      });

      // Check each step of the path doesn't cross walls
      for (let i = 0; i < maze.solutionPath.length - 1; i++) {
        const current = maze.solutionPath[i];
        const next = maze.solutionPath[i + 1];
        const cell = maze.grid[current.y][current.x];

        if (next.x < current.x) {
          expect(cell.walls.left).toBe(false);
        } else if (next.x > current.x) {
          expect(cell.walls.right).toBe(false);
        } else if (next.y < current.y) {
          expect(cell.walls.top).toBe(false);
        } else if (next.y > current.y) {
          expect(cell.walls.bottom).toBe(false);
        }
      }
    });
  });

  describe('5. Expert Difficulty Validation', () => {
    test('should have correct dimensions (30x40)', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Expert,
        racingMode: true,
        startEdge: 'left'
      });

      expect(maze.width).toBe(30);
      expect(maze.height).toBe(40);
    });

    test('should generate within performance budget', () => {
      const start = performance.now();
      const maze = generator.generate({
        difficulty: Difficulty.Expert,
        racingMode: true,
        startEdge: 'left'
      });
      const duration = performance.now() - start;

      expect(duration).toBeLessThan(500);
      expect(maze.solutionPath.length).toBeGreaterThan(0);
    });

    test('solution length should be in acceptable range', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Expert,
        racingMode: true,
        startEdge: 'left'
      });

      // Expert config: min 60, max 1200
      expect(maze.solutionPath.length).toBeGreaterThanOrEqual(60);
      expect(maze.solutionPath.length).toBeLessThanOrEqual(1200);
    });

    test('should work with all start edges', () => {
      const edges: StartEdge[] = ['left', 'top', 'right', 'bottom'];

      edges.forEach(edge => {
        const maze = generator.generate({
          difficulty: Difficulty.Expert,
          racingMode: true,
          startEdge: edge
        });

        expect(maze.width).toBe(30);
        expect(maze.height).toBe(40);
        expect(maze.solutionPath.length).toBeGreaterThan(0);
      });
    });
  });

  describe('6. Insane Difficulty Validation', () => {
    test('should have correct dimensions (50x50)', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Insane,
        racingMode: true,
        startEdge: 'top'
      });

      expect(maze.width).toBe(50);
      expect(maze.height).toBe(50);
    });

    test('should generate within performance budget', () => {
      const start = performance.now();
      const maze = generator.generate({
        difficulty: Difficulty.Insane,
        racingMode: true,
        startEdge: 'top'
      });
      const duration = performance.now() - start;

      expect(duration).toBeLessThan(500);
      expect(maze.solutionPath.length).toBeGreaterThan(0);
    });

    test('solution length should be in acceptable range', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Insane,
        racingMode: true,
        startEdge: 'top'
      });

      // Insane config: min 100, max 2500
      expect(maze.solutionPath.length).toBeGreaterThanOrEqual(100);
      expect(maze.solutionPath.length).toBeLessThanOrEqual(2500);
    });

    test('should work with all start edges', () => {
      const edges: StartEdge[] = ['left', 'top', 'right', 'bottom'];

      edges.forEach(edge => {
        const maze = generator.generate({
          difficulty: Difficulty.Insane,
          racingMode: true,
          startEdge: edge
        });

        expect(maze.width).toBe(50);
        expect(maze.height).toBe(50);
        expect(maze.solutionPath.length).toBeGreaterThan(0);
      });
    });
  });

  describe('7. Backwards Compatibility', () => {
    test('non-racing mode should still work', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Medium,
        racingMode: false
      });

      // Should use traditional top-left start
      expect(maze.start.x).toBeLessThan(3);
      expect(maze.start.y).toBeLessThan(3);
      expect(maze.solutionPath.length).toBeGreaterThan(0);
    });

    test('undefined racingMode should default to traditional', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Medium
      });

      // Should use traditional top-left start
      expect(maze.start.x).toBeLessThan(3);
      expect(maze.start.y).toBeLessThan(3);
      expect(maze.solutionPath.length).toBeGreaterThan(0);
    });

    test('all difficulties work without racing mode', () => {
      const difficulties = [
        Difficulty.Easy,
        Difficulty.Medium,
        Difficulty.Hard,
        Difficulty.Expert,
        Difficulty.Insane
      ];

      difficulties.forEach(difficulty => {
        const maze = generator.generate({ difficulty });
        expect(maze.solutionPath.length).toBeGreaterThan(0);
      });
    });
  });

  describe('8. Seeded Generation', () => {
    test('same seed should produce identical mazes in racing mode', () => {
      const seed = 99999;
      const gen1 = new MazeGenerator(seed);
      const gen2 = new MazeGenerator(seed);

      const maze1 = gen1.generate({
        difficulty: Difficulty.Medium,
        racingMode: true,
        startEdge: 'left'
      });

      const maze2 = gen2.generate({
        difficulty: Difficulty.Medium,
        racingMode: true,
        startEdge: 'left'
      });

      expect(maze1.start).toEqual(maze2.start);
      expect(maze1.goal).toEqual(maze2.goal);
      expect(maze1.solutionPath.length).toBe(maze2.solutionPath.length);
    });

    test('different seeds should produce different mazes', () => {
      const gen1 = new MazeGenerator(1111);
      const gen2 = new MazeGenerator(2222);

      const maze1 = gen1.generate({
        difficulty: Difficulty.Medium,
        racingMode: true,
        startEdge: 'left'
      });

      const maze2 = gen2.generate({
        difficulty: Difficulty.Medium,
        racingMode: true,
        startEdge: 'left'
      });

      // Start positions should likely be different
      const sameStart = maze1.start.x === maze2.start.x && maze1.start.y === maze2.start.y;
      const sameGoal = maze1.goal.x === maze2.goal.x && maze1.goal.y === maze2.goal.y;

      // At least one should be different
      expect(sameStart && sameGoal).toBe(false);
    });
  });

  describe('9. Edge Cases', () => {
    test('should handle small mazes (8x10)', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Easy,
        racingMode: true,
        startEdge: 'left'
      });

      expect(maze.width).toBe(8);
      expect(maze.height).toBe(10);
      expect(maze.start.x).toBe(0);
      expect(maze.solutionPath.length).toBeGreaterThan(0);
    });

    test('should handle custom grid sizes', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Medium,
        gridWidth: 20,
        gridHeight: 30,
        racingMode: true,
        startEdge: 'right'
      });

      expect(maze.width).toBe(20);
      expect(maze.height).toBe(30);
      expect(maze.start.x).toBe(19); // width - 1
      expect(maze.solutionPath.length).toBeGreaterThan(0);
    });

    test('all difficulty + edge combinations should work', () => {
      const difficulties = [Difficulty.Easy, Difficulty.Medium, Difficulty.Hard];
      const edges: StartEdge[] = ['left', 'top', 'right', 'bottom'];

      difficulties.forEach(difficulty => {
        edges.forEach(edge => {
          const maze = generator.generate({
            difficulty,
            racingMode: true,
            startEdge: edge
          });

          expect(maze.solutionPath.length).toBeGreaterThan(0);
        });
      });
    });
  });

  describe('10. Statistical Analysis (100 Mazes)', () => {
    test('path lengths should have reasonable distribution', () => {
      const pathLengths: number[] = [];
      const iterations = 100;

      for (let i = 0; i < iterations; i++) {
        const gen = new MazeGenerator(10000 + i);
        const maze = gen.generate({
          difficulty: Difficulty.Medium,
          racingMode: true,
          startEdge: 'left'
        });
        pathLengths.push(maze.solutionPath.length);
      }

      const min = Math.min(...pathLengths);
      const max = Math.max(...pathLengths);
      const avg = pathLengths.reduce((a, b) => a + b, 0) / pathLengths.length;
      const stdDev = Math.sqrt(
        pathLengths.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / pathLengths.length
      );

      console.log(`Medium difficulty (100 mazes):`);
      console.log(`  Path length - min: ${min}, max: ${max}, avg: ${avg.toFixed(2)}, stdDev: ${stdDev.toFixed(2)}`);

      // Medium config: min 20, max 35
      expect(min).toBeGreaterThanOrEqual(20);
      expect(max).toBeLessThanOrEqual(35);
      expect(avg).toBeGreaterThan(20);
      expect(avg).toBeLessThan(35);
    });

    test('generation times should be consistent', () => {
      const times: number[] = [];
      const iterations = 50;

      for (let i = 0; i < iterations; i++) {
        const gen = new MazeGenerator(20000 + i);
        const start = performance.now();
        gen.generate({
          difficulty: Difficulty.Expert,
          racingMode: true,
          startEdge: 'left'
        });
        times.push(performance.now() - start);
      }

      const avg = times.reduce((a, b) => a + b, 0) / times.length;
      const max = Math.max(...times);

      console.log(`Expert generation time (50 mazes): avg ${avg.toFixed(2)}ms, max ${max.toFixed(2)}ms`);

      expect(avg).toBeLessThan(100); // Should be very fast on average
      expect(max).toBeLessThan(500); // Max within spec
    });

    test('start positions should be well-distributed along edge', () => {
      const positions: number[] = [];
      const iterations = 100;

      for (let i = 0; i < iterations; i++) {
        const gen = new MazeGenerator(30000 + i);
        const maze = gen.generate({
          difficulty: Difficulty.Medium,
          racingMode: true,
          startEdge: 'left'
        });
        positions.push(maze.start.y);
      }

      // Count unique positions
      const unique = new Set(positions).size;

      // For height=15, we should see at least 8 different positions
      expect(unique).toBeGreaterThanOrEqual(8);

      console.log(`Left edge position distribution: ${unique} unique positions out of 100 mazes`);
    });
  });

  describe('11. Validation Failure Analysis', () => {
    test('should track validation attempts', () => {
      let validationAttempts = 0;
      const originalConsoleWarn = console.warn;

      console.warn = jest.fn((msg) => {
        if (msg.includes('Failed to generate valid maze')) {
          validationAttempts++;
        }
      });

      const maze = generator.generate({
        difficulty: Difficulty.Medium,
        racingMode: true,
        startEdge: 'left'
      });

      console.warn = originalConsoleWarn;

      // Should succeed without warnings ideally
      expect(maze.solutionPath.length).toBeGreaterThan(0);

      if (validationAttempts > 0) {
        console.log(`Warning: Maze required ${validationAttempts} validation attempts`);
      }
    });
  });
});
