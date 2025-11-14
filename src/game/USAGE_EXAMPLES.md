# Game Engine Usage Examples

Complete examples for using the CollisionDetection and GameEngine modules in Maze Legends.

## Table of Contents
- [Basic Setup](#basic-setup)
- [Collision Detection](#collision-detection)
- [Physics Engine](#physics-engine)
- [Game Loop Integration](#game-loop-integration)
- [Advanced Scenarios](#advanced-scenarios)

## Basic Setup

```typescript
import { generateMaze } from './game/MazeGenerator';
import { Player } from './types/game.types';
import { updatePhysics, applyInput, swipeToVelocity } from './game/GameEngine';
import { getValidPosition, gridToWorld } from './game/CollisionDetection';
import { VISUAL } from './utils/constants';

// Generate a maze
const mazeData = generateMaze({ difficulty: 'medium' });
const { grid, width, height, start, goal } = mazeData;

// Create players at start position
const startWorldPos = gridToWorld(start.x, start.y, VISUAL.CELL_SIZE);

const player1: Player = {
  id: 1,
  position: startWorldPos,
  velocity: { x: 0, y: 0 },
  color: '#FF6B6B',
  emoji: '🐱',
  isMoving: false,
};

const player2: Player = {
  id: 2,
  position: startWorldPos,
  velocity: { x: 0, y: 0 },
  color: '#4ECDC4',
  emoji: '🐶',
  isMoving: false,
};
```

## Collision Detection

### Example 1: Check if player can move to a position

```typescript
import { checkWallCollision } from './game/CollisionDetection';

function canPlayerMoveTo(playerPosition: Position, grid: Grid): boolean {
  return !checkWallCollision(playerPosition, grid);
}

// Usage
const newPos = { x: player1.position.x + 10, y: player1.position.y };
if (canPlayerMoveTo(newPos, grid)) {
  console.log('Player can move there!');
}
```

### Example 2: Move player with collision detection

```typescript
import { getValidPosition } from './game/CollisionDetection';

function movePlayer(player: Player, velocity: Position, grid: Grid): Player {
  const newPosition = getValidPosition(player.position, velocity, grid);

  return {
    ...player,
    position: newPosition,
  };
}

// Usage
const velocity = { x: 5, y: 0 };
player1 = movePlayer(player1, velocity, grid);
```

### Example 3: Detailed collision information

```typescript
import { checkCollisionDetailed } from './game/CollisionDetection';

function handleMovement(player: Player, velocity: Position, grid: Grid) {
  const collision = checkCollisionDetailed(player.position, velocity, grid);

  if (collision.collided) {
    console.log('Collision detected!');
    console.log('Hit walls:', collision.collidedWalls);

    // Play sound effect based on which wall was hit
    if (collision.collidedWalls?.left || collision.collidedWalls?.right) {
      playSound('wall_horizontal.mp3');
    }
    if (collision.collidedWalls?.top || collision.collidedWalls?.bottom) {
      playSound('wall_vertical.mp3');
    }
  }

  return {
    ...player,
    position: collision.correctedPosition!,
  };
}
```

### Example 4: Check if player reached goal

```typescript
import { gridToWorld } from './game/CollisionDetection';
import { hasReachedTarget } from './game/GameEngine';

const goalWorldPos = gridToWorld(goal.x, goal.y, VISUAL.CELL_SIZE);

if (hasReachedTarget(player1.position, goalWorldPos)) {
  console.log('Player 1 wins!');
  celebrateWin(player1);
}
```

### Example 5: Prevent players from overlapping

```typescript
import { checkPlayerCollision, getValidPosition } from './game/CollisionDetection';

function updatePlayerPosition(
  player: Player,
  otherPlayer: Player,
  velocity: Position,
  grid: Grid
): Player {
  // First, check wall collision
  let newPosition = getValidPosition(player.position, velocity, grid);

  // Then check player collision
  if (checkPlayerCollision(newPosition, otherPlayer.position)) {
    // Push player back slightly
    const dx = newPosition.x - otherPlayer.position.x;
    const dy = newPosition.y - otherPlayer.position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    const overlap = VISUAL.PLAYER_SIZE - distance;
    if (overlap > 0) {
      newPosition = {
        x: newPosition.x + (dx / distance) * overlap,
        y: newPosition.y + (dy / distance) * overlap,
      };
    }
  }

  return {
    ...player,
    position: newPosition,
  };
}
```

## Physics Engine

### Example 1: Handle swipe input

```typescript
import { applyInput, swipeToVelocity } from './game/GameEngine';

function onSwipe(gestureState: any, player: Player): Player {
  // Convert swipe velocity to game velocity
  const inputVelocity = swipeToVelocity(gestureState.vx, gestureState.vy);

  // Apply to player
  return applyInput(player, inputVelocity);
}

// In React Native PanResponder
const panResponder = PanResponder.create({
  onPanResponderRelease: (evt, gestureState) => {
    setPlayer1(prev => onSwipe(gestureState, prev));
  },
});
```

### Example 2: Update physics each frame

```typescript
import { updatePhysics } from './game/GameEngine';

let lastTime = performance.now();

function gameLoop() {
  const currentTime = performance.now();
  const deltaTime = (currentTime - lastTime) / 1000; // Convert to seconds
  lastTime = currentTime;

  // Update both players
  setPlayer1(prev => updatePhysics(prev, grid, deltaTime));
  setPlayer2(prev => updatePhysics(prev, grid, deltaTime));

  requestAnimationFrame(gameLoop);
}

// Start the game loop
gameLoop();
```

### Example 3: Constant velocity movement (arrow keys)

```typescript
import { setVelocity } from './game/GameEngine';

function handleKeyPress(key: string, player: Player): Player {
  const speed = 2;

  switch(key) {
    case 'ArrowUp':
      return setVelocity(player, { x: 0, y: -speed });
    case 'ArrowDown':
      return setVelocity(player, { x: 0, y: speed });
    case 'ArrowLeft':
      return setVelocity(player, { x: -speed, y: 0 });
    case 'ArrowRight':
      return setVelocity(player, { x: speed, y: 0 });
    default:
      return player;
  }
}

// Usage
document.addEventListener('keydown', (e) => {
  setPlayer1(prev => handleKeyPress(e.key, prev));
});
```

### Example 4: Gradual acceleration

```typescript
import { addVelocity, updatePhysics } from './game/GameEngine';

function acceleratePlayer(player: Player, direction: Position): Player {
  const acceleration = {
    x: direction.x * 0.5, // Acceleration strength
    y: direction.y * 0.5,
  };

  const newVelocity = addVelocity(player.velocity, acceleration);

  return {
    ...player,
    velocity: newVelocity,
    isMoving: true,
  };
}

// Usage: Hold direction to accelerate
let player = player1;
player = acceleratePlayer(player, { x: 1, y: 0 }); // Accelerate right
player = updatePhysics(player, grid, deltaTime);
```

### Example 5: Power-up boost

```typescript
import { setVelocity, getDirectionTo } from './game/GameEngine';

function applySpeedBoost(player: Player, targetPosition: Position): Player {
  // Get direction to target
  const direction = getDirectionTo(player.position, targetPosition);

  // Apply boost in that direction
  const boostSpeed = 5;
  const boostVelocity = {
    x: direction.x * boostSpeed,
    y: direction.y * boostSpeed,
  };

  return setVelocity(player, boostVelocity);
}

// Usage
if (playerPickedUpSpeedBoost) {
  player1 = applySpeedBoost(player1, goalPosition);
}
```

## Game Loop Integration

### Complete React/React Native Integration

```typescript
import React, { useState, useEffect, useRef } from 'react';
import { updatePlayerFrame, hasReachedTarget } from './game/GameEngine';
import { gridToWorld } from './game/CollisionDetection';

function MazeGame() {
  const [player1, setPlayer1] = useState<Player>(initialPlayer1);
  const [player2, setPlayer2] = useState<Player>(initialPlayer2);
  const [gamePhase, setGamePhase] = useState<'playing' | 'finished'>('playing');
  const lastTimeRef = useRef(performance.now());
  const animationFrameRef = useRef<number>();

  // Game loop
  useEffect(() => {
    if (gamePhase !== 'playing') return;

    function update() {
      const currentTime = performance.now();
      const deltaTime = (currentTime - lastTimeRef.current) / 1000;
      lastTimeRef.current = currentTime;

      // Cap delta time to prevent large jumps
      const cappedDelta = Math.min(deltaTime, 1/30);

      // Update players
      setPlayer1(prev => {
        const updated = updatePlayerFrame(
          prev,
          mazeData.grid,
          cappedDelta,
          mazeData.width,
          mazeData.height
        );

        // Check win condition
        const goalPos = gridToWorld(
          mazeData.goal.x,
          mazeData.goal.y,
          VISUAL.CELL_SIZE
        );

        if (hasReachedTarget(updated.position, goalPos)) {
          setGamePhase('finished');
          handleWin(1);
        }

        return updated;
      });

      setPlayer2(prev => {
        const updated = updatePlayerFrame(
          prev,
          mazeData.grid,
          cappedDelta,
          mazeData.width,
          mazeData.height
        );

        // Check win condition
        const goalPos = gridToWorld(
          mazeData.goal.x,
          mazeData.goal.y,
          VISUAL.CELL_SIZE
        );

        if (hasReachedTarget(updated.position, goalPos)) {
          setGamePhase('finished');
          handleWin(2);
        }

        return updated;
      });

      animationFrameRef.current = requestAnimationFrame(update);
    }

    animationFrameRef.current = requestAnimationFrame(update);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gamePhase, mazeData]);

  return (
    <View>
      {/* Render maze and players */}
    </View>
  );
}
```

### Input Handler with React Native Gestures

```typescript
import { PanResponder } from 'react-native';
import { applyInput, swipeToVelocity, stopPlayer } from './game/GameEngine';

function useMazeControls(
  player: Player,
  setPlayer: (player: Player) => void
) {
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,

      onPanResponderGrant: () => {
        // Touch started - could add visual feedback
      },

      onPanResponderMove: (evt, gestureState) => {
        // Optional: Show swipe direction preview
      },

      onPanResponderRelease: (evt, gestureState) => {
        // Convert swipe to velocity
        const inputVelocity = swipeToVelocity(
          gestureState.vx,
          gestureState.vy
        );

        // Apply to player
        setPlayer(prev => applyInput(prev, inputVelocity));
      },

      onPanResponderTerminate: () => {
        // Swipe was cancelled
      },
    })
  ).current;

  return panResponder;
}

// Usage in component
function PlayerControls({ player, setPlayer }) {
  const panResponder = useMazeControls(player, setPlayer);

  return (
    <View {...panResponder.panHandlers} style={styles.controlArea}>
      <Text>Swipe to move!</Text>
    </View>
  );
}
```

## Advanced Scenarios

### Example 1: Replay system

```typescript
interface GameFrame {
  timestamp: number;
  player1: Player;
  player2: Player;
}

class ReplayRecorder {
  private frames: GameFrame[] = [];
  private startTime: number = 0;

  start() {
    this.frames = [];
    this.startTime = performance.now();
  }

  recordFrame(player1: Player, player2: Player) {
    this.frames.push({
      timestamp: performance.now() - this.startTime,
      player1: { ...player1 },
      player2: { ...player2 },
    });
  }

  getFrameAt(time: number): GameFrame | null {
    // Binary search for closest frame
    let left = 0;
    let right = this.frames.length - 1;

    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      if (this.frames[mid].timestamp === time) {
        return this.frames[mid];
      } else if (this.frames[mid].timestamp < time) {
        left = mid + 1;
      } else {
        right = mid - 1;
      }
    }

    return this.frames[left] || null;
  }

  save(): string {
    return JSON.stringify(this.frames);
  }

  load(data: string) {
    this.frames = JSON.parse(data);
  }
}
```

### Example 2: AI pathfinding player

```typescript
import { getDirectionTo, setVelocity } from './game/GameEngine';
import { findPath } from './game/utils/pathfinding';

function createAIPlayer(player: Player, goal: Position, grid: Grid): Player {
  // Find optimal path
  const path = findPath(
    grid,
    worldToGrid(player.position.x, player.position.y, VISUAL.CELL_SIZE),
    goal,
    grid[0].length,
    grid.length
  );

  if (!path || path.length < 2) {
    return player;
  }

  // Get next waypoint
  const nextCell = path[1];
  const nextWorldPos = gridToWorld(nextCell.x, nextCell.y, VISUAL.CELL_SIZE);

  // Move toward next waypoint
  const direction = getDirectionTo(player.position, nextWorldPos);
  const aiSpeed = 1.5;

  return setVelocity(player, {
    x: direction.x * aiSpeed,
    y: direction.y * aiSpeed,
  });
}

// In game loop
if (gameMode === 'single-player') {
  setPlayer2(prev => createAIPlayer(prev, mazeData.goal, mazeData.grid));
}
```

### Example 3: Camera following player

```typescript
import { lerpPosition } from './game/GameEngine';

interface Camera {
  position: Position;
  target: Position;
}

function updateCamera(camera: Camera, deltaTime: number): Camera {
  // Smooth camera follow
  const smoothFactor = 5; // Higher = faster follow
  const alpha = 1 - Math.exp(-smoothFactor * deltaTime);

  const newPosition = lerpPosition(camera.position, camera.target, alpha);

  return {
    ...camera,
    position: newPosition,
  };
}

// In game loop
const [camera, setCamera] = useState<Camera>({
  position: player1.position,
  target: player1.position,
});

useEffect(() => {
  setCamera(prev => ({
    ...prev,
    target: player1.position,
  }));
}, [player1.position]);

// Update camera each frame
setCamera(prev => updateCamera(prev, deltaTime));
```

### Example 4: Particle effects on collision

```typescript
import { checkCollisionDetailed } from './game/CollisionDetection';

interface Particle {
  position: Position;
  velocity: Position;
  lifetime: number;
}

function handleCollisionWithEffects(
  player: Player,
  velocity: Position,
  grid: Grid
): { player: Player; particles: Particle[] } {
  const collision = checkCollisionDetailed(player.position, velocity, grid);

  const particles: Particle[] = [];

  if (collision.collided) {
    // Create particles at collision point
    const particleCount = 5;

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        position: { ...collision.correctedPosition! },
        velocity: {
          x: (Math.random() - 0.5) * 2,
          y: (Math.random() - 0.5) * 2,
        },
        lifetime: 0.5,
      });
    }
  }

  return {
    player: {
      ...player,
      position: collision.correctedPosition!,
    },
    particles,
  };
}
```

### Example 5: Ghost trail effect

```typescript
interface GhostTrail {
  position: Position;
  opacity: number;
}

function updateGhostTrail(
  player: Player,
  trail: GhostTrail[],
  maxLength: number = 10
): GhostTrail[] {
  if (!player.isMoving) {
    return trail.map(ghost => ({
      ...ghost,
      opacity: ghost.opacity * 0.9,
    })).filter(ghost => ghost.opacity > 0.01);
  }

  const newTrail = [
    { position: { ...player.position }, opacity: 0.5 },
    ...trail.map(ghost => ({
      ...ghost,
      opacity: ghost.opacity * 0.9,
    })),
  ].slice(0, maxLength);

  return newTrail.filter(ghost => ghost.opacity > 0.01);
}
```

## Performance Tips

1. **Frame rate limiting**: Cap delta time to prevent physics explosions
```typescript
const cappedDelta = Math.min(deltaTime, 1/30); // Max 30 FPS equivalent
```

2. **Only update moving players**:
```typescript
if (player.isMoving) {
  player = updatePhysics(player, grid, deltaTime);
}
```

3. **Spatial partitioning for multiplayer**:
```typescript
// Only check nearby players for collision
const nearbyPlayers = players.filter(p =>
  getDistance(player.position, p.position) < 100
);
```

4. **Throttle collision checks**:
```typescript
// Only check collision every N frames
if (frameCount % 2 === 0) {
  checkWallCollision(player.position, grid);
}
```
