# Quick Start Guide - Game Hooks

Get up and running with the custom game hooks in 5 minutes.

## Installation

Dependencies are already installed:
```json
{
  "react-native-gesture-handler": "^2.29.1",
  "react-native-reanimated": "^4.1.5"
}
```

## Step 1: Wrap Your App

Ensure your app is wrapped with `GestureHandlerRootView`:

```tsx
// App.tsx
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <GameScreen />
    </GestureHandlerRootView>
  );
}
```

## Step 2: Import Hooks

```tsx
import { useGameState, useDualPlayerGestures } from './hooks';
import { generateMaze } from './game/MazeGenerator';
import { Difficulty } from './types/game.types';
```

## Step 3: Setup Game State

```tsx
function GameScreen() {
  // Initialize game state hook
  const {
    gameState,
    initializeGame,
    updatePlayerVelocity,
    stopPlayer,
    checkWinCondition,
    setGamePhase,
  } = useGameState();

  // Initialize game with maze
  useEffect(() => {
    const maze = generateMaze({
      difficulty: Difficulty.Medium,
      seed: Date.now(),
    });

    initializeGame(maze, {
      difficulty: Difficulty.Medium,
      player1Emoji: '🔴',
      player2Emoji: '🔵',
      gameMode: 'two-player',
    });

    // Start countdown
    setTimeout(() => setGamePhase('countdown'), 1000);
  }, []);
}
```

## Step 4: Setup Gestures

```tsx
function GameScreen() {
  // ... game state setup from Step 3 ...

  // Setup gesture controls
  const { player1Gesture, player2Gesture } = useDualPlayerGestures({
    onPlayer1Swipe: (velocity) => updatePlayerVelocity(1, velocity),
    onPlayer1Tap: () => stopPlayer(1),
    onPlayer2Swipe: (velocity) => updatePlayerVelocity(2, velocity),
    onPlayer2Tap: () => stopPlayer(2),
    sensitivity: 0.5,
    debug: __DEV__,
  });
}
```

## Step 5: Create Game Loop

```tsx
function GameScreen() {
  // ... previous setup ...

  // Game loop
  useEffect(() => {
    if (gameState.phase !== 'playing') return;

    const interval = setInterval(() => {
      // Physics updates (handled automatically in hook)
      updatePlayerPosition(1, { x: 0, y: 0 });
      updatePlayerPosition(2, { x: 0, y: 0 });

      // Check win condition
      const winner = checkWinCondition();
      if (winner) {
        console.log(`Player ${winner} wins!`);
      }
    }, 16); // ~60fps

    return () => clearInterval(interval);
  }, [gameState.phase]);
}
```

## Step 6: Render UI

```tsx
function GameScreen() {
  // ... all setup from previous steps ...

  return (
    <View style={styles.container}>
      {/* Player 1 Area */}
      <GestureDetector gesture={player1Gesture}>
        <View style={styles.player1Area}>
          <Text>{gameState.player1.emoji}</Text>
          <Text>Score: {gameState.roundScores.player1}</Text>
        </View>
      </GestureDetector>

      {/* Game Info */}
      <View style={styles.gameInfo}>
        <Text>{gameState.phase}</Text>
      </View>

      {/* Player 2 Area */}
      <GestureDetector gesture={player2Gesture}>
        <View style={styles.player2Area}>
          <Text>{gameState.player2.emoji}</Text>
          <Text>Score: {gameState.roundScores.player2}</Text>
        </View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  player1Area: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  player2Area: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  gameInfo: { height: 100, justifyContent: 'center', alignItems: 'center' },
});
```

## Complete Minimal Example

