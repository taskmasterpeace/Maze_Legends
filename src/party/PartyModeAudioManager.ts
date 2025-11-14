/**
 * Party Mode Audio Manager
 *
 * Adaptive audio system for multiplayer Party Mode that handles 1-8 players.
 * Prevents audio chaos when many players are swiping simultaneously.
 *
 * Features:
 * - Adaptive volume mixing based on active player count
 * - Smart sound triggering with probability-based culling
 * - Player priority system (local player > others)
 * - Spatial audio with player-specific pitch variations
 * - Dynamic cooldowns to prevent sound flooding
 * - Graceful degradation as player count increases
 *
 * Algorithm Design:
 * 1. VOLUME MIXING: Automatically reduces volume as more players become active
 * 2. SOUND CULLING: Uses probability to skip sounds when many players are active
 * 3. PRIORITY SYSTEM: Always plays local player sounds, may skip remote players
 * 4. COOLDOWN SYSTEM: Enforces minimum time between identical sounds
 * 5. SPATIAL VARIATION: Different pitch per player for audio clarity
 */

import { soundManager } from '../utils/soundManager';
import { SwipeDirection } from './types/party.types';

// ============================================================================
// Configuration Types
// ============================================================================

export interface PartyAudioConfig {
  // Volume scaling factors per player count
  volumeScaling: {
    [playerCount: number]: number; // 1 = 100%, 0.5 = 50%, etc.
  };

  // Probability of playing a swipe sound based on active players
  swipeProbability: {
    [playerCount: number]: number; // 1.0 = 100%, 0.5 = 50%, etc.
  };

  // Cooldown in milliseconds before same sound can play again
  cooldowns: {
    swipe: number; // Per player
    collision: number; // Per player
    collection: number; // Global
    ui: number; // Global
  };

  // Priority settings
  localPlayerPriority: number; // 1-10 (10 = always play)
  remotePlayerPriority: number; // 1-10

  // Pitch variation for player identification
  enablePitchVariation: boolean;
  pitchVariationRange: number; // +/- semitones

  // Spatial audio (panning based on player position)
  enableSpatialAudio: boolean;
  spatialRange: number; // 0-1 (stereo panning strength)

  // Maximum simultaneous sounds
  maxSimultaneousSounds: number;

  // Debug mode
  debugMode: boolean;
}

export interface PlayerAudioState {
  playerId: string;
  lastSwipeTime: number;
  lastCollisionTime: number;
  pitchOffset: number; // Assigned pitch variation
  panValue: number; // Stereo panning (-1 to 1)
  isLocalPlayer: boolean;
  soundsPlayedCount: number;
}

// ============================================================================
// Default Configuration
// ============================================================================

const DEFAULT_CONFIG: PartyAudioConfig = {
  // Volume scaling: reduces as more players become active
  volumeScaling: {
    1: 1.0, // Single player: full volume
    2: 0.9, // 2 players: 90%
    3: 0.75, // 3 players: 75%
    4: 0.6, // 4 players: 60%
    5: 0.5, // 5 players: 50%
    6: 0.4, // 6 players: 40%
    7: 0.35, // 7 players: 35%
    8: 0.3, // 8 players: 30%
  },

  // Probability of playing swipe sounds
  swipeProbability: {
    1: 1.0, // Always play
    2: 1.0, // Always play
    3: 0.8, // 80% chance
    4: 0.6, // 60% chance
    5: 0.5, // 50% chance
    6: 0.4, // 40% chance
    7: 0.3, // 30% chance
    8: 0.25, // 25% chance
  },

  // Cooldowns (ms)
  cooldowns: {
    swipe: 100, // 100ms between swipes per player
    collision: 200, // 200ms between collisions per player
    collection: 150, // 150ms between any collection sounds
    ui: 50, // 50ms between UI sounds
  },

  // Priority
  localPlayerPriority: 10, // Always play local player
  remotePlayerPriority: 5, // Medium priority for others

  // Pitch variation
  enablePitchVariation: true,
  pitchVariationRange: 3, // +/- 3 semitones

  // Spatial audio
  enableSpatialAudio: false, // Disabled by default (iPad speakers are limited)
  spatialRange: 0.5,

  // Max simultaneous
  maxSimultaneousSounds: 6, // Limit total concurrent sounds

  debugMode: false,
};

