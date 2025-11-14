/**
 * MazeView Component
 *
 * SVG-based maze renderer that displays the maze grid, walls, player, and goal.
 * Optimized for performance with React.memo and efficient rendering.
 */

import React, { useMemo, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  ViewStyle,
  Animated,
} from 'react-native';
import Svg, { Line, Circle, Rect, G, Text as SvgText } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { Position } from '../types/game.types';
import { MazeData } from '../game/types';
import { VISUAL, COLORS } from '../utils/constants';
import { CameraState } from '../game/Camera';
import { getVisibleCellBounds } from '../game/ViewportUtils';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

interface MazeViewProps {
  maze: MazeData;
  playerPosition: Position; // NOW IN PIXEL COORDINATES
  goalPosition: Position; // NOW IN PIXEL COORDINATES
  playerColor: string;
  playerEmoji?: string;
  cellSize?: number; // Optional override for cell size
  style?: ViewStyle;
  camera?: Readonly<CameraState>; // Optional camera for viewport rendering
}

/**
 * Separate Player component for independent rendering
 * This prevents full maze re-render when only player moves
 */
const Player = React.memo<{
  position: Position;
  color: string;
  emoji: string;
  radius: number;
  emojiSize: number;
}>(({ position, color, emoji, radius, emojiSize }) => (
  <>
    <Circle
      cx={position.x}
      cy={position.y}
      r={radius}
      fill={color}
      opacity={0.8}
    />
    <SvgText
      x={position.x}
      y={position.y}
      fontSize={emojiSize}
      textAnchor="middle"
      alignmentBaseline="central"
    >
      {emoji}
    </SvgText>
  </>
), (prevProps, nextProps) => {
  // Only re-render if position moved significantly (>2 pixels) or appearance changed
  return (
    Math.abs(prevProps.position.x - nextProps.position.x) < 2 &&
    Math.abs(prevProps.position.y - nextProps.position.y) < 2 &&
    prevProps.color === nextProps.color &&
    prevProps.emoji === nextProps.emoji &&
    prevProps.radius === nextProps.radius
  );
});

Player.displayName = 'Player';

/**
 * Separate Goal component for independent rendering with pulsing glow effect
 */
