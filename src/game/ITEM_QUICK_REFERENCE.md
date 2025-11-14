# Item System Quick Reference

## Item List

| Icon | Name | Type | Rarity | Duration | Effect |
|------|------|------|--------|----------|--------|
| 🛡️ | Shield Bubble | Defensive | Common | 8s | Blocks 1 creature hit |
| ⚡ | Speed Boost | Defensive | Common | 5s | +50% movement speed |
| 🔦 | Torch of Sight | Defensive | Rare | 6s | Reveals fog + creatures |
| 👻 | Ghost Form | Defensive | Rare | 3s | Pass through walls |
| 💊 | Heal Potion | Defensive | Common | Instant | Remove stun |
| 🧱 | Wall Trap | Offensive | Rare | 5s | Create wall for opponent |
| ☁️ | Fog Cloud | Offensive | Rare | 4s | Fog opponent's screen |
| 🦇 | Creature Summon | Offensive | Epic | 10s | Send Chaser to opponent |
| 🧭 | Compass Scramble | Offensive | Epic | 3s | Rotate opponent controls |
| 🔄 | Swap Positions | Offensive | Epic | Instant | Swap with opponent |
| 🧲 | Key Magnet | Utility | Rare | Instant | Pull nearest key (8 cells) |
| ✨ | Teleport Forward | Utility | Rare | Instant | Jump 5 cells to goal |
| 🗺️ | Map Reveal | Utility | Rare | 8s | Show solution path |

## Constants

```typescript
// Collection
COLLECTION_RADIUS: 15px

// Inventory
INVENTORY_SLOTS: 3
GLOBAL_COOLDOWN: 3000ms

// Spawning
MIN_DISTANCE_FROM_START: 3 cells
MIN_DISTANCE_FROM_GOAL: 3 cells
MIN_DISTANCE_BETWEEN_ITEMS: 5 cells
RESPAWN_INTERVAL: 15000ms

// Mystery Boxes
MYSTERY_BOX_CHANCE: 30%
LOSING_PLAYER_RARE_CHANCE: 60%
WINNING_PLAYER_RARE_CHANCE: 35%

// Rarity Distribution
COMMON: 65% (Shield, Speed, Heal)
RARE: 30% (Wall, Fog, Torch, Ghost, Magnet, Teleport, Map)
EPIC: 5% (Swap, Summon, Compass)
```

## API Reference

### ItemManager

```typescript
// Initialize
itemManager.initialize(mazeData, {
  enabled: true,
  difficulty: 'easy' | 'medium' | 'hard'
});

// Update (call every frame)
itemManager.update(deltaTime, gameState, currentTime);

// Use item
const result = itemManager.useItem(
  playerIndex: 0 | 1,
  slotIndex: 0 | 1 | 2,
  gameState
);

// Get inventory
const inventory = itemManager.getInventory(playerIndex);

// Check effects
const hasShield = itemManager.hasActiveEffect(playerIndex, 'shield');
const effect = itemManager.getActiveEffect(playerIndex, 'shield');

// Get state
const state = itemManager.getState();
// state.itemSpawns
// state.activeEffects
// state.temporaryWalls
```

### ItemFactory

```typescript
const factory = new ItemFactory();

// Create item
const item = factory.create(ItemType.SHIELD_BUBBLE);

// Get info without creating
const icon = factory.getIcon(ItemType.SHIELD_BUBBLE); // '🛡️'
const name = factory.getName(ItemType.SHIELD_BUBBLE); // 'Shield Bubble'

// Get by rarity
const commons = factory.getItemsByRarity(ItemRarity.COMMON);
```

### Components

```tsx
// Item in world
<ItemSprite spawn={spawn} />

// Inventory
<ItemInventoryHUD
  playerIndex={0}
  inventory={inventory}
  onUseItem={(slot) => itemManager.useItem(0, slot, gameState)}
  disabled={gamePhase !== 'playing'}
/>

// Effects
<ActiveEffectOverlay
  effect={effect}
  playerIndex={effect.playerIndex}
  playerPosition={player.position}
/>

// Temporary wall
<TemporaryWallSprite
  position={wall.position}
  expiresAt={wall.expiresAt}
/>
```