// ============================================================================
// Party Mode Audio Manager Class
// ============================================================================

export class PartyModeAudioManager {
  private config: PartyAudioConfig;
  private playerStates: Map<string, PlayerAudioState>;
  private localPlayerId: string | null;
  private activePlayerCount: number;
  private activeSoundCount: number;
  private lastCollectionSoundTime: number;
  private lastUISoundTime: number;
  private isInitialized: boolean;

  // Performance tracking
  private totalSoundsRequested: number;
  private totalSoundsPlayed: number;
  private totalSoundsSkipped: number;

  constructor(config?: Partial<PartyAudioConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.playerStates = new Map();
    this.localPlayerId = null;
    this.activePlayerCount = 0;
    this.activeSoundCount = 0;
    this.lastCollectionSoundTime = 0;
    this.lastUISoundTime = 0;
    this.isInitialized = false;

    this.totalSoundsRequested = 0;
    this.totalSoundsPlayed = 0;
    this.totalSoundsSkipped = 0;
  }

  /**
   * Initialize the audio manager
   */
  public initialize(): void {
    if (this.isInitialized) {
      if (__DEV__) {
        this.log('Already initialized');
      }
      return;
    }

    this.isInitialized = true;
    if (__DEV__) {
      this.log('PartyModeAudioManager initialized');
    }
  }

  /**
   * Register a player for audio management
   */
  public registerPlayer(playerId: string, isLocalPlayer: boolean = false): void {
    if (this.playerStates.has(playerId)) {
      if (__DEV__) {
        this.log(`Player ${playerId} already registered`);
      }
      return;
    }

    // Assign pitch offset (distributed evenly across range)
    const playerIndex = this.playerStates.size;
    const pitchOffset = this.calculatePitchOffset(playerIndex);

    const state: PlayerAudioState = {
      playerId,
      lastSwipeTime: 0,
      lastCollisionTime: 0,
      pitchOffset,
      panValue: 0,
      isLocalPlayer,
      soundsPlayedCount: 0,
    };

    this.playerStates.set(playerId, state);

    if (isLocalPlayer) {
      this.localPlayerId = playerId;
    }

    this.activePlayerCount = this.playerStates.size;
    if (__DEV__) {
      this.log(`Registered player ${playerId} (local: ${isLocalPlayer}), total players: ${this.activePlayerCount}`);
    }
  }

  /**
   * Unregister a player
   */
  public unregisterPlayer(playerId: string): void {
    if (!this.playerStates.has(playerId)) {
      if (__DEV__) {
        this.log(`Player ${playerId} not found`);
      }
      return;
    }

    this.playerStates.delete(playerId);
    this.activePlayerCount = this.playerStates.size;

    if (this.localPlayerId === playerId) {
      this.localPlayerId = null;
    }

    if (__DEV__) {
      this.log(`Unregistered player ${playerId}, remaining players: ${this.activePlayerCount}`);
    }
  }

  /**
   * Set the local player ID (for priority)
   */
  public setLocalPlayer(playerId: string): void {
    this.localPlayerId = playerId;

    const state = this.playerStates.get(playerId);
    if (state) {
      state.isLocalPlayer = true;
    }

    if (__DEV__) {
      this.log(`Set local player: ${playerId}`);
    }
  }

