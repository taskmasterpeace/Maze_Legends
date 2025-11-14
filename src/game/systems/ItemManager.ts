/**
 * Item Manager
 *
 * Main orchestrator for the Item System:
 * - Spawning (via ItemSpawner)
 * - Collection (proximity check)
 * - Inventory management (3 slots per player)
 * - Item usage (cooldowns, effects)
 * - Active effect updates (timers)
 * - Mystery box logic (rubber-banding)
 *
 * Performance Budget: <2.4ms per frame
 *
 * @module ItemManager
 */

import {
  MazeData,
  ItemSpawn,
  ItemSpawnConfig,
  PlayerItemInventory,
  ItemActiveEffect,
  ItemSystemState,
  Position
} from '../types';
import { Item, ItemType, ItemRarity, ActiveEffect } from '../entities/Item';
import { ItemSpawner } from './ItemSpawner';
import { ItemFactory } from './ItemFactory';
import { ItemEffects, GameStateForEffects } from './ItemEffects';
import { ITEM, VISUAL } from '../../utils/constants';

/**
 * Item collection event
 */
export interface ItemCollectionEvent {
  playerIndex: 0 | 1;
  item: Item;
  fromMysteryBox: boolean;
  rarity: ItemRarity;
}

/**
 * Item usage result
 */
export interface ItemUsageResult {
  success: boolean;
  effect?: ActiveEffect;
  message?: string;
}

/**
 * Item Manager Options
 */
export interface ItemManagerOptions {
  enabled: boolean;
  difficulty: 'easy' | 'medium' | 'hard';
  cellSize?: number;
}

/**
 * Item Manager
 */
export class ItemManager {
  private spawner: ItemSpawner;
  private factory: ItemFactory;
  private state: ItemSystemState;
  private onCollectionCallback?: (event: ItemCollectionEvent) => void;

  constructor(config: ItemSpawnConfig, cellSize: number = VISUAL.CELL_SIZE) {
    this.spawner = new ItemSpawner(config, cellSize);
    this.factory = new ItemFactory();

    // Initialize empty state
    this.state = {
      enabled: true,
      itemSpawns: [],
      player1Inventory: this.createEmptyInventory(),
      player2Inventory: this.createEmptyInventory(),
      activeEffects: [],
      temporaryWalls: []
    };
  }

  /**
   * Initialize for new game
   */
  initialize(mazeData: MazeData, options: ItemManagerOptions): void {
    if (!options.enabled) {
      this.state.enabled = false;
      this.state.itemSpawns = [];
      return;
    }

    this.state.enabled = true;
    this.state.itemSpawns = this.spawner.initializeSpawns(mazeData);
    this.state.player1Inventory = this.createEmptyInventory();
    this.state.player2Inventory = this.createEmptyInventory();
    this.state.activeEffects = [];
    this.state.temporaryWalls = [];
  }

  /**
   * Update item system (called every frame)
   */
  update(deltaTime: number, gameState: GameStateForEffects, currentTime: number): void {
    if (!this.state.enabled) return;

    const startTime = performance.now();

    // Update spawner (check for respawning)
    this.spawner.update(this.state.itemSpawns, currentTime);

    // Update active effects
    this.updateActiveEffects(deltaTime);

    // Clean up expired temporary walls
    this.cleanupTemporaryWalls(currentTime);

    // Check item collection
    this.checkItemCollection(gameState);

    const elapsed = performance.now() - startTime;
    if (elapsed > 2.4) {
      console.warn(`ItemManager update took ${elapsed.toFixed(2)}ms (budget: 2.4ms)`);
    }
  }

  /**
   * Get current state
   */
  getState(): ItemSystemState {
    return this.state;
  }

  /**
   * Get inventory for player
   */
  getInventory(playerIndex: 0 | 1): PlayerItemInventory {
    return playerIndex === 0 ? this.state.player1Inventory : this.state.player2Inventory;
  }

