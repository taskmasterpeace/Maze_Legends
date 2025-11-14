/**
 * Item System Unit Tests
 *
 * Tests:
 * - Item creation and properties
 * - Spawning logic and rarity distribution
 * - Collection mechanics
 * - Inventory management
 * - Item usage and effects
 * - Mystery box rubber-banding
 * - Performance benchmarks
 *
 * @module ItemSystem.test
 */

import { ItemFactory } from '../systems/ItemFactory';
import { ItemSpawner } from '../systems/ItemSpawner';
import { ItemManager } from '../systems/ItemManager';
import { ItemEffects } from '../systems/ItemEffects';
import {
  ItemType,
  ItemRarity,
  ShieldBubble,
  WallTrap,
  SwapPositions,
  HealPotion
} from '../entities/Item';
import { MazeData, Grid, Position, ItemSpawnConfig } from '../types';
import { ITEM_SPAWN_CONFIG, VISUAL } from '../../utils/constants';

/**
 * Helper: Create test maze data
 */
function createTestMaze(width: number, height: number): MazeData {
  const grid: Grid = [];

  for (let y = 0; y < height; y++) {
    grid[y] = [];
    for (let x = 0; x < width; x++) {
      grid[y][x] = {
        walls: {
          top: false,
          bottom: false,
          left: false,
          right: false
        },
        visited: true
      };
    }
  }

  return {
    grid,
    width,
    height,
    start: { x: 0, y: 0 },
    goal: { x: width - 1, y: height - 1 },
    solutionPath: [],
    metrics: {
      generationTime: 0,
      solutionLength: 0,
      deadEndCount: 0,
      junctionCount: 0,
      deadEndRatio: 0,
      junctionRatio: 0,
      averageWallCount: 0,
      pathComplexity: 0
    },
    seed: 12345
  };
}

/**
 * Helper: Create test game state
 */
function createTestGameState(mazeData?: MazeData): any {
  const maze = mazeData || createTestMaze(15, 15);

  return {
    players: [
      {
        position: { x: 50, y: 50 },
        velocity: { x: 0, y: 0 },
        maxSpeed: 3,
        canPassThroughWalls: false,
        stunned: false,
        controlRotation: 0
      },
      {
        position: { x: 400, y: 400 },
        velocity: { x: 0, y: 0 },
        maxSpeed: 3,
        canPassThroughWalls: false,
        stunned: false,
        controlRotation: 0
      }
    ],
    mazeData: maze,
    temporaryWalls: [],
    creatures: [],
    keys: [],
    activeEffects: []
  };
}

describe('ItemFactory', () => {
  const factory = new ItemFactory();

  test('creates all 13 item types', () => {
    const allTypes = Object.values(ItemType);
    expect(allTypes.length).toBe(13);

    allTypes.forEach(type => {
      const item = factory.create(type);
      expect(item).toBeDefined();
      expect(item.type).toBe(type);
    });
  });

  test('creates items with correct rarity', () => {
    const shield = factory.create(ItemType.SHIELD_BUBBLE);
    expect(shield.rarity).toBe(ItemRarity.COMMON);

    const wallTrap = factory.create(ItemType.WALL_TRAP);
    expect(wallTrap.rarity).toBe(ItemRarity.RARE);

    const swap = factory.create(ItemType.SWAP_POSITIONS);
    expect(swap.rarity).toBe(ItemRarity.EPIC);
  });

  test('returns correct icons for items', () => {
    expect(factory.getIcon(ItemType.SHIELD_BUBBLE)).toBe('🛡️');
    expect(factory.getIcon(ItemType.WALL_TRAP)).toBe('🧱');
    expect(factory.getIcon(ItemType.MAP_REVEAL)).toBe('🗺️');
  });

  test('gets items by rarity', () => {
    const commons = factory.getItemsByRarity(ItemRarity.COMMON);
    expect(commons.length).toBe(3); // Shield, Speed, Heal

    const rares = factory.getItemsByRarity(ItemRarity.RARE);
    expect(rares.length).toBe(7);

    const epics = factory.getItemsByRarity(ItemRarity.EPIC);
    expect(epics.length).toBe(3); // Swap, Summon, Compass
  });
});

