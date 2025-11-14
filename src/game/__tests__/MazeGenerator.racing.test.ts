/**
 * Racing Mode Tests for MazeGenerator
 *
 * Tests cover:
 * - Same-start racing mode
 * - Edge position validation
 * - Large maze performance (Expert and Insane)
 * - Backwards compatibility
 */

import { MazeGenerator } from '../MazeGenerator';
import { Difficulty } from '../types';

describe('MazeGenerator - Racing Mode', () => {
  let generator: MazeGenerator;

  beforeEach(() => {
    generator = new MazeGenerator(12345); // Fixed seed for reproducibility
  });

  describe('Same-Start Racing Mode', () => {
    test('should place start on left edge when specified', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Medium,
        racingMode: true,
        startEdge: 'left'
      });

      expect(maze.start.x).toBe(0);
      expect(maze.start.y).toBeGreaterThanOrEqual(0);
      expect(maze.start.y).toBeLessThan(maze.height);
    });

    test('should place start on top edge when specified', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Medium,
        racingMode: true,
        startEdge: 'top'
      });

      expect(maze.start.y).toBe(0);
      expect(maze.start.x).toBeGreaterThanOrEqual(0);
      expect(maze.start.x).toBeLessThan(maze.width);
    });

    test('should place start on right edge when specified', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Medium,
        racingMode: true,
        startEdge: 'right'
      });

      expect(maze.start.x).toBe(maze.width - 1);
      expect(maze.start.y).toBeGreaterThanOrEqual(0);
      expect(maze.start.y).toBeLessThan(maze.height);
    });

    test('should place start on bottom edge when specified', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Medium,
        racingMode: true,
        startEdge: 'bottom'
      });

      expect(maze.start.y).toBe(maze.height - 1);
      expect(maze.start.x).toBeGreaterThanOrEqual(0);
      expect(maze.start.x).toBeLessThan(maze.width);
    });

    test('should select random edge if not specified', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Medium,
        racingMode: true
      });

      // Start should be on one of the edges
      const onEdge =
        maze.start.x === 0 ||
        maze.start.x === maze.width - 1 ||
        maze.start.y === 0 ||
        maze.start.y === maze.height - 1;

      expect(onEdge).toBe(true);
    });

    test('should have goal position different from start', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Medium,
        racingMode: true,
        startEdge: 'left'
      });

      expect(
        maze.goal.x !== maze.start.x || maze.goal.y !== maze.start.y
      ).toBe(true);
    });

    test('should have valid solution path in racing mode', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Medium,
        racingMode: true,
        startEdge: 'left'
      });

      expect(maze.solutionPath).toBeDefined();
      expect(maze.solutionPath.length).toBeGreaterThan(0);

      // First position should be start
      expect(maze.solutionPath[0]).toEqual(maze.start);

      // Last position should be goal
      expect(maze.solutionPath[maze.solutionPath.length - 1]).toEqual(maze.goal);
    });
  });

  describe('Backwards Compatibility', () => {
    test('should use traditional mode when racingMode is not specified', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Medium
      });

      // Traditional mode starts in top-left area
      expect(maze.start.x).toBeLessThan(3);
      expect(maze.start.y).toBeLessThan(3);
    });

    test('should use traditional mode when racingMode is false', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Medium,
        racingMode: false
      });

      // Traditional mode starts in top-left area
      expect(maze.start.x).toBeLessThan(3);
      expect(maze.start.y).toBeLessThan(3);
    });
  });

  describe('Expert Difficulty (30x40)', () => {
    test('should generate Expert maze successfully', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Expert
      });

      expect(maze.width).toBe(30);
      expect(maze.height).toBe(40);
      expect(maze.grid).toBeDefined();
      expect(maze.grid.length).toBe(40);
      expect(maze.grid[0].length).toBe(30);
    });

    test('should generate Expert maze with racing mode', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Expert,
        racingMode: true,
        startEdge: 'left'
      });

      expect(maze.width).toBe(30);
      expect(maze.height).toBe(40);
      expect(maze.start.x).toBe(0);
      expect(maze.solutionPath.length).toBeGreaterThan(0);
    });

    test('should meet performance target for Expert (<500ms)', () => {
      const startTime = performance.now();
      const maze = generator.generate({
        difficulty: Difficulty.Expert
      });
      const endTime = performance.now();
      const generationTime = endTime - startTime;

      expect(maze).toBeDefined();
      expect(generationTime).toBeLessThan(500);

      console.log(`Expert (30x40) generation time: ${generationTime.toFixed(2)}ms`);
    });

    test('should have solution length within expected range for Expert', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Expert
      });

      expect(maze.solutionPath.length).toBeGreaterThanOrEqual(60);
      expect(maze.solutionPath.length).toBeLessThanOrEqual(1200);
    });
  });

  describe('Insane Difficulty (50x50)', () => {
    test('should generate Insane maze successfully', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Insane
      });

      expect(maze.width).toBe(50);
      expect(maze.height).toBe(50);
      expect(maze.grid).toBeDefined();
      expect(maze.grid.length).toBe(50);
      expect(maze.grid[0].length).toBe(50);
    });

    test('should generate Insane maze with racing mode', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Insane,
        racingMode: true,
        startEdge: 'top'
      });

      expect(maze.width).toBe(50);
      expect(maze.height).toBe(50);
      expect(maze.start.y).toBe(0);
      expect(maze.solutionPath.length).toBeGreaterThan(0);
    });

    test('should meet performance target for Insane (<500ms)', () => {
      const startTime = performance.now();
      const maze = generator.generate({
        difficulty: Difficulty.Insane
      });
      const endTime = performance.now();
      const generationTime = endTime - startTime;

      expect(maze).toBeDefined();
      expect(generationTime).toBeLessThan(500);

      console.log(`Insane (50x50) generation time: ${generationTime.toFixed(2)}ms`);
    });

    test('should have solution length within expected range for Insane', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Insane
      });

      expect(maze.solutionPath.length).toBeGreaterThanOrEqual(100);
      expect(maze.solutionPath.length).toBeLessThanOrEqual(2500);
    });
  });

  describe('Performance Stress Tests', () => {
    test('should generate multiple Expert mazes quickly', () => {
      const iterations = 5;
      const times: number[] = [];

      for (let i = 0; i < iterations; i++) {
        const start = performance.now();
        generator.generate({ difficulty: Difficulty.Expert });
        const end = performance.now();
        times.push(end - start);
      }

      const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
      const maxTime = Math.max(...times);

      console.log(`Expert avg: ${avgTime.toFixed(2)}ms, max: ${maxTime.toFixed(2)}ms`);

      expect(avgTime).toBeLessThan(500);
      expect(maxTime).toBeLessThan(1000);
    });

    test('should generate multiple Insane mazes quickly', () => {
      const iterations = 5;
      const times: number[] = [];

      for (let i = 0; i < iterations; i++) {
        const start = performance.now();
        generator.generate({ difficulty: Difficulty.Insane });
        const end = performance.now();
        times.push(end - start);
      }

      const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
      const maxTime = Math.max(...times);

      console.log(`Insane avg: ${avgTime.toFixed(2)}ms, max: ${maxTime.toFixed(2)}ms`);

      expect(avgTime).toBeLessThan(500);
      expect(maxTime).toBeLessThan(1000);
    });
  });

  describe('Edge Cases', () => {
    test('should handle all edges for racing mode', () => {
      const edges: Array<'left' | 'top' | 'right' | 'bottom'> = ['left', 'top', 'right', 'bottom'];

      edges.forEach(edge => {
        const maze = generator.generate({
          difficulty: Difficulty.Medium,
          racingMode: true,
          startEdge: edge
        });

        expect(maze.solutionPath.length).toBeGreaterThan(0);
      });
    });

    test('should work with custom grid sizes in racing mode', () => {
      const maze = generator.generate({
        difficulty: Difficulty.Medium,
        gridWidth: 20,
        gridHeight: 25,
        racingMode: true,
        startEdge: 'left'
      });

      expect(maze.width).toBe(20);
      expect(maze.height).toBe(25);
      expect(maze.start.x).toBe(0);
    });
  });
});
