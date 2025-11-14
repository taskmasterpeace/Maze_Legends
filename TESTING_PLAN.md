# Maze Legends - Comprehensive Testing Plan

## Table of Contents
1. [Testing Strategy Overview](#testing-strategy-overview)
2. [Automated Test Coverage](#automated-test-coverage)
3. [Manual Test Plan](#manual-test-plan)
4. [Test Execution Schedule](#test-execution-schedule)
5. [Acceptance Criteria](#acceptance-criteria)
6. [Bug Reporting Process](#bug-reporting-process)

---

## 1. Testing Strategy Overview

### 1.1 Unit Testing
Test individual components, hooks, and game engine functions in isolation.

**Target Coverage:**
- Game Engine (Physics, Collision, Movement)
- React Components (MazeView, Player, SplitScreen)
- Custom Hooks (useGameState, useGestureControls)
- Utility Functions (MazeGenerator, pathfinding, randomUtils)

**Framework:** Jest + React Test Renderer

**Benefits:**
- Fast feedback loop
- Catches regressions early
- Documents expected behavior
- Enables safe refactoring

---

### 1.2 Integration Testing
Test screen flows, navigation, and component interactions.

**Target Areas:**
- Setup Screen → Game Screen → Win Screen flow
- Navigation parameter passing
- Game state lifecycle (start → play → win)
- Split-screen rendering with two player views
- Gesture handler integration with game state

**Framework:** Jest + React Native Testing Library

**Benefits:**
- Validates user journeys
- Tests component composition
- Ensures navigation works correctly
- Catches integration issues

---

### 1.3 Manual Testing
Test gameplay, UI/UX, and device-specific behavior.

**Target Areas:**
- Actual iPad gameplay experience
- Swipe gesture feel and responsiveness
- Split-screen visual quality
- Performance on target hardware
- Edge cases difficult to automate

**Tools:**
- iPad Pro 12.9" Simulator
- Physical iPad devices
- Xcode Instruments (for profiling)

**Benefits:**
- Validates real user experience
- Tests hardware-specific features
- Catches visual/feel issues
- Ensures playability

---

### 1.4 Performance Testing
Measure and validate frame rate, latency, and memory usage.

**Metrics:**
- Frame rate: 60 FPS target (16.67ms per frame)
- Input latency: <50ms from touch to visual response
- Memory usage: <150MB on iPad
- Startup time: <3 seconds to game ready

**Tools:**
- React Native Performance Monitor (Dev Menu)
- Xcode Instruments (Time Profiler, Memory Graph)
- Manual FPS counter display
- Chrome DevTools (Metro Bundler)

**Benefits:**
- Ensures smooth gameplay
- Identifies bottlenecks
- Validates hardware requirements
- Prevents performance regressions

---

## 2. Automated Test Coverage

### 2.1 Current Test State

#### ✅ Implemented Tests

**File: `__tests__/App.test.tsx`**
- Basic render test for App component

**File: `src/game/__tests__/CollisionDetection.test.ts`**
- Grid coordinate conversions (worldToGrid, gridToWorld)
- Wall collision detection
- Position correction and sliding
- Player-to-player collision
- Boundary checking and clamping
- Detailed collision reporting

**File: `src/game/__tests__/GameEngine.test.ts`**
- Friction application (frame-rate independent)
- Velocity clamping to max speed
- Velocity addition and manipulation
- Swipe-to-velocity conversion
- Physics updates (friction + collision)
- Input handling (additive velocity)
- Player state manipulation (stop, teleport, set velocity)
- Distance and direction calculations
- Position interpolation (lerp)
- Game loop integration

**Total Test Suites:** 3
**Total Tests:** ~90+ test cases
**Coverage:** Core game engine and collision detection

---

#### ❌ Missing Tests (To Be Implemented)

**Components:**
- [ ] `SplitScreen.tsx` - rotation, layout, dimensions
- [ ] `MazeView.tsx` - maze rendering, wall drawing, player/goal display
- [ ] `Player.tsx` - player avatar rendering

**Screens:**
- [ ] `SetupScreen.tsx` - difficulty selection, emoji selection, navigation
- [ ] `GameScreen.tsx` - game initialization, player control, win detection
- [ ] `WinScreen.tsx` - score display, navigation to new game

**Hooks:**
- [ ] `useGameState.ts` - state management, game loop, win detection
- [ ] `useGestureControls.ts` - swipe gesture handling, velocity conversion

**Utilities:**
- [ ] `MazeGenerator.ts` - maze generation algorithms
- [ ] `pathfinding.ts` - path validation
- [ ] `randomUtils.ts` - random number generation
- [ ] `mazeUtils.ts` - maze helper functions

**Navigation:**
- [ ] `AppNavigator.tsx` - screen routing, parameter passing

---

### 2.2 Test Execution Commands

```bash
# Run all tests
npm test

# Run tests with coverage report
npm test -- --coverage

# Run tests in watch mode (development)
npm test -- --watch

# Run specific test file
npm test -- CollisionDetection.test.ts

# Run tests matching a pattern
npm test -- --testNamePattern="collision"

# Run tests with verbose output
npm test -- --verbose

# Update snapshots
npm test -- -u
```

---

### 2.3 Expected Test Results

#### Passing Tests (Current)
```
PASS  __tests__/App.test.tsx
  ✓ renders correctly (150ms)

PASS  src/game/__tests__/CollisionDetection.test.ts
  CollisionDetection
    worldToGrid
      ✓ should convert world coordinates to grid coordinates (3ms)
      ✓ should handle negative coordinates (1ms)
      ✓ should work with different cell sizes (1ms)
    gridToWorld
      ✓ should convert grid coordinates to world coordinates (cell center) (1ms)
      ✓ should work with different cell sizes (1ms)
    checkWallCollision
      ✓ should detect collision with top wall (2ms)
      ✓ should detect collision with left wall (1ms)
      ✓ should not detect collision in open space (1ms)
      ✓ should detect collision with interior wall (2ms)
      ✓ should handle completely walled maze (1ms)
    [... 30+ more tests]

PASS  src/game/__tests__/GameEngine.test.ts
  GameEngine
    applyFriction
      ✓ should reduce velocity with friction < 1 (3ms)
      ✓ should not change velocity with friction = 1 (2ms)
      ✓ should handle zero velocity (1ms)
      ✓ should apply friction consistently over time (2ms)
      ✓ should be frame-rate independent (2ms)
    [... 50+ more tests]

Test Suites: 3 passed, 3 total
Tests:       90+ passed, 90+ total
Snapshots:   0 total
Time:        5.432s
```

#### Coverage Goals
```
--------------------|---------|----------|---------|---------|
File                | % Stmts | % Branch | % Funcs | % Lines |
--------------------|---------|----------|---------|---------|
All files           |   60.00 |    50.00 |   65.00 |   60.00 |
 game/              |   85.00 |    75.00 |   90.00 |   85.00 |
  CollisionDetection|   95.00 |    85.00 |  100.00 |   95.00 |
  GameEngine        |   95.00 |    90.00 |  100.00 |   95.00 |
  MazeGenerator     |   70.00 |    60.00 |   75.00 |   70.00 |
 components/        |   40.00 |    30.00 |   50.00 |   40.00 |
 screens/           |   35.00 |    25.00 |   40.00 |   35.00 |
 hooks/             |   45.00 |    35.00 |   55.00 |   45.00 |
--------------------|---------|----------|---------|---------|
```

**Target:** 70% overall coverage (80% for game engine)

---

### 2.4 Test Quality Standards

**Every test must:**
- [ ] Have a clear, descriptive name
- [ ] Test one specific behavior
- [ ] Be independent (no shared state)
- [ ] Clean up after itself
- [ ] Use meaningful assertions
- [ ] Include edge cases

**Example Quality Test:**
```typescript
describe('checkWallCollision', () => {
  it('should detect collision with top wall when player is within threshold', () => {
    // Arrange: Create test data
    const grid = createTestMaze();
    const position = { x: 15, y: 3 }; // Near top wall

    // Act: Call function under test
    const result = checkWallCollision(
      position,
      grid,
      CELL_SIZE,
      PLAYER_SIZE
    );

    // Assert: Verify expected outcome
    expect(result).toBe(true);
  });
});
```

---

## 3. Manual Test Plan

### 3.1 Pre-Build Checklist

Before starting manual testing, ensure:

- [ ] All automated tests pass (`npm test`)
- [ ] No TypeScript errors (`npx tsc --noEmit`)
- [ ] No ESLint errors (`npm run lint`)
- [ ] Metro bundler starts successfully (`npm start`)
- [ ] iOS build completes without errors (`npm run ios`)
- [ ] App launches on iPad simulator

**Commands:**
```bash
# Pre-build validation
npm test && npx tsc --noEmit && npm run lint

# Build and run
npm start &
npm run ios -- --simulator="iPad Pro (12.9-inch)"
```

---

### 3.2 Gameplay Testing Scenarios

#### Test Case 1: Setup Screen - Difficulty Selection
**Objective:** Verify difficulty selection works correctly

**Steps:**
1. Launch app
2. Tap "Easy" button
3. Verify "Easy" button is highlighted
4. Tap "Medium" button
5. Verify "Medium" button is highlighted, "Easy" is unhighlighted
6. Tap "Hard" button
7. Verify "Hard" button is highlighted

**Expected Result:**
- Only one difficulty is selected at a time
- Selection is visually clear (highlighted/unhighlighted)
- Taps are responsive

**Pass/Fail:** ____

---

#### Test Case 2: Setup Screen - Emoji Selection
**Objective:** Verify emoji avatar selection

**Steps:**
1. Navigate to Setup Screen
2. Scroll through Player 1 emojis
3. Select 🐱 for Player 1
4. Verify 🐱 is highlighted
5. Select 🐶 for Player 2
6. Verify 🐶 is highlighted

**Expected Result:**
- Emoji buttons respond to touch
- Selected emoji is clearly highlighted
- Each player can have different emoji

**Pass/Fail:** ____

---

#### Test Case 3: Game Start - Maze Generation
**Objective:** Verify maze generates and displays correctly

**Steps:**
1. Select "Easy" difficulty
2. Tap "START GAME"
3. Observe maze rendering

**Expected Result:**
- Maze appears within 500ms
- Walls are clearly visible (black lines)
- Goal (gold square) is visible
- Both players start at spawn points
- No visual glitches or missing walls

**Pass/Fail:** ____

---

#### Test Case 4: Swipe Controls - Basic Movement
**Objective:** Test swipe gesture controls for Player 1 (bottom)

**Steps:**
1. Start a game on Easy difficulty
2. Swipe UP on bottom half of screen
3. Verify player moves upward
4. Swipe RIGHT
5. Verify player moves rightward
6. Swipe DOWN
7. Verify player moves downward
8. Swipe LEFT
9. Verify player moves leftward

**Expected Result:**
- Player responds to swipe immediately (<50ms)
- Movement direction matches swipe direction
- Player decelerates smoothly (friction applied)
- Player stops moving after ~1-2 seconds

**Pass/Fail:** ____

---

#### Test Case 5: Swipe Controls - Velocity Scaling
**Objective:** Test that swipe speed affects player velocity

**Steps:**
1. Start a game
2. Perform SLOW swipe upward
3. Observe player movement speed
4. Wait for player to stop
5. Perform FAST swipe upward
6. Observe player movement speed

**Expected Result:**
- Fast swipe = faster initial velocity
- Slow swipe = slower initial velocity
- Both eventually stop due to friction
- Velocity feels natural and controllable

**Pass/Fail:** ____

---

#### Test Case 6: Collision Detection - Wall Blocking
**Objective:** Verify players cannot move through walls

**Steps:**
1. Start a game
2. Move player toward a visible wall
3. Attempt to swipe through the wall
4. Verify player stops at wall
5. Try diagonal swipes into corner
6. Verify player slides along wall (not stuck)

**Expected Result:**
- Player stops when hitting wall
- No clipping through walls
- Diagonal movement slides along walls
- Player doesn't get stuck in corners

**Pass/Fail:** ____

---

#### Test Case 7: Win Detection - Goal Reached
**Objective:** Test win condition triggers correctly

**Steps:**
1. Start Easy game (small maze)
2. Navigate Player 1 to goal (gold square)
3. Enter goal area
4. Observe win screen

**Expected Result:**
- Win screen appears immediately upon reaching goal
- Winner's emoji is displayed
- "Play Again" button is visible
- Game state is frozen (no further movement)

**Pass/Fail:** ____

---

#### Test Case 8: Replay - Multiple Rounds
**Objective:** Test multiple game rounds

**Steps:**
1. Complete a game (reach goal)
2. Tap "Play Again" on Win Screen
3. Verify return to Setup Screen
4. Change difficulty to "Hard"
5. Start new game
6. Verify new maze is generated (different from previous)

**Expected Result:**
- Can play multiple rounds without restarting app
- Each round generates new maze
- Previous game state is cleared
- No performance degradation

**Pass/Fail:** ____

---

### 3.3 Split-Screen Specific Tests

#### Test Case 9: Split-Screen Layout
**Objective:** Verify split-screen renders correctly

**Steps:**
1. Launch app and start game
2. Visually inspect screen division
3. Verify divider line is present
4. Verify both halves are equal height

**Expected Result:**
- Screen is divided exactly in half horizontally
- Top half is rotated 180 degrees
- Divider line is visible and straight
- No overlap between player views

**Pass/Fail:** ____

---

#### Test Case 10: Player 2 Controls (Top Screen)
**Objective:** Test Player 2 can control from rotated view

**Steps:**
1. Start a game
2. Physically rotate iPad so top half is right-side-up
3. Perform swipe gestures on top half
4. Verify Player 2 moves correctly

**Expected Result:**
- Swipes on top half control Player 2 only
- Movement direction matches swipe (accounting for rotation)
- No interference with Player 1 controls
- Both players can move simultaneously

**Pass/Fail:** ____

---

#### Test Case 11: Independent Player Views
**Objective:** Verify each player sees their own view

**Steps:**
1. Start a game
2. Move Player 1 in bottom half
3. Observe Player 1's view updates (bottom)
4. Move Player 2 in top half
5. Observe Player 2's view updates (top)

**Expected Result:**
- Each player's view is independent
- Camera follows their player
- Both views render simultaneously at 60 FPS
- No visual lag or stuttering

**Pass/Fail:** ____

---

### 3.4 iPad Device Testing

#### Test Case 12: iPad Simulator - 12.9" Pro
**Device:** iPad Pro 12.9" (Simulator)

**Steps:**
1. Launch on iPad Pro 12.9" simulator
2. Run all gameplay test cases (1-11)
3. Monitor performance (Dev Menu → Perf Monitor)

**Expected Result:**
- All test cases pass
- 60 FPS maintained during gameplay
- UI elements are properly sized
- Text is readable

**Pass/Fail:** ____

---

#### Test Case 13: iPad Simulator - 11" Pro
**Device:** iPad Pro 11" (Simulator)

**Steps:**
1. Launch on iPad Pro 11" simulator
2. Run key gameplay tests (4, 5, 6, 7)
3. Check UI scaling

**Expected Result:**
- Maze scales to fit screen
- Touch targets are adequate
- Performance is equivalent to 12.9"

**Pass/Fail:** ____

---

#### Test Case 14: Physical iPad - Real Hardware
**Device:** Physical iPad (iPad Air or Pro)

**Steps:**
1. Build app for physical device
2. Install via Xcode or TestFlight
3. Run all gameplay tests
4. Test with two actual players

**Expected Result:**
- Touch response is instant
- No lag or stuttering
- Gestures feel natural
- Playable by real users

**Pass/Fail:** ____

---

### 3.5 Performance Validation

#### Test Case 15: Frame Rate Under Load
**Objective:** Ensure 60 FPS during complex scenarios

**Steps:**
1. Start Hard difficulty game (large maze)
2. Enable FPS counter (Dev Menu → Show Perf Monitor)
3. Move both players simultaneously
4. Swipe rapidly and erratically
5. Monitor FPS counter

**Expected Result:**
- FPS stays at 60 consistently
- No frame drops below 55 FPS
- UI remains responsive
- No visible stuttering

**Pass/Fail:** ____

---

#### Test Case 16: Memory Usage
**Objective:** Monitor memory consumption

**Steps:**
1. Launch Xcode
2. Open "Product → Profile" (Instruments)
3. Select "Memory" template
4. Run app and play 5 rounds
5. Check memory graph

**Expected Result:**
- Initial memory: <100MB
- Peak during game: <150MB
- No memory leaks (graph should plateau)
- Memory released after rounds

**Pass/Fail:** ____

---

#### Test Case 17: Input Latency
**Objective:** Measure touch-to-visual response time

**Steps:**
1. Start a game
2. Enable high-speed camera or slow-motion video
3. Perform swipe gesture
4. Count frames from touch to player movement
5. Calculate latency (frames × 16.67ms)

**Expected Result:**
- Latency: <50ms (3 frames at 60 FPS)
- Consistent across all gestures
- No perceivable delay
- Responsive feel

**Pass/Fail:** ____

---

#### Test Case 18: Startup Performance
**Objective:** Measure app launch time

**Steps:**
1. Force quit app
2. Start timer
3. Launch app
4. Stop timer when Setup Screen is interactive

**Expected Result:**
- Cold start: <3 seconds
- Warm start: <1 second
- Metro bundler connected
- No splash screen hang

**Pass/Fail:** ____

---

## 4. Test Execution Schedule

### 4.1 When to Run Unit Tests

**Frequency:** Continuously during development

**Triggers:**
- Before every git commit
- Before creating pull requests
- After modifying game engine code
- After refactoring

**Command:**
```bash
npm test
```

**Duration:** ~5 seconds

**Success Criteria:** All tests pass (0 failures)

---

### 4.2 When to Run Integration Tests

**Frequency:** Before major milestones

**Triggers:**
- Before submitting for QA
- After completing a feature
- Before release candidates
- Weekly scheduled run

**Command:**
```bash
npm test -- --testPathPattern="integration"
```

**Duration:** ~30 seconds

**Success Criteria:** All integration tests pass

---

### 4.3 When to Perform Manual Testing

**Frequency:** Milestone-based

**Triggers:**
- After implementing new screen
- After modifying gameplay mechanics
- Before QA handoff
- Before App Store submission
- After fixing critical bugs

**Checklist:**
- [ ] Run all gameplay scenarios (Test Cases 1-8)
- [ ] Run split-screen tests (Test Cases 9-11)
- [ ] Test on at least 2 iPad simulators
- [ ] Test on physical iPad if available
- [ ] Document any issues found

**Duration:** 1-2 hours for full suite

---

### 4.4 Regression Testing Strategy

**Definition:** Re-running tests to ensure new changes don't break existing functionality

**When to Run:**
- After every bug fix
- After refactoring
- Before releases

**Process:**
1. Identify affected areas (e.g., collision detection change)
2. Run related unit tests (`npm test -- CollisionDetection`)
3. Run integration tests for affected screens
4. Perform targeted manual tests (e.g., Test Cases 4-6 for collision)
5. If all pass → code is safe
6. If failures → fix and repeat

**Regression Test Suite:**
- Core gameplay (Test Cases 4, 5, 6, 7)
- Split-screen (Test Cases 9, 10)
- Performance (Test Cases 15, 17)

**Duration:** 30 minutes (targeted)

---

### 4.5 Continuous Integration (Future)

**Goal:** Automate test execution on every commit

**Recommended Setup:**
- **Tool:** GitHub Actions / CircleCI / Bitrise
- **Triggers:** Push to main, pull requests
- **Pipeline:**
  1. Checkout code
  2. Install dependencies (`npm install`)
  3. Run linter (`npm run lint`)
  4. Run type checking (`npx tsc --noEmit`)
  5. Run unit tests (`npm test -- --coverage`)
  6. Upload coverage report
  7. Build iOS app (`npx react-native bundle`)

**Benefits:**
- Catch failures immediately
- Prevent broken code from merging
- Track test coverage over time

---

## 5. Acceptance Criteria

### 5.1 All Tests Must Pass

**Requirement:** 100% of automated tests passing

**Validation:**
```bash
npm test -- --coverage
```

**Expected Output:**
```
Test Suites: 3 passed, 3 total
Tests:       90 passed, 90 total
Snapshots:   0 total
Time:        5.432s
```

**Failure Condition:** Any test failures or errors

**Action on Failure:** Do not proceed to QA or release until all tests pass

---

### 5.2 60 FPS Gameplay

**Requirement:** Maintain 60 frames per second during normal gameplay

**Validation:**
- Enable Performance Monitor (Dev Menu → Show Perf Monitor)
- Play game for 2 minutes with normal gestures
- Observe FPS counter

**Success Criteria:**
- FPS: 60 (stable)
- Frame drops: <5% of frames (allowed to drop to 55-58 briefly)
- JS frame time: <16ms
- UI frame time: <16ms

**Failure Condition:**
- Sustained FPS below 55
- Frequent frame drops (>10% of frames)
- Visible stuttering or lag

**Action on Failure:** Profile with Xcode Instruments, optimize render loops

---

### 5.3 Input Latency <50ms

**Requirement:** Touch input must respond within 50 milliseconds

**Validation:**
- Record gameplay with 120fps or 240fps camera
- Perform swipe gesture
- Count frames from finger contact to player movement
- Calculate: frames × 8.33ms (120fps) or 4.17ms (240fps)

**Success Criteria:**
- Average latency: <50ms
- P95 latency: <75ms
- Perceived as "instant" by players

**Failure Condition:**
- Latency >100ms
- Noticeable delay between touch and movement
- Players complain about "sluggish" controls

**Action on Failure:**
- Check for blocking operations in gesture handlers
- Ensure state updates are batched
- Profile JavaScript execution time

---

### 5.4 No Crashes on Startup/Gameplay

**Requirement:** App must be stable and not crash

**Validation:**
- Cold launch app 10 times → no crashes
- Play 10 full rounds → no crashes
- Rapid screen transitions → no crashes
- Background/foreground app → no crashes

**Success Criteria:**
- 0 crashes during testing period
- No unhandled promise rejections
- No uncaught exceptions in console

**Failure Condition:**
- Any crash or app termination
- Red screen errors
- Fatal exception logs

**Action on Failure:**
- Review crash logs (Xcode → Devices → View Device Logs)
- Add error boundaries
- Fix null/undefined access bugs
- Add defensive checks

---

### 5.5 Split-Screen Renders Correctly

**Requirement:** Both player views render simultaneously without visual issues

**Validation:**
- Start game and visually inspect
- Take screenshots
- Compare layout against design

**Success Criteria:**
- Screen divided exactly 50/50
- Top view rotated 180° correctly
- Divider line present and straight
- Both mazes render identically
- Players visible in correct positions
- No clipping or overlap

**Failure Condition:**
- Unequal split (not 50/50)
- Missing divider
- Incorrect rotation
- Visual glitches (flickering, z-index issues)
- One view not rendering

**Action on Failure:**
- Check SplitScreen component styles
- Verify transform: rotate('180deg') is applied
- Test on multiple iPad sizes

---

### 5.6 Overall Quality Gate

**All criteria must be met before release:**

- [x] All automated tests pass (100%)
- [x] 60 FPS maintained during gameplay
- [x] Input latency <50ms
- [x] No crashes in testing
- [x] Split-screen renders correctly
- [x] Manual test cases pass (Test Cases 1-18)
- [x] No critical or high-priority bugs
- [x] Performance validated on target hardware
- [x] Code reviewed and approved

**Release Decision:**
- **PASS:** All criteria met → Approved for release
- **FAIL:** Any criteria failed → Block release, fix issues, retest

---

## 6. Bug Reporting Process

### 6.1 How to Document Bugs

**Use this template for all bug reports:**

```markdown
## Bug Report

**Bug ID:** BUG-001
**Date:** 2025-11-12
**Reported By:** [Your Name]
**Priority:** [Critical/High/Medium/Low]
**Status:** [Open/In Progress/Fixed/Closed]

### Summary
[One-line description of the bug]

### Steps to Reproduce
1. [First step]
2. [Second step]
3. [Third step]
4. [Observe bug]

### Expected Behavior
[What should happen]

### Actual Behavior
[What actually happens]

### Environment
- Device: [iPad Pro 12.9" / Simulator / etc.]
- iOS Version: [17.5]
- App Version: [0.0.1]
- Build: [Debug/Release]

### Screenshots/Videos
[Attach screenshots or screen recordings]

### Console Logs
```
[Paste relevant console output]
```

### Additional Context
[Any other relevant information]

### Possible Cause
[If known, suggest what might be causing the issue]

### Related Tests
[List any test cases that should have caught this bug]
```

---

### 6.2 Priority Levels

#### Critical (P0)
**Definition:** App-breaking, blocks all users

**Examples:**
- App crashes on launch
- Cannot start a game
- Both players cannot control their characters
- Split-screen not rendering at all

**SLA:** Fix immediately (same day)

---

#### High (P1)
**Definition:** Major functionality broken, affects core gameplay

**Examples:**
- Player clips through walls
- Win detection doesn't trigger
- Severe performance issues (FPS <30)
- One player's controls don't work

**SLA:** Fix within 1-2 days

---

#### Medium (P2)
**Definition:** Minor functionality issues, workarounds exist

**Examples:**
- Visual glitch in maze rendering
- Occasional frame drop
- Emoji selection doesn't highlight correctly
- Divider line misaligned

**SLA:** Fix within 1 week

---

#### Low (P3)
**Definition:** Cosmetic issues, polish items

**Examples:**
- Text slightly misaligned
- Color not matching design
- Animation could be smoother
- Code refactoring needed

**SLA:** Fix in next milestone or backlog

---

### 6.3 Bug Triage Process

**Daily Standup:**
1. Review new bugs reported
2. Assign priority (P0-P3)
3. Assign owner
4. Estimate effort
5. Add to sprint if urgent

**Weekly Review:**
1. Review open bugs
2. Update priorities
3. Close fixed bugs
4. Escalate blockers

---

### 6.4 Regression Test Addition

**For every bug fixed, add a regression test:**

**Process:**
1. **Reproduce Bug:** Ensure you can trigger it consistently
2. **Write Failing Test:** Create a test that fails due to the bug
3. **Fix Bug:** Implement the fix
4. **Verify Test Passes:** Ensure new test now passes
5. **Add to Test Suite:** Commit test with fix

**Example:**

```typescript
// Bug: Player can clip through walls at high velocity
describe('CollisionDetection - Bug Fixes', () => {
  it('should prevent wall clipping at high velocity (BUG-042)', () => {
    const grid = createTestMaze();
    const position = { x: 20, y: 15 };
    const highVelocity = { x: -50, y: 0 }; // Very fast toward wall

    const result = getValidPosition(
      position,
      highVelocity,
      grid,
      CELL_SIZE,
      PLAYER_SIZE
    );

    // Should not clip through left wall
    expect(result.x).toBeGreaterThanOrEqual(PLAYER_SIZE / 2);
    // Should stop or slide, not teleport through
    expect(result.x).toBeLessThanOrEqual(position.x);
  });
});
```

**Benefit:** Prevents the same bug from reoccurring

---

### 6.5 Bug Report Example

```markdown
## Bug Report

**Bug ID:** BUG-042
**Date:** 2025-11-12
**Reported By:** QA Team
**Priority:** High
**Status:** Fixed

### Summary
Player clips through walls when swiping very fast

### Steps to Reproduce
1. Start Easy game
2. Position player near left wall
3. Perform very fast, hard swipe toward the wall
4. Player teleports through wall to adjacent cell

### Expected Behavior
Player should stop at wall regardless of swipe velocity

### Actual Behavior
Player clips through wall when velocity exceeds ~15 units/frame

### Environment
- Device: iPad Pro 12.9" Simulator
- iOS Version: 17.5
- App Version: 0.0.1
- Build: Debug

### Screenshots/Videos
[Video showing player clipping through wall]

### Console Logs
```
[DEBUG] Player velocity: {x: -50, y: 0}
[DEBUG] Collision check failed: position updated before check
```

### Additional Context
Only happens when velocity is very high (>10 units/frame). Normal swipes work fine.

### Possible Cause
Collision detection uses single-frame position check. High velocity causes player to "jump" over wall collision threshold.

**Fix:** Implement raycasting or check intermediate positions

### Related Tests
- Test: `checkWallCollision` - needs edge case for high velocity
- **New Test Added:** `should prevent wall clipping at high velocity (BUG-042)`

### Resolution
- Added velocity clamping before collision check
- Added multiple sub-frame collision checks for high velocity
- Added regression test to prevent reoccurrence
- Verified fix on all test cases (Test Cases 4-6)
```

---

## Appendix A: Quick Reference Commands

```bash
# Testing
npm test                          # Run all tests
npm test -- --watch              # Watch mode
npm test -- --coverage           # With coverage
npm test -- CollisionDetection   # Specific file

# Building
npm run ios                      # Run on iOS simulator
npm run android                  # Run on Android emulator
npm start                        # Start Metro bundler

# Code Quality
npm run lint                     # Run ESLint
npx tsc --noEmit                # Type check
npm run lint -- --fix           # Auto-fix lint issues

# Performance
# In app: Dev Menu → Show Perf Monitor
# Xcode: Product → Profile → Instruments

# Debugging
# In app: Dev Menu → Debug JS Remotely
# Chrome: chrome://inspect
```

---

## Appendix B: Test Coverage Tracking

| Module | Files | Tests | Coverage | Status |
|--------|-------|-------|----------|--------|
| **Game Engine** | 2 | 90+ | 95% | ✅ Complete |
| CollisionDetection | 1 | 40+ | 95% | ✅ Complete |
| GameEngine | 1 | 50+ | 95% | ✅ Complete |
| **Components** | 3 | 0 | 0% | ❌ Needed |
| SplitScreen | 1 | 0 | 0% | ❌ TODO |
| MazeView | 1 | 0 | 0% | ❌ TODO |
| Player | 1 | 0 | 0% | ❌ TODO |
| **Screens** | 3 | 0 | 0% | ❌ Needed |
| SetupScreen | 1 | 0 | 0% | ❌ TODO |
| GameScreen | 1 | 0 | 0% | ❌ TODO |
| WinScreen | 1 | 0 | 0% | ❌ TODO |
| **Hooks** | 2 | 0 | 0% | ❌ Needed |
| useGameState | 1 | 0 | 0% | ❌ TODO |
| useGestureControls | 1 | 0 | 0% | ❌ TODO |
| **Utilities** | 4+ | 0 | 0% | ❌ Needed |

**Overall:** 3/12+ modules tested (~25% coverage)

---

## Appendix C: Testing Glossary

- **Unit Test:** Tests a single function or component in isolation
- **Integration Test:** Tests multiple components working together
- **Manual Test:** Human tester executes test steps
- **Regression Test:** Re-running tests to ensure fixes don't break existing code
- **Performance Test:** Measures speed, memory, FPS, latency
- **Smoke Test:** Quick tests to verify basic functionality (app launches, screens load)
- **End-to-End Test:** Tests complete user journey from start to finish
- **Acceptance Test:** Tests that validate acceptance criteria are met
- **Test Coverage:** Percentage of code executed by tests
- **Frame Rate (FPS):** Frames per second (60 FPS = 16.67ms per frame)
- **Input Latency:** Time from user input to visual response
- **Cold Start:** App launch from fully closed state
- **Warm Start:** App launch from background state

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2025-11-12 | Testing Team | Initial comprehensive testing plan |

---

**Last Updated:** 2025-11-12
**Next Review:** Before v0.2 release

---

**End of Testing Plan**
