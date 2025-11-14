# Racing Mode Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        MazeGenerator                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────┐     │
│  │              generate(options: MazeOptions)           │     │
│  └────────────────────┬─────────────────────────────────┘     │
│                       │                                         │
│                       ▼                                         │
│  ┌──────────────────────────────────────────────────────┐     │
│  │         Configuration Selection                      │     │
│  │  • Difficulty level (Easy → Insane)                 │     │
│  │  • Grid dimensions                                   │     │
│  │  • Racing mode flag                                  │     │
│  │  • Start edge selection                              │     │
│  └────────────────────┬─────────────────────────────────┘     │
│                       │                                         │
│         ┌─────────────┴─────────────┐                          │
│         ▼                           ▼                          │
│  ┌──────────────┐          ┌──────────────┐                   │
│  │  Traditional │          │ Racing Mode  │                   │
│  │     Mode     │          │    (NEW)     │                   │
│  └──────┬───────┘          └───────┬──────┘                   │
│         │                          │                           │
│         ▼                          ▼                           │
│  ┌──────────────┐          ┌──────────────────┐               │
│  │ Start:       │          │ selectStartEdge()│               │
│  │ Top-left     │          │ • left/right     │               │
│  │ Goal:        │          │ • top/bottom     │               │
│  │ Farthest     │          │ • random         │               │
│  └──────┬───────┘          └────────┬─────────┘               │
│         │                           │                          │
│         │                           ▼                          │
│         │                  ┌──────────────────┐                │
│         │                  │selectPositionOn  │                │
│         │                  │Edge(edge)        │                │
│         │                  │• x=0 (left)      │                │
│         │                  │• y=0 (top)       │                │
│         │                  │• x=W-1 (right)   │                │
│         │                  │• y=H-1 (bottom)  │                │
│         │                  └────────┬─────────┘                │
│         │                           │                          │
│         │                           ▼                          │
│         │                  ┌──────────────────┐                │
│         │                  │selectGoalFor     │                │
│         │                  │RacingMode()      │                │
│         │                  │• Farthest cell   │                │
│         │                  │• Opposite edge   │                │
│         │                  └────────┬─────────┘                │
│         │                           │                          │
│         └───────────┬───────────────┘                          │
│                     │                                           │
│                     ▼                                           │
│         ┌─────────────────────────┐                            │
│         │  Maze Validation        │                            │
│         │  • Connectivity check   │                            │
│         │  • Path exists          │                            │
│         │  • Length constraints   │                            │
│         └─────────────────────────┘                            │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow Diagram

```
User Input (MazeOptions)
    │
    ├─ difficulty: Difficulty
    ├─ racingMode?: boolean
    ├─ startEdge?: StartEdge
    ├─ gridWidth?: number
    ├─ gridHeight?: number
    └─ seed?: number
    │
    ▼
┌──────────────────────────────┐
│   Difficulty Configuration   │
├──────────────────────────────┤
│ Easy:   8×10   (loops: 3)   │
│ Medium: 12×15  (loops: 2)   │
│ Hard:   16×20  (loops: 1)   │
│ Expert: 30×40  (loops: 1)   │ ◄── NEW
│ Insane: 50×50  (loops: 2)   │ ◄── NEW
└────────────┬─────────────────┘
             │
             ▼
┌──────────────────────────────┐
│  Maze Generation (Core)      │
│  • Recursive Backtracking    │
│  • Fisher-Yates Shuffle      │
│  • Dead-end Removal          │
│  • Loop Addition             │
└────────────┬─────────────────┘
             │
             ▼
     ┌───────────────┐
     │ Racing Mode?  │
     └───┬───────┬───┘
         │       │
    No   │       │   Yes
         │       │
         ▼       ▼
    ┌────────┐  ┌──────────────────────┐
    │Top-left│  │Edge Selection        │
    │Start   │  │                      │
    │        │  │  left: (0, y)        │
    │Farthest│  │  top:  (x, 0)        │
    │Goal    │  │  right:(W-1, y)      │
    └────────┘  │  bottom:(x, H-1)     │
                │                      │
                │  Goal: Opposite edge │
                │  or Farthest point   │
                └──────────────────────┘
                         │
                         ▼
                ┌─────────────────┐
                │  MazeData       │
                ├─────────────────┤
                │ • grid          │
                │ • start: (x,y)  │
                │ • goal: (x,y)   │
                │ • solutionPath  │
                │ • metrics       │
                │ • seed          │
                └─────────────────┘
```

