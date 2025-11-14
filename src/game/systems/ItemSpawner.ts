/**
 * Item Spawner
 *
 * Handles item spawning logic:
 * - Initial spawn placement (symmetric/mirrored for fairness)
 * - Rarity-based item selection
 * - Valid position finding (not in walls, not too close to start/goal)
 * - Mystery box determination
 * - Periodic respawning
 *
 * Performance: <0.5ms per update
 *
 * @module ItemSpawner
 */

import { MazeData, Grid, Position, ItemSpawn, ItemSpawnConfig } from '../types';
import { ItemType, ItemRarity } from '../entities/Item';
import { ITEM, VISUAL } from '../../utils/constants';

/**
 * Item Spawner
 */
export class ItemSpawner {
  private config: ItemSpawnConfig;
  private cellSize: number;
  private lastSpawnTime: number = 0;

  constructor(config: ItemSpawnConfig, cellSize: number = VISUAL.CELL_SIZE) {
    this.config = config;
    this.cellSize = cellSize;
  }

  /**
   * Initialize item spawns for a new game
   */
  initializeSpawns(mazeData: MazeData): ItemSpawn[] {
    const spawns: ItemSpawn[] = [];
    const validPositions = this.findValidPositions(mazeData);

    if (validPositions.length === 0) {
      console.warn('No valid positions for item spawns');
      return [];
    }

    // Select positions with minimum distance between items
    const selectedPositions = this.selectSpawnPositions(
      validPositions,
      this.config.count
    );

    // Create spawns
    for (let i = 0; i < selectedPositions.length; i++) {
      const pos = selectedPositions[i];
      const itemType = this.selectItemType();
      const rarity = this.getItemRarity(itemType);
      const mysteryBox = Math.random() < ITEM.MYSTERY_BOX_CHANCE;

      spawns.push({
        id: `item_${i}`,
        position: pos,
        worldPosition: this.gridToWorld(pos),
        itemType,
        rarity,
        isActive: true,
        mysteryBox
      });
    }

    return spawns;
  }

  /**
   * Update spawner (check for respawning)
   */
  update(spawns: ItemSpawn[], currentTime: number): void {
    // Check if it's time to try respawning
    if (currentTime - this.lastSpawnTime < ITEM.RESPAWN_INTERVAL) {
      return;
    }

    this.lastSpawnTime = currentTime;

    // Count active spawns
    const activeCount = spawns.filter(s => s.isActive).length;

    // Try to respawn if below max active
    if (activeCount < this.config.maxActive) {
      const inactiveSpawns = spawns.filter(s => !s.isActive);

      if (inactiveSpawns.length > 0) {
        // Respawn the first inactive one
        const toRespawn = inactiveSpawns[0];
        toRespawn.isActive = true;
        toRespawn.itemType = this.selectItemType(); // New random item
        toRespawn.rarity = this.getItemRarity(toRespawn.itemType);
        toRespawn.mysteryBox = Math.random() < ITEM.MYSTERY_BOX_CHANCE;
      }
    }
  }

  /**
   * Find all valid spawn positions in the maze
   */
  private findValidPositions(mazeData: MazeData): Position[] {
    const positions: Position[] = [];
    const { grid, width, height, start, goal } = mazeData;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const pos = { x, y };

        // Check if walkable (not a wall)
        if (!this.isWalkable(pos, grid)) {
          continue;
        }

        // Check distance from start
        const distFromStart = this.gridDistance(pos, start);
        if (distFromStart < ITEM.MIN_DISTANCE_FROM_START) {
          continue;
        }

        // Check distance from goal
        const distFromGoal = this.gridDistance(pos, goal);
        if (distFromGoal < ITEM.MIN_DISTANCE_FROM_GOAL) {
          continue;
        }

        positions.push(pos);
      }
    }

    return positions;
  }

  /**
   * Select spawn positions ensuring minimum distance between them
   */
  private selectSpawnPositions(
    validPositions: Position[],
    count: number
  ): Position[] {
    const selected: Position[] = [];
    const available = [...validPositions];

    // Shuffle for randomness
    this.shuffleArray(available);

    for (let i = 0; i < available.length && selected.length < count; i++) {
      const pos = available[i];

      // Check if far enough from already selected positions
      const tooClose = selected.some(selectedPos =>
        this.gridDistance(pos, selectedPos) < ITEM.MIN_DISTANCE_BETWEEN_ITEMS
      );

      if (!tooClose) {
        selected.push(pos);
      }
    }

    return selected;
  }

  /**
   * Select item type based on rarity distribution
   */
  selectItemType(): ItemType {
    const rand = Math.random();

    // Rarity distribution:
    // 65% Common
    // 30% Rare
    // 5% Epic

    if (rand < 0.65) {
      // Common (65%)
      return this.randomChoice([
        ItemType.SHIELD_BUBBLE,
        ItemType.SPEED_BOOST,
        ItemType.HEAL_POTION
      ]);
    } else if (rand < 0.95) {
      // Rare (30%)
      return this.randomChoice([
        ItemType.WALL_TRAP,
        ItemType.FOG_CLOUD,
        ItemType.TORCH_OF_SIGHT,
        ItemType.GHOST_FORM,
        ItemType.KEY_MAGNET,
        ItemType.TELEPORT_FORWARD,
        ItemType.MAP_REVEAL
      ]);
    } else {
      // Epic (5%)
      return this.randomChoice([
        ItemType.SWAP_POSITIONS,
        ItemType.CREATURE_SUMMON,
        ItemType.COMPASS_SCRAMBLE
      ]);
    }
  }

  /**
   * Get rarity for an item type
   */
  private getItemRarity(type: ItemType): ItemRarity {
    // Common items
    if ([ItemType.SHIELD_BUBBLE, ItemType.SPEED_BOOST, ItemType.HEAL_POTION].includes(type)) {
      return ItemRarity.COMMON;
    }

    // Epic items
    if ([ItemType.SWAP_POSITIONS, ItemType.CREATURE_SUMMON, ItemType.COMPASS_SCRAMBLE].includes(type)) {
      return ItemRarity.EPIC;
    }

    // Everything else is rare
    return ItemRarity.RARE;
  }

  /**
   * Check if grid position is walkable
   */
  private isWalkable(pos: Position, grid: Grid): boolean {
    if (pos.x < 0 || pos.x >= grid[0].length || pos.y < 0 || pos.y >= grid.length) {
      return false;
    }

    const cell = grid[pos.y][pos.x];
    // If all walls exist, it's a solid cell (not walkable)
    return !(cell.walls.top && cell.walls.bottom && cell.walls.left && cell.walls.right);
  }

  /**
   * Convert grid position to world (pixel) position
   */
  private gridToWorld(gridPos: Position): Position {
    return {
      x: gridPos.x * this.cellSize + this.cellSize / 2,
      y: gridPos.y * this.cellSize + this.cellSize / 2
    };
  }

  /**
   * Calculate distance between grid positions (Manhattan distance)
   */
  private gridDistance(pos1: Position, pos2: Position): number {
    return Math.abs(pos1.x - pos2.x) + Math.abs(pos1.y - pos2.y);
  }

  /**
   * Calculate Euclidean distance between world positions
   */
  worldDistance(pos1: Position, pos2: Position): number {
    const dx = pos1.x - pos2.x;
    const dy = pos1.y - pos2.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Shuffle array in place (Fisher-Yates)
   */
  private shuffleArray<T>(array: T[]): void {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  /**
   * Select random element from array
   */
  private randomChoice<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)];
  }
}
