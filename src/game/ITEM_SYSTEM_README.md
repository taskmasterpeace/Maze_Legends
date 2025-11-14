# Item System Documentation

## Overview

The Item System adds tactical gameplay to Maze Legends Adventure Mode through 13 collectible power-ups. Players can pick up items during races and use them defensively (protect self) or offensively (affect opponent).

**Performance**: <2.4ms per frame (60 FPS target)
**Target Audience**: Ages 8-12 with kid-friendly competition
**Fairness**: Symmetric spawning + rubber-banding for balanced gameplay

## Architecture

### Core Components

```
src/game/
├── entities/
│   └── Item.ts                    # 13 item classes + base types
├── systems/
│   ├── ItemFactory.ts             # Item instantiation
│   ├── ItemSpawner.ts             # Spawn algorithm
│   ├── ItemManager.ts             # Main orchestrator
│   └── ItemEffects.ts             # Effect implementations
└── components/items/
    ├── ItemSprite.tsx             # World item rendering
    ├── ItemInventoryHUD.tsx       # Player inventory UI
    └── ActiveEffectOverlay.tsx    # Visual effect overlays
```

### Data Flow

```
1. Spawn: ItemSpawner → ItemManager.state.itemSpawns
2. Collect: ItemManager detects proximity → adds to PlayerInventory
3. Use: Player taps inventory slot → ItemManager.useItem()
4. Effect: ItemEffects creates ActiveEffect → visual feedback
5. Expire: ItemManager updates timers → removes effect
```

## 13 Items

### Defensive Items (5)

**1. Shield Bubble** 🛡️ `COMMON`
- Blocks next creature collision
- Duration: 8 seconds
- Visual: Blue bubble around player

**2. Speed Boost** ⚡ `COMMON`
- +50% movement speed
- Duration: 5 seconds
- Visual: Speed lines behind player

**3. Torch of Sight** 🔦 `RARE`
- Reveals fog + creatures
- Duration: 6 seconds
- Visual: Increased visibility radius

**4. Ghost Form** 👻 `RARE`
- Pass through walls
- Duration: 3 seconds
- Visual: Semi-transparent player

**5. Heal Potion** 💊 `COMMON`
- Removes stun effects
- Instant
- Visual: Healing sparkles

### Offensive Items (5)

**6. Wall Trap** 🧱 `RARE`
- Creates wall in opponent's path
- Duration: 5 seconds
- Placement: 3 cells ahead of opponent

**7. Fog Cloud** ☁️ `RARE`
- Apply fog to opponent's screen
- Duration: 4 seconds
- Visual: Dark overlay on opponent's view

**8. Creature Summon** 🦇 `EPIC`
- Sends Chaser to hunt opponent
- Duration: 10 seconds
- Behavior: AI-controlled pursuit

**9. Compass Scramble** 🧭 `EPIC`
- Rotates opponent's controls 90°
- Duration: 3 seconds
- Effect: Up becomes right, right becomes down, etc.

**10. Swap Positions** 🔄 `EPIC`
- Teleport swap with opponent
- Instant
- Visual: Particle burst at both positions

### Utility Items (3)

**11. Key Magnet** 🧲 `RARE`
- Pulls nearest key within 8 cells
- Instant
- Range: 8-cell radius

**12. Teleport Forward** ✨ `RARE`
- Jump 5 cells toward goal
- Instant
- Safety: Validates walkable position

**13. Map Reveal** 🗺️ `RARE`
- Shows optimal path to goal
- Duration: 8 seconds
- Visual: Highlighted solution path

## Rarity Distribution

```typescript
COMMON (65%):  Shield Bubble, Speed Boost, Heal Potion
RARE (30%):    Wall Trap, Fog Cloud, Torch, Ghost Form,
               Key Magnet, Teleport, Map Reveal
EPIC (5%):     Swap Positions, Creature Summon, Compass Scramble
```

## Spawn Configuration

### Difficulty-Based Spawning

```typescript
easy: {
  count: 4,        // Total spawns
  maxActive: 3,    // Max active at once
  rate: 'low'
}

medium: {
  count: 8,
  maxActive: 4,
  rate: 'medium'
}

hard: {
  count: 12,
  maxActive: 6,
  rate: 'high'
}
```

### Spawn Rules

- **Min distance from start**: 3 cells
- **Min distance from goal**: 3 cells
- **Min distance between items**: 5 cells
- **Respawn interval**: 15 seconds
- **Mystery boxes**: 30% of spawns

## Mystery Box System

Mystery boxes grant random items with **rubber-banding** for fairness:

```typescript
Losing Player:  40% common, 40% rare, 20% epic
Winning Player: 65% common, 28% rare,  7% epic
```

Progress is calculated as: `1 - (distanceToGoal / totalDistance)`

## Inventory System

### Per-Player Inventory

- **3 slots** maximum
- **Tap slot** to use item
- **Global cooldown**: 3 seconds after using any item
- **Visual position**:
  - Player 1: Bottom-right corner
  - Player 2: Bottom-left corner