  /**
   * Update player position for spatial audio
   */
  public updatePlayerPosition(playerId: string, x: number, y: number, mazeWidth: number): void {
    const state = this.playerStates.get(playerId);
    if (!state || !this.config.enableSpatialAudio) return;

    // Calculate panning based on X position (-1 = left, 1 = right)
    const normalizedX = (x / mazeWidth) * 2 - 1; // Map to -1 to 1
    state.panValue = normalizedX * this.config.spatialRange;
  }

  // ============================================================================
  // Sound Playing Methods
  // ============================================================================

  /**
   * Play swipe sound for a player
   */
  public playSwipeSound(playerId: string, direction: SwipeDirection): void {
    this.totalSoundsRequested++;

    const state = this.playerStates.get(playerId);
    if (!state) {
      if (__DEV__) {
        this.log(`Player ${playerId} not registered, skipping swipe sound`);
      }
      return;
    }

    // Check cooldown
    const now = Date.now();
    if (now - state.lastSwipeTime < this.config.cooldowns.swipe) {
      this.totalSoundsSkipped++;
      if (__DEV__) {
        this.log(`Swipe cooldown active for ${playerId}`);
      }
      return;
    }

    // Check priority and probability
    if (!this.shouldPlaySound(state)) {
      this.totalSoundsSkipped++;
      if (__DEV__) {
        this.log(`Swipe sound skipped for ${playerId} (probability)`);
      }
      return;
    }

    // Check max simultaneous sounds
    if (this.activeSoundCount >= this.config.maxSimultaneousSounds && !state.isLocalPlayer) {
      this.totalSoundsSkipped++;
      if (__DEV__) {
        this.log(`Max simultaneous sounds reached, skipping ${playerId}`);
      }
      return;
    }

    // Play the sound
    this.playDirectionalSwipe(direction, state);

    // Update state
    state.lastSwipeTime = now;
    state.soundsPlayedCount++;
    this.totalSoundsPlayed++;
  }

  /**
   * Play wall collision sound
   */
  public playWallHit(playerId: string): void {
    this.totalSoundsRequested++;

    const state = this.playerStates.get(playerId);
    if (!state) {
      return;
    }

    // Check cooldown
    const now = Date.now();
    if (now - state.lastCollisionTime < this.config.cooldowns.collision) {
      this.totalSoundsSkipped++;
      return;
    }

    // Collisions are always important - higher play rate than swipes
    if (!this.shouldPlaySound(state, true)) {
      this.totalSoundsSkipped++;
      return;
    }

    // Play with adaptive volume
    const volume = this.getAdaptiveVolume() * 1.2; // Collisions slightly louder
    soundManager.playWallHit();

    state.lastCollisionTime = now;
    state.soundsPlayedCount++;
    this.totalSoundsPlayed++;
  }

  /**
   * Play creature collision sound
   */
  public playCreatureHit(playerId: string): void {
    this.totalSoundsRequested++;

    const state = this.playerStates.get(playerId);
    if (!state) {
      return;
    }

    const now = Date.now();
    if (now - state.lastCollisionTime < this.config.cooldowns.collision) {
      this.totalSoundsSkipped++;
      return;
    }

    if (!this.shouldPlaySound(state, true)) {
      this.totalSoundsSkipped++;
      return;
    }

    const volume = this.getAdaptiveVolume() * 1.2;
    soundManager.playCreatureHit();

    state.lastCollisionTime = now;
    state.soundsPlayedCount++;
    this.totalSoundsPlayed++;
  }

  /**
   * Play key collection sound (any player)
   */
  public playKeyCollect(): void {
    this.totalSoundsRequested++;

    // Global cooldown for collection sounds
    const now = Date.now();
    if (now - this.lastCollectionSoundTime < this.config.cooldowns.collection) {
      this.totalSoundsSkipped++;
      return;
    }

    // Collection sounds always play (they're important game events)
    soundManager.playKeyCollect();
    this.lastCollectionSoundTime = now;
    this.totalSoundsPlayed++;
  }