  /**
   * Use item from inventory slot
   */
  useItem(
    playerIndex: 0 | 1,
    slotIndex: number,
    gameState: GameStateForEffects,
    targetPosition?: Position
  ): ItemUsageResult {
    const inventory = this.getInventory(playerIndex);

    // Check slot index
    if (slotIndex < 0 || slotIndex >= ITEM.INVENTORY_SLOTS) {
      return { success: false, message: 'Invalid slot' };
    }

    // Check cooldown
    const now = Date.now();
    if (now - inventory.lastUsedTime < ITEM.GLOBAL_COOLDOWN) {
      return { success: false, message: 'Cooldown active' };
    }

    // Get item from slot
    const item = inventory.items[slotIndex];
    if (!item) {
      return { success: false, message: 'Empty slot' };
    }

    // Use item
    const effect = item.use(playerIndex, gameState, targetPosition);

    // Apply effect
    if (effect) {
      // Check if it's an instant effect (duration = 0)
      if (effect.duration === 0) {
        // Apply instant effect
        this.applyInstantEffect(effect.type, playerIndex, gameState);
      } else {
        // Add to active effects
        this.state.activeEffects.push(effect);
      }
    }

    // Remove from inventory
    inventory.items[slotIndex] = null;
    inventory.lastUsedTime = now;

    return { success: true, effect: effect || undefined };
  }

  /**
   * Set collection callback (for UI feedback)
   */
  onCollection(callback: (event: ItemCollectionEvent) => void): void {
    this.onCollectionCallback = callback;
  }

  /**
   * Check if player has specific effect active
   */
  hasActiveEffect(playerIndex: 0 | 1, effectType: string): boolean {
    return this.state.activeEffects.some(
      e => e.playerIndex === playerIndex && e.type === effectType
    );
  }

  /**
   * Get active effect for player
   */
  getActiveEffect(playerIndex: 0 | 1, effectType: string): ItemActiveEffect | undefined {
    return this.state.activeEffects.find(
      e => e.playerIndex === playerIndex && e.type === effectType
    );
  }

  /**
   * PRIVATE METHODS
   */

  /**
   * Create empty inventory
   */
  private createEmptyInventory(): PlayerItemInventory {
    return {
      items: [null, null, null],
      activeItemIndex: null,
      lastUsedTime: 0
    };
  }

  /**
   * Check item collection (proximity-based)
   */
  private checkItemCollection(gameState: GameStateForEffects): void {
    this.state.itemSpawns.forEach(spawn => {
      if (!spawn.isActive) return;

      // Check each player
      [0, 1].forEach((playerIndex) => {
        const player = gameState.players[playerIndex];
        const distance = this.spawner.worldDistance(player.position, spawn.worldPosition);

        if (distance < ITEM.COLLECTION_RADIUS) {
          this.collectItem(spawn, playerIndex as 0 | 1, gameState);
        }
      });
    });
  }

  /**
   * Collect item
   */
  private collectItem(
    spawn: ItemSpawn,
    playerIndex: 0 | 1,
    gameState: GameStateForEffects
  ): void {
    const inventory = this.getInventory(playerIndex);

    // Check if inventory has space
    const emptySlot = inventory.items.findIndex(slot => slot === null);
    if (emptySlot === -1) {
      // Inventory full - TODO: show tooltip
      return;
    }

    // Determine item (mystery box or known)
    let itemType = spawn.itemType as ItemType;
    let fromMysteryBox = false;

    if (spawn.mysteryBox) {
      itemType = this.rollMysteryBox(playerIndex, gameState);
      fromMysteryBox = true;
    }

    // Create item instance
    const item = this.factory.create(itemType);

    // Add to inventory
    inventory.items[emptySlot] = item;

    // Deactivate spawn
    spawn.isActive = false;

    // Trigger callback
    if (this.onCollectionCallback) {
      this.onCollectionCallback({
        playerIndex,
        item,
        fromMysteryBox,
        rarity: item.rarity
      });
    }
  }

  /**
   * Roll mystery box item with rubber-banding
   */
  private rollMysteryBox(playerIndex: 0 | 1, gameState: GameStateForEffects): ItemType {
    // Calculate progress (0 = at start, 1 = at goal)
    const player1Progress = this.calculateProgress(0, gameState);
    const player2Progress = this.calculateProgress(1, gameState);

    // Determine if this player is losing
    const isLosingPlayer = playerIndex === 0
      ? player1Progress < player2Progress
      : player2Progress < player1Progress;

    // Adjust rarity odds based on rubber-banding
    const rand = Math.random();

    let rareCutoff: number;
    let epicCutoff: number;

    if (isLosingPlayer) {
      // Better odds for losing player
      rareCutoff = 0.4; // 40% common, 60% rare+
      epicCutoff = 0.8; // 20% of that 60% is epic
    } else {
      // Normal odds
      rareCutoff = 0.65; // 65% common, 35% rare+
      epicCutoff = 0.9; // ~14% of that 35% is epic
    }

    if (rand < rareCutoff) {
      return this.selectCommon();
    } else if (rand < rareCutoff + (1 - rareCutoff) * epicCutoff) {
      return this.selectRare();
    } else {
      return this.selectEpic();
    }
  }

