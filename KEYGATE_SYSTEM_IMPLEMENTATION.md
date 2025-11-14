# Key & Gate System - Implementation Guide

## Quick Start

This guide walks you through integrating the Key & Gate System into Maze Legends Adventure Mode.

---

## Prerequisites

- React Native 0.82.1
- TypeScript 4.x+
- Maze Legends codebase (with Maze Generator and Creature System)

---

## Installation

All files are already created. No npm packages required.

### File Structure

```
MazeLegends/
├── src/
│   ├── game/
│   │   ├── entities/
│   │   │   ├── Gate.ts               ✅ NEW
│   │   │   ├── Key.ts                ✅ NEW
│   │   │   └── index.ts              ✅ UPDATED
│   │   ├── systems/
│   │   │   ├── GatePlacement.ts      ✅ NEW
│   │   │   ├── KeyGateManager.ts     ✅ NEW
│   │   │   └── index.ts              ✅ UPDATED
│   │   ├── components/
│   │   │   └── gates/                ✅ NEW
│   │   │       ├── GateSprite.tsx
│   │   │       ├── KeySprite.tsx
│   │   │       ├── KeyCounterHUD.tsx
│   │   │       ├── GateRequirementIndicator.tsx
│   │   │       └── index.ts
│   │   ├── types.ts                  ✅ UPDATED
│   │   ├── __tests__/
│   │   │   └── KeyGateSystem.test.ts ✅ NEW
│   │   └── KEYGATE_SYSTEM_README.md  ✅ NEW
│   └── utils/
│       └── constants.ts              ✅ UPDATED
└── KEYGATE_SYSTEM_IMPLEMENTATION.md  ✅ NEW (this file)
```

---

## Step-by-Step Integration

### Step 1: Import Dependencies

In your game screen/component (e.g., `GameScreen.tsx`):

```typescript
import {
  GatePlacement,
  KeyGateManager,
  createInitialKeyGateState,
} from './src/game/systems';
import { Gate, Key } from './src/game/entities';
import {
  GateSprite,
  KeySprite,
  KeyCounterHUD,
  GateRequirementIndicator,
} from './src/game/components/gates';
```

### Step 2: Initialize System State

Add to your game state management:

```typescript
// In your game state (React component state, Redux, etc.)
const [keyGateManager, setKeyGateManager] = useState<KeyGateManager | null>(null);
const [gates, setGates] = useState<Gate[]>([]);
const [keys, setKeys] = useState<Key[]>([]);
```

### Step 3: Generate Gates & Keys During Maze Creation

In your maze generation logic:

```typescript
function generateMaze(difficulty: Difficulty, seed?: number) {
  // 1. Generate maze (existing code)
  const mazeGenerator = new MazeGenerator(seed);
  const mazeData = mazeGenerator.generate({
    difficulty,
    seed,
  });

  // 2. Place gates and keys (NEW)
  const gatePlacement = new GatePlacement(seed);
  const { gates, keys } = gatePlacement.placeGatesAndKeys(
    mazeData,
    difficulty
  );

  // 3. Create manager (NEW)
  const keyGateState = createInitialKeyGateState();
  keyGateState.enabled = true;
  const manager = new KeyGateManager(keyGateState, gates, keys);

  // 4. Update state
  setGates(gates);
  setKeys(keys);
  setKeyGateManager(manager);

  return { mazeData, gates, keys, manager };
}
```

### Step 4: Add to Game Loop

In your game update function (called every frame):

```typescript
function gameUpdate(deltaTime: number) {
  const currentTime = Date.now();

  // Existing updates
  updatePlayers(deltaTime);
  updateCreatures(deltaTime);

  // NEW: Key & Gate System Updates
  if (keyGateManager) {
    // 1. Check key collection for both players
    [player1, player2].forEach((player) => {
      const result = keyGateManager.checkKeyCollection(
        player.id,
        player.position
      );

      if (result.collected) {
        // Play sound effect
        playSound('key_collect');

        // Show visual feedback
        showKeyCollectionEffect(result.keyId, player.position);
      }
    });

    // 2. Check gate collision
    [player1, player2].forEach((player) => {
      const collision = keyGateManager.checkGateCollision(
        player.id,
        player.position
      );

      if (collision.blocked) {
        // Stop player movement (integrate with existing physics)
        stopPlayerMovement(player);

        // Optional: Show bounce/rejection feedback
        playSound('gate_blocked');
      }
    });

    // 3. Update animations
    keyGateManager.updateAnimations(deltaTime, currentTime);
  }
}
```

### Step 5: Integrate Collision Detection

Modify your existing collision system:

```typescript
function checkCollisions(player: Player, velocity: Position): Position {
  // Existing wall collision
  const wallCollision = checkWallCollision(player.position, velocity, grid);

  // NEW: Gate collision
  if (keyGateManager) {
    const gateCollision = keyGateManager.checkGateCollision(
      player.id,
      player.position
    );

    if (gateCollision.blocked) {
      // Treat locked gate as wall - stop movement
      return { x: 0, y: 0 };
    }
  }

  return velocity;
}
```

