/**
 * Diagnostic script to analyze racing mode validation failures
 */

import { MazeGenerator } from '../MazeGenerator';
import { Difficulty } from '../types';

console.log('=== Racing Mode Diagnostic Analysis ===\n');

// Test Medium difficulty with racing mode
console.log('1. Testing Medium Difficulty with Racing Mode (100 iterations)');
console.log('----------------------------------------------------------------');

const pathLengths: number[] = [];
const validationFailures: number[] = [];
let totalFailures = 0;

for (let i = 0; i < 100; i++) {
  const generator = new MazeGenerator(10000 + i);

  // Capture console.warn
  const originalWarn = console.warn;
  let warned = false;
  console.warn = (...args: any[]) => {
    if (args[0]?.includes('Failed to generate valid maze')) {
      warned = true;
      totalFailures++;
    }
  };

  const maze = generator.generate({
    difficulty: Difficulty.Medium,
    racingMode: true,
    startEdge: 'left'
  });

  console.warn = originalWarn;

  if (warned) {
    validationFailures.push(i);
  }

  pathLengths.push(maze.solutionPath.length);
}

const min = Math.min(...pathLengths);
const max = Math.max(...pathLengths);
const avg = pathLengths.reduce((a, b) => a + b, 0) / pathLengths.length;
const stdDev = Math.sqrt(
  pathLengths.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / pathLengths.length
);

console.log(`Path Length Statistics:`);
console.log(`  Min: ${min}`);
console.log(`  Max: ${max}`);
console.log(`  Avg: ${avg.toFixed(2)}`);
console.log(`  StdDev: ${stdDev.toFixed(2)}`);
console.log(`  Expected Range: 20-35 (Medium difficulty)`);
console.log(`\nValidation Failures: ${totalFailures}/${100} (${(totalFailures / 100 * 100).toFixed(1)}%)`);

if (validationFailures.length > 0) {
  console.log(`Failed on iterations: ${validationFailures.slice(0, 10).join(', ')}${validationFailures.length > 10 ? '...' : ''}`);
}

// Find outliers (path lengths outside expected range)
const outliers = pathLengths.filter(len => len < 20 || len > 35);
console.log(`\nOutliers (outside 20-35): ${outliers.length}/${100} (${(outliers.length / 100 * 100).toFixed(1)}%)`);
if (outliers.length > 0) {
  console.log(`  Outlier values: ${outliers.slice(0, 10).join(', ')}${outliers.length > 10 ? '...' : ''}`);
}

// Test a specific failing case
console.log('\n\n2. Analyzing a Specific Failing Case');
console.log('----------------------------------------------------------------');

const testGen = new MazeGenerator(10000);
const testMaze = testGen.generate({
  difficulty: Difficulty.Medium,
  racingMode: true,
  startEdge: 'left'
});

console.log(`Dimensions: ${testMaze.width}x${testMaze.height}`);
console.log(`Start: (${testMaze.start.x}, ${testMaze.start.y})`);
console.log(`Goal: (${testMaze.goal.x}, ${testMaze.goal.y})`);
console.log(`Solution Path Length: ${testMaze.solutionPath.length}`);
console.log(`Expected Range: 20-35`);
console.log(`Metrics:`, testMaze.metrics);

// Manhattan distance
const manhattan = Math.abs(testMaze.goal.x - testMaze.start.x) +
                  Math.abs(testMaze.goal.y - testMaze.start.y);
console.log(`Manhattan Distance: ${manhattan}`);

// Test without racing mode for comparison
console.log('\n\n3. Comparing with Traditional Mode (same seed)');
console.log('----------------------------------------------------------------');

const traditionalGen = new MazeGenerator(10000);
const traditionalMaze = traditionalGen.generate({
  difficulty: Difficulty.Medium,
  racingMode: false
});

console.log(`Traditional Mode:`);
console.log(`  Dimensions: ${traditionalMaze.width}x${traditionalMaze.height}`);
console.log(`  Start: (${traditionalMaze.start.x}, ${traditionalMaze.start.y})`);
console.log(`  Goal: (${traditionalMaze.goal.x}, ${traditionalMaze.goal.y})`);
console.log(`  Solution Path Length: ${traditionalMaze.solutionPath.length}`);
console.log(`  Expected Range: 20-35`);

// Test all edges
console.log('\n\n4. Testing All Edges (Medium difficulty, seed 12345)');
console.log('----------------------------------------------------------------');

const edges: Array<'left' | 'top' | 'right' | 'bottom'> = ['left', 'top', 'right', 'bottom'];
edges.forEach(edge => {
  const gen = new MazeGenerator(12345);

  let warned = false;
  const originalWarn = console.warn;
  console.warn = () => { warned = true; };

  const maze = gen.generate({
    difficulty: Difficulty.Medium,
    racingMode: true,
    startEdge: edge
  });

  console.warn = originalWarn;

  console.log(`${edge.toUpperCase()} edge:`);
  console.log(`  Start: (${maze.start.x}, ${maze.start.y})`);
  console.log(`  Goal: (${maze.goal.x}, ${maze.goal.y})`);
  console.log(`  Path Length: ${maze.solutionPath.length} ${maze.solutionPath.length > 35 ? '⚠️ EXCEEDS MAX' : '✓'}`);
  console.log(`  Validation Failed: ${warned ? '⚠️ YES' : '✓ No'}`);
});

// Test Expert and Insane
console.log('\n\n5. Testing Expert and Insane Difficulties');
console.log('----------------------------------------------------------------');

[Difficulty.Expert, Difficulty.Insane].forEach(difficulty => {
  const stats = { min: Infinity, max: -Infinity, sum: 0, failures: 0 };
  const iterations = 20;

  for (let i = 0; i < iterations; i++) {
    const gen = new MazeGenerator(30000 + i);

    let warned = false;
    const originalWarn = console.warn;
    console.warn = () => { warned = true; };

    const maze = gen.generate({
      difficulty,
      racingMode: true,
      startEdge: 'left'
    });

    console.warn = originalWarn;

    stats.min = Math.min(stats.min, maze.solutionPath.length);
    stats.max = Math.max(stats.max, maze.solutionPath.length);
    stats.sum += maze.solutionPath.length;
    if (warned) stats.failures++;
  }

  const avg = stats.sum / iterations;
  const config = difficulty === Difficulty.Expert ? '60-1200' : '100-2500';

  console.log(`${difficulty.toUpperCase()}:`);
  console.log(`  Path Length: min ${stats.min}, max ${stats.max}, avg ${avg.toFixed(2)}`);
  console.log(`  Expected Range: ${config}`);
  console.log(`  Validation Failures: ${stats.failures}/${iterations}`);
});

console.log('\n=== End of Diagnostic Analysis ===');
