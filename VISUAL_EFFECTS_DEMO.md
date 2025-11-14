# Visual Effects Demo Guide

This guide shows what each visual effect looks like and when it triggers.

## 1. Swipe Trail Effect

**What it looks like:**
```
Player swipes finger across screen

    Start →  ∼∼∼∼∼∼∼→ End
             (curved teal line)

The trail:
- Follows finger movement
- Smooth curved path
- Fades out over 500ms
- Teal (#4ECDC4) for Player 2
- Red (#FF6B6B) for Player 1
```

**When it appears:**
- User swipes finger on screen
- Appears during the swipe gesture
- Fades away 500ms after swipe ends

**Visual behavior:**
```
Frame 1:  ════════════  (Full opacity, just swiped)
Frame 2:  ──────────── (80% opacity, 100ms later)
Frame 3:  - - - - - -  (60% opacity, 200ms later)
Frame 4:  · · · · · ·  (40% opacity, 300ms later)
Frame 5:  . . . . . .  (20% opacity, 400ms later)
Frame 6:              (Disappeared, 500ms later)
```

## 2. Collision Flash Effect

**What it looks like:**
```
Player hits wall → Red flash pulses around player

  Normal state:        Collision:

      🎯                  ⭕ Pulsing
                         🎯 red flash
                         ⭕ expanding
```

**Animation sequence:**
```
Frame 0: No flash
Frame 1: ● Small red circle, 80% opacity
Frame 2: ◉ Growing, 60% opacity
Frame 3: ⊙ Larger, 40% opacity
Frame 4: ○ Maximum size, 20% opacity
Frame 5: ∘ Fading out, 10% opacity
Frame 6: Gone (200ms total)
```

**When it appears:**
- Player collides with wall
- Player tries to move into wall
- Lasts only 200ms (quick feedback)

