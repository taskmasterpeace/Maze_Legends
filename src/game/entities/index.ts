/**
 * Game Entities Exports
 */

// Creature entities
export { Creature, Chaser, FogDemon, Blocker, Flasher, createCreature } from './Creature';

// Gate entities
export {
  Gate,
  SimpleGate,
  DoubleLockGate,
  SequenceGate,
  createGate,
  GateType,
  GateColor,
  SequenceKey,
  GateData,
  SimpleGateData,
  DoubleLockGateData,
  SequenceGateData,
  AnyGateData,
} from './Gate';

// Key entities
export {
  Key,
  createKey,
  createSequenceKeyPair,
  KeyType,
  KeyColor,
  KeyData,
} from './Key';

// Item entities
export {
  Item,
  ItemType,
  ItemCategory,
  ItemRarity,
  ActiveEffect,
  ShieldBubble,
  SpeedBoost,
  TorchOfSight,
  GhostForm,
  HealPotion,
  WallTrap,
  FogCloud,
  CreatureSummon,
  CompassScramble,
  SwapPositions,
  KeyMagnet,
  TeleportForward,
  MapReveal
} from './Item';