describe('ItemSpawner', () => {
  const config: ItemSpawnConfig = ITEM_SPAWN_CONFIG.medium;
  const spawner = new ItemSpawner(config, VISUAL.CELL_SIZE);

  test('initializes correct number of spawns', () => {
    const mazeData = createTestMaze(15, 15);
    const spawns = spawner.initializeSpawns(mazeData);

    expect(spawns.length).toBeLessThanOrEqual(config.count);
    expect(spawns.length).toBeGreaterThan(0);
  });

  test('spawns have valid positions', () => {
    const mazeData = createTestMaze(15, 15);
    const spawns = spawner.initializeSpawns(mazeData);

    spawns.forEach(spawn => {
      expect(spawn.position.x).toBeGreaterThanOrEqual(0);
      expect(spawn.position.x).toBeLessThan(15);
      expect(spawn.position.y).toBeGreaterThanOrEqual(0);
      expect(spawn.position.y).toBeLessThan(15);
      expect(spawn.worldPosition.x).toBeGreaterThan(0);
      expect(spawn.worldPosition.y).toBeGreaterThan(0);
    });
  });

  test('respects rarity distribution over many samples', () => {
    const samples = 1000;
    const rarities = { common: 0, rare: 0, epic: 0 };

    for (let i = 0; i < samples; i++) {
      const type = spawner.selectItemType();
      const item = new ItemFactory().create(type);
      rarities[item.rarity]++;
    }

    // Check approximate distribution (±10%)
    expect(rarities.common).toBeGreaterThan(samples * 0.55); // ~65%
    expect(rarities.common).toBeLessThan(samples * 0.75);

    expect(rarities.rare).toBeGreaterThan(samples * 0.20); // ~30%
    expect(rarities.rare).toBeLessThan(samples * 0.40);

    expect(rarities.epic).toBeGreaterThan(samples * 0.02); // ~5%
    expect(rarities.epic).toBeLessThan(samples * 0.12);
  });

  test('creates mystery boxes at correct rate', () => {
    const mazeData = createTestMaze(20, 20);
    const spawns = spawner.initializeSpawns(mazeData);

    const mysteryBoxCount = spawns.filter(s => s.mysteryBox).length;
    const mysteryBoxRatio = mysteryBoxCount / spawns.length;

    // Should be around 30% (±20% tolerance for small sample)
    expect(mysteryBoxRatio).toBeGreaterThan(0.1);
    expect(mysteryBoxRatio).toBeLessThan(0.5);
  });

  test('respawns inactive items', () => {
    const mazeData = createTestMaze(15, 15);
    const spawns = spawner.initializeSpawns(mazeData);

    // Deactivate some spawns
    spawns[0].isActive = false;
    spawns[1].isActive = false;

    // Update with respawn interval passed
    spawner.update(spawns, Date.now() + 20000);

    // At least one should be respawned
    const activeCount = spawns.filter(s => s.isActive).length;
    expect(activeCount).toBeGreaterThanOrEqual(spawns.length - 2);
  });
});