const Goal: React.FC<{
  position: Position;
  cellSize: number;
  emojiSize: number;
}> = ({ position, cellSize, emojiSize }) => {
  const glowOpacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    // Create continuous pulsing animation
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(glowOpacity, {
          toValue: 0.7,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(glowOpacity, {
          toValue: 0.3,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    );

    pulseAnimation.start();

    return () => pulseAnimation.stop();
  }, [glowOpacity]);

  return (
    <>
      <AnimatedRect
        x={position.x}
        y={position.y}
        width={cellSize}
        height={cellSize}
        fill={COLORS.PRIMARY.GOLDEN_TROPHY}
        opacity={glowOpacity}
      />
      <SvgText
        x={position.x + cellSize / 2}
        y={position.y + cellSize / 2}
        fontSize={emojiSize}
        textAnchor="middle"
        alignmentBaseline="central"
      >
        🏁
      </SvgText>
    </>
  );
};

Goal.displayName = 'Goal';

/**
 * MazeView renders a maze using SVG with walls, player, and goal.
 * Automatically scales to fit the available screen space.
 *
 * PERFORMANCE OPTIMIZATIONS:
 * - React.memo with custom comparison prevents unnecessary re-renders
 * - Walls memoized (never change after generation)
 * - Separate Player/Goal components for granular updates
 * - Only re-renders when maze changes or player moves >5 pixels
 */
const MazeView: React.FC<MazeViewProps> = React.memo(({
  maze,
  playerPosition,
  goalPosition,
  playerColor,
  playerEmoji = '🎯',
  cellSize: cellSizeProp,
  style,
  camera,
}) => {
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
  const halfHeight = screenHeight / 2;

  // Calculate optimal cell size to fit the maze on screen (or use provided)
  const cellSize = useMemo(() => {
    if (cellSizeProp) return cellSizeProp;

    const maxWidth = screenWidth * 0.95;
    const maxHeight = halfHeight * 0.9;

    const cellWidthByScreen = maxWidth / maze.width;
    const cellHeightByScreen = maxHeight / maze.height;

    return Math.min(cellWidthByScreen, cellHeightByScreen, VISUAL.CELL_SIZE);
  }, [cellSizeProp, maze.width, maze.height, screenWidth, halfHeight]);

  // Calculate SVG dimensions
  const svgWidth = camera ? camera.viewportWidth : maze.width * cellSize;
  const svgHeight = camera ? camera.viewportHeight : maze.height * cellSize;

  // Calculate offsets and viewBox for camera
  const offsetX = camera ? 0 : (screenWidth - svgWidth) / 2;
  const offsetY = camera ? 0 : (halfHeight - svgHeight) / 2;

  // Calculate viewBox for camera-based rendering
  const viewBox = useMemo(() => {
    if (!camera) return undefined;

    const halfWidth = (camera.viewportWidth / 2) / camera.zoom;
    const halfHeight = (camera.viewportHeight / 2) / camera.zoom;

    const minX = camera.currentX - halfWidth;
    const minY = camera.currentY - halfHeight;
    const width = halfWidth * 2;
    const height = halfHeight * 2;

    return `${minX} ${minY} ${width} ${height}`;
  }, [camera]);

  // Memoize wall rendering for performance
  // Walls NEVER change after maze generation, so this is cached forever
  // When camera is active, only render visible cells for performance
  const walls = useMemo(() => {
    const wallElements: JSX.Element[] = [];
    const wallThickness = VISUAL.WALL_THICKNESS;
    const wallColor = "#fff";

    // Determine visible bounds
    let minX = 0, maxX = maze.width - 1;
    let minY = 0, maxY = maze.height - 1;

    if (camera) {
      const visibleBounds = getVisibleCellBounds(camera, cellSize);
      minX = Math.max(0, visibleBounds.minX);
      maxX = Math.min(maze.width - 1, visibleBounds.maxX);
      minY = Math.max(0, visibleBounds.minY);
      maxY = Math.min(maze.height - 1, visibleBounds.maxY);
    }

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cell = maze.grid[y][x];
        const cellX = x * cellSize;
        const cellY = y * cellSize;
        const cellX2 = cellX + cellSize;
        const cellY2 = cellY + cellSize;

        // Top wall
        if (cell.walls.top) {
          wallElements.push(
            <Line
              key={`t-${x}-${y}`}
              x1={cellX}
              y1={cellY}
              x2={cellX2}
              y2={cellY}
              stroke={wallColor}
              strokeWidth={wallThickness}
              strokeLinecap="square"
            />
          );
        }

        // Bottom wall
        if (cell.walls.bottom) {
          wallElements.push(
            <Line
              key={`b-${x}-${y}`}
              x1={cellX}
              y1={cellY2}
              x2={cellX2}
              y2={cellY2}
              stroke={wallColor}
              strokeWidth={wallThickness}
              strokeLinecap="square"
            />
          );
        }

        // Left wall
        if (cell.walls.left) {
          wallElements.push(
            <Line
              key={`l-${x}-${y}`}
              x1={cellX}
              y1={cellY}
              x2={cellX}
              y2={cellY2}
              stroke={wallColor}
              strokeWidth={wallThickness}
              strokeLinecap="square"
            />
          );
        }

        // Right wall
        if (cell.walls.right) {
          wallElements.push(
            <Line
              key={`r-${x}-${y}`}
              x1={cellX2}
              y1={cellY}
              x2={cellX2}
              y2={cellY2}
              stroke={wallColor}
              strokeWidth={wallThickness}
              strokeLinecap="square"
            />
          );
        }
      }
    }

    return wallElements;
  }, [maze.grid, maze.width, maze.height, cellSize, camera]);

  // Memoize player size calculations
  const playerRadius = useMemo(
    () => Math.min(cellSize * 0.35, VISUAL.PLAYER_SIZE),
    [cellSize]
  );
  const emojiSize = useMemo(() => cellSize * 0.6, [cellSize]);

  return (
    <View style={[styles.container, style]}>
      <View style={[styles.svgContainer, { width: screenWidth, height: halfHeight }]}>
        <Svg
          width={svgWidth}
          height={svgHeight}
          viewBox={viewBox}
          style={{ position: 'absolute', left: offsetX, top: offsetY }}
        >
          {/* Maze walls - static, memoized */}
          <G>{walls}</G>

          {/* Goal - separate component for granular updates */}
          <Goal
            position={goalPosition}
            cellSize={cellSize}
            emojiSize={emojiSize}
          />

          {/* Player - separate component for granular updates */}
          <Player
            position={playerPosition}
            color={playerColor}
            emoji={playerEmoji}
            radius={playerRadius}
            emojiSize={emojiSize}
          />
        </Svg>
      </View>
    </View>
  );
}, (prevProps, nextProps) => {
  // Custom comparison: only re-render if maze changed or player moved significantly
  const mazeChanged = prevProps.maze !== nextProps.maze;
  const playerMovedSignificantly =
    Math.abs(prevProps.playerPosition.x - nextProps.playerPosition.x) >= 5 ||
    Math.abs(prevProps.playerPosition.y - nextProps.playerPosition.y) >= 5;
  const playerChanged = prevProps.playerColor !== nextProps.playerColor ||
    prevProps.playerEmoji !== nextProps.playerEmoji;
  const goalChanged =
    prevProps.goalPosition.x !== nextProps.goalPosition.x ||
    prevProps.goalPosition.y !== nextProps.goalPosition.y;
  const cameraChanged = prevProps.camera !== nextProps.camera;

  // Return true to skip re-render (props are equal)
  return !mazeChanged && !playerMovedSignificantly && !playerChanged && !goalChanged && !cameraChanged;
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUNDS.MAZE,
  },
  svgContainer: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

MazeView.displayName = 'MazeView';

export default MazeView;
