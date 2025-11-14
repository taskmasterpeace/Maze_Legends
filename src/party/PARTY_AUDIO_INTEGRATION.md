# Party Mode Audio Integration Guide

## Quick Start

This guide shows exactly how to integrate the adaptive audio system into Party Mode screens.

---

## Step 1: Import the Audio Manager

In any Party Mode screen that plays sounds:

```typescript
// At the top of your file
import { partyAudioManager } from './PartyModeAudioManager';
import { SwipeDirection } from './types/party.types';
```

---

## Step 2: Register Players (Host - iPad)

### In PartyHostGame.tsx

```typescript
import React, { useEffect, useState } from 'react';
import { partyAudioManager } from '../../party/PartyModeAudioManager';

const PartyHostGame: React.FC<PartyHostGameProps> = ({ route, navigation }) => {
  const { roomCode, settings } = route.params;
  const [gameState, setGameState] = useState<PartyGameState | null>(null);

  useEffect(() => {
    // Initialize game and players
    const players = getPlayersFromRoom(roomCode);

    // Register all players with the audio manager
    players.forEach(player => {
      // iPad host is not a player in the game
      partyAudioManager.registerPlayer(player.id, false);
    });

    // Optional: Enable debug mode during development
    if (__DEV__) {
      partyAudioManager.setDebugMode(true);
    }

    // Start game...

    // Cleanup when game ends
    return () => {
      partyAudioManager.clearPlayers();
    };
  }, [roomCode]);

  // ... rest of component
};
```

---

## Step 3: Register Local Player (Client - iPhone)

### In PartyClientGame.tsx

```typescript
import React, { useEffect, useState } from 'react';
import { partyAudioManager } from '../../party/PartyModeAudioManager';

const PartyClientGame: React.FC<PartyClientGameProps> = ({ route, navigation }) => {
  const { roomCode, playerId } = route.params;

  useEffect(() => {
    // Register THIS player as the local player
    partyAudioManager.registerPlayer(playerId, true); // isLocalPlayer = true

    // Also register other players (for hearing their sounds)
    // This would come from game state updates
    const otherPlayers = getOtherPlayersFromGameState();
    otherPlayers.forEach(player => {
      partyAudioManager.registerPlayer(player.id, false);
    });

    return () => {
      partyAudioManager.clearPlayers();
    };
  }, [playerId, roomCode]);

  // ... rest of component
};
```

---

## Step 4: Play Sounds During Gameplay

### Replace soundManager calls with partyAudioManager

#### Before (Single-player):
```typescript
// Old code
soundManager.playSwipeSound('up');
soundManager.playWallHit();
soundManager.playKeyCollect();
```

#### After (Party Mode):
```typescript
// New code
partyAudioManager.playSwipeSound(playerId, 'up');
partyAudioManager.playWallHit(playerId);
partyAudioManager.playKeyCollect(); // No player ID for global events
```

---

## Step 5: Integrate with Game Loop

### Example: Movement Handler

```typescript
// In your game loop or movement handler
function handlePlayerMovement(playerId: string, direction: SwipeDirection) {
  // Update player position in game state
  const newPosition = calculateNewPosition(playerId, direction);
  updatePlayerPosition(playerId, newPosition);

  // Play adaptive swipe sound
  partyAudioManager.playSwipeSound(playerId, direction);

  // Optional: Update spatial audio position
  if (partyAudioManager.getConfig().enableSpatialAudio) {
    const { x, y } = newPosition;
    partyAudioManager.updatePlayerPosition(playerId, x, y, mazeWidth);
  }
}
```

### Example: Collision Handler

```typescript
function handleCollision(playerId: string, collisionType: 'wall' | 'creature') {
  // Update game state
  applyCollisionEffects(playerId, collisionType);

  // Play collision sound
  if (collisionType === 'wall') {
    partyAudioManager.playWallHit(playerId);
  } else {
    partyAudioManager.playCreatureHit(playerId);
  }

  // Optional: Haptic feedback for local player
  if (playerId === localPlayerId) {
    triggerHapticFeedback();
  }
}
```

### Example: Collection Handler

```typescript
function handleKeyCollection(playerId: string) {
  // Update game state
  incrementKeyCount(playerId);

  // Play collection sound (no player ID - it's a global event)
  partyAudioManager.playKeyCollect();

  // Update UI
  showKeyCollectedAnimation(playerId);
}
```

### Example: Goal Handler

```typescript
function handlePlayerFinish(playerId: string, finishTime: number) {
  // Update game state
  markPlayerFinished(playerId, finishTime);

  // Play goal sound
  partyAudioManager.playGoal(playerId);

  // Check if this is the winner
  if (isFirstFinisher(playerId)) {
    // Play win fanfare after a short delay
    setTimeout(() => {
      partyAudioManager.playWin();
    }, 500);
  }
}
```