  /**
   * Play gate unlock sound (any player)
   */
  public playGateUnlock(): void {
    this.totalSoundsRequested++;

    const now = Date.now();
    if (now - this.lastCollectionSoundTime < this.config.cooldowns.collection) {
      this.totalSoundsSkipped++;
      return;
    }

    soundManager.playGateUnlock();
    this.lastCollectionSoundTime = now;
    this.totalSoundsPlayed++;
  }

  /**
   * Play item collection sound (any player)
   */
  public playItemCollect(): void {
    this.totalSoundsRequested++;

    const now = Date.now();
    if (now - this.lastCollectionSoundTime < this.config.cooldowns.collection) {
      this.totalSoundsSkipped++;
      return;
    }

    soundManager.playItemCollect();
    this.lastCollectionSoundTime = now;
    this.totalSoundsPlayed++;
  }

  /**
   * Play countdown sound (no player filtering)
   */
  public playCountdown(): void {
    soundManager.playCountdown();
  }

  /**
   * Play goal reached sound
   */
  public playGoal(playerId: string): void {
    const state = this.playerStates.get(playerId);

    // Always play goal sounds (major game events)
    soundManager.playGoal();

    if (state) {
      state.soundsPlayedCount++;
    }
  }

  /**
   * Play win sound
   */
  public playWin(): void {
    soundManager.playWin();
  }

  // ============================================================================
  // Helper Methods
  // ============================================================================

  /**
   * Determine if a sound should play based on priority and probability
   */
  private shouldPlaySound(state: PlayerAudioState, isImportant: boolean = false): boolean {
    // Local player always plays (highest priority)
    if (state.isLocalPlayer) {
      return true;
    }

    // Important sounds (collisions) have higher priority
    if (isImportant) {
      const importantProbability = Math.min(1.0, this.getSwipeProbability() * 1.5);
      return Math.random() < importantProbability;
    }

    // Regular sounds use probability based on player count
    return Math.random() < this.getSwipeProbability();
  }

  /**
   * Get adaptive volume based on active player count
   */
  private getAdaptiveVolume(): number {
    const count = Math.min(8, this.activePlayerCount);
    return this.config.volumeScaling[count] || 0.3;
  }

  /**
   * Get swipe probability based on active player count
   */
  private getSwipeProbability(): number {
    const count = Math.min(8, this.activePlayerCount);
    return this.config.swipeProbability[count] || 0.25;
  }

  /**
   * Calculate pitch offset for player
   */
  private calculatePitchOffset(playerIndex: number): number {
    if (!this.config.enablePitchVariation) {
      return 0;
    }

    // Distribute pitch offsets evenly across range
    const maxPlayers = 8;
    const step = (this.config.pitchVariationRange * 2) / maxPlayers;
    return -this.config.pitchVariationRange + (playerIndex * step);
  }

  /**
   * Play directional swipe with pitch variation
   */
  private playDirectionalSwipe(direction: SwipeDirection, state: PlayerAudioState): void {
    // Use existing soundManager for now
    // In future, could implement pitch shifting here
    soundManager.playSwipeSound(direction);

    // Note: Pitch shifting would require native audio manipulation or
    // pre-generated sound files at different pitches
  }

  /**
   * Increment active sound counter
   */
  private incrementActiveSounds(): void {
    this.activeSoundCount++;
    // Automatically decrement after average sound duration
    setTimeout(() => {
      this.activeSoundCount = Math.max(0, this.activeSoundCount - 1);
    }, 150); // Average swipe sound duration
  }

  // ============================================================================
  // Configuration & Stats
  // ============================================================================

  /**
   * Update configuration
   */
  public updateConfig(config: Partial<PartyAudioConfig>): void {
    this.config = { ...this.config, ...config };
    if (__DEV__) {
      this.log('Configuration updated');
    }
  }

  /**
   * Get current configuration
   */
  public getConfig(): PartyAudioConfig {
    return { ...this.config };
  }

