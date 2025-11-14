# Game Hooks Usage Examples

Complete examples demonstrating how to use the custom React hooks for game state management and gesture controls.

## Table of Contents
1. [useGameState Hook](#usegamestate-hook)
2. [useGestureControls Hook](#usegesturecontrols-hook)
3. [Complete Game Component](#complete-game-component)
4. [Advanced Patterns](#advanced-patterns)

---

## useGameState Hook

### Basic Setup

```tsx
import { useGameState } from './hooks';
import { generateMaze } from './game/MazeGenerator';
import { Difficulty } from './types/game.types';

function GameScreen() {
  const {
    gameState,
    initializeGame,
    updatePlayerPosition,
    checkWinCondition,
    setGamePhase,
    resetGame,
  } = useGameState();

  // Initialize game on mount
  useEffect(() => {
    const maze = generateMaze({
      difficulty: Difficulty.Medium,
      seed: Date.now()
    });

    const config = {
      difficulty: Difficulty.Medium,
      player1Emoji: '🔴',
      player2Emoji: '🔵',
      gameMode: 'two-player' as const,
    };

    initializeGame(maze, config);
  }, [initializeGame]);

  return (
    <View>
      <Text>Phase: {gameState.phase}</Text>
      <Text>Player 1 Score: {gameState.roundScores.player1}</Text>
      <Text>Player 2 Score: {gameState.roundScores.player2}</Text>
    </View>
  );
}
```

### Game Loop with Physics Updates

```tsx
function GameLoop() {
  const { gameState, updatePlayerPosition, checkWinCondition } = useGameState();
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    if (gameState.phase !== 'playing') return;

    let lastTime = Date.now();

    const gameLoop = () => {
      const currentTime = Date.now();
      const deltaTime = currentTime - lastTime;
      lastTime = currentTime;

      // Update positions based on current velocities
      // The hook handles physics, friction, and collision
      updatePlayerPosition(1, { x: 0, y: 0 }); // Pass delta or current velocity
      updatePlayerPosition(2, { x: 0, y: 0 });

      // Check win condition every frame
      const winner = checkWinCondition();
      if (winner) {
        console.log(`Player ${winner} wins!`);
      }

      animationFrameRef.current = requestAnimationFrame(gameLoop);
    };

    animationFrameRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameState.phase, updatePlayerPosition, checkWinCondition]);

  return null;
}
```

### Countdown Timer

```tsx
function CountdownTimer() {
  const { gameState, setGamePhase } = useGameState();
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    if (gameState.phase === 'countdown') {
      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            setGamePhase('playing');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [gameState.phase, setGamePhase]);

  if (gameState.phase === 'countdown') {
    return (
      <View style={styles.countdown}>
        <Text style={styles.countdownText}>{countdown}</Text>
      </View>
    );
  }

  return null;
}
```

### Score Management

```tsx
function ScoreBoard() {
  const { gameState, incrementScore, resetGame } = useGameState();

  const handleRoundComplete = (winner: 1 | 2) => {
    incrementScore(winner);

    // Check if someone won the match (best of 5)
    if (gameState.roundScores[`player${winner}`] >= 3) {
      Alert.alert(
        `Player ${winner} Wins the Match!`,
        `Final Score: ${gameState.roundScores.player1} - ${gameState.roundScores.player2}`,
        [{ text: 'New Match', onPress: resetGame }]
      );
    } else {
      // Continue to next round
      setTimeout(() => {
        resetGame();
      }, 2000);
    }
  };

  return (
    <View style={styles.scoreboard}>
      <Text>{gameState.player1.emoji} {gameState.roundScores.player1}</Text>
      <Text> - </Text>
      <Text>{gameState.roundScores.player2} {gameState.player2.emoji}</Text>
    </View>
  );
}
```

---

## useGestureControls Hook

### Basic Gesture Setup

```tsx
import { GestureDetector } from 'react-native-gesture-handler';
import { useGestureControls } from './hooks';

function PlayerControls({ playerId }: { playerId: 1 | 2 }) {
  const { updatePlayerVelocity, stopPlayer } = useGameState();

  const { combinedGesture } = useGestureControls({
    playerId,
    onSwipe: (velocity) => {
      updatePlayerVelocity(playerId, velocity);
    },
    onTap: () => {
      stopPlayer(playerId);
    },
    screenHalf: playerId === 1 ? 'top' : 'bottom',
    sensitivity: 0.5,
    debug: __DEV__, // Enable debug in development
  });

  return (
    <GestureDetector gesture={combinedGesture}>
      <View style={styles.controlArea}>
        <Text>Player {playerId} - Swipe to move, tap to stop</Text>
      </View>
    </GestureDetector>
  );
}
```

### Dual Player Setup

```tsx
import { useDualPlayerGestures } from './hooks';

function DualPlayerGame() {
  const { updatePlayerVelocity, stopPlayer } = useGameState();

  const { player1Gesture, player2Gesture } = useDualPlayerGestures({
    onPlayer1Swipe: (velocity) => updatePlayerVelocity(1, velocity),
    onPlayer1Tap: () => stopPlayer(1),
    onPlayer2Swipe: (velocity) => updatePlayerVelocity(2, velocity),
    onPlayer2Tap: () => stopPlayer(2),
    sensitivity: 0.6,
    debug: true,
  });

  return (
    <View style={styles.container}>
      {/* Player 1 Control Area (Top Half) */}
      <GestureDetector gesture={player1Gesture}>
        <View style={styles.topHalf}>
          <MazeView />
          <PlayerSprite player={1} />
        </View>
      </GestureDetector>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Player 2 Control Area (Bottom Half) */}
      <GestureDetector gesture={player2Gesture}>
        <View style={styles.bottomHalf}>
          <PlayerSprite player={2} />
        </View>
      </GestureDetector>
    </View>
  );
}
```

### Custom Sensitivity Controls

```tsx
function SensitivitySettings() {
  const [sensitivity, setSensitivity] = useState(0.5);
  const { updatePlayerVelocity, stopPlayer } = useGameState();

  const { combinedGesture } = useGestureControls({
    playerId: 1,
    onSwipe: (velocity) => updatePlayerVelocity(1, velocity),
    onTap: () => stopPlayer(1),
    screenHalf: 'top',
    sensitivity, // Dynamic sensitivity
    minSwipeVelocity: 30, // Lower threshold for easier swipes
    maxVelocity: 20, // Higher max speed
  });

  return (
    <View>
      <Text>Sensitivity: {sensitivity.toFixed(2)}</Text>
      <Slider
        value={sensitivity}
        onValueChange={setSensitivity}
        minimumValue={0.1}
        maximumValue={2.0}
        step={0.1}
      />
      <GestureDetector gesture={combinedGesture}>
        <View style={styles.gameArea} />
      </GestureDetector>
    </View>
  );
}
```

### Visual Feedback for Gestures

```tsx
function GestureVisualFeedback() {
  const [swipeDirection, setSwipeDirection] = useState<string>('');
  const [isSwiping, setIsSwiping] = useState(false);

  const { combinedGesture } = useGestureControls({
    playerId: 1,
    onSwipe: (velocity) => {
      // Determine direction
      const absX = Math.abs(velocity.x);
      const absY = Math.abs(velocity.y);

      let direction = '';
      if (absX > absY) {
        direction = velocity.x > 0 ? 'Right' : 'Left';
      } else {
        direction = velocity.y > 0 ? 'Down' : 'Up';
      }

      setSwipeDirection(direction);
      setIsSwiping(true);

      // Clear after animation
      setTimeout(() => setIsSwiping(false), 500);
    },
    onTap: () => {
      setSwipeDirection('STOP');
      setIsSwiping(true);
      setTimeout(() => setIsSwiping(false), 300);
    },
    screenHalf: 'top',
  });

  return (
    <GestureDetector gesture={combinedGesture}>
      <View style={styles.area}>
        {isSwiping && (
          <Animated.View style={styles.directionIndicator}>
            <Text style={styles.directionText}>{swipeDirection}</Text>
          </Animated.View>
        )}
      </View>
    </GestureDetector>
  );
}
```

---

## Complete Game Component

### Full Integration Example

```tsx
import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { useGameState, useDualPlayerGestures } from './hooks';
import { generateMaze } from './game/MazeGenerator';
import { Difficulty } from './types/game.types';

const { width, height } = Dimensions.get('window');

export default function MazeLegends() {
  const {
    gameState,
    initializeGame,
    updatePlayerPosition,
    updatePlayerVelocity,
    stopPlayer,
    checkWinCondition,
    setGamePhase,
    incrementScore,
    resetGame,
  } = useGameState();

  const { player1Gesture, player2Gesture } = useDualPlayerGestures({
    onPlayer1Swipe: (velocity) => updatePlayerVelocity(1, velocity),
    onPlayer1Tap: () => stopPlayer(1),
    onPlayer2Swipe: (velocity) => updatePlayerVelocity(2, velocity),
    onPlayer2Tap: () => stopPlayer(2),
    sensitivity: 0.5,
    debug: __DEV__,
  });

  // Initialize game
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

  // Countdown logic
  const [countdown, setCountdown] = useState(3);
  useEffect(() => {
    if (gameState.phase === 'countdown') {
      if (countdown > 0) {
        const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
        return () => clearTimeout(timer);
      } else {
        setGamePhase('playing');
      }
    }
  }, [gameState.phase, countdown]);

  // Game loop
  useEffect(() => {
    if (gameState.phase !== 'playing') return;

    const interval = setInterval(() => {
      // Physics updates happen in the hook
      updatePlayerPosition(1, { x: 0, y: 0 });
      updatePlayerPosition(2, { x: 0, y: 0 });

      // Check win condition
      const winner = checkWinCondition();
      if (winner) {
        incrementScore(winner);
        setTimeout(resetGame, 2000);
      }
    }, 16); // ~60fps

    return () => clearInterval(interval);
  }, [gameState.phase]);

  return (
    <View style={styles.container}>
      {/* Player 1 Area */}
      <GestureDetector gesture={player1Gesture}>
        <View style={styles.player1Area}>
          <Text style={styles.playerLabel}>Player 1</Text>
          <Text style={styles.emoji}>{gameState.player1.emoji}</Text>
          <Text>Score: {gameState.roundScores.player1}</Text>
        </View>
      </GestureDetector>

      {/* Game Info */}
      <View style={styles.gameInfo}>
        <Text style={styles.phase}>{gameState.phase}</Text>
        {gameState.phase === 'countdown' && (
          <Text style={styles.countdown}>{countdown}</Text>
        )}
        {gameState.winner && (
          <Text style={styles.winner}>Player {gameState.winner} Wins!</Text>
        )}
      </View>

      {/* Player 2 Area */}
      <GestureDetector gesture={player2Gesture}>
        <View style={styles.player2Area}>
          <Text>Score: {gameState.roundScores.player2}</Text>
          <Text style={styles.emoji}>{gameState.player2.emoji}</Text>
          <Text style={styles.playerLabel}>Player 2</Text>
        </View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  player1Area: {
    flex: 1,
    backgroundColor: '#0f3460',
    justifyContent: 'center',
    alignItems: 'center',
  },
  player2Area: {
    flex: 1,
    backgroundColor: '#16213e',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gameInfo: {
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e94560',
  },
  playerLabel: {
    fontSize: 18,
    color: 'white',
    fontWeight: 'bold',
  },
  emoji: {
    fontSize: 60,
    marginVertical: 10,
  },
  phase: {
    fontSize: 16,
    color: 'white',
    textTransform: 'uppercase',
  },
  countdown: {
    fontSize: 72,
    color: 'white',
    fontWeight: 'bold',
  },
  winner: {
    fontSize: 36,
    color: 'yellow',
    fontWeight: 'bold',
  },
});
```

---

## Advanced Patterns

### Custom Physics Configuration

```tsx
// Create hook instance with custom cell size
const { gameState, updatePlayerPosition } = useGameState(50); // 50px cells

// Adjust physics in your game loop
const updateWithCustomPhysics = () => {
  const customFriction = 0.95;
  const player = gameState.player1;

  const adjustedVelocity = {
    x: player.velocity.x * customFriction,
    y: player.velocity.y * customFriction,
  };

  updatePlayerPosition(1, adjustedVelocity);
};
```

### Accessibility - Alternative Controls

```tsx
function AccessibleControls() {
  const { updatePlayerVelocity } = useGameState();

  const handleDirectionalButton = (direction: 'up' | 'down' | 'left' | 'right') => {
    const speed = 5;
    const velocityMap = {
      up: { x: 0, y: -speed },
      down: { x: 0, y: speed },
      left: { x: -speed, y: 0 },
      right: { x: speed, y: 0 },
    };

    updatePlayerVelocity(1, velocityMap[direction]);
  };

  return (
    <View style={styles.dpad}>
      <TouchableOpacity onPress={() => handleDirectionalButton('up')}>
        <Text>↑</Text>
      </TouchableOpacity>
      {/* More buttons... */}
    </View>
  );
}
```

### Performance Monitoring

```tsx
function PerformanceMonitor() {
  const { gameState } = useGameState();
  const [fps, setFps] = useState(60);
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const delta = now - lastTimeRef.current;
      const currentFps = Math.round((frameCountRef.current * 1000) / delta);

      setFps(currentFps);
      frameCountRef.current = 0;
      lastTimeRef.current = now;
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (gameState.phase === 'playing') {
      frameCountRef.current++;
    }
  }, [gameState.player1.position, gameState.player2.position]);

  return <Text>FPS: {fps}</Text>;
}
```

---

## Testing

### Unit Test Example

```tsx
import { renderHook, act } from '@testing-library/react-hooks';
import { useGameState } from './useGameState';
import { generateMaze } from '../game/MazeGenerator';
import { Difficulty } from '../types/game.types';

describe('useGameState', () => {
  it('should initialize game correctly', () => {
    const { result } = renderHook(() => useGameState());
    const maze = generateMaze({ difficulty: Difficulty.Easy });

    act(() => {
      result.current.initializeGame(maze, {
        difficulty: Difficulty.Easy,
        player1Emoji: '🔴',
        player2Emoji: '🔵',
        gameMode: 'two-player',
      });
    });

    expect(result.current.gameState.phase).toBe('setup');
    expect(result.current.gameState.maze).toBe(maze);
    expect(result.current.gameState.roundScores).toEqual({
      player1: 0,
      player2: 0,
    });
  });

  it('should detect win condition', () => {
    const { result } = renderHook(() => useGameState());
    // Setup game and test win detection
    // ... test implementation
  });
});
```

---

## Best Practices

1. **Always wrap gesture areas with GestureDetector**
2. **Use useMemo for expensive calculations**
3. **Clean up intervals and animation frames**
4. **Handle edge cases (player out of bounds, maze not loaded)**
5. **Provide visual feedback for gestures**
6. **Test on real devices for gesture accuracy**
7. **Use debug mode during development**
8. **Optimize physics updates for 60fps**

---

## Troubleshooting

### Gestures not detected
- Ensure GestureHandlerRootView wraps your app
- Check gesture handler is imported from react-native-gesture-handler
- Verify sensitivity settings aren't too high/low

### Laggy performance
- Reduce physics update frequency
- Use React.memo for heavy components
- Profile with React DevTools

### Players stuck on walls
- Adjust collision threshold in useGameState
- Tune friction and velocity damping
- Check maze data is valid