### Step 6: Render Components

In your game render function:

```tsx
function GameRenderer() {
  return (
    <View style={styles.gameContainer}>
      {/* Existing maze rendering */}
      <MazeRenderer grid={mazeData.grid} />

      {/* NEW: Render keys (behind players) */}
      {keys.map((key) => (
        <KeySprite key={key.id} keyData={key} />
      ))}

      {/* Existing players */}
      <PlayerSprite player={player1} />
      <PlayerSprite player={player2} />

      {/* NEW: Render gates (in front of players) */}
      {gates.map((gate) => (
        <GateSprite key={gate.id} gate={gate} />
      ))}

      {/* NEW: Gate requirement indicators */}
      {gates
        .filter((g) => g.locked)
        .map((gate) => (
          <GateRequirementIndicator
            key={`indicator_${gate.id}`}
            gate={gate}
            playerPosition={
              gate.playerId === 1 ? player1.position : player2.position
            }
          />
        ))}

      {/* NEW: Key counter HUD */}
      {keyGateManager && (
        <>
          <KeyCounterHUD
            playerId={1}
            inventory={keyGateManager.getInventory(1)}
            totalKeys={keyGateManager.getTotalKeyCount(1).total}
          />
          <KeyCounterHUD
            playerId={2}
            inventory={keyGateManager.getInventory(2)}
            totalKeys={keyGateManager.getTotalKeyCount(2).total}
          />
        </>
      )}

      {/* Existing creature rendering */}
      <CreatureRenderer creatures={creatures} />
    </View>
  );
}
```

### Step 7: Handle Game Reset

When starting a new game:

```typescript
function resetGame() {
  // Generate new maze with gates/keys
  const { mazeData, gates, keys, manager } = generateMaze(difficulty, newSeed);

  // Reset all state
  setMazeData(mazeData);
  setGates(gates);
  setKeys(keys);
  setKeyGateManager(manager);

  // Reset players
  resetPlayers();
}
```

---

## Optional Enhancements

### Add Sound Effects

```typescript
// Import sound library (e.g., expo-av)
import { Audio } from 'expo-av';

// Load sounds
const sounds = {
  keyCollect: await Audio.Sound.createAsync(
    require('./assets/sounds/key_collect.mp3')
  ),
  gateUnlock: await Audio.Sound.createAsync(
    require('./assets/sounds/gate_unlock.mp3')
  ),
  gateBlocked: await Audio.Sound.createAsync(
    require('./assets/sounds/gate_blocked.mp3')
  ),
};

// Play on events
function onKeyCollected() {
  sounds.keyCollect.sound.replayAsync();
}

function onGateUnlocked() {
  sounds.gateUnlock.sound.replayAsync();
}
```

### Add Particle Effects

```typescript
// When key collected
function showKeyCollectionEffect(keyId: string, position: Position) {
  const particles = createParticles({
    position,
    count: 10,
    colors: ['#FFD700', '#FFA500'],
    duration: 500,
  });

  animateParticles(particles);
}

// When gate unlocks
function showGateUnlockEffect(gateId: string, position: Position) {
  const flash = createFlashEffect(position);
  animateFlash(flash);
}
```

### Add Tutorial Tooltips

```tsx
// First time player encounters gate
function TutorialTooltip() {
  const [showTutorial, setShowTutorial] = useState(true);

  if (!showTutorial) return null;

  return (
    <View style={styles.tutorial}>
      <Text>Collect keys to unlock gates!</Text>
      <Text>Look for the 🔑 icon</Text>
      <Button title="Got it!" onPress={() => setShowTutorial(false)} />
    </View>
  );
}
```

---

## Testing Your Integration

### 1. Run Unit Tests

```bash
npm test -- KeyGateSystem.test.ts
```

Expected output:

```
PASS  src/game/__tests__/KeyGateSystem.test.ts
  Key & Gate System
    Gate Placement
      ✓ finds chokepoints correctly (150ms)
      ✓ places keys before gates on path (100ms)
      ✓ creates correct gate types for difficulty (80ms)
    Gate Classes
      ✓ SimpleGate unlocks with 1 key (5ms)
      ✓ DoubleLockGate requires 2 keys progressively (8ms)
      ✓ SequenceGate requires correct order (12ms)
    Key Collection
      ✓ collects key when in range (6ms)
      ✓ does not collect opponent key (4ms)
    Performance
      ✓ key collection check runs in <0.1ms (45ms)
      ✓ gate collision check runs in <0.1ms (38ms)

Test Suites: 1 passed, 1 total
Tests:       20 passed, 20 total
```

### 2. Manual Testing Checklist

- [ ] Gates appear at chokepoints (not near start/goal)
- [ ] Keys appear in detour branches
- [ ] Keys bob up/down with sparkle animation
- [ ] Key counter HUD displays correctly (top-left P1, top-right P2)
- [ ] Walking over key collects it (sound + animation)
- [ ] Counter updates when key collected
- [ ] Walking into locked gate blocks player
- [ ] "Need Key" tooltip appears when near locked gate
- [ ] Gate unlocks automatically when keys collected
- [ ] Unlock animation plays (bars slide apart)
- [ ] Player can pass through unlocked gate
- [ ] Both players have independent keys/gates
- [ ] Sequence gate shows correct order requirement
- [ ] Wrong sequence order resets progress
- [ ] Performance stays at 60 FPS

