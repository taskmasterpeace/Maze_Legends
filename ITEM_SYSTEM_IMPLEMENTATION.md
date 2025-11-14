# Item System Integration Guide

This guide walks you through integrating the Item System into your Adventure Mode game loop.

## Prerequisites

Ensure these systems are already implemented:
- ✅ Creature System (`CreatureManager`)
- ✅ Key & Gate System (`KeyGateManager`)
- ✅ Game Engine (`GameEngine`, physics)
- ✅ Maze Rendering

## Step 1: Import Dependencies

```typescript
// In your Adventure Mode game file
import { ItemManager } from './game/systems/ItemManager';
import { ItemSprite } from './game/components/items/ItemSprite';
import { ItemInventoryHUD } from './game/components/items/ItemInventoryHUD';
import { ActiveEffectOverlay } from './game/components/items/ActiveEffectOverlay';
import { ITEM_SPAWN_CONFIG } from './utils/constants';
```

## Step 2: Initialize Item Manager

```typescript
// During game setup
const [itemManager, setItemManager] = useState<ItemManager | null>(null);

useEffect(() => {
  if (!mazeData) return;

  // Create item manager
  const manager = new ItemManager(
    ITEM_SPAWN_CONFIG[difficulty], // 'easy', 'medium', or 'hard'
    VISUAL.CELL_SIZE
  );

  // Initialize with maze
  manager.initialize(mazeData, {
    enabled: true, // Set to false to disable items
    difficulty: difficulty,
    cellSize: VISUAL.CELL_SIZE
  });

  // Set up collection callback (optional, for UI feedback)
  manager.onCollection((event) => {
    playSound('item_collect');
    showCollectionAnimation(event.playerIndex, event.item.icon);
  });

  setItemManager(manager);
}, [mazeData, difficulty]);
```

## Step 3: Update Game Loop

```typescript
// In your main game loop update function
function updateGameLoop(deltaTime: number) {
  const currentTime = Date.now();

  // Update existing systems
  creatureManager.update(deltaTime, gameState, currentTime);
  keyGateManager.update(deltaTime);

  // NEW: Update item system
  if (itemManager) {
    itemManager.update(deltaTime, gameState, currentTime);
  }

  // Update physics
  const result1 = updatePlayerFrame(player1, grid, deltaTime, width, height);
  const result2 = updatePlayerFrame(player2, grid, deltaTime, width, height);

  // Check active effects
  applyActiveEffects(player1, 0);
  applyActiveEffects(player2, 1);
}
```

## Step 4: Apply Active Effects

```typescript
function applyActiveEffects(player: Player, playerIndex: 0 | 1) {
  if (!itemManager) return;

  // Shield: Block creature collisions
  if (itemManager.hasActiveEffect(playerIndex, 'shield')) {
    player.shieldActive = true; // Use in collision detection
  } else {
    player.shieldActive = false;
  }

  // Speed Boost: Already applied in ItemEffects.applySpeedBoost()
  // (modifies player.maxSpeed directly)

  // Ghost Form: Already applied in ItemEffects.applyGhostForm()
  // (sets player.canPassThroughWalls)

  // Compass Scramble: Rotate input
  const scrambleEffect = itemManager.getActiveEffect(playerIndex, 'compass_scramble');
  if (scrambleEffect && scrambleEffect.controlRotation) {
    player.inputRotation = scrambleEffect.controlRotation;
  } else {
    player.inputRotation = 0;
  }

  // Fog Cloud: Applied via rendering (see Step 6)
  // Torch: Applied via rendering (see Step 6)
  // Map Reveal: Applied via rendering (see Step 6)
}
```

## Step 5: Handle Input Rotation (Compass Scramble)

```typescript
// In your input handler (swipe/gesture)
function handleSwipe(gestureState: any, playerIndex: 0 | 1) {
  const player = playerIndex === 0 ? player1 : player2;

  // Get input rotation from active effects
  const rotation = player.inputRotation || 0;

  // Apply rotation to input
  const radians = (rotation * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);

  const rotatedVx = gestureState.vx * cos - gestureState.vy * sin;
  const rotatedVy = gestureState.vx * sin + gestureState.vy * cos;

  // Convert to game velocity
  const velocity = swipeToVelocity(rotatedVx, rotatedVy);

  // Apply input
  const updatedPlayer = applyInput(player, velocity);
  // ... update state
}
```

## Step 6: Render Items