---

## Complete Integration Example

### Full PartyHostGame.tsx Integration

```typescript
import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { partyAudioManager } from '../../party/PartyModeAudioManager';
import { SwipeDirection, PartyGameState, PlayerState } from '../../party/types/party.types';

const PartyHostGame: React.FC = ({ route }) => {
  const { roomCode, settings } = route.params;
  const [gameState, setGameState] = useState<PartyGameState | null>(null);
  const gameLoopRef = useRef<number>();

  // Initialize audio system
  useEffect(() => {
    // Setup players
    const players = initializePlayers(roomCode);

    players.forEach(player => {
      partyAudioManager.registerPlayer(player.id, false);
    });

    // Enable debug mode in development
    if (__DEV__) {
      partyAudioManager.setDebugMode(true);
    }

    // Start countdown
    startCountdown();

    return () => {
      // Cleanup
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
      partyAudioManager.clearPlayers();

      // Optional: Print stats in debug mode
      if (__DEV__) {
        partyAudioManager.printStats();
      }
    };
  }, [roomCode]);

  // Countdown before game starts
  const startCountdown = () => {
    let count = 3;
    const countdownInterval = setInterval(() => {
      partyAudioManager.playCountdown();
      count--;

      if (count === 0) {
        clearInterval(countdownInterval);
        startGame();
      }
    }, 1000);
  };

  // Game loop
  const startGame = () => {
    gameLoopRef.current = setInterval(() => {
      // Process queued player inputs
      const inputs = getQueuedInputs();

      inputs.forEach(input => {
        processPlayerInput(input.playerId, input.direction);
      });

      // Check collisions
      detectCollisions();

      // Update game state
      updateGameState();
    }, 16) as unknown as number; // 60 FPS
  };

  // Process player input
  const processPlayerInput = (playerId: string, direction: SwipeDirection) => {
    // Move player
    const success = movePlayer(playerId, direction);

    if (success) {
      // Play swipe sound
      partyAudioManager.playSwipeSound(playerId, direction);
    } else {
      // Collision with wall
      partyAudioManager.playWallHit(playerId);
    }
  };

  // Detect collisions
  const detectCollisions = () => {
    gameState?.players.forEach(player => {
      // Check creature collisions
      const creatures = getCreaturesAtPosition(player.position);
      if (creatures.length > 0) {
        partyAudioManager.playCreatureHit(player.id);
      }

      // Check item collections
      const items = getItemsAtPosition(player.position);
      items.forEach(item => {
        if (item.type === 'key') {
          partyAudioManager.playKeyCollect();
        } else if (item.type === 'powerup') {
          partyAudioManager.playItemCollect();
        }
      });

      // Check goal
      if (isAtGoal(player.position) && !player.hasFinished) {
        handlePlayerFinish(player.id);
      }
    });
  };

  // Handle player finishing
  const handlePlayerFinish = (playerId: string) => {
    markPlayerFinished(playerId);
    partyAudioManager.playGoal(playerId);

    // Check if all players finished
    if (allPlayersFinished()) {
      setTimeout(() => {
        endGame();
      }, 1000);
    }
  };

  // End game
  const endGame = () => {
    if (gameLoopRef.current) {
      clearInterval(gameLoopRef.current);
    }

    // Play win sound
    partyAudioManager.playWin();

    // Show results after sound
    setTimeout(() => {
      navigation.navigate('PartyResults', { results: calculateResults() });
    }, 2000);
  };

  // ... rest of component
};
```

---

## Testing Your Integration

### 1. Single Player Test (Baseline)

```typescript
// In your test file or debug screen
partyAudioManager.registerPlayer('test-player-1', true);

// Trigger some swipes
partyAudioManager.playSwipeSound('test-player-1', 'up');
partyAudioManager.playSwipeSound('test-player-1', 'down');
partyAudioManager.playSwipeSound('test-player-1', 'left');
partyAudioManager.playSwipeSound('test-player-1', 'right');

// Should sound normal (100% volume, all sounds play)
```

### 2. Multiple Players Test

```typescript
// Register 4 test players
for (let i = 0; i < 4; i++) {
  partyAudioManager.registerPlayer(`player-${i}`, i === 0);
}

// Simulate rapid swipes
setInterval(() => {
  for (let i = 0; i < 4; i++) {
    const directions: SwipeDirection[] = ['up', 'down', 'left', 'right'];
    const dir = directions[Math.floor(Math.random() * 4)];
    partyAudioManager.playSwipeSound(`player-${i}`, dir);
  }
}, 200);

// Listen: Should hear ~2-3 swipes per wave (not all 4)
// Volume: Should be 60% (4 player scaling)
```

### 3. Stress Test (8 Players)

