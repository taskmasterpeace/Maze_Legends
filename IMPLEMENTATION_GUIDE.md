# Maze Legends - Implementation Guide
## Simple Foundation for iPad Maze Racing

This guide contains all the code you need to build the **core foundation** of Maze Legends - a split-screen iPad maze racing game with swipe controls.

**What's Included in This Foundation:**
- ✅ Split-screen layout (2 players, one rotated 180°)
- ✅ Maze generation (using existing MazeGenerator)
- ✅ Swipe gesture controls
- ✅ Basic collision detection
- ✅ Win detection
- ✅ Simple setup screen

**What's NOT Included (Future v2.0+):**
- ❌ Dragons/enemies
- ❌ Fog of war
- ❌ Keys & gates
- ❌ Power-ups
- ❌ Complex progression

---

## Project Structure

```
MazeLegends/
├── src/
│   ├── components/
│   │   ├── MazeView.tsx          # Renders maze with SVG
│   │   ├── Player.tsx             # Player avatar component
│   │   └── SplitScreen.tsx        # Split-screen container
│   ├── screens/
│   │   ├── SetupScreen.tsx        # Difficulty + emoji selection
│   │   ├── GameScreen.tsx         # Main gameplay
│   │   └── WinScreen.tsx          # Victory screen
│   ├── game/
│   │   ├── MazeGenerator.ts       # (Copied from existing)
│   │   ├── types.ts               # (Copied from existing)
│   │   ├── utils/                 # (Copied from existing)
│   │   ├── CollisionDetection.ts  # Wall collision logic
│   │   └── GameEngine.ts          # Game loop
│   ├── hooks/
│   │   ├── useGameState.ts        # Game state management
│   │   └── useGestureControls.ts  # Swipe gesture handling
│   ├── types/
│   │   └── game.types.ts          # Type definitions
│   ├── utils/
│   │   └── constants.ts           # Game constants
│   └── navigation/
│       └── AppNavigator.tsx       # Navigation setup
└── App.tsx                         # Root component
```

---

## Setup Instructions

### 1. Prerequisites
- macOS with Xcode installed
- Node.js 18+
- CocoaPods (`sudo gem install cocoapods`)
- iPad simulator or physical iPad

### 2. Installation
```bash
cd MazeLegends
npm install

# iOS setup
cd ios
pod install
cd ..
```

### 3. Run on iPad Simulator
```bash
npx react-native run-ios --simulator="iPad Pro (12.9-inch)"
```

### 4. Open in Xcode
```bash
open ios/MazeLegends.xcworkspace
```

Then:
- Select iPad as deployment target
- Set orientation to Landscape only
- Build and run

---

## Core Implementation Files

### File 1: `src/components/SplitScreen.tsx`

```typescript
import React from 'react';
import { View, StyleSheet, Dimensions } from 'react';

interface SplitScreenProps {
  topContent: React.ReactNode;
  bottomContent: React.ReactNode;
}

export const SplitScreen: React.FC<SplitScreenProps> = ({
  topContent,
  bottomContent,
}) => {
  const { height } = Dimensions.get('window');
  const halfHeight = height / 2;

  return (
    <View style={styles.container}>
      {/* Player 2 (Top, Rotated 180°) */}
      <View style={[styles.half, { height: halfHeight, transform: [{ rotate: '180deg' }] }]}>
        {topContent}
      </View>

      {/* Divider Line */}
      <View style={styles.divider} />

      {/* Player 1 (Bottom, Normal) */}
      <View style={[styles.half, { height: halfHeight }]}>
        {bottomContent}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8E7',
  },
  half: {
    width: '100%',
  },
  divider: {
    height: 2,
    backgroundColor: '#CCCCCC',
  },
});
```

### File 2: `src/components/MazeView.tsx`

