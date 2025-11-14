# Game Hooks

Custom React hooks for Maze Legends game state management and gesture controls.

## Overview

This directory contains two core hooks that power the game mechanics:

1. **useGameState** - Manages complete game state including players, physics, collisions, and win conditions
2. **useGestureControls** - Handles swipe and tap gestures for intuitive touch controls

## Files

- `useGameState.ts` - Game state management hook with physics engine
- `useGestureControls.ts` - Gesture detection and control hook
- `index.ts` - Main exports for easy importing
- `USAGE_EXAMPLES.md` - Comprehensive usage documentation with examples
- `README.md` - This file

## Quick Start

### Installation

The hooks require these dependencies (already installed):
```bash
npm install react-native-gesture-handler react-native-reanimated
```

### Basic Usage

```tsx
import { useGameState, useDualPlayerGestures } from './hooks';

function Game() {
  // Game state management
  const {
    gameState,
    initializeGame,
    updatePlayerVelocity,
    stopPlayer,
  } = useGameState();

  // Gesture controls
  const { player1Gesture, player2Gesture } = useDualPlayerGestures({
    onPlayer1Swipe: (vel) => updatePlayerVelocity(1, vel),
    onPlayer1Tap: () => stopPlayer(1),
    onPlayer2Swipe: (vel) => updatePlayerVelocity(2, vel),
    onPlayer2Tap: () => stopPlayer(2),
  });

  // Initialize with maze
  useEffect(() => {
    const maze = generateMaze({ difficulty: Difficulty.Medium });
    initializeGame(maze, config);
  }, []);

  return (
    <View>
      <GestureDetector gesture={player1Gesture}>
        <View style={styles.player1Area} />
      </GestureDetector>
      <GestureDetector gesture={player2Gesture}>
        <View style={styles.player2Area} />
      </GestureDetector>
    </View>
  );
}
```

## Features

### useGameState

- **State Management**: Players, positions, velocities, scores, game phase
- **Physics Engine**: Friction, collision detection, velocity clamping
- **Collision Detection**: Wall collision with maze integration
- **Win Condition**: Automatic goal detection
- **Score Tracking**: Round-based scoring system
- **Performance**: Optimized with useCallback and useRef
- **Type Safety**: Full TypeScript support

### useGestureControls

- **Swipe Detection**: Velocity-based swipe gestures
- **Tap to Stop**: Quick tap stops player movement
- **Screen Isolation**: Each player controls their half
- **Sensitivity Control**: Adjustable gesture sensitivity
- **Visual Feedback**: Debug mode for development
- **Native Performance**: Uses react-native-gesture-handler

## API Reference

### useGameState(cellSize?: number)

**Parameters:**
- `cellSize` (optional): Size of each maze cell in pixels (default: 40)

**Returns:**
```typescript
{
  gameState: GameState;
  initializeGame: (maze: MazeData, config: GameConfig) => void;
  updatePlayerPosition: (playerId: 1 | 2, velocityDelta: Position) => void;
  updatePlayerVelocity: (playerId: 1 | 2, velocity: Position) => void;
  stopPlayer: (playerId: 1 | 2) => void;
  checkWinCondition: () => 1 | 2 | null;
  resetGame: () => void;
  setGamePhase: (phase: 'setup' | 'countdown' | 'playing' | 'finished') => void;
  incrementScore: (playerId: 1 | 2) => void;
}
```

### useGestureControls(config: GestureControlConfig)

**Parameters:**
```typescript
{
  playerId: 1 | 2;
  onSwipe: (velocity: { x: number; y: number }) => void;
  onTap: () => void;
  screenHalf: 'top' | 'bottom';
  sensitivity?: number;          // 0.1 - 2.0 (default: 0.5)
  minSwipeVelocity?: number;     // default: 50
  maxVelocity?: number;          // default: 15
  debug?: boolean;               // default: false
}
```

**Returns:**
```typescript
{
  panGestureHandler: GestureType;
  tapGestureHandler: GestureType;
  combinedGesture: GestureType;
}
```

