# Creature System Documentation

## Overview

The Creature System adds AI-controlled obstacles to Maze Legends Adventure Mode. It features 4 distinct creature types with unique behaviors, strategic spawning, and 60 FPS performance.

## Architecture

### Directory Structure

```
src/game/
├── entities/
│   └── Creature.ts              # Base class + 4 creature implementations
├── systems/
│   ├── CreatureAI.ts            # Vision cone, pathfinding, patrol logic
│   ├── CreatureSpawner.ts       # Strategic placement algorithm
│   ├── CreatureCollision.ts     # Collision detection & effects
│   ├── CreatureMovement.ts      # Smooth movement system
│   ├── CreatureManager.ts       # Orchestrates all systems
│   └── index.ts                 # Exports
├── components/
│   └── creatures/
│       ├── ChaserSprite.tsx     # Purple ghost renderer
│       ├── FogDemonSprite.tsx   # Gray cloud renderer
│       ├── BlockerSprite.tsx    # Orange robot renderer
│       ├── FlasherSprite.tsx    # Yellow lightning bug renderer
│       ├── CreatureRenderer.tsx # Main renderer
│       ├── PlayerEffectOverlay.tsx # Visual effects (fog, flash, stun)
│       └── index.ts             # Exports
├── types.ts                     # Creature type definitions
└── __tests__/
    └── CreatureSystem.test.ts   # Unit tests
```

## Creature Types

### 1. Chaser (Purple Ghost)

**Behavior**: Vision-based AI that chases players using A* pathfinding

**Stats**:
- Vision: 90° FOV, 5-cell range
- Speed: 1 cell/sec (player is 3 cells/sec)
- Pathfinding: A* with 20-node budget, updates every 100ms
- Effect: 0.8s stun on collision

**Placement**: Junctions (3+ exits)

**AI Logic**:
```typescript
// Check if player is in vision cone
if (playerInVisionCone) {
  // Update path every 6 frames (100ms)
  if (shouldUpdatePath) {
    path = findPathBudgeted(chaser, player, 20);
  }
  // Move along path
  moveToward(path[nextWaypoint]);
}
```

### 2. Fog Demon (Gray Cloud)

**Behavior**: Proximity trigger that applies fog of war

**Stats**:
- Detection: 4-cell radius (360°)
- Effect: 6-cell fog of war for 5 seconds
- Cooldown: 10 seconds
- Visual: 8 orbiting particles

**Placement**: Dead ends

**AI Logic**:
```typescript
if (playerWithinRadius(4) && !onCooldown) {
  trigger();
  applyFogEffect(player, 6cells, 5000ms);
  startCooldown(10000ms);
}
```

### 3. Blocker (Orange Robot)

**Behavior**: Timer-based obstacle with predictable pattern

**Stats**:
- Cycle: 4s blocked (red) → 3s open (green)
- Placement: 1-cell wide corridors
- Visual: Color pulse (red→yellow→green)
- Effect: Hard barrier when arms extended

**Placement**: Narrow corridors

**AI Logic**:
```typescript
const cycleTime = (currentTime - startTime) % 7000;
if (cycleTime < 4000) {
  blocked = true; // Red/orange
} else {
  blocked = false; // Green
}
```

### 4. Flasher (Yellow Lightning Bug)

**Behavior**: Patrol-based creature with flash warning

**Stats**:
- Patrol: 6 waypoints in circular path
- Detection: 3-cell radius with line-of-sight
- Warning: 1.5s rapid pulse before flash
- Flash: 0.3s white screen
- Cooldown: 8 seconds
- Speed: 1.5 cells/sec

**Placement**: Main path corridors

**AI Logic**:
```typescript
// Patrol between waypoints
moveToward(patrolPath[currentWaypoint]);

// Detect player
if (playerInRadius(3) && hasLineOfSight && !onCooldown) {
  startWarning(); // 1.5s rapid pulse
  setTimeout(() => {
    triggerFlash(); // 0.3s white screen
  }, 1500);
}
```

## Performance Budget

**Target**: <2ms total per frame at 60 FPS