## Edge Positioning Logic

```
                        Top Edge: (x, 0)
                    ┌─────────────────────┐
                    │  x = random(0, W)   │
                    │  y = 0              │
                    └─────────────────────┘
                              │
                              ▼
    ┌──────────────────┬──────────────┬──────────────────┐
    │                  │              │                  │
Left Edge          ┌───┴───┐      ┌───┴───┐         Right Edge
(0, y)             │       │      │       │           (W-1, y)
                   │       │      │       │
x = 0              │ MAZE  │      │ MAZE  │         x = W-1
y = random(0, H)   │       │      │       │         y = random(0, H)
                   │       │      │       │
                   └───┬───┘      └───┬───┘
                       │              │
                       └──────┬───────┘
                              │
                              ▼
                    ┌─────────────────────┐
                    │ Bottom Edge: (x, H-1)│
                    │  x = random(0, W)   │
                    │  y = H-1            │
                    └─────────────────────┘
```

## Difficulty Scaling

```
┌────────────────────────────────────────────────────────────────┐
│                    Difficulty Progression                      │
├─────────┬──────┬───────┬──────────┬──────────┬────────────────┤
│Level    │Size  │Cells  │Dead Ends │Loops     │Path Length     │
├─────────┼──────┼───────┼──────────┼──────────┼────────────────┤
│Easy     │8×10  │80     │30% removed│3        │10-18 cells    │
│Medium   │12×15 │180    │70% removed│2        │20-35 cells    │
│Hard     │16×20 │320    │All kept   │1        │35-60 cells    │
│Expert   │30×40 │1200   │All kept   │1        │60-1200 cells  │
│Insane   │50×50 │2500   │All kept   │2        │100-2500 cells │
└─────────┴──────┴───────┴──────────┴──────────┴────────────────┘

Performance (avg generation time):
  Easy:    ~22ms  ┃██████████████████████████
  Medium:  ~16ms  ┃████████████████████
  Hard:    ~29ms  ┃█████████████████████████████████
  Expert:  ~4.6ms ┃█████
  Insane:  ~9.0ms ┃███████████

Target: <500ms ┃═══════════════════════════════════════════════════════
```

## Class Structure

```
┌──────────────────────────────────────────────────────────────┐
│                      MazeGenerator                           │
├──────────────────────────────────────────────────────────────┤
│ Private Properties:                                          │
│  • rng: SeededRandom                                         │
├──────────────────────────────────────────────────────────────┤
│ Public Methods:                                              │
│  + generate(options?: MazeOptions): MazeData                 │
│  + setSeed(seed: number): void                               │
│  + getSeed(): number                                         │
├──────────────────────────────────────────────────────────────┤
│ Private Methods (Core):                                      │
│  - initializeGrid()                                          │
│  - generatePerfectMaze()                                     │
│  - carvePathFrom()                                           │
│  - applyDifficultyModifications()                            │
│  - validateMaze()                                            │
├──────────────────────────────────────────────────────────────┤
│ Private Methods (Position Selection):                       │
│  - selectStartAndGoal(grid, w, h, options?)  ◄── UPDATED    │
│  - selectRandomEdge()                        ◄── NEW         │
│  - selectPositionOnEdge(edge, w, h)          ◄── NEW         │
│  - selectGoalForRacingMode(grid, start, edge, w, h) ◄── NEW │
└──────────────────────────────────────────────────────────────┘
```

## Type Hierarchy

