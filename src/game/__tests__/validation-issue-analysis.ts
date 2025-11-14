/**
 * Deep dive into why validation is failing
 */

import { MazeGenerator } from '../MazeGenerator';
import { Difficulty } from '../types';

console.log('=== Validation Issue Analysis ===\n');

// Create a single maze and trace validation
const generator = new MazeGenerator(12345);

console.log('Testing: Medium difficulty, racing mode, left edge\n');

// Monkey-patch the generator to see validation details
const originalGenerate = (generator as any).generate.bind(generator);

let attemptNumber = 0;

(generator as any).generate = function(options: any, maxAttempts = 10) {
  console.log(`\n--- Generation Attempt ${attemptNumber + 1} ---`);

  const startTime = performance.now();
  const difficulty = options.difficulty || Difficulty.Medium;

  // Get config
  const DIFFICULTY_CONFIGS: any = {
    [Difficulty.Easy]: {
      gridWidth: 8,
      gridHeight: 10,
      deadEndRemovalRatio: 0.7,
      loopCount: 3,
      minSolutionLength: 10,
      maxSolutionLength: 18
    },
    [Difficulty.Medium]: {
      gridWidth: 12,
      gridHeight: 15,
      deadEndRemovalRatio: 0.3,
      loopCount: 2,
      minSolutionLength: 20,
      maxSolutionLength: 35
    },
    [Difficulty.Hard]: {
      gridWidth: 16,
      gridHeight: 20,
      deadEndRemovalRatio: 0,
      loopCount: 1,
      minSolutionLength: 35,
      maxSolutionLength: 60
    },
    [Difficulty.Expert]: {
      gridWidth: 30,
      gridHeight: 40,
      deadEndRemovalRatio: 0,
      loopCount: 1,
      minSolutionLength: 60,
      maxSolutionLength: 1200
    },
    [Difficulty.Insane]: {
      gridWidth: 50,
      gridHeight: 50,
      deadEndRemovalRatio: 0,
      loopCount: 2,
      minSolutionLength: 100,
      maxSolutionLength: 2500
    }
  };

  const config = {
    ...DIFFICULTY_CONFIGS[difficulty],
    ...options.customConfig
  };

  console.log(`Config:`, {
    gridWidth: config.gridWidth,
    gridHeight: config.gridHeight,
    minSolutionLength: config.minSolutionLength,
    maxSolutionLength: config.maxSolutionLength,
    deadEndRemovalRatio: config.deadEndRemovalRatio,
    loopCount: config.loopCount
  });

  attemptNumber++;

  return originalGenerate(options, maxAttempts);
};

const maze = generator.generate({
  difficulty: Difficulty.Medium,
  racingMode: true,
  startEdge: 'left'
});

console.log(`\n\n=== FINAL RESULT ===`);
console.log(`Start: (${maze.start.x}, ${maze.start.y})`);
console.log(`Goal: (${maze.goal.x}, ${maze.goal.y})`);
console.log(`Path Length: ${maze.solutionPath.length}`);
console.log(`Expected Range: 20-35`);
console.log(`VALID: ${maze.solutionPath.length >= 20 && maze.solutionPath.length <= 35 ? '✓ YES' : '⚠️ NO'}`);

// Test hypothesis: Does the issue occur in traditional mode too?
console.log('\n\n=== HYPOTHESIS TEST: Traditional Mode ===');
attemptNumber = 0;

const traditionalGen = new MazeGenerator(12345);
const traditionalMaze = traditionalGen.generate({
  difficulty: Difficulty.Medium,
  racingMode: false
});

console.log(`Traditional Mode:`);
console.log(`  Path Length: ${traditionalMaze.solutionPath.length}`);
console.log(`  Expected Range: 20-35`);
console.log(`  VALID: ${traditionalMaze.solutionPath.length >= 20 && traditionalMaze.solutionPath.length <= 35 ? '✓ YES' : '⚠️ NO'}`);

// Test with Easy difficulty (should be easier to satisfy)
console.log('\n\n=== TEST: Easy Difficulty Racing Mode ===');
const easyGen = new MazeGenerator(12345);
const easyMaze = easyGen.generate({
  difficulty: Difficulty.Easy,
  racingMode: true,
  startEdge: 'left'
});

console.log(`Easy Mode:`);
console.log(`  Dimensions: ${easyMaze.width}x${easyMaze.height}`);
console.log(`  Path Length: ${easyMaze.solutionPath.length}`);
console.log(`  Expected Range: 10-18`);
console.log(`  VALID: ${easyMaze.solutionPath.length >= 10 && easyMaze.solutionPath.length <= 18 ? '✓ YES' : '⚠️ NO'}`);

console.log('\n=== Root Cause Analysis ===');
console.log(`
The issue appears to be:
1. Racing mode places start/goal at opposite edges
2. This creates very long paths (entire maze traversal)
3. Traditional mode uses farthest cell from top-left corner
4. Racing mode's farthest-cell calculation from edge position creates excessively long paths

For a 12x15 maze, the optimal path from (0,y) to (11,y') can be very long
due to the recursive backtracking algorithm creating a winding maze.

The maxSolutionLength constraint of 35 is too small for edge-to-edge traversal
in mazes with many dead ends and winding paths.
`);