**Breakdown**:
- Chaser (2 max): 0.7ms
- Fog Demon (2 max): 0.1ms
- Blocker (3 max): 0.06ms
- Flasher (1 max): 0.15ms

**Optimizations**:
1. **AI Throttling**: Pathfinding updates every 6 frames (100ms)
2. **Movement**: Every frame for smooth animation (60 FPS)
3. **Spatial Hashing**: Only check nearby creatures
4. **Early Exit**: Fast-fail distance checks before expensive operations

## Spawning Rules

### Difficulty Configurations

```typescript
easy: {
  total: 2,
  types: [Chaser×1, Blocker×1]
}

medium: {
  total: 4,
  types: [Chaser×1, FogDemon×1, Blocker×2]
}

hard: {
  total: 6,
  types: [Chaser×2, FogDemon×1, Blocker×2, Flasher×1]
}
```

### Distance Rules

- **Min 3 cells from start**: Prevents unfair spawns
- **Min 2 cells from goal**: Ensures reachable goal
- **Min 4 cells between creatures**: Prevents clustering

### Placement Algorithm

1. Analyze maze topology (junctions, dead ends, corridors)
2. For each creature type:
   - Select candidate cells (type-specific)
   - Filter by distance rules
   - Choose random valid position
3. Validate fairness (both players get same creatures)

## Integration

### GameEngine Integration

```typescript
import { CreatureManager } from './systems/CreatureManager';

class GameEngine {
  private creatureManager: CreatureManager;

  initializeGame(config: GameConfig) {
    this.creatureManager = new CreatureManager(cellSize);

    if (config.mode === 'adventure') {
      this.creatureManager.initialize(mazeData, {
        enabled: true,
        difficulty: config.difficulty
      });
    }
  }

  updateGameLoop(deltaTime: number) {
    // ... existing player physics

    // Update creatures (AI + movement + collision)
    const events = this.creatureManager.update(
      this.players,
      this.grid,
      this.width,
      this.height,
      deltaTime,
      Date.now()
    );

    // Handle collision events
    events.forEach(event => this.handleCreatureEvent(event));

    // ... existing rendering
  }
}
```

### Rendering Integration

```tsx
import { CreatureRenderer, PlayerEffectOverlay } from './components/creatures';

function GameScreen() {
  const creatures = creatureManager.getCreatures();
  const collisionSystem = creatureManager.getCollisionSystem();

  return (
    <View>
      {/* Maze and players */}

      {/* Creatures */}
      <CreatureRenderer
        creatures={creatures}
        scale={scale}
        currentTime={Date.now()}
      />

      {/* Effect overlays */}
      <PlayerEffectOverlay
        collisionSystem={collisionSystem}
        playerIndex={0}
        currentTime={Date.now()}
        screenWidth={width}
        screenHeight={height}
      />
    </View>
  );
}
```

## Testing

Run tests:
```bash
npm test CreatureSystem.test.ts
```

**Coverage**:
- Entity creation and state management
- AI systems (vision cone, pathfinding, patrol)
- Spawning validation (distance rules, placement)
- Collision detection
- Performance benchmarks (<2ms budget)

## Performance Monitoring

```typescript
const metrics = creatureManager.getPerformanceMetrics();
console.log(`Creature AI: ${metrics.aiUpdateTime.toFixed(2)}ms`);
console.log(`Movement: ${metrics.movementUpdateTime.toFixed(2)}ms`);
console.log(`Collision: ${metrics.collisionCheckTime.toFixed(2)}ms`);
console.log(`Total: ${metrics.totalTime.toFixed(2)}ms`);
```

## Future Enhancements

- [ ] Shield/defensive items (already stubbed)
- [ ] More creature types (dragons, maze-shifters)
- [ ] Difficulty modifiers (speed, detection range)
- [ ] Creature animations (sprite sheets)
- [ ] Sound effects
- [ ] Particle effects for collisions

## Accessibility

Designed for ages 8-12 with ADHD:
- **Predictable patterns**: Blocker has visible timer
- **Clear warnings**: Flasher pulses before flash
- **Escapable**: Creatures are slower than players
- **Visual clarity**: Distinct colors and shapes
- **No jump scares**: Smooth, telegraphed movements