### useDualPlayerGestures(config: DualPlayerGestureConfig)

**Parameters:**
```typescript
{
  onPlayer1Swipe: (velocity: { x: number; y: number }) => void;
  onPlayer1Tap: () => void;
  onPlayer2Swipe: (velocity: { x: number; y: number }) => void;
  onPlayer2Tap: () => void;
  sensitivity?: number;
  debug?: boolean;
}
```

**Returns:**
```typescript
{
  player1Gesture: GestureType;
  player2Gesture: GestureType;
}
```

## Physics Constants

The game uses these physics parameters (configurable in useGameState.ts):

```typescript
const PHYSICS = {
  FRICTION: 0.98,           // Velocity decay per frame
  MIN_VELOCITY: 0.01,       // Minimum velocity before stopping
  COLLISION_DAMPING: 0.7,   // Velocity reduction on collision
  CELL_SIZE: 40,            // Default cell size (pixels)
  MAX_VELOCITY: 15,         // Maximum velocity magnitude
};
```

## Game Flow

1. **Setup Phase**: Initialize maze and player positions
2. **Countdown Phase**: 3-2-1 countdown before start
3. **Playing Phase**: Active gameplay with physics updates
4. **Finished Phase**: Winner declared, scores updated

## Performance Optimization

Both hooks are optimized for mobile performance:

- **useCallback**: All callbacks memoized to prevent re-renders
- **useRef**: Non-reactive state stored in refs
- **useMemo**: Gesture handlers created once
- **Collision Detection**: Efficient grid-based checks
- **Physics Updates**: Optimized for 60fps

## Type Safety

All hooks are fully typed with TypeScript:

```typescript
import type { GameState, Player, Position } from '../types/game.types';
import type { MazeData } from '../game/types';
import type { GestureType } from 'react-native-gesture-handler';
```

## Testing

Example test setup:

```tsx
import { renderHook, act } from '@testing-library/react-hooks';
import { useGameState } from './useGameState';

describe('useGameState', () => {
  it('initializes correctly', () => {
    const { result } = renderHook(() => useGameState());
    expect(result.current.gameState.phase).toBe('setup');
  });
});
```

## Debugging

Enable debug mode for detailed logging:

```tsx
const { combinedGesture } = useGestureControls({
  playerId: 1,
  onSwipe: handleSwipe,
  onTap: handleTap,
  screenHalf: 'top',
  debug: __DEV__, // Enable in development
});
```

## Common Patterns

### Game Loop
```tsx
useEffect(() => {
  if (gameState.phase === 'playing') {
    const interval = setInterval(() => {
      updatePlayerPosition(1, { x: 0, y: 0 });
      checkWinCondition();
    }, 16); // 60fps
    return () => clearInterval(interval);
  }
}, [gameState.phase]);
```

### Gesture Setup
```tsx
<GestureHandlerRootView style={{ flex: 1 }}>
  <GestureDetector gesture={combinedGesture}>
    <View style={styles.gameArea}>
      {/* Game content */}
    </View>
  </GestureDetector>
</GestureHandlerRootView>
```

## Troubleshooting

**Gestures not working?**
- Wrap app in `<GestureHandlerRootView>`
- Check imports from correct package
- Verify gesture handler version: ^2.29.1

**Players moving through walls?**
- Reduce MAX_VELOCITY
- Increase collision threshold
- Check maze data is valid

**Performance issues?**
- Reduce physics update frequency
- Profile with React DevTools
- Use React.memo for heavy components

## Documentation

For detailed examples and patterns, see:
- [USAGE_EXAMPLES.md](./USAGE_EXAMPLES.md) - Comprehensive examples
- [Game Types](../types/game.types.ts) - Type definitions
- [Maze Generator](../game/MazeGenerator.ts) - Maze generation

## Contributing

When modifying hooks:
1. Maintain TypeScript types
2. Add JSDoc comments
3. Test on iOS and Android
4. Update USAGE_EXAMPLES.md
5. Run type checking: `npx tsc --noEmit`

## License

Part of Maze Legends project.