## Effect Types

```typescript
// Check for specific effects in your code:

'shield'            // Shield Bubble active
'speed_boost'       // Speed increased
'torch'             // Fog revealed
'ghost_form'        // Can pass walls
'heal'              // Instant heal (no active effect)
'wall_trap'         // Temporary wall created
'fog_cloud'         // Fog applied to player
'creature_summon'   // Chaser summoned
'compass_scramble'  // Controls rotated
'swap_positions'    // Instant swap (no active effect)
'key_magnet'        // Instant magnet (no active effect)
'teleport_forward'  // Instant teleport (no active effect)
'map_reveal'        // Path shown
```

## Common Patterns

### Handle Shield in Collision

```typescript
if (creatureCollision) {
  const shield = itemManager.getActiveEffect(playerIndex, 'shield');
  if (shield && shield.onCollision) {
    const consumed = shield.onCollision(creature.id);
    if (consumed) {
      // Remove shield
      const state = itemManager.getState();
      const idx = state.activeEffects.indexOf(shield);
      state.activeEffects.splice(idx, 1);
    }
    return; // Blocked
  }
  // Apply damage
}
```

### Handle Ghost Form in Movement

```typescript
const hasGhostForm = itemManager.hasActiveEffect(playerIndex, 'ghost_form');

if (hasGhostForm) {
  // Allow movement through walls
  player.canPassThroughWalls = true;
} else {
  player.canPassThroughWalls = false;
}
```

### Handle Compass Scramble in Input

```typescript
const scramble = itemManager.getActiveEffect(playerIndex, 'compass_scramble');
const rotation = scramble?.controlRotation || 0;

// Rotate input vector
const rad = (rotation * Math.PI) / 180;
const rotatedVx = vx * Math.cos(rad) - vy * Math.sin(rad);
const rotatedVy = vx * Math.sin(rad) + vy * Math.cos(rad);
```

### Handle Temporary Walls

```typescript
const walls = itemManager.getState().temporaryWalls;

walls.forEach(wall => {
  const wallPos = {
    x: wall.position.x * CELL_SIZE,
    y: wall.position.y * CELL_SIZE
  };

  // Check collision with temporary wall
  if (distance(player.position, wallPos) < CELL_SIZE / 2) {
    // Block movement
  }
});
```

## Difficulty Configs

```typescript
const ITEM_SPAWN_CONFIG = {
  easy: {
    rate: 'low',
    count: 4,
    maxActive: 3
  },
  medium: {
    rate: 'medium',
    count: 8,
    maxActive: 4
  },
  hard: {
    rate: 'high',
    count: 12,
    maxActive: 6
  }
};
```

## Performance Tips

1. **Minimize active effects**: Remove expired effects immediately
2. **Use spatial checks**: Only check nearby items for collection
3. **Lazy updates**: Respawn every 15s, not every frame
4. **Early exits**: Check `enabled` flag first
5. **Pool objects**: Reuse effect objects when possible

## Debugging

```typescript
// Log item system state
console.log('Item System:', {
  enabled: itemManager.getState().enabled,
  spawns: itemManager.getState().itemSpawns.length,
  activeEffects: itemManager.getState().activeEffects.length,
  inv1: itemManager.getInventory(0).items.filter(i => i).length,
  inv2: itemManager.getInventory(1).items.filter(i => i).length
});

// Test item creation
const shield = new ShieldBubble();
console.log('Shield:', shield.type, shield.rarity, shield.duration);

// Test spawning
const spawns = itemManager.getState().itemSpawns;
console.log('Valid spawns:', spawns.filter(s => s.isActive).length);
```

## Common Issues

| Issue | Solution |
|-------|----------|
| Items not spawning | Check `enabled: true`, `count > 0` |
| Can't collect items | Check `COLLECTION_RADIUS`, `isActive` |
| Effects not working | Check effect callbacks are called |
| Inventory full | Check 3-slot limit, show tooltip |
| Performance slow | Reduce spawn count or max active |

---

**Need More Help?**
- Full docs: `ITEM_SYSTEM_README.md`
- Integration: `ITEM_SYSTEM_IMPLEMENTATION.md`
- Tests: `__tests__/ItemSystem.test.ts`