```typescript
// Use built-in simulation
partyAudioManager.simulateMultipleSwipes(8, 10);

// Check stats
setTimeout(() => {
  partyAudioManager.printStats();
}, 5000);

// Expected:
// - Play rate: ~25-30%
// - Volume: 30%
// - No audio clipping
```

---

## Debugging Tips

### Enable Debug Logging

```typescript
partyAudioManager.setDebugMode(true);

// Console will show:
// [PartyAudioManager] Registered player player-1 (local: true)
// [PartyAudioManager] Swipe sound skipped for player-2 (probability)
// [PartyAudioManager] Swipe cooldown active for player-3
```

### Monitor Performance

```typescript
// Check stats periodically
setInterval(() => {
  const stats = partyAudioManager.getStats();
  console.log(`Play rate: ${(stats.playRate * 100).toFixed(1)}%`);
  console.log(`Active players: ${stats.activePlayerCount}`);
  console.log(`Volume: ${(stats.currentVolume * 100).toFixed(0)}%`);
}, 5000);
```

### Verify Player Registration

```typescript
// After registering players
const stats = partyAudioManager.getStats();
console.log(`Active players: ${stats.activePlayerCount}`);

// Should match expected player count
```

---

## Common Integration Issues

### Issue: Local player sounds not playing

**Cause**: Player not registered as local

**Fix**:
```typescript
// Ensure isLocalPlayer = true
partyAudioManager.registerPlayer(localPlayerId, true);
```

---

### Issue: Too many sounds playing (chaotic)

**Cause**: All players registered as local, or probability too high

**Fix**:
```typescript
// Only ONE player should be local
partyAudioManager.registerPlayer(playerId, playerId === localPlayerId);

// Or adjust probability
partyAudioManager.updateConfig({
  swipeProbability: {
    8: 0.15 // Lower = fewer sounds
  }
});
```

---

### Issue: No sounds playing at all

**Cause**: soundManager not initialized, or players not registered

**Fix**:
```typescript
// Ensure soundManager is initialized (automatic)
import { soundManager } from '../../utils/soundManager';

// Verify player registration
console.log(partyAudioManager.getStats().activePlayerCount);
// Should be > 0
```

---

### Issue: Sounds bunching up

**Cause**: Cooldowns too short

**Fix**:
```typescript
partyAudioManager.updateConfig({
  cooldowns: {
    swipe: 150, // Increase from 100ms
  }
});
```

---

## Performance Checklist

Before shipping Party Mode with adaptive audio:

- [ ] Test with 1 player (should match single-player)
- [ ] Test with 2 players (should be unchanged)
- [ ] Test with 4 players (should be lively but clear)
- [ ] Test with 8 players (should be energetic, not chaotic)
- [ ] Verify local player always heard
- [ ] Check CPU usage (should be < 1%)
- [ ] Verify no frame drops
- [ ] Test on actual devices (iPad + iPhones)
- [ ] Playtest with real users
- [ ] Adjust config based on feedback
- [ ] Disable debug mode for production
- [ ] Document any config changes

---

## Production Configuration

### Recommended Settings

```typescript
// In PartyModeAudioManager.ts, DEFAULT_CONFIG

const PRODUCTION_CONFIG: PartyAudioConfig = {
  volumeScaling: {
    1: 1.0,
    2: 0.9,
    3: 0.75,
    4: 0.6,
    5: 0.5,
    6: 0.4,
    7: 0.35,
    8: 0.3,
  },

  swipeProbability: {
    1: 1.0,
    2: 1.0,
    3: 0.8,
    4: 0.6,
    5: 0.5,
    6: 0.4,
    7: 0.3,
    8: 0.25,
  },

  cooldowns: {
    swipe: 100,
    collision: 200,
    collection: 150,
    ui: 50,
  },

  localPlayerPriority: 10,
  remotePlayerPriority: 5,

  enablePitchVariation: false, // Not implemented yet
  pitchVariationRange: 3,

  enableSpatialAudio: false, // Limited on iPad speakers
  spatialRange: 0.5,

  maxSimultaneousSounds: 6,

  debugMode: false, // IMPORTANT: Disable for production
};
```

---

## Next Steps

1. **Integrate into PartyHostGame.tsx** - Follow examples above
2. **Integrate into PartyClientGame.tsx** - Follow examples above
3. **Test with simulation** - Use built-in tools
4. **Playtest with devices** - Real world testing
5. **Tune configuration** - Adjust based on feedback
6. **Optional: Add pitch variation** - Generate pitched sound files
7. **Optional: Enable spatial audio** - If desired

---

## Support

For issues or questions:
1. Check this guide first
2. Enable debug mode and check console
3. Review main design doc: `PARTY_AUDIO_DESIGN.md`
4. Check implementation: `PartyModeAudioManager.ts`

---

**Last Updated**: 2025-11-14
