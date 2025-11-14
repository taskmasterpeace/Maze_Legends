/**
 * Game Systems Exports
 */

// Creature Systems
export { CreatureManager } from './CreatureManager';
export type { CreatureManagerOptions, CreaturePerformanceMetrics } from './CreatureManager';

export { CreatureSpawner } from './CreatureSpawner';
export { CreatureCollision, calculateBounceVelocity } from './CreatureCollision';
export type { ActivePlayerEffect } from './CreatureCollision';

export {
  updateChaserAI,
  updateFogDemonAI,
  updateFlasherAI,
  findPathBudgeted,
  hasLineOfSight,
  isInVisionCone,
  isInRadius,
  isInRadiusWithLOS,
  generatePatrolPath,
} from './CreatureAI';

export {
  updateChaserMovement,
  updateFlasherMovement,
  updateAllCreatureMovement,
} from './CreatureMovement';

// Key & Gate Systems
export { GatePlacement } from './GatePlacement';
export { KeyGateManager, createInitialKeyGateState } from './KeyGateManager';
export type { KeyCollectionResult, GateCollisionResult } from './KeyGateManager';

// Item Systems
export { ItemManager } from './ItemManager';
export type { ItemManagerOptions, ItemCollectionEvent, ItemUsageResult } from './ItemManager';

export { ItemSpawner } from './ItemSpawner';
export { ItemFactory } from './ItemFactory';
export { ItemEffects } from './ItemEffects';
export type { GameStateForEffects } from './ItemEffects';