### Collection

- **Automatic**: Player walks over item
- **Radius**: 15 pixels
- **Feedback**: Sound + particle effect
- **Full inventory**: Show "Inventory Full!" tooltip

## Usage Examples

### Basic Integration

```typescript
import { ItemManager } from './game/systems/ItemManager';
import { ITEM_SPAWN_CONFIG } from './utils/constants';

// Initialize
const itemManager = new ItemManager(
  ITEM_SPAWN_CONFIG.medium,
  VISUAL.CELL_SIZE
);

itemManager.initialize(mazeData, {
  enabled: true,
  difficulty: 'medium'
});

// Game loop
function update(deltaTime: number) {
  itemManager.update(deltaTime, gameState, Date.now());
}

// Use item (from UI)
function onInventorySlotTap(slotIndex: number) {
  const result = itemManager.useItem(
    playerIndex,
    slotIndex,
    gameState
  );

  if (!result.success) {
    showTooltip(result.message);
  }
}
```

### Rendering Items

```tsx
import { ItemSprite } from './game/components/items/ItemSprite';

function MazeRenderer() {
  const itemState = itemManager.getState();

  return (
    <>
      {itemState.itemSpawns.map(spawn => (
        <ItemSprite key={spawn.id} spawn={spawn} />
      ))}
    </>
  );
}
```

### Inventory HUD

```tsx
import { ItemInventoryHUD } from './game/components/items/ItemInventoryHUD';

function GameUI() {
  const inv1 = itemManager.getInventory(0);
  const inv2 = itemManager.getInventory(1);

  return (
    <>
      <ItemInventoryHUD
        playerIndex={0}
        inventory={inv1}
        onUseItem={(slot) => itemManager.useItem(0, slot, gameState)}
      />
      <ItemInventoryHUD
        playerIndex={1}
        inventory={inv2}
        onUseItem={(slot) => itemManager.useItem(1, slot, gameState)}
      />
    </>
  );
}
```

### Checking Active Effects

```typescript
// Check if player has shield
if (itemManager.hasActiveEffect(playerIndex, 'shield')) {
  // Block creature collision
}

// Check if player has ghost form
if (itemManager.hasActiveEffect(playerIndex, 'ghost_form')) {
  // Allow wall passing
}

// Check for compass scramble
const scrambleEffect = itemManager.getActiveEffect(playerIndex, 'compass_scramble');
if (scrambleEffect) {
  // Rotate input by scrambleEffect.controlRotation degrees
}
```

## Performance Optimization

### Budget Breakdown

```
Total:       <2.4ms per frame
├─ Spawning:  <0.2ms (respawn check)
├─ Collection: <0.3ms (proximity checks)
├─ Effects:    <0.5ms (timer updates)
└─ Other:      <1.4ms (rendering, etc.)
```

### Optimization Techniques

1. **Spatial Hashing**: Items check only nearby players
2. **Lazy Updates**: Respawning every 15s, not every frame
3. **Effect Pooling**: Reuse effect objects when possible
4. **Early Exits**: Skip disabled systems immediately

## Testing

Run tests:

```bash
npm test ItemSystem.test.ts
```

Coverage:
- Item creation ✅
- Spawning logic ✅
- Collection mechanics ✅
- Inventory management ✅
- Item effects ✅
- Mystery box rubber-banding ✅
- Performance benchmarks ✅

## Troubleshooting

### Items not spawning

**Check:**
- `itemManager.initialize()` called with `enabled: true`
- Maze has walkable cells away from start/goal
- Difficulty config has `count > 0`

### Items not collected

**Check:**
- `ITEM.COLLECTION_RADIUS` is reasonable (default: 15px)
- `itemManager.update()` called every frame
- Spawns have `isActive: true`

### Effects not applying

**Check:**
- Item `use()` returns valid `ActiveEffect`
- `ItemEffects` class imported correctly
- `gameState` has required properties

### Performance issues

**Check:**
- Spawns count < 20 (reduce if needed)
- Active effects < 10 simultaneously
- Update frequency is 60 FPS (not higher)

## Future Extensions

### Potential Additions

1. **More Items**: Power-up combos, temporary invincibility
2. **Item Shops**: Spend coins to buy specific items
3. **Item Upgrades**: Level up items for stronger effects
4. **Passive Items**: Permanent bonuses (speed, vision)
5. **Team Items**: Cooperative power-ups

### API Stability

**Stable APIs** (safe to use):
- `ItemManager.initialize()`
- `ItemManager.update()`
- `ItemManager.useItem()`
- `ItemManager.getInventory()`
- All item classes

**Experimental** (may change):
- Mystery box rubber-banding algorithm
- Spawn placement algorithm
- Effect callback system

## Credits

**Design**: Maze Legends Adventure Mode Specification
**Implementation**: Claude Code (Anthropic)
**Target**: React Native 0.82.1, iPad Landscape
**Performance**: <2.4ms budget (60 FPS)