```tsx
import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { GestureHandlerRootView, GestureDetector } from 'react-native-gesture-handler';
import { useGameState, useDualPlayerGestures } from './hooks';
import { generateMaze } from './game/MazeGenerator';
import { Difficulty } from './types/game.types';

export default function MiniGame() {
  const {
    gameState,
    initializeGame,
    updatePlayerPosition,
    updatePlayerVelocity,
    stopPlayer,
    checkWinCondition,
    setGamePhase,
  } = useGameState();

  const { player1Gesture, player2Gesture } = useDualPlayerGestures({
    onPlayer1Swipe: (v) => updatePlayerVelocity(1, v),
    onPlayer1Tap: () => stopPlayer(1),
    onPlayer2Swipe: (v) => updatePlayerVelocity(2, v),
    onPlayer2Tap: () => stopPlayer(2),
  });

  useEffect(() => {
    const maze = generateMaze({ difficulty: Difficulty.Medium });
    initializeGame(maze, {
      difficulty: Difficulty.Medium,
      player1Emoji: '🔴',
      player2Emoji: '🔵',
      gameMode: 'two-player',
    });
    setTimeout(() => setGamePhase('playing'), 1000);
  }, []);

  useEffect(() => {
    if (gameState.phase !== 'playing') return;
    const interval = setInterval(() => {
      updatePlayerPosition(1, { x: 0, y: 0 });
      updatePlayerPosition(2, { x: 0, y: 0 });
      checkWinCondition();
    }, 16);
    return () => clearInterval(interval);
  }, [gameState.phase]);

  return (
    <GestureHandlerRootView style={styles.container}>
      <GestureDetector gesture={player1Gesture}>
        <View style={styles.half}>
          <Text style={styles.emoji}>{gameState.player1.emoji}</Text>
          <Text>Score: {gameState.roundScores.player1}</Text>
        </View>
      </GestureDetector>
      <GestureDetector gesture={player2Gesture}>
        <View style={styles.half}>
          <Text style={styles.emoji}>{gameState.player2.emoji}</Text>
          <Text>Score: {gameState.roundScores.player2}</Text>
        </View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  half: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emoji: { fontSize: 60 },
});
```

## What You Get

### State Management
- Player positions and velocities
- Automatic collision detection
- Physics simulation (friction, max velocity)
- Win condition checking
- Score tracking

### Gesture Controls
- Swipe in any direction to move
- Tap to stop instantly
- Velocity-based movement
- Configurable sensitivity
- Debug mode for development

## Next Steps

1. **Customize**: See [USAGE_EXAMPLES.md](./USAGE_EXAMPLES.md) for advanced patterns
2. **Integrate**: Add maze rendering, countdown timer, sound effects
3. **Test**: Run on real devices for best gesture experience
4. **Optimize**: Use React.memo for heavy components

## Common Issues

### "Gestures not working"
Solution: Wrap app in `GestureHandlerRootView`

### "Players moving through walls"
Solution: Check maze data is valid, adjust physics constants

### "Laggy performance"
Solution: Use React.memo, reduce physics update frequency

## API Quick Reference

### useGameState()
```typescript
{
  gameState: GameState;
  initializeGame(maze, config): void;
  updatePlayerPosition(id, velocity): void;
  updatePlayerVelocity(id, velocity): void;
  stopPlayer(id): void;
  checkWinCondition(): 1 | 2 | null;
  resetGame(): void;
  setGamePhase(phase): void;
  incrementScore(id): void;
}
```

### useDualPlayerGestures()
```typescript
{
  player1Gesture: ComposedGesture;
  player2Gesture: ComposedGesture;
}
```

## Files Reference

- `useGameState.ts` - Main game state hook
- `useGestureControls.ts` - Gesture handling hook
- `README.md` - Full documentation
- `USAGE_EXAMPLES.md` - Code examples
- `ExampleGameComponent.tsx` - Working demo

## Support

For detailed documentation:
- [README.md](./README.md) - Complete API reference
- [USAGE_EXAMPLES.md](./USAGE_EXAMPLES.md) - Comprehensive examples
- [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md) - Technical details

---

Ready to build! Copy the minimal example and start customizing.