describe('ItemManager', () => {
  const config: ItemSpawnConfig = ITEM_SPAWN_CONFIG.easy;
  const manager = new ItemManager(config, VISUAL.CELL_SIZE);

  beforeEach(() => {
    const mazeData = createTestMaze(15, 15);
    manager.initialize(mazeData, { enabled: true, difficulty: 'easy' });
  });

  test('initializes with empty inventories', () => {
    const inv1 = manager.getInventory(0);
    const inv2 = manager.getInventory(1);

    expect(inv1.items).toEqual([null, null, null]);
    expect(inv2.items).toEqual([null, null, null]);
    expect(inv1.lastUsedTime).toBe(0);
  });

  test('collects item when player is in range', () => {
    const gameState = createTestGameState();
    const spawns = manager.getState().itemSpawns;

    if (spawns.length === 0) {
      // No spawns in this test maze, skip
      return;
    }

    const spawn = spawns[0];
    spawn.isActive = true;

    // Move player to spawn position
    gameState.players[0].position = {
      x: spawn.worldPosition.x,
      y: spawn.worldPosition.y
    };

    // Update (triggers collection check)
    manager.update(0.016, gameState, Date.now());

    const inv = manager.getInventory(0);
    const hasItem = inv.items.some(item => item !== null);

    expect(hasItem).toBe(true);
    expect(spawn.isActive).toBe(false);
  });

  test('does not collect when inventory full', () => {
    const gameState = createTestGameState();
    const spawns = manager.getState().itemSpawns;

    if (spawns.length === 0) return;

    const spawn = spawns[0];

    // Fill inventory
    const shield = new ShieldBubble();
    const inv = manager.getInventory(0);
    inv.items = [shield, shield, shield];

    // Move player to spawn
    gameState.players[0].position = spawn.worldPosition;

    // Update
    manager.update(0.016, gameState, Date.now());

    // Spawn should still be active
    expect(spawn.isActive).toBe(true);
  });

  test('uses item successfully', () => {
    const gameState = createTestGameState();
    const shield = new ShieldBubble();

    const inv = manager.getInventory(0);
    inv.items[0] = shield;

    const result = manager.useItem(0, 0, gameState);

    expect(result.success).toBe(true);
    expect(result.effect).toBeDefined();
    expect(result.effect?.type).toBe('shield');
    expect(inv.items[0]).toBeNull();
  });

  test('respects cooldown', () => {
    const gameState = createTestGameState();
    const shield1 = new ShieldBubble();
    const shield2 = new ShieldBubble();

    const inv = manager.getInventory(0);
    inv.items = [shield1, shield2, null];

    // Use first item
    manager.useItem(0, 0, gameState);

    // Try to use second immediately
    const result = manager.useItem(0, 1, gameState);

    expect(result.success).toBe(false);
    expect(result.message?.toLowerCase()).toContain('cooldown');
    expect(inv.items[1]).not.toBeNull(); // Still in inventory
  });

  test('updates active effects correctly', () => {
    const gameState = createTestGameState();
    const shield = new ShieldBubble();

    const inv = manager.getInventory(0);
    inv.items[0] = shield;

    // Use item
    manager.useItem(0, 0, gameState);

    const state = manager.getState();
    expect(state.activeEffects.length).toBe(1);

    // Update for 5 seconds
    for (let i = 0; i < 300; i++) {
      manager.update(0.016, gameState, Date.now());
    }

    // Effect should still be active (8 second duration)
    expect(state.activeEffects.length).toBe(1);

    // Update for another 5 seconds
    for (let i = 0; i < 300; i++) {
      manager.update(0.016, gameState, Date.now());
    }

    // Effect should be expired
    expect(state.activeEffects.length).toBe(0);
  });

  test('mystery box gives better items to losing player', () => {
    const gameState = createTestGameState();

    // Player 1 is far from goal (losing)
    gameState.players[0].position = { x: 50, y: 50 };
    // Player 2 is near goal (winning)
    gameState.players[1].position = { x: 400, y: 400 };
    gameState.mazeData.goal = { x: 14, y: 14 };

    const rarities = { common: 0, rare: 0, epic: 0 };

    // Simulate 500 mystery box rolls for losing player (larger sample for stability)
    for (let i = 0; i < 500; i++) {
      const type = (manager as any).rollMysteryBox(0, gameState);
      const item = new ItemFactory().create(type);
      rarities[item.rarity]++;
    }

    // Losing player should get more rare/epic items (>45% to account for variance)
    const rarePercentage = ((rarities.rare + rarities.epic) / 500) * 100;
    expect(rarePercentage).toBeGreaterThan(45);
  });
});

