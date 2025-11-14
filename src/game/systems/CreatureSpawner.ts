/**
 * Creature Spawner System
 *
 * Handles strategic placement of creatures in the maze:
 * - Analyzes maze topology (junctions, dead ends, corridors)
 * - Places creatures according to type-specific rules
 * - Validates spawn positions (distance rules, fairness)
 * - Generates patrol paths for Flashers
 *
 * Placement Rules:
 * - Chasers: Junctions (3+ exits)
 * - Fog Demons: Dead ends
 * - Blockers: Narrow corridors (1-cell width)
 * - Flashers: Main path with patrol routes
 *
 * Distance Rules:
 * - Min 3 cells from start
 * - Min 2 cells from goal
 * - Min 4 cells between creatures
 *
 * @module CreatureSpawner
 */

import {
  Position,
  Grid,
  MazeData,
  CreatureType,
  CreatureSpawnConfig,
  PlacementType,
  Cell,
} from '../types';
import { Creature, createCreature } from '../entities/Creature';
import { CREATURE_SPAWN_CONFIG, CREATURE, VISUAL } from '../../utils/constants';
import { generatePatrolPath } from './CreatureAI';

/**
 * Cell classification for strategic placement
 */
interface CellInfo {
  position: Position;
  type: PlacementType;
  exitCount: number;
}

/**
 * Calculate Manhattan distance
 */
function manhattanDistance(a: Position, b: Position): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/**
 * Count exits from a cell
 */
function countExits(grid: Grid, pos: Position, width: number, height: number): number {
  if (pos.y < 0 || pos.y >= height || pos.x < 0 || pos.x >= width) {
    return 0;
  }

  const cell = grid[pos.y][pos.x];
  let exitCount = 0;

  if (!cell.walls.top) exitCount++;
  if (!cell.walls.bottom) exitCount++;
  if (!cell.walls.left) exitCount++;
  if (!cell.walls.right) exitCount++;

  return exitCount;
}

/**
 * Classify cell type based on topology
 */
function classifyCell(
  grid: Grid,
  pos: Position,
  width: number,
  height: number,
  solutionPath: Position[]
): CellInfo {
  const exitCount = countExits(grid, pos, width, height);

  let type: PlacementType;

  if (exitCount === 1) {
    type = PlacementType.DEAD_END;
  } else if (exitCount >= 3) {
    type = PlacementType.JUNCTION;
  } else {
    // Check if on solution path for main path classification
    const onPath = solutionPath.some((p) => p.x === pos.x && p.y === pos.y);
    type = onPath ? PlacementType.MAIN_PATH : PlacementType.CORRIDOR;
  }

  return { position: pos, type, exitCount };
}

/**
 * Analyze maze topology
 */
function analyzeMaze(mazeData: MazeData): Map<PlacementType, CellInfo[]> {
  const cells = new Map<PlacementType, CellInfo[]>();
  cells.set(PlacementType.JUNCTION, []);
  cells.set(PlacementType.DEAD_END, []);
  cells.set(PlacementType.CORRIDOR, []);
  cells.set(PlacementType.MAIN_PATH, []);

  for (let y = 0; y < mazeData.height; y++) {
    for (let x = 0; x < mazeData.width; x++) {
      const pos = { x, y };
      const info = classifyCell(
        mazeData.grid,
        pos,
        mazeData.width,
        mazeData.height,
        mazeData.solutionPath
      );

      cells.get(info.type)!.push(info);
    }
  }

  return cells;
}

/**
 * Check if position is valid for spawning
 */
function isValidSpawnPosition(
  position: Position,
  mazeData: MazeData,
  existingCreatures: Position[]
): boolean {
  // Check distance from start
  const distFromStart = manhattanDistance(position, mazeData.start);
  if (distFromStart < CREATURE.SPAWN.MIN_DISTANCE_FROM_START) {
    return false;
  }

  // Check distance from goal
  const distFromGoal = manhattanDistance(position, mazeData.goal);
  if (distFromGoal < CREATURE.SPAWN.MIN_DISTANCE_FROM_GOAL) {
    return false;
  }

  // Check distance from existing creatures
  for (const existing of existingCreatures) {
    const distFromCreature = manhattanDistance(position, existing);
    if (distFromCreature < CREATURE.SPAWN.MIN_DISTANCE_BETWEEN_CREATURES) {
      return false;
    }
  }

  return true;
}

/**
 * Select spawn position for creature type
 */