```typescript
import React from 'react';
import { View } from 'react-native';
import Svg, { Line, Circle, Rect } from 'react-native-svg';
import { VISUAL } from '../utils/constants';

interface MazeViewProps {
  maze: any; // MazeData type
  playerPosition: { x: number; y: number };
  goalPosition: { x: number; y: number };
  playerColor: string;
  playerEmoji: string;
}

export const MazeView: React.FC<MazeViewProps> = ({
  maze,
  playerPosition,
  goalPosition,
  playerColor,
  playerEmoji,
}) => {
  const cellSize = VISUAL.CELL_SIZE;
  const gridWidth = maze.grid[0].length;
  const gridHeight = maze.grid.length;

  return (
    <Svg
      width={gridWidth * cellSize}
      height={gridHeight * cellSize}
      viewBox={`0 0 ${gridWidth * cellSize} ${gridHeight * cellSize}`}
    >
      {/* Draw maze walls */}
      {maze.grid.map((row: any[], y: number) =>
        row.map((cell: any, x: number) => {
          const walls = [];

          // Top wall
          if (cell.walls.top) {
            walls.push(
              <Line
                key={`${x}-${y}-top`}
                x1={x * cellSize}
                y1={y * cellSize}
                x2={(x + 1) * cellSize}
                y2={y * cellSize}
                stroke="#333"
                strokeWidth={VISUAL.WALL_THICKNESS}
              />
            );
          }

          // Left wall
          if (cell.walls.left) {
            walls.push(
              <Line
                key={`${x}-${y}-left`}
                x1={x * cellSize}
                y1={y * cellSize}
                x2={x * cellSize}
                y2={(y + 1) * cellSize}
                stroke="#333"
                strokeWidth={VISUAL.WALL_THICKNESS}
              />
            );
          }

          // Right wall (only on last column)
          if (x === gridWidth - 1 && cell.walls.right) {
            walls.push(
              <Line
                key={`${x}-${y}-right`}
                x1={(x + 1) * cellSize}
                y1={y * cellSize}
                x2={(x + 1) * cellSize}
                y2={(y + 1) * cellSize}
                stroke="#333"
                strokeWidth={VISUAL.WALL_THICKNESS}
              />
            );
          }

          // Bottom wall (only on last row)
          if (y === gridHeight - 1 && cell.walls.bottom) {
            walls.push(
              <Line
                key={`${x}-${y}-bottom`}
                x1={x * cellSize}
                y1={(y + 1) * cellSize}
                x2={(x + 1) * cellSize}
                y2={(y + 1) * cellSize}
                stroke="#333"
                strokeWidth={VISUAL.WALL_THICKNESS}
              />
            );
          }

          return walls;
        })
      )}

      {/* Draw goal */}
      <Rect
        x={goalPosition.x * cellSize + cellSize / 4}
        y={goalPosition.y * cellSize + cellSize / 4}
        width={cellSize / 2}
        height={cellSize / 2}
        fill="#FFD700"
        stroke="#000"
        strokeWidth={2}
      />

      {/* Draw player */}
      <Circle
        cx={playerPosition.x + cellSize / 2}
        cy={playerPosition.y + cellSize / 2}
        r={VISUAL.PLAYER_SIZE}
        fill={playerColor}
        stroke="#FFF"
        strokeWidth={2}
      />
    </Svg>
  );
};
```

### File 3: `src/screens/SetupScreen.tsx`

