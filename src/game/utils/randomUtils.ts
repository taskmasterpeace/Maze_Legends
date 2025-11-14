/**
 * Random Utilities
 * Provides seeded random number generation and Fisher-Yates shuffle
 */

/**
 * Seeded Random Number Generator (Mulberry32)
 * Returns a function that generates deterministic random numbers
 */
export class SeededRandom {
  private seed: number;

  constructor(seed: number = Date.now()) {
    this.seed = seed >>> 0; // Ensure positive 32-bit integer
  }

  /**
   * Generate next random number between 0 and 1
   */
  next(): number {
    let t = (this.seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /**
   * Generate random integer between min (inclusive) and max (exclusive)
   */
  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min)) + min;
  }

  /**
   * Generate random number between min and max
   */
  nextRange(min: number, max: number): number {
    return this.next() * (max - min) + min;
  }

  /**
   * Reset the seed
   */
  setSeed(seed: number): void {
    this.seed = seed >>> 0;
  }

  /**
   * Get current seed
   */
  getSeed(): number {
    return this.seed;
  }
}

/**
 * Fisher-Yates shuffle algorithm
 * Properly shuffles array in-place with uniform distribution
 *
 * @param array - Array to shuffle
 * @param rng - Random number generator (optional, uses Math.random if not provided)
 * @returns The shuffled array (same reference)
 */
export function fisherYatesShuffle<T>(
  array: T[],
  rng?: SeededRandom
): T[] {
  const random = rng || { next: () => Math.random() };

  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(random.next() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }

  return array;
}

/**
 * Create a shuffled copy of an array
 */
export function shuffledCopy<T>(
  array: T[],
  rng?: SeededRandom
): T[] {
  const copy = [...array];
  return fisherYatesShuffle(copy, rng);
}

/**
 * Select random element from array
 */
export function randomElement<T>(
  array: T[],
  rng?: SeededRandom
): T {
  const random = rng || { next: () => Math.random() };
  return array[Math.floor(random.next() * array.length)];
}

/**
 * Generate random boolean
 */
export function randomBool(probability: number = 0.5, rng?: SeededRandom): boolean {
  const random = rng || { next: () => Math.random() };
  return random.next() < probability;
}
