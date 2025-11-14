# Visual Effects Integration Guide

This guide explains how to integrate all visual feedback features into Maze Legends.

## Components Created

### 1. SwipeTrail Component (`src/components/SwipeTrail.tsx`)
- Shows a curved trail following the player's swipe gesture
- Fades out after 500ms
- Uses SVG paths with quadratic bezier curves
- Color: Teal (#4ECDC4) for Player 2, Red (#FF6B6B) for Player 1

### 2. CollisionFlash Component (`src/components/CollisionFlash.tsx`)
- Red flash effect when player hits a wall
- Pulsing animation with 200ms duration
- Expands and fades simultaneously

### 3. MovementParticles Component (`src/components/MovementParticles.tsx`)
- Small particles trailing behind moving player
- Only appears when velocity > 0.5
- 3-5 particles that fade out in 300ms
- Matches player color

### 4. Enhanced Goal Glow (`src/components/MazeView.tsx`)
- Continuous pulsing animation on goal square
- Gold color (#FFD700) with opacity 0.3 → 0.7
- 1500ms pulse duration with smooth easing

## Integration Steps

### Step 1: Update GameEngine.ts (COMPLETED)

The `updatePhysics` function now returns:
```typescript
{
  player: Player;  // Updated player state
  collided: boolean;  // Whether a collision occurred
}
```

This allows us to trigger visual effects when collisions happen.

### Step 2: Update GameScreen.tsx

The complete integrated version is in `src/screens/GameScreen.visual-effects.tsx`.

Key changes needed:

#### A. Add imports:
```typescript
import SwipeTrail, { SwipeTrailPoint } from '../components/SwipeTrail';
import CollisionFlash from '../components/CollisionFlash';
import MovementParticles from '../components/MovementParticles';
```

#### B. Add state for visual effects:
```typescript
// Visual effects state
const [player1SwipeTrail, setPlayer1SwipeTrail] = useState<SwipeTrailPoint[]>([]);
const [player2SwipeTrail, setPlayer2SwipeTrail] = useState<SwipeTrailPoint[]>([]);
const [player1Colliding, setPlayer1Colliding] = useState(false);
const [player2Colliding, setPlayer2Colliding] = useState(false);
```

#### C. Update game loop to handle collision detection:
```typescript
// Update player 1 physics (now returns collision data)
const result1 = updatePhysics(player1, maze.grid, deltaTime, { /* config */ });

setPlayer1(result1.player);
setPlayer1Colliding(result1.collided);

// Trigger haptic on collision
if (result1.collided) {
  hapticManager.light();
}
```

#### D. Track swipe gestures:
```typescript
const player1PanGesture = Gesture.Pan()
  .onUpdate((event) => {
    if (gamePhase !== 'playing') return;

    const point: SwipeTrailPoint = {
      x: event.x,
      y: event.y,
      timestamp: Date.now(),
    };

    setPlayer1SwipeTrail((prev) => [...prev, point].slice(-10));
  })
  .onEnd((event) => {
    // ... existing velocity logic ...

    // Clear trail after delay
    setTimeout(() => setPlayer1SwipeTrail([]), 500);
  });
```

#### E. Add visual effect components to render:
```tsx
<View style={styles.mazeContainer}>
  <MazeView /* ... */ />

  {/* Visual Effects */}
  <SwipeTrail
    points={player1SwipeTrail}
    color={PLAYER_COLORS[1]}
  />
  <CollisionFlash
    x={player1.position.x}
    y={player1.position.y}
    isColliding={player1Colliding}
    color={PLAYER_COLORS[1]}
  />
  <MovementParticles
    x={player1.position.x}
    y={player1.position.y}
    velocityX={player1.velocity.x}
    velocityY={player1.velocity.y}
    color={PLAYER_COLORS[1]}
  />
</View>
```

## Testing Checklist

- [ ] Swipe shows visible trail
- [ ] Trail fades smoothly after 500ms
- [ ] Wall collision shows red flash
- [ ] Flash pulses and fades in 200ms
- [ ] Goal pulses continuously
- [ ] Movement particles appear when moving fast
- [ ] Particles match player color
- [ ] No performance issues (should maintain 50+ FPS)
- [ ] Effects work for both Player 1 and Player 2
- [ ] Effects respect game pause state

## Performance Notes

1. **SwipeTrail**: Limits to last 10 points for performance
2. **CollisionFlash**: Only renders when collision is active
3. **MovementParticles**: Only active when velocity > 0.5
4. **Goal Glow**: Uses native driver for smooth animation
5. All SVG components use `pointerEvents="none"` to avoid blocking gestures

## Customization

You can customize the effects by modifying these props:

### SwipeTrail
- `color`: Trail color (default: #4ECDC4)
- `strokeWidth`: Line thickness (default: 3)
- `fadeDuration`: Fade out time (default: 500ms)
- `maxPoints`: Max trail points (default: 10)

### CollisionFlash
- `color`: Flash color (default: #FF6B6B)
- `duration`: Flash duration (default: 200ms)
- `radius`: Circle radius (default: 25)

### MovementParticles
- `color`: Particle color (default: player color)
- `minVelocity`: Minimum speed to show particles (default: 0.5)
- `particleCount`: Number of particles (default: 5)
- `fadeDuration`: Particle fade time (default: 300ms)
- `particleRadius`: Particle size (default: 3)

## Troubleshooting

**Trail not showing:**
- Ensure gesture is `onUpdate` not just `onEnd`
- Check that points array is being populated
- Verify SVG is rendering on top of maze

**Flash not appearing:**
- Check that `isColliding` state is being set
- Verify collision detection is working in GameEngine
- Check z-index/layering of components

**Performance issues:**
- Reduce `maxPoints` in SwipeTrail
- Reduce `particleCount` in MovementParticles
- Disable particles on lower-end devices

**Effects blocking gestures:**
- Ensure all effect components have `pointerEvents="none"`
- Check z-index ordering