  /**
   * Calculate player progress (0-1)
   */
  private calculateProgress(playerIndex: 0 | 1, gameState: GameStateForEffects): number {
    const player = gameState.players[playerIndex];
    const goal = gameState.mazeData.goal;
    const start = { x: 0, y: 0 }; // Approximate start

    const distToGoal = this.distance(
      player.position,
      { x: goal.x * VISUAL.CELL_SIZE, y: goal.y * VISUAL.CELL_SIZE }
    );
    const totalDist = this.distance(
      start,
      { x: goal.x * VISUAL.CELL_SIZE, y: goal.y * VISUAL.CELL_SIZE }
    );

    return Math.max(0, Math.min(1, 1 - (distToGoal / totalDist)));
  }

  /**
   * Select random common item
   */
  private selectCommon(): ItemType {
    const commons = [ItemType.SHIELD_BUBBLE, ItemType.SPEED_BOOST, ItemType.HEAL_POTION];
    return commons[Math.floor(Math.random() * commons.length)];
  }

  /**
   * Select random rare item
   */
  private selectRare(): ItemType {
    const rares = [
      ItemType.WALL_TRAP,
      ItemType.FOG_CLOUD,
      ItemType.TORCH_OF_SIGHT,
      ItemType.GHOST_FORM,
      ItemType.KEY_MAGNET,
      ItemType.TELEPORT_FORWARD,
      ItemType.MAP_REVEAL
    ];
    return rares[Math.floor(Math.random() * rares.length)];
  }

  /**
   * Select random epic item
   */
  private selectEpic(): ItemType {
    const epics = [
      ItemType.SWAP_POSITIONS,
      ItemType.CREATURE_SUMMON,
      ItemType.COMPASS_SCRAMBLE
    ];
    return epics[Math.floor(Math.random() * epics.length)];
  }

  /**
   * Update active effects (count down timers)
   */
  private updateActiveEffects(deltaTime: number): void {
    const effects = this.state.activeEffects;

    for (let i = effects.length - 1; i >= 0; i--) {
      const effect = effects[i];

      // Update remaining time
      effect.remainingTime -= deltaTime * 1000; // deltaTime is in seconds

      // Call onUpdate if exists
      if (effect.onUpdate) {
        effect.onUpdate(deltaTime);
      }

      // Check if expired
      if (effect.remainingTime <= 0) {
        // Call onExpire if exists
        if (effect.onExpire) {
          effect.onExpire();
        }

        // Remove effect
        effects.splice(i, 1);
      }
    }
  }

  /**
   * Apply instant effect (no duration)
   */
  private applyInstantEffect(
    effectType: string,
    playerIndex: 0 | 1,
    gameState: GameStateForEffects
  ): void {
    switch (effectType) {
      case 'heal':
        ItemEffects.applyHealPotion(playerIndex, gameState);
        break;
      case 'swap_positions':
        ItemEffects.applySwapPositions(playerIndex, gameState);
        break;
      case 'key_magnet':
        ItemEffects.applyKeyMagnet(playerIndex, gameState);
        break;
      case 'teleport_forward':
        ItemEffects.applyTeleportForward(playerIndex, gameState);
        break;
    }
  }

  /**
   * Clean up expired temporary walls
   */
  private cleanupTemporaryWalls(currentTime: number): void {
    this.state.temporaryWalls = this.state.temporaryWalls.filter(
      wall => wall.expiresAt > currentTime
    );
  }

  /**
   * Calculate distance
   */
  private distance(pos1: Position, pos2: Position): number {
    const dx = pos1.x - pos2.x;
    const dy = pos1.y - pos2.y;
    return Math.sqrt(dx * dx + dy * dy);
  }
}
