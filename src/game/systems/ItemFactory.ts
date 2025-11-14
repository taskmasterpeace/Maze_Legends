/**
 * Item Factory
 *
 * Responsible for creating item instances from ItemType.
 * Central place for item instantiation.
 *
 * @module ItemFactory
 */

import {
  Item,
  ItemType,
  ItemRarity,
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
} from '../entities/Item';

/**
 * Item Factory
 */
export class ItemFactory {
  /**
   * Create item instance from type
   */
  create(type: ItemType): Item {
    switch (type) {
      // Defensive
      case ItemType.SHIELD_BUBBLE:
        return new ShieldBubble();
      case ItemType.SPEED_BOOST:
        return new SpeedBoost();
      case ItemType.TORCH_OF_SIGHT:
        return new TorchOfSight();
      case ItemType.GHOST_FORM:
        return new GhostForm();
      case ItemType.HEAL_POTION:
        return new HealPotion();

      // Offensive
      case ItemType.WALL_TRAP:
        return new WallTrap();
      case ItemType.FOG_CLOUD:
        return new FogCloud();
      case ItemType.CREATURE_SUMMON:
        return new CreatureSummon();
      case ItemType.COMPASS_SCRAMBLE:
        return new CompassScramble();
      case ItemType.SWAP_POSITIONS:
        return new SwapPositions();

      // Utility
      case ItemType.KEY_MAGNET:
        return new KeyMagnet();
      case ItemType.TELEPORT_FORWARD:
        return new TeleportForward();
      case ItemType.MAP_REVEAL:
        return new MapReveal();

      default:
        throw new Error(`Unknown item type: ${type}`);
    }
  }

  /**
   * Get rarity for item type
   */
  getRarity(type: ItemType): ItemRarity {
    const item = this.create(type);
    return item.rarity;
  }

  /**
   * Get all item types by rarity
   */
  getItemsByRarity(rarity: ItemRarity): ItemType[] {
    const allTypes = Object.values(ItemType);
    return allTypes.filter(type => {
      const item = this.create(type);
      return item.rarity === rarity;
    });
  }

  /**
   * Get icon for item type (without creating instance)
   */
  getIcon(type: ItemType): string {
    const icons: Record<ItemType, string> = {
      [ItemType.SHIELD_BUBBLE]: '🛡️',
      [ItemType.SPEED_BOOST]: '⚡',
      [ItemType.TORCH_OF_SIGHT]: '🔦',
      [ItemType.GHOST_FORM]: '👻',
      [ItemType.HEAL_POTION]: '💊',
      [ItemType.WALL_TRAP]: '🧱',
      [ItemType.FOG_CLOUD]: '☁️',
      [ItemType.CREATURE_SUMMON]: '🦇',
      [ItemType.COMPASS_SCRAMBLE]: '🧭',
      [ItemType.SWAP_POSITIONS]: '🔄',
      [ItemType.KEY_MAGNET]: '🧲',
      [ItemType.TELEPORT_FORWARD]: '✨',
      [ItemType.MAP_REVEAL]: '🗺️'
    };
    return icons[type];
  }

  /**
   * Get name for item type (without creating instance)
   */
  getName(type: ItemType): string {
    const names: Record<ItemType, string> = {
      [ItemType.SHIELD_BUBBLE]: 'Shield Bubble',
      [ItemType.SPEED_BOOST]: 'Speed Boost',
      [ItemType.TORCH_OF_SIGHT]: 'Torch of Sight',
      [ItemType.GHOST_FORM]: 'Ghost Form',
      [ItemType.HEAL_POTION]: 'Heal Potion',
      [ItemType.WALL_TRAP]: 'Wall Trap',
      [ItemType.FOG_CLOUD]: 'Fog Cloud',
      [ItemType.CREATURE_SUMMON]: 'Creature Summon',
      [ItemType.COMPASS_SCRAMBLE]: 'Compass Scramble',
      [ItemType.SWAP_POSITIONS]: 'Swap Positions',
      [ItemType.KEY_MAGNET]: 'Key Magnet',
      [ItemType.TELEPORT_FORWARD]: 'Teleport Forward',
      [ItemType.MAP_REVEAL]: 'Map Reveal'
    };
    return names[type];
  }
}