```tsx
function MazeRenderer() {
  const itemState = itemManager?.getState();

  return (
    <View style={styles.mazeContainer}>
      {/* Maze walls and floor */}
      <MazeGrid grid={mazeData.grid} />

      {/* Keys (existing) */}
      {keys.map(key => <KeySprite key={key.id} keyData={key} />)}

      {/* NEW: Item spawns */}
      {itemState?.itemSpawns.map(spawn => (
        <ItemSprite key={spawn.id} spawn={spawn} />
      ))}

      {/* Gates (existing) */}
      {gates.map(gate => <GateSprite key={gate.id} gate={gate} />)}

      {/* Creatures (existing) */}
      {creatures.map(creature => (
        <CreatureSprite key={creature.id} creature={creature} />
      ))}

      {/* Players */}
      <PlayerSprite player={player1} />
      <PlayerSprite player={player2} />

      {/* NEW: Active effect overlays */}
      {itemState?.activeEffects.map(effect => (
        <ActiveEffectOverlay
          key={effect.id}
          effect={effect}
          playerIndex={effect.playerIndex}
          playerPosition={
            effect.playerIndex === 0
              ? player1.position
              : player2.position
          }
        />
      ))}

      {/* NEW: Temporary walls */}
      {itemState?.temporaryWalls.map((wall, i) => (
        <TemporaryWallSprite
          key={i}
          position={wall.position}
          expiresAt={wall.expiresAt}
        />
      ))}
    </View>
  );
}
```

## Step 7: Render Inventory HUD

```tsx
function GameUI() {
  const inv1 = itemManager?.getInventory(0);
  const inv2 = itemManager?.getInventory(1);

  if (!itemManager || !inv1 || !inv2) return null;

  return (
    <View style={styles.uiContainer}>
      {/* Existing UI: timer, progress, etc. */}
      <GameTimer />
      <ProgressBar />

      {/* NEW: Item inventories */}
      <ItemInventoryHUD
        playerIndex={0}
        inventory={inv1}
        onUseItem={(slot) => handleUseItem(0, slot)}
        disabled={gamePhase !== 'playing'}
      />

      <ItemInventoryHUD
        playerIndex={1}
        inventory={inv2}
        onUseItem={(slot) => handleUseItem(1, slot)}
        disabled={gamePhase !== 'playing'}
      />
    </View>
  );
}

function handleUseItem(playerIndex: 0 | 1, slotIndex: number) {
  if (!itemManager) return;

  const result = itemManager.useItem(playerIndex, slotIndex, gameState);

  if (!result.success) {
    // Show error tooltip
    showTooltip(playerIndex, result.message || 'Cannot use item');
    playSound('error');
  } else {
    // Success feedback
    playSound('item_use');

    if (result.effect) {
      // Show effect animation
      showEffectAnimation(playerIndex, result.effect.type);
    }
  }
}
```

## Step 8: Handle Fog Cloud Rendering

```tsx
// In your player view rendering
function PlayerView({ playerIndex }: { playerIndex: 0 | 1 }) {
  const hasFog = itemManager?.hasActiveEffect(playerIndex, 'fog_cloud');

  return (
    <View style={styles.playerView}>
      {/* Maze from player's perspective */}
      <MazeRenderer playerIndex={playerIndex} />

      {/* NEW: Fog overlay if affected */}
      {hasFog && (
        <View style={styles.fogOverlay}>
          {/* Dark semi-transparent overlay */}
        </View>
      )}
    </View>
  );
}
```

## Step 9: Handle Torch Effect (Reveal)

```tsx
function MazeRenderer({ playerIndex }: { playerIndex: 0 | 1 }) {
  const hasTorch = itemManager?.hasActiveEffect(playerIndex, 'torch');

  // Adjust fog of war radius
  const visibilityRadius = hasTorch
    ? VISUAL.CELL_SIZE * 10 // Large radius with torch
    : VISUAL.CELL_SIZE * 5;  // Normal radius

  return (
    <View>
      {/* Render maze with adjusted visibility */}
      <FogOfWar
        playerPosition={player.position}
        radius={visibilityRadius}
        revealCreatures={hasTorch} // Show creatures when torch active
      />
    </View>
  );
}
```

## Step 10: Handle Map Reveal

```tsx
function MazeRenderer({ playerIndex }: { playerIndex: 0 | 1 }) {
  const hasMapReveal = itemManager?.hasActiveEffect(playerIndex, 'map_reveal');

  return (
    <View>
      {/* Maze */}
      <MazeGrid grid={grid} />

      {/* NEW: Solution path highlight */}
      {hasMapReveal && (
        <SolutionPathOverlay path={mazeData.solutionPath} />
      )}
    </View>
  );
}

function SolutionPathOverlay({ path }: { path: Position[] }) {
  return (
    <>
      {path.map((pos, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            left: pos.x * VISUAL.CELL_SIZE,
            top: pos.y * VISUAL.CELL_SIZE,
            width: VISUAL.CELL_SIZE,
            height: VISUAL.CELL_SIZE,
            backgroundColor: 'rgba(255, 215, 0, 0.3)', // Golden highlight
            borderRadius: 4
          }}
        />
      ))}
    </>
  );
}
```

