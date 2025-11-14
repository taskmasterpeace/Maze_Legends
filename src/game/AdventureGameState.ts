/**
 * Adventure Game State Manager
 *
 * Centralizes state management for all Adventure Mode systems:
 * - Creature system state
 * - Key & Gate system state
 * - Item system state
 * - Player effects
 * - Cross-system interactions
 *
 * @module AdventureGameState
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Player } from '../types/game.types';
import { MazeData } from './types';
import { CreatureManager } from './systems/CreatureManager';
import { KeyGateManager } from './systems/KeyGateManager';
import { ItemManager } from './systems/ItemManager';
import { Gate } from './entities/Gate';
import { Key } from './entities/Key';
import { GatePlacement } from './systems/GatePlacement';
import { AdventurePreset, AdventureModeConfig, ADVENTURE_PRESETS, getCreatureDifficulty } from './config/AdventureConfig';
import { VISUAL } from '../utils/constants';

/**
 * Adventure settings stored in AsyncStorage
 */
export interface AdventureSettings {
  enabled: boolean;
  preset: AdventurePreset;
}

/**
 * Adventure game state
 */
export interface AdventureState {
  config: AdventureModeConfig | null;
  creatureManager: CreatureManager | null;
  keyGateManager: KeyGateManager | null;
  itemManager: ItemManager | null;
  initialized: boolean;
}

/**
 * Adventure Game State Manager
 */
export class AdventureGameStateManager {
  private state: AdventureState;

  constructor() {
    this.state = {
      config: null,
      creatureManager: null,
      keyGateManager: null,
      itemManager: null,
      initialized: false
    };
  }

  /**
   * Load adventure settings from storage
   */
  async loadSettings(): Promise<AdventureSettings> {
    try {
      const saved = await AsyncStorage.getItem('@adventure_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          enabled: parsed.enabled,
          preset: parsed.preset as AdventurePreset
        };
      }
    } catch (error) {
      // Failed to load adventure settings
    }