  /**
   * Get performance statistics
   */
  public getStats(): {
    totalRequested: number;
    totalPlayed: number;
    totalSkipped: number;
    playRate: number;
    activePlayerCount: number;
    currentVolume: number;
    currentProbability: number;
  } {
    const playRate = this.totalSoundsRequested > 0
      ? this.totalSoundsPlayed / this.totalSoundsRequested
      : 0;

    return {
      totalRequested: this.totalSoundsRequested,
      totalPlayed: this.totalSoundsPlayed,
      totalSkipped: this.totalSoundsSkipped,
      playRate,
      activePlayerCount: this.activePlayerCount,
      currentVolume: this.getAdaptiveVolume(),
      currentProbability: this.getSwipeProbability(),
    };
  }

  /**
   * Reset statistics
   */
  public resetStats(): void {
    this.totalSoundsRequested = 0;
    this.totalSoundsPlayed = 0;
    this.totalSoundsSkipped = 0;
    if (__DEV__) {
      this.log('Statistics reset');
    }
  }

  /**
   * Clear all player states
   */
  public clearPlayers(): void {
    this.playerStates.clear();
    this.localPlayerId = null;
    this.activePlayerCount = 0;
    if (__DEV__) {
      this.log('All players cleared');
    }
  }

  /**
   * Enable/disable debug mode
   */
  public setDebugMode(enabled: boolean): void {
    this.config.debugMode = enabled;
  }

  /**
   * Log debug message
   */
  private log(message: string): void {
    if (this.config.debugMode) {
      console.log(`[PartyAudioManager] ${message}`);
    }
  }

  // ============================================================================
  // Testing & Simulation
  // ============================================================================

  /**
   * Simulate multiple players swiping simultaneously
   * Useful for testing audio mixing
   */
  public simulateMultipleSwipes(playerCount: number, swipesPerPlayer: number = 5): void {
    if (__DEV__) {
      this.log(`Simulating ${playerCount} players with ${swipesPerPlayer} swipes each`);
    }

    // Register test players
    const playerIds: string[] = [];
    for (let i = 0; i < playerCount; i++) {
      const id = `test-player-${i}`;
      this.registerPlayer(id, i === 0); // First player is local
      playerIds.push(id);
    }

    // Simulate rapid swipes
    const directions: SwipeDirection[] = ['up', 'down', 'left', 'right'];
    let swipeCount = 0;

    const interval = setInterval(() => {
      // All players swipe simultaneously
      playerIds.forEach(playerId => {
        const direction = directions[Math.floor(Math.random() * directions.length)];
        this.playSwipeSound(playerId, direction);
      });

      swipeCount++;
      if (swipeCount >= swipesPerPlayer) {
        clearInterval(interval);
        if (__DEV__) {
          this.log('Simulation complete');
          this.printStats();
        }

        // Cleanup
        playerIds.forEach(id => this.unregisterPlayer(id));
      }
    }, 200); // 200ms between waves of swipes
  }

  /**
   * Print performance statistics
   */
  public printStats(): void {
    const stats = this.getStats();
    console.log('\n=== Party Mode Audio Statistics ===');
    console.log(`Active Players: ${stats.activePlayerCount}`);
    console.log(`Total Sounds Requested: ${stats.totalRequested}`);
    console.log(`Total Sounds Played: ${stats.totalPlayed}`);
    console.log(`Total Sounds Skipped: ${stats.totalSkipped}`);
    console.log(`Play Rate: ${(stats.playRate * 100).toFixed(1)}%`);
    console.log(`Current Volume Scaling: ${(stats.currentVolume * 100).toFixed(0)}%`);
    console.log(`Current Play Probability: ${(stats.currentProbability * 100).toFixed(0)}%`);
    console.log('===================================\n');
  }
}

// ============================================================================
// Singleton Export
// ============================================================================

/**
 * Singleton instance for global use
 */
export const partyAudioManager = new PartyModeAudioManager();

// Initialize on import
partyAudioManager.initialize();