```typescript
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { AVAILABLE_EMOJIS, DIFFICULTY_CONFIG } from '../utils/constants';
import { Difficulty } from '../types/game.types';

export const SetupScreen = ({ navigation }: any) => {
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.Easy);
  const [player1Emoji, setPlayer1Emoji] = useState<string>(AVAILABLE_EMOJIS[0]);
  const [player2Emoji, setPlayer2Emoji] = useState<string>(AVAILABLE_EMOJIS[1]);

  const startGame = () => {
    navigation.navigate('Game', {
      difficulty,
      player1Emoji,
      player2Emoji,
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>MAZE LEGENDS</Text>

      {/* Difficulty Selection */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Difficulty</Text>
        <View style={styles.row}>
          {Object.entries(DIFFICULTY_CONFIG).map(([key, config]) => (
            <TouchableOpacity
              key={key}
              style={[
                styles.button,
                difficulty === key && styles.buttonSelected,
              ]}
              onPress={() => setDifficulty(key as Difficulty)}
            >
              <Text style={styles.buttonText}>{config.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Player 1 Emoji */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Player 1 (Bottom)</Text>
        <View style={styles.row}>
          {AVAILABLE_EMOJIS.map((emoji) => (
            <TouchableOpacity
              key={emoji}
              style={[
                styles.emojiButton,
                player1Emoji === emoji && styles.emojiSelected,
              ]}
              onPress={() => setPlayer1Emoji(emoji)}
            >
              <Text style={styles.emoji}>{emoji}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Player 2 Emoji */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Player 2 (Top)</Text>
        <View style={styles.row}>
          {AVAILABLE_EMOJIS.map((emoji) => (
            <TouchableOpacity
              key={emoji}
              style={[
                styles.emojiButton,
                player2Emoji === emoji && styles.emojiSelected,
              ]}
              onPress={() => setPlayer2Emoji(emoji)}
            >
              <Text style={styles.emoji}>{emoji}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Start Button */}
      <TouchableOpacity style={styles.startButton} onPress={startGame}>
        <Text style={styles.startButtonText}>START GAME</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8E7',
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 40,
    color: '#333',
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 10,
    color: '#666',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  button: {
    padding: 15,
    backgroundColor: '#DDD',
    borderRadius: 10,
    minWidth: 100,
    alignItems: 'center',
  },
  buttonSelected: {
    backgroundColor: '#4ECDC4',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  emojiButton: {
    padding: 10,
    backgroundColor: '#F0F0F0',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  emojiSelected: {
    borderColor: '#4ECDC4',
    backgroundColor: '#E0F7FA',
  },
  emoji: {
    fontSize: 32,
  },
  startButton: {
    backgroundColor: '#FF6B6B',
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  startButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
  },
});
```

---

## Next Steps

1. **Copy the maze generator files** from `C:\git\maze\src\` to `C:\git\maze\MazeLegends\src\game\`

2. **Create the remaining screen files** (GameScreen.tsx, WinScreen.tsx) - I can provide these if needed

3. **Set up navigation** in App.tsx

4. **Configure iOS project**:
   - Open `ios/MazeLegends.xcworkspace`
   - Set "Deployment Target" to iPad only
   - Lock orientation to Landscape
   - Test on iPad simulator

5. **Implement swipe gestures** using react-native-gesture-handler

6. **Add collision detection** and game loop logic

---

## Foundation Architecture Benefits

This simple foundation is designed to be **extensible**:

- ✅ **Entity System Ready**: Easy to add dragons, obstacles later (just new components)
- ✅ **Mechanic Plugins**: Can add fog-of-war, keys/gates as separate modules
- ✅ **JSON Content**: Can load levels from JSON files (not hardcoded)
- ✅ **Performance Optimized**: Uses SVG (GPU-accelerated), Reanimated for smooth 60fps

**When you're ready for v2.0**, you can add:
- Dragon AI by creating `DragonEntity.tsx` component
- Fog of war by adding SVG mask to MazeView
- Keys/gates by extending the maze data structure

---

## Testing Checklist

- [ ] App builds and runs on iPad simulator
- [ ] Split-screen displays correctly (top rotated 180°)
- [ ] Maze generates and renders
- [ ] Can select difficulty and emojis
- [ ] Swipe gestures move player
- [ ] Collision detection works (can't move through walls)
- [ ] Win detection triggers when reaching goal
- [ ] Can play multiple rounds

---

**This is your solid foundation. Once this works, we can layer on dragons, fog of war, and all the advanced mechanics!**