    // Default: disabled
    return {
      enabled: false,
      preset: AdventurePreset.LITE
    };
  }

  /**
   * Initialize Adventure Mode systems for a new game
   */
  async initialize(mazeData: MazeData, cellSize: number = VISUAL.CELL_SIZE): Promise<void> {
    // Load settings
    const settings = await this.loadSettings();

    if (!settings.enabled) {
      // Adventure Mode disabled - clean up any existing state
      this.state = {
        config: null,
        creatureManager: null,
        keyGateManager: null,
        itemManager: null,
        initialized: false
      };
      return;
    }

    // Get configuration for preset
    this.state.config = ADVENTURE_PRESETS[settings.preset];

    // Initialize Creature System
    if (this.state.config.creatures.enabled) {
      this.state.creatureManager = new CreatureManager(cellSize);
      this.state.creatureManager.initialize(mazeData, {
        enabled: true,
        difficulty: getCreatureDifficulty(settings.preset),
        cellSize
      });
    }

    // Initialize Key & Gate System
    if (this.state.config.gates.enabled) {
      const { gates, keys } = this.initializeGates(mazeData, cellSize);

      this.state.keyGateManager = new KeyGateManager(
        {
          enabled: true,
          player1Inventory: this.createEmptyInventory(1),
          player2Inventory: this.createEmptyInventory(2),
          gates: [],
          keys: []
        },
        gates,
        keys
      );
    }

    // Initialize Item System
    if (this.state.config.items.enabled) {
      const itemCount = this.calculateItemCount(
        mazeData,
        this.state.config.items.spawnRate
      );

      this.state.itemManager = new ItemManager(
        {
          rate: this.state.config.items.spawnRate,
          count: itemCount,
          maxActive: this.state.config.items.maxActive
        },
        cellSize
      );

      this.state.itemManager.initialize(mazeData, {
        enabled: true,
        difficulty: getCreatureDifficulty(settings.preset),
        cellSize
      });
    }

    this.state.initialized = true;

    // Adventure Mode initialized
  }

  /**
   * Update all Adventure Mode systems
   */
  update(
    deltaTime: number,
    players: Player[],
    mazeData: MazeData,
    currentTime: number
  ): void {
    if (!this.state.initialized || !this.state.config) {
      return;
    }

    // Update Creature System
    if (this.state.creatureManager) {
      this.state.creatureManager.update(
        players,
        mazeData.grid,
        mazeData.width,
        mazeData.height,
        deltaTime,
        currentTime
      );
    }

    // Update Key & Gate System
    if (this.state.keyGateManager) {
      // Check key collection for each player
      players.forEach((player, index) => {
        const result = this.state.keyGateManager!.checkKeyCollection(
          (index + 1) as 1 | 2,
          player.position
        );

        if (result.collected) {
          // Key collected
          // TODO: Play sound, show UI feedback
        }
      });

      // Update animations
      this.state.keyGateManager.updateAnimations(deltaTime, currentTime);
    }

    // Update Item System
    if (this.state.itemManager) {
      this.state.itemManager.update(deltaTime, {
        players,
        mazeData,
        currentTime
      }, currentTime);
    }
  }

  /**
   * Check if player is blocked by a gate
   */
  checkGateCollision(playerId: 1 | 2, playerPosition: { x: number; y: number }): boolean {
    if (!this.state.keyGateManager) {
      return false;
    }

    const result = this.state.keyGateManager.checkGateCollision(playerId, playerPosition);
    return result.blocked;
  }

  /**
   * Get all managers (for rendering)
   */
  getManagers() {
    return {
      creatureManager: this.state.creatureManager,
      keyGateManager: this.state.keyGateManager,
      itemManager: this.state.itemManager
    };
  }

  /**
   * Get configuration
   */
  getConfig(): AdventureModeConfig | null {
    return this.state.config;
  }

  /**
   * Check if Adventure Mode is active
   */
  isActive(): boolean {
    return this.state.initialized && this.state.config !== null;
  }

  /**
   * PRIVATE METHODS
   */

  /**
   * Initialize gates and keys
   */
  private initializeGates(mazeData: MazeData, cellSize: number): { gates: Gate[]; keys: Key[] } {
    if (!this.state.config) {
      return { gates: [], keys: [] };
    }

    // Map preset to difficulty for gate placement
    const difficulty = this.state.config.preset === AdventurePreset.LITE
      ? 'easy' as any
      : this.state.config.preset === AdventurePreset.STANDARD
      ? 'medium' as any
      : 'hard' as any;

    // Use GatePlacement system to place gates
    const gatePlacement = new GatePlacement();
    return gatePlacement.placeGatesAndKeys(
      mazeData,
      difficulty,
      cellSize
    );
  }

  /**
   * Create empty inventory
   */
  private createEmptyInventory(playerId: 1 | 2) {
    return {
      playerId,
      keys: {
        standard: 0,
        sequenceA: 0,
        sequenceB: 0
      },
      gatesUnlocked: []
    };
  }

  /**
   * Calculate item count based on maze size and spawn rate
   */
  private calculateItemCount(mazeData: MazeData, spawnRate: 'low' | 'medium' | 'high'): number {
    const mazeArea = mazeData.width * mazeData.height;

    // Base rate: 1 item per 50 cells
    const baseCount = Math.floor(mazeArea / 50);

    const multipliers = {
      low: 0.5,
      medium: 1.0,
      high: 1.5
    };

    return Math.max(2, Math.floor(baseCount * multipliers[spawnRate]));
  }

  /**
   * Cleanup
   */
  dispose(): void {
    if (this.state.creatureManager) {
      this.state.creatureManager.dispose();
    }

    this.state = {
      config: null,
      creatureManager: null,
      keyGateManager: null,
      itemManager: null,
      initialized: false
    };
  }
}