## Step 11: Handle Creature Collisions with Shield

```typescript
// In your creature collision detection
function checkCreatureCollision(player: Player, playerIndex: 0 | 1, creature: Creature) {
  const distance = getDistance(player.position, creature.worldPosition);

  if (distance < COLLISION_THRESHOLD) {
    // Check if player has shield
    const shieldEffect = itemManager?.getActiveEffect(playerIndex, 'shield');

    if (shieldEffect && shieldEffect.onCollision) {
      // Shield blocks collision
      const consumed = shieldEffect.onCollision(creature.id);

      if (consumed) {
        // Remove shield effect
        const state = itemManager.getState();
        const idx = state.activeEffects.indexOf(shieldEffect);
        if (idx !== -1) {
          state.activeEffects.splice(idx, 1);
        }

        // Show shield break animation
        showShieldBreakEffect(player.position);
        playSound('shield_break');
      }

      return; // Collision blocked
    }

    // No shield - apply normal collision effect
    applyCreatureEffect(player, creature);
  }
}
```

## Step 12: Handle Temporary Walls

```typescript
// In your wall collision detection
function checkWallCollision(position: Position, grid: Grid): boolean {
  // Check normal maze walls
  const normalCollision = checkMazeWallCollision(position, grid);

  // NEW: Check temporary walls from Wall Trap
  const itemState = itemManager?.getState();
  if (itemState?.temporaryWalls) {
    for (const wall of itemState.temporaryWalls) {
      const wallWorldPos = {
        x: wall.position.x * VISUAL.CELL_SIZE,
        y: wall.position.y * VISUAL.CELL_SIZE
      };

      const distance = getDistance(position, wallWorldPos);
      if (distance < VISUAL.CELL_SIZE / 2) {
        return true; // Colliding with temporary wall
      }
    }
  }

  return normalCollision;
}
```

## Step 13: TypeScript Types Extension

```typescript
// Extend your Player type to include item-related properties
interface Player {
  id: 1 | 2;
  position: Position;
  velocity: Position;
  // ... existing properties

  // NEW: Item system properties
  shieldActive?: boolean;
  canPassThroughWalls?: boolean;
  inputRotation?: number; // For compass scramble
}
```

## Step 14: Testing Integration

```typescript
// Test that item system is working
useEffect(() => {
  if (itemManager && __DEV__) {
    console.log('Item System Status:');
    console.log('- Spawns:', itemManager.getState().itemSpawns.length);
    console.log('- Enabled:', itemManager.getState().enabled);

    // Test item usage
    const testShield = new ShieldBubble();
    const inv = itemManager.getInventory(0);
    inv.items[0] = testShield;

    const result = itemManager.useItem(0, 0, gameState);
    console.log('- Test use:', result.success);
  }
}, [itemManager]);
```

## Checklist

Before going live, verify:

- [ ] Items spawn in valid positions (not in walls)
- [ ] Items can be collected (walk over them)
- [ ] Inventory shows collected items
- [ ] Tapping inventory slot uses item
- [ ] Cooldown prevents spamming
- [ ] Shield blocks creature collisions
- [ ] Speed boost increases movement speed
- [ ] Ghost form allows wall passing
- [ ] Fog cloud darkens opponent's screen
- [ ] Wall trap creates temporary obstacles
- [ ] Swap positions exchanges player locations
- [ ] Mystery boxes work with rubber-banding
- [ ] Performance stays under 2.4ms per frame

## Common Issues

### "Items not showing up"
**Solution**: Check that `itemManager.initialize()` is called with `enabled: true` and difficulty config has `count > 0`.

### "Cannot use items"
**Solution**: Verify `onUseItem` handler calls `itemManager.useItem()` correctly and `gamePhase === 'playing'`.

### "Effects not applying"
**Solution**: Ensure `applyActiveEffects()` is called every frame in game loop.

### "Performance drops"
**Solution**: Reduce spawn count or max active items. Check that only necessary effects are active.

## Next Steps

1. **Tune Balance**: Adjust durations, cooldowns based on playtesting
2. **Add Sounds**: Create audio feedback for collection, usage, effects
3. **Add Particles**: Enhance visual feedback with particle systems
4. **Add Tutorials**: Show new players how to use items
5. **Add Analytics**: Track item usage patterns for balancing

## Support

For questions or issues:
- Check `ITEM_SYSTEM_README.md` for detailed documentation
- Review `ItemSystem.test.ts` for usage examples
- Check console for warning messages

---

**Implementation Complete!** 🎉

Your Item System is now fully integrated into Adventure Mode.