function selectSpawnPosition(
  creatureType: CreatureType,
  mazeData: MazeData,
  cells: Map<PlacementType, CellInfo[]>,
  existingCreatures: Position[]
): Position | null {
  let candidateCells: CellInfo[] = [];

  switch (creatureType) {
    case CreatureType.CHASER:
      // Prefer junctions (3+ exits)
      candidateCells = cells.get(PlacementType.JUNCTION) || [];
      break;

    case CreatureType.FOG_DEMON:
      // Prefer dead ends
      candidateCells = cells.get(PlacementType.DEAD_END) || [];
      break;

    case CreatureType.BLOCKER:
      // Prefer corridors (2 exits)
      candidateCells = (cells.get(PlacementType.CORRIDOR) || []).filter(
        (c) => c.exitCount === 2
      );
      break;

    case CreatureType.FLASHER:
      // Prefer main path
      candidateCells = cells.get(PlacementType.MAIN_PATH) || [];
      // Fallback to junctions if main path is full
      if (candidateCells.length === 0) {
        candidateCells = cells.get(PlacementType.JUNCTION) || [];
      }
      break;
  }

  // Filter by spawn rules
  const validCandidates = candidateCells.filter((cell) =>
    isValidSpawnPosition(cell.position, mazeData, existingCreatures)
  );

  if (validCandidates.length === 0) {
    // No valid positions found, try fallback to any corridor
    const allCorridors = [
      ...(cells.get(PlacementType.CORRIDOR) || []),
      ...(cells.get(PlacementType.MAIN_PATH) || []),
    ];

    const fallbackCandidates = allCorridors.filter((cell) =>
      isValidSpawnPosition(cell.position, mazeData, existingCreatures)
    );

    if (fallbackCandidates.length === 0) {
      return null;
    }

    return fallbackCandidates[Math.floor(Math.random() * fallbackCandidates.length)].position;
  }

  // Select random valid position
  return validCandidates[Math.floor(Math.random() * validCandidates.length)].position;
}

/**
 * Creature Spawner
 */
export class CreatureSpawner {
  private creatureIdCounter: number = 0;

  /**
   * Generate unique creature ID
   */
  private generateId(): string {
    return `creature_${this.creatureIdCounter++}`;
  }

  /**
   * Spawn creatures for a maze
   *
   * @param mazeData - Generated maze data
   * @param difficulty - Difficulty level ('easy', 'medium', 'hard')
   * @param cellSize - Cell size in pixels
   * @returns Array of spawned creatures
   */
  spawnCreatures(
    mazeData: MazeData,
    difficulty: 'easy' | 'medium' | 'hard',
    cellSize: number = VISUAL.CELL_SIZE
  ): Creature[] {
    const config = CREATURE_SPAWN_CONFIG[difficulty];
    const cells = analyzeMaze(mazeData);
    const creatures: Creature[] = [];
    const spawnedPositions: Position[] = [];

    // Spawn each creature type according to config
    for (const typeConfig of config.types) {
      for (let i = 0; i < typeConfig.count; i++) {
        const creatureType = typeConfig.type as CreatureType;
        const position = selectSpawnPosition(
          creatureType,
          mazeData,
          cells,
          spawnedPositions
        );

        if (!position) {
          console.warn(
            `Failed to find valid spawn position for ${creatureType} (attempt ${i + 1}/${
              typeConfig.count
            })`
          );
          continue;
        }

        const id = this.generateId();

        // Create creature
        let creature: Creature;

        if (creatureType === CreatureType.FLASHER) {
          // Generate patrol path for Flasher
          const patrolPath = generatePatrolPath(
            mazeData.grid,
            position,
            mazeData.width,
            mazeData.height,
            CREATURE.FLASHER.PATROL_WAYPOINTS
          );

          creature = createCreature(creatureType, id, position, patrolPath, cellSize);
        } else {
          creature = createCreature(creatureType, id, position, undefined, cellSize);
        }

        creatures.push(creature);
        spawnedPositions.push(position);
      }
    }

    console.log(`Spawned ${creatures.length} creatures for difficulty: ${difficulty}`);
    return creatures;
  }

  /**
   * Find junctions in maze (for analysis/debugging)
   */
  findJunctions(grid: Grid, width: number, height: number): Position[] {
    const junctions: Position[] = [];

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const exitCount = countExits(grid, { x, y }, width, height);
        if (exitCount >= 3) {
          junctions.push({ x, y });
        }
      }
    }

    return junctions;
  }

  /**
   * Find dead ends in maze (for analysis/debugging)
   */
  findDeadEnds(grid: Grid, width: number, height: number): Position[] {
    const deadEnds: Position[] = [];

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const exitCount = countExits(grid, { x, y }, width, height);
        if (exitCount === 1) {
          deadEnds.push({ x, y });
        }
      }
    }

    return deadEnds;
  }

  /**
   * Find narrow corridors in maze (for analysis/debugging)
   */
  findNarrowCorridors(grid: Grid, width: number, height: number): Position[] {
    const corridors: Position[] = [];

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const exitCount = countExits(grid, { x, y }, width, height);
        if (exitCount === 2) {
          corridors.push({ x, y });
        }
      }
    }

    return corridors;
  }
}