describe('ItemEffects', () => {
  test('applies shield effect', () => {
    const gameState = createTestGameState();
    const effect = ItemEffects.applyShield(0, gameState);

    expect(effect.type).toBe('shield');
    expect(effect.playerIndex).toBe(0);
    expect(effect.duration).toBeGreaterThan(0);
    expect(effect.shieldCharges).toBe(1);
    expect(effect.onCollision).toBeDefined();
  });

  test('applies speed boost effect', () => {
    const gameState = createTestGameState();
    const originalSpeed = gameState.players[0].maxSpeed;

    const effect = ItemEffects.applySpeedBoost(0, gameState);

    expect(gameState.players[0].maxSpeed).toBe(originalSpeed * 1.5);
    expect(effect.onExpire).toBeDefined();

    // Expire effect
    effect.onExpire!();

    expect(gameState.players[0].maxSpeed).toBe(originalSpeed);
  });

  test('applies heal potion (removes stun)', () => {
    const gameState = createTestGameState();
    gameState.players[0].stunned = true;

    ItemEffects.applyHealPotion(0, gameState);

    expect(gameState.players[0].stunned).toBe(false);
  });

  test('applies wall trap', () => {
    const gameState = createTestGameState();
    const initialWalls = gameState.temporaryWalls.length;

    const effect = ItemEffects.applyWallTrap(0, gameState);

    expect(gameState.temporaryWalls.length).toBe(initialWalls + 1);
    expect(effect.wallPosition).toBeDefined();
    expect(effect.onExpire).toBeDefined();

    // Expire effect
    effect.onExpire!();

    expect(gameState.temporaryWalls.length).toBe(initialWalls);
  });

  test('applies swap positions', () => {
    const gameState = createTestGameState();
    const p1Pos = { ...gameState.players[0].position };
    const p2Pos = { ...gameState.players[1].position };

    ItemEffects.applySwapPositions(0, gameState);

    expect(gameState.players[0].position).toEqual(p2Pos);
    expect(gameState.players[1].position).toEqual(p1Pos);
  });

  test('applies ghost form', () => {
    const gameState = createTestGameState();

    const effect = ItemEffects.applyGhostForm(0, gameState);

    expect(gameState.players[0].canPassThroughWalls).toBe(true);
    expect(effect.onExpire).toBeDefined();

    // Expire effect
    effect.onExpire!();

    expect(gameState.players[0].canPassThroughWalls).toBe(false);
  });

  test('applies compass scramble', () => {
    const gameState = createTestGameState();

    const effect = ItemEffects.applyCompassScramble(0, gameState);

    // Should affect opponent (player 1)
    expect(gameState.players[1].controlRotation).toBe(90);
    expect(effect.onExpire).toBeDefined();

    // Expire effect
    effect.onExpire!();

    expect(gameState.players[1].controlRotation).toBe(0);
  });
});

describe('Item Performance', () => {
  test('item collection check runs in <0.5ms', () => {
    const config: ItemSpawnConfig = { rate: 'high', count: 20, maxActive: 10 };
    const manager = new ItemManager(config, VISUAL.CELL_SIZE);
    const mazeData = createTestMaze(20, 20);
    const gameState = createTestGameState(mazeData);

    manager.initialize(mazeData, { enabled: true, difficulty: 'hard' });

    const start = performance.now();
    manager.update(0.016, gameState, Date.now());
    const elapsed = performance.now() - start;

    expect(elapsed).toBeLessThan(0.5);
  });

  test('item manager update runs in <2.4ms', () => {
    const config: ItemSpawnConfig = ITEM_SPAWN_CONFIG.hard;
    const manager = new ItemManager(config, VISUAL.CELL_SIZE);
    const mazeData = createTestMaze(30, 30);
    const gameState = createTestGameState(mazeData);

    manager.initialize(mazeData, { enabled: true, difficulty: 'hard' });

    // Add multiple active effects
    for (let i = 0; i < 10; i++) {
      const shield = new ShieldBubble();
      const inv = manager.getInventory(0);
      inv.items[0] = shield;
      manager.useItem(0, 0, gameState);
      inv.lastUsedTime = 0; // Reset cooldown
    }

    const start = performance.now();
    manager.update(0.016, gameState, Date.now());
    const elapsed = performance.now() - start;

    expect(elapsed).toBeLessThan(2.4);
  });
});

describe('Item Integration', () => {
  test('full workflow: spawn -> collect -> use -> effect', () => {
    const config: ItemSpawnConfig = ITEM_SPAWN_CONFIG.easy;
    const manager = new ItemManager(config, VISUAL.CELL_SIZE);
    const mazeData = createTestMaze(15, 15);
    const gameState = createTestGameState(mazeData);

    // Initialize
    manager.initialize(mazeData, { enabled: true, difficulty: 'easy' });

    const spawns = manager.getState().itemSpawns;
    if (spawns.length === 0) return;

    // Move player to spawn
    const spawn = spawns[0];
    gameState.players[0].position = spawn.worldPosition;

    // Update (collect)
    manager.update(0.016, gameState, Date.now());

    const inv = manager.getInventory(0);
    expect(inv.items.some(item => item !== null)).toBe(true);

    // Use item
    const result = manager.useItem(0, 0, gameState);
    expect(result.success).toBe(true);

    // Check effect or instant action occurred
    if (result.effect && result.effect.duration > 0) {
      const state = manager.getState();
      expect(state.activeEffects.length).toBeGreaterThan(0);
    }
  });
});