### 3. Performance Testing

```typescript
// Add performance monitoring
function measurePerformance() {
  const metrics = {
    keyCollection: 0,
    gateCollision: 0,
    animations: 0,
  };

  // Measure key collection
  const startKey = performance.now();
  keyGateManager.checkKeyCollection(1, player1.position);
  metrics.keyCollection = performance.now() - startKey;

  // Measure gate collision
  const startGate = performance.now();
  keyGateManager.checkGateCollision(1, player1.position);
  metrics.gateCollision = performance.now() - startGate;

  // Measure animations
  const startAnim = performance.now();
  keyGateManager.updateAnimations(16.67, Date.now());
  metrics.animations = performance.now() - startAnim;

  console.log('Performance Metrics:', metrics);
  // Should all be <0.1ms
}
```

---

## Troubleshooting

### Issue: Gates not appearing

**Cause**: Maze too small or system not enabled

**Fix**:

```typescript
// Ensure maze is at least 12×15
const mazeData = mazeGenerator.generate({
  difficulty: Difficulty.Medium, // 12×15 grid
});

// Ensure system is enabled
keyGateState.enabled = true;
```

### Issue: Keys collecting from too far away

**Cause**: Collection radius too large

**Fix**: Adjust in constants.ts:

```typescript
KEYGATE: {
  COLLECTION_RADIUS: 15, // Reduce if needed (e.g., 10)
}
```

### Issue: Gates blocking spawn area

**Cause**: MIN_DISTANCE_FROM_START too small

**Fix**: Increase in constants.ts:

```typescript
KEYGATE: {
  MIN_DISTANCE_FROM_START: 8, // Increase to 10+
}
```

### Issue: Performance drops below 60 FPS

**Cause**: Too many gates/keys or inefficient rendering

**Fix**:

```typescript
// 1. Reduce gate count
GATE_PLACEMENT_CONFIG: {
  hard: {
    gateCount: 2, // Reduce from 3
  }
}

// 2. Optimize rendering (use React.memo)
const GateSprite = React.memo(({ gate }) => { ... });

// 3. Cull off-screen elements
const visibleKeys = keys.filter(key =>
  isInViewport(key.worldPosition, viewport)
);
```

---

## Configuration Options

### Difficulty Tuning

Adjust gate count and types in `constants.ts`:

```typescript
export const GATE_PLACEMENT_CONFIG = {
  easy: {
    gateCount: 1,
    types: [{ type: 'simple', count: 1 }],
  },
  medium: {
    gateCount: 2,
    types: [
      { type: 'simple', count: 1 },
      { type: 'double_lock', count: 1 },
    ],
  },
  hard: {
    gateCount: 3,
    types: [
      { type: 'simple', count: 1 },
      { type: 'double_lock', count: 1 },
      { type: 'sequence', count: 1 },
    ],
  },
};
```

### Visual Customization

Adjust appearance in `constants.ts`:

```typescript
export const KEYGATE = {
  // Sizes
  GATE_WIDTH: 30,
  GATE_HEIGHT: 30,
  KEY_SIZE: 20,

  // Colors (use COLORS.PLAYERS.PLAYER_1 / PLAYER_2)

  // Animation speeds
  KEY_BOB_PERIOD: 1000, // Slower/faster bob
  SPARKLE_ROTATION_PERIOD: 2000, // Sparkle speed
  UNLOCK_ANIMATION_DURATION: 300, // Gate unlock speed
};
```

---

## Next Steps

1. **Add to Settings**: Let players toggle Key & Gate system on/off
2. **Add Statistics**: Track keys collected, gates unlocked per race
3. **Add Achievements**: "Key Master", "Gate Breaker", etc.
4. **Add Replay Support**: Save/load key collection events
5. **Add Multiplayer Spectator**: Show both players' keys/gates

---

## Support

For questions or issues:

1. Check `KEYGATE_SYSTEM_README.md` for detailed documentation
2. Review unit tests in `KeyGateSystem.test.ts` for usage examples
3. File issues in project tracker

---

## Success Checklist

- [ ] System generates gates and keys
- [ ] Gates placed at strategic chokepoints
- [ ] Keys placed before gates on path
- [ ] Key collection works (proximity-based)
- [ ] Gate unlocking automatic (when keys collected)
- [ ] Collision blocks locked gates
- [ ] All 3 gate types functional (Simple, DoubleLock, Sequence)
- [ ] Animations smooth (60 FPS maintained)
- [ ] HUD displays key counts correctly
- [ ] Per-player independence (separate inventories)
- [ ] Unit tests passing
- [ ] Performance <0.5ms per frame

---

**Congratulations!** Your Key & Gate System is now fully integrated. Players can now experience strategic route planning in Maze Legends Adventure Mode!