**Color:**
- Red (#FF6B6B) for wall collisions
- Matches player color for better UX

## 3. Movement Particles

**What it looks like:**
```
Player moving fast → Small dots trail behind

  🎯 →  • • • •  (fading particles)

Particle trail:
- Only when speed > 0.5
- 3-5 particles
- Fades in 300ms
- Matches player color
```

**Visual representation:**
```
Player at high speed:

    🎯 → ● • • ·  ·  ·

    ●  = Fresh particle (just spawned)
    •  = Fading particle (150ms old)
    ·  = Nearly gone (250ms old)
```

**When it appears:**
- Player velocity exceeds 0.5 units
- Continuously while moving fast
- Stops when player slows down

**Particle behavior:**
```
Spawn Rate: 1 particle every 50ms
Lifetime:   300ms
Opacity:    0.8 → 0.0 (linear fade)
Size:       3px radius (small circles)
Color:      Player color
```

## 4. Goal Glow Effect

**What it looks like:**
```
Goal square pulses continuously:

  Dim:           Bright:        Dim:

  🏁             🏁             🏁
  ░░░            ███            ░░░

  (30% opacity)  (70% opacity)  (30% opacity)
```

**Animation cycle:**
```
Time 0ms:     ▓▓▓▓ (30% opacity)
Time 750ms:   ████ (70% opacity) ← Peak brightness
Time 1500ms:  ▓▓▓▓ (30% opacity) ← Back to dim
              [Repeat forever]
```

**Characteristics:**
- Color: Gold (#FFD700)
- Pulse Duration: 1500ms per cycle
- Continuous animation (loops forever)
- Smooth easing (not linear)

**Pulse pattern:**
```
Opacity over time:

 0.7 ┤     ╭───╮     ╭───╮     ╭─
     │    ╱     ╲   ╱     ╲   ╱
 0.5 ┤   ╱       ╲ ╱       ╲ ╱
     │  ╱         ╲         ╲
 0.3 ┼─╯           ╰─────────╰──
     └────────────────────────────
     0ms  750ms  1500ms  2250ms
```

## All Effects Combined

Here's what it looks like when all effects are active:

```
╔══════════════════════════════════╗
║                                  ║
║     PLAYER 2 MAZE (TOP)         ║
║                                  ║
║   ∼∼∼∼→ (swipe trail)           ║
║     🎯 ⊙ (collision flash)       ║
║                                  ║
║              🏁                  ║
║             ████ (pulsing glow)  ║
║                                  ║
╠──────────────────────────────────╣
║                                  ║
║     PLAYER 1 MAZE (BOTTOM)      ║
║                                  ║
║              🏁                  ║
║             ▓▓▓▓ (pulsing glow)  ║
║                                  ║
║         🎯 → • • • (particles)   ║
║            ∼∼∼∼→ (swipe trail)   ║
║                                  ║
╚══════════════════════════════════╝
```

## Effect Interactions

### Swipe → Movement → Collision

```
1. Player swipes:
   🎯 ═══════→ (trail appears)

2. Player moves:
   🎯 → • • • (particles if fast)

3. Player hits wall:
   🎯 ⊙ (red flash)
   [haptic feedback]

4. Effects fade:
   🎯 (back to normal)
```

### Goal Approach

```
Far from goal:
  🎯           🏁
              ▓▓▓▓ (dim pulse)

Getting closer:
  🎯 → • •     🏁
              ████ (bright pulse)

Reached goal:
        🎯🏁  (WIN!)
        ████
        [victory sound + haptic]
```

## Performance Indicators

**Good Performance (60 FPS):**
- All animations smooth
- No stuttering in trails
- Particles appear/disappear cleanly
- Goal pulse is consistent

**Poor Performance (<30 FPS):**
- Choppy trail animation
- Particle spawning delays
- Goal pulse looks jerky
- Collision flash skips frames

## Color Scheme

```
Player 1: Red (#FF6B6B)
  - Swipe trail: Red
  - Collision flash: Red
  - Movement particles: Red

Player 2: Teal (#4ECDC4)
  - Swipe trail: Teal
  - Collision flash: Teal
  - Movement particles: Teal

Goal: Gold (#FFD700)
  - Pulsing background: Gold
  - Flag emoji: 🏁
```

## Testing Each Effect

### Test Swipe Trail
1. Start game
2. Swipe finger across screen
3. Should see colored line following finger
4. Line should fade out in 0.5 seconds
5. Try different swipe speeds and directions

### Test Collision Flash
1. Start game
2. Swipe player into a wall
3. Should see red flash pulse around player
4. Flash should last about 200ms
5. Should feel light haptic feedback

### Test Movement Particles
1. Start game
2. Make strong swipe to move player fast
3. Should see small dots trailing behind
4. Dots should match player color
5. Particles should stop when player slows

### Test Goal Glow
1. Start game
2. Look at goal square (🏁)
3. Should see gold background pulsing
4. Pulse should be smooth and continuous
5. Should cycle every 1.5 seconds

## Accessibility Notes

All visual effects are **supplementary** to core gameplay:
- Haptic feedback accompanies collision flash
- Sound effects accompany swipes
- Goal is visible even without glow
- Game is fully playable if effects are disabled

## Debug Mode

To verify effects are working:

1. **Check SwipeTrail rendering:**
   - Open React DevTools
   - Find SwipeTrail component
   - Verify `points` array is populated during swipe

2. **Check CollisionFlash:**
   - Set `isColliding` state to `true` manually
   - Should see flash effect
   - Verify it times out after 200ms

3. **Check Particles:**
   - Set player velocity high manually
   - Should spawn particles
   - Check particle count in state

4. **Check Goal Glow:**
   - Inspect AnimatedRect in MazeView
   - Verify opacity is animating
   - Should see loop animation running

## Common Issues

**Trail not showing:**
- Check gesture is `onUpdate` not just `onEnd`
- Verify points array has data
- Check SVG is on top layer

**Flash not appearing:**
- Verify `isColliding` is being set to `true`
- Check collision detection in GameEngine
- Ensure component is rendered

**Particles missing:**
- Check velocity is > 0.5
- Verify particles are being created
- Check if old particles are being cleaned up

**Goal not pulsing:**
- Check animation is started in useEffect
- Verify Animated.loop is running
- Check native driver is enabled