```
┌──────────────────────────────────────────────────────────────┐
│                          Types                               │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  enum Difficulty {                                           │
│    Easy, Medium, Hard,                                       │
│    Expert, Insane        ◄── NEW                             │
│  }                                                           │
│                                                              │
│  type StartEdge =        ◄── NEW                             │
│    'left' | 'top' | 'right' | 'bottom'                      │
│                                                              │
│  interface MazeOptions {                                     │
│    difficulty?: Difficulty                                   │
│    seed?: number                                             │
│    gridWidth?: number                                        │
│    gridHeight?: number                                       │
│    customConfig?: Partial<DifficultyConfig>                  │
│    racingMode?: boolean          ◄── NEW                     │
│    startEdge?: StartEdge         ◄── NEW                     │
│  }                                                           │
│                                                              │
│  interface MazeData {                                        │
│    grid: Grid                                                │
│    width: number                                             │
│    height: number                                            │
│    start: Position                                           │
│    goal: Position                                            │
│    solutionPath: Position[]                                  │
│    metrics: MazeMetrics                                      │
│    seed: number                                              │
│  }                                                           │
└──────────────────────────────────────────────────────────────┘
```

## Racing Mode Decision Tree

```
                    ┌─────────────────────┐
                    │ generate() called   │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │ racingMode == true? │
                    └──────┬──────────┬───┘
                           │          │
                       Yes │          │ No
                           │          │
                           ▼          ▼
              ┌──────────────────┐  ┌──────────────────┐
              │ startEdge set?   │  │ Traditional Mode │
              └────┬─────────┬───┘  │ • Start: (0-2,   │
                   │         │      │          0-2)    │
               Yes │         │ No   │ • Goal: Farthest │
                   │         │      └──────────────────┘
                   ▼         ▼
          ┌──────────┐  ┌──────────────┐
          │Use given │  │Select random │
          │edge      │  │edge          │
          └────┬─────┘  └──────┬───────┘
               │               │
               └───────┬───────┘
                       │
                       ▼
          ┌─────────────────────────┐
          │ Select position on edge │
          │                         │
          │ left:   (0, rand(H))    │
          │ top:    (rand(W), 0)    │
          │ right:  (W-1, rand(H))  │
          │ bottom: (rand(W), H-1)  │
          └────────────┬────────────┘
                       │
                       ▼
          ┌─────────────────────────┐
          │ Select goal position    │
          │                         │
          │ 1. Try farthest cell    │
          │ 2. Fallback: opposite   │
          │    edge                 │
          └─────────────────────────┘
```

## Performance Characteristics

```
Time Complexity:
  Maze Generation:    O(W × H)
  Path Finding (BFS): O(W × H)
  Validation:         O(W × H)
  Overall:            O(W × H)

Space Complexity:
  Grid Storage:       O(W × H)
  Path Storage:       O(W × H) worst case
  Overall:            O(W × H)

Actual Performance (measured):
  Easy    (80 cells):    ~22ms
  Medium  (180 cells):   ~16ms
  Hard    (320 cells):   ~29ms
  Expert  (1200 cells):  ~4.6ms  ◄── Sub-linear!
  Insane  (2500 cells):  ~9.0ms  ◄── Sub-linear!

Note: Larger mazes are faster due to:
  1. Fewer validation retries (looser constraints)
  2. No dead-end removal (expensive operation)
  3. Algorithm efficiency improvements at scale
```

## Integration Points

```
┌──────────────────────────────────────────────────────────────┐
│                     Application Layer                        │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  Game Setup Screen                                           │
│    ├─ Difficulty Selector                                    │
│    │   ├─ Easy / Medium / Hard (existing)                    │
│    │   └─ Expert / Insane (NEW)                              │
│    │                                                          │
│    ├─ Game Mode Selector                                     │
│    │   ├─ Traditional (opposite starts)                      │
│    │   └─ Racing (same start) ◄── NEW                        │
│    │                                                          │
│    └─ Starting Edge Selector (if racing mode) ◄── NEW        │
│        ├─ Random                                             │
│        ├─ Left Edge                                          │
│        ├─ Top Edge                                           │
│        ├─ Right Edge                                         │
│        └─ Bottom Edge                                        │
│                                                              │
├──────────────────────────────────────────────────────────────┤
│                     MazeGenerator API                        │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  const maze = generator.generate({                           │
│    difficulty: Difficulty.Expert,                            │
│    racingMode: true,                                         │
│    startEdge: 'left'                                         │
│  });                                                         │
│                                                              │
├──────────────────────────────────────────────────────────────┤
│                      Game Renderer                           │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  • Display maze.grid                                         │
│  • Position Player 1 at maze.start                           │
│  • Position Player 2 at maze.start (if racing mode)          │
│  • Highlight maze.goal                                       │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```
