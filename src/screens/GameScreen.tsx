/**
 * GameScreen Component - FULLY INTEGRATED VERSION
 *
 * Main gameplay screen for Maze Legends.
 * ✅ Integrates useGameState hook with physics engine
 * ✅ Integrates gesture controls for both players
 * ✅ Implements game loop with requestAnimationFrame
 * ✅ Uses pixel coordinates throughout (not grid coords)
 * ✅ Compensates for Player 2's 180° rotation
 * ✅ Independent camera system for split-screen viewports
 * ✅ Racing mode with same-start position
 */

// Feature flags
const USE_CAMERA_SYSTEM = true;  // Enable independent camera system
const USE_RACING_MODE = true;    // Enable racing mode (same start position)

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, StyleSheet, ActivityIndicator, Text, Dimensions, TouchableOpacity, Animated } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GameScreenProps } from '../navigation/AppNavigator';
import SplitScreen from '../components/SplitScreen';
import MazeView from '../components/MazeView';
import PauseOverlay from '../components/PauseOverlay';
import ProgressIndicator, { calculateProgress } from '../components/ProgressIndicator';
import { MazeGenerator } from '../game/MazeGenerator';
import { MazeData } from '../game/types';
import { Position, Player } from '../types/game.types';
import { PLAYER_COLORS, PHYSICS, VISUAL, COLORS, SPACING, RADIUS } from '../utils/constants';
import { updatePhysics, EnhancedGameEngine } from '../game/GameEngine';
import { hasReachedTarget } from '../game/GameEngine';
import { AIDifficultyLevel } from '../game/ai/AIDifficulty';
import { soundManager } from '../utils/soundManager';
import { hapticManager } from '../utils/hapticManager';
import { musicManager } from '../utils/musicManager';
import { CameraManager } from '../game/Camera';
import { AdventureGameStateManager } from '../game/AdventureGameState';
import { AdventureTutorial } from '../game/components/tutorial/AdventureTutorial';
import { CreatureRenderer } from '../game/components/creatures/CreatureRenderer';
import { PlayerEffectOverlay } from '../game/components/creatures/PlayerEffectOverlay';
import { GateSprite } from '../game/components/gates/GateSprite';
import { KeySprite } from '../game/components/gates/KeySprite';
import { KeyCounterHUD } from '../game/components/gates/KeyCounterHUD';
import { ItemSprite } from '../game/components/items/ItemSprite';
import { ItemInventoryHUD } from '../game/components/items/ItemInventoryHUD';
import { ActiveEffectOverlay } from '../game/components/items/ActiveEffectOverlay';

/**
 * GameScreen manages the main gameplay loop with split-screen mazes.
 * Now with FULL integration of physics, gestures, and game state!
 */
const GameScreen: React.FC<GameScreenProps> = ({ route, navigation }) => {
  const {
    difficulty,
    player1Emoji,
    player2Emoji,
    mode = 'multiplayer',
    aiDifficulty = ('medium' as 'easy' | 'medium' | 'hard' | 'expert' | 'adaptive'),
    campaignLevel,
    timeTrialSize,
    challengeId
  } = route.params;

  // Game state - using pixel coordinates
  const [maze, setMaze] = useState<MazeData | null>(null);
  const [player1, setPlayer1] = useState<Player | null>(null);
  const [player2, setPlayer2] = useState<Player | null>(null);
  const [gamePhase, setGamePhase] = useState<'loading' | 'countdown' | 'playing' | 'paused' | 'finished'>('loading');
  const [countdown, setCountdown] = useState(3);
  const [scores, setScores] = useState({ player1: 0, player2: 0 });
  const [isPaused, setIsPaused] = useState(false);
  const [showAdventureTutorial, setShowAdventureTutorial] = useState(false);

  // Camera system for independent viewports (using refs to avoid re-renders on camera updates)
  const player1CameraRef = useRef<CameraManager | null>(null);
  const player2CameraRef = useRef<CameraManager | null>(null);

  // Adventure Mode manager
  const adventureManagerRef = useRef<AdventureGameStateManager | null>(null);

  // Game Engine (for single-player modes)
  const gameEngineRef = useRef<EnhancedGameEngine | null>(null);

  // Progress tracking state
  const [player1Progress, setPlayer1Progress] = useState(0);
  const [player2Progress, setPlayer2Progress] = useState(0);

  // Refs for game loop
  const animationFrameRef = useRef<number>();
  const lastTimeRef = useRef<number>(Date.now());

  // Countdown animation
  const countdownScale = useRef(new Animated.Value(0)).current;
  const countdownOpacity = useRef(new Animated.Value(0)).current;
  const frameCountRef = useRef<number>(0); // For throttling progress updates

  // Calculate cell size based on screen dimensions
  const screenDimensions = Dimensions.get('window');
  const cellSize = VISUAL.CELL_SIZE; // Could scale based on screen size if needed

  // Generate maze on mount
  useEffect(() => {
    const initializeGame = async () => {
      const generator = new MazeGenerator(Date.now());

      // Generate maze with mode-specific parameters
      let newMaze: MazeData;
      let mazeSize = difficulty === 'easy' ? 10 : difficulty === 'medium' ? 15 : 20;

      // Override size for time trial if specified
      if (mode === 'time_trial' && timeTrialSize) {
        mazeSize = timeTrialSize;
      }

      newMaze = generator.generate({
        difficulty,
        racingMode: USE_RACING_MODE,
        startEdge: USE_RACING_MODE ? 'left' : undefined
      });
      setMaze(newMaze);

      // Initialize Adventure Mode (only for multiplayer currently)
      if (mode === 'multiplayer') {
        const adventureManager = new AdventureGameStateManager();
        await adventureManager.initialize(newMaze, VISUAL.CELL_SIZE);
        adventureManagerRef.current = adventureManager;

        if (adventureManager.isActive()) {
          setShowAdventureTutorial(true);
        }
      }

      // Convert grid coordinates to pixel coordinates (center of cell)
      const cellSizeCalc = VISUAL.CELL_SIZE;

      // Player positions depend on mode
      const player1StartPixel: Position = {
        x: newMaze.start.x * cellSizeCalc + cellSizeCalc / 2,
        y: newMaze.start.y * cellSizeCalc + cellSizeCalc / 2,
      };

      const player2StartPixel: Position = USE_RACING_MODE
        ? player1StartPixel  // Racing mode: same start position
        : {
            x: newMaze.goal.x * cellSizeCalc + cellSizeCalc / 2,
            y: newMaze.goal.y * cellSizeCalc + cellSizeCalc / 2,
          };

      // Initialize players
      setPlayer1({
        id: 1,
        position: player1StartPixel,
        velocity: { x: 0, y: 0 },
        color: PLAYER_COLORS.player1,
        emoji: player1Emoji || '🏃',
        isMoving: false,
      });

      setPlayer2({
        id: 2,
        position: player2StartPixel,
        velocity: { x: 0, y: 0 },
        color: PLAYER_COLORS.player2,
        emoji: player2Emoji || (mode !== 'time_trial' ? '🤖' : '👻'),
        isMoving: false,
      });

      // Initialize game engine for single-player modes
      if (mode === 'single_player' || mode === 'campaign' || mode === 'time_trial') {
        const engine = new EnhancedGameEngine();
        gameEngineRef.current = engine;

        if (mode === 'single_player') {
          engine.initializeSinglePlayer({
            aiDifficulty: aiDifficulty as AIDifficultyLevel,
            mazeSize,
            mazeData: newMaze
          });
        } else if (mode === 'campaign' && campaignLevel) {
          await engine.initializeCampaign(`world1_level${campaignLevel}`);
        } else if (mode === 'time_trial') {
          engine.initializeTimeTrial({
            mazeData: newMaze,
            recordGhost: true
          });
        }
      }

      // Start countdown after maze loads
      setTimeout(() => {
        setGamePhase('countdown');
      }, 500);
    };

    initializeGame();
  }, [mode, difficulty, player1Emoji, player2Emoji, aiDifficulty, campaignLevel, timeTrialSize]);

  // Music selection based on game mode and settings
  useEffect(() => {
    const selectGameMusic = async () => {
      if (!musicManager.isEnabled()) return;

      let trackId = 'RACING_EASY'; // Default

      // Determine track based on mode
      if (mode === 'campaign' && campaignLevel) {
        // Campaign music based on world (each world has 5 levels)
        const worldId = Math.ceil(campaignLevel / 5);
        trackId = `WORLD_${Math.min(worldId, 5)}` as any;
      } else if (mode === 'time_trial') {
        // Time trial uses speedrun or ghost race music
        trackId = 'TIME_TRIAL';
      } else if (mode === 'multiplayer') {
        // Check if Adventure Mode is active
        const isAdventureActive = adventureManagerRef.current?.isActive();

        if (isAdventureActive) {
          // Get adventure preset (async load from storage)
          try {
            const adventureSettings = await AsyncStorage.getItem('@adventure_settings');
            if (adventureSettings) {
              const parsed = JSON.parse(adventureSettings);
              const preset = parsed.preset?.toUpperCase() || 'STANDARD';
              trackId = `ADVENTURE_${preset}` as any;
            } else {
              trackId = 'ADVENTURE_STANDARD';
            }
          } catch {
            trackId = 'ADVENTURE_STANDARD';
          }
        } else {
          // Regular racing mode - select based on difficulty
          const difficultyMap: Record<string, string> = {
            easy: 'RACING_EASY',
            medium: 'RACING_MEDIUM',
            hard: 'RACING_HARD',
          };
          trackId = difficultyMap[difficulty] || 'RACING_MEDIUM';
        }
      } else if (mode === 'single_player') {
        // Single player - select based on AI difficulty
        const difficultyMap: Record<string, string> = {
          easy: 'RACING_EASY',
          medium: 'RACING_MEDIUM',
          hard: 'RACING_HARD',
          expert: 'RACING_HARD', // Reuse hard for expert
          adaptive: 'RACING_MEDIUM', // Use medium for adaptive
        };
        trackId = difficultyMap[aiDifficulty] || 'RACING_MEDIUM';
      }

      // Crossfade to selected track
      await musicManager.crossfadeToTrack(trackId, 1500);
    };

    // Delay music selection until game is initialized
    if (maze && gamePhase !== 'loading') {
      selectGameMusic();
    }
  }, [mode, difficulty, aiDifficulty, campaignLevel, maze, gamePhase]);

  // Pause/resume music with game state
  useEffect(() => {
    if (gamePhase === 'paused') {
      musicManager.pauseMusic();
    } else if (gamePhase === 'playing') {
      musicManager.resumeMusic();
    }
  }, [gamePhase]);

  // Initialize cameras when maze loads (only once, if enabled)
  useEffect(() => {
    if (!USE_CAMERA_SYSTEM) return;
    if (!maze || !player1 || !player2 || player1CameraRef.current || player2CameraRef.current) return;

    const screenWidth = Dimensions.get('window').width;
    const halfHeight = Dimensions.get('window').height / 2;

    // Initialize camera for each player with their respective viewport
    player1CameraRef.current = new CameraManager(
      player1.position,
      { width: screenWidth, height: halfHeight }
    );

    player2CameraRef.current = new CameraManager(
      player2.position,
      { width: screenWidth, height: halfHeight }
    );
  }, [maze, player1, player2]);

  // Countdown timer
  useEffect(() => {
    if (gamePhase !== 'countdown') return;

    // Animate countdown entrance
    countdownScale.setValue(0);
    countdownOpacity.setValue(0);

    Animated.sequence([
      Animated.parallel([
        Animated.spring(countdownScale, {
          toValue: 1.2,
          useNativeDriver: true,
          tension: 50,
          friction: 3,
        }),
        Animated.timing(countdownOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]),
      Animated.spring(countdownScale, {
        toValue: 1,
        useNativeDriver: true,
        tension: 100,
        friction: 5,
      }),
    ]).start();

    if (countdown > 0) {
      soundManager.playCountdown();
      hapticManager.light(); // Light haptic on countdown
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      soundManager.playCountdown(); // Final "GO!" beep
      hapticManager.medium(); // Medium haptic on "GO!"

      // Fade out "GO!" before starting
      Animated.timing(countdownOpacity, {
        toValue: 0,
        duration: 300,
        delay: 500,
        useNativeDriver: true,
      }).start(() => {
        setGamePhase('playing');
      });
    }
  }, [gamePhase, countdown]);

  // Game loop - runs at ~60fps
  useEffect(() => {
    if (gamePhase !== 'playing' || !player1 || !maze) return;
    if (mode === 'multiplayer' && !player2) return;

    const gameLoop = () => {
      const now = Date.now();
      const deltaTime = (now - lastTimeRef.current) / 1000; // Convert to seconds
      lastTimeRef.current = now;

      let updatedPlayer1: Player;
      let updatedPlayer2: Player | null = null;

      // Single-player modes: use game engine
      if (mode === 'single_player' || mode === 'campaign' || mode === 'time_trial') {
        if (gameEngineRef.current) {
          // Update game engine (handles AI)
          gameEngineRef.current.update(deltaTime);

          // Get updated player positions from engine
          const enginePlayers = gameEngineRef.current.getPlayers();
          if (enginePlayers.length > 0) {
            updatedPlayer1 = { ...player1, ...enginePlayers[0] };
          } else {
            updatedPlayer1 = player1;
          }

          // For AI modes, get AI position
          if ((mode === 'single_player' || mode === 'campaign') && enginePlayers.length > 1) {
            updatedPlayer2 = { ...player2!, ...enginePlayers[1] };
          }

          // For time trial, there's no player 2
          if (mode === 'time_trial') {
            updatedPlayer2 = null;
          }
        } else {
          // Fallback
          const player1Result = updatePhysics(player1, maze.grid, deltaTime);
          updatedPlayer1 = player1Result.player;
        }
      } else {
        // Multiplayer mode: manual physics
        const player1Result = updatePhysics(
          player1,
          maze.grid,
          deltaTime,
          {
            cellSize: VISUAL.CELL_SIZE,
            friction: PHYSICS.FRICTION,
            maxSpeed: PHYSICS.PLAYER_MAX_SPEED,
          }
        );

        const player2Result = updatePhysics(
          player2!,
          maze.grid,
          deltaTime,
          {
            cellSize: VISUAL.CELL_SIZE,
            friction: PHYSICS.FRICTION,
            maxSpeed: PHYSICS.PLAYER_MAX_SPEED,
          }
        );

        updatedPlayer1 = player1Result.player;
        updatedPlayer2 = player2Result.player;
      }

      // Update Adventure Mode systems (multiplayer only)
      if (mode === 'multiplayer' && adventureManagerRef.current && adventureManagerRef.current.isActive() && updatedPlayer2) {
        adventureManagerRef.current.update(
          deltaTime,
          [updatedPlayer1, updatedPlayer2],
          maze,
          now
        );

        // Check gate collisions (blocking)
        const player1Blocked = adventureManagerRef.current.checkGateCollision(
          1,
          updatedPlayer1.position
        );
        const player2Blocked = adventureManagerRef.current.checkGateCollision(
          2,
          updatedPlayer2.position
        );

        // If blocked by gate, stop player movement
        if (player1Blocked) {
          updatedPlayer1.velocity = { x: 0, y: 0 };
          updatedPlayer1.isMoving = false;
        }
        if (player2Blocked) {
          updatedPlayer2.velocity = { x: 0, y: 0 };
          updatedPlayer2.isMoving = false;
        }
      }

      // Batch state updates to minimize re-renders
      setPlayer1(updatedPlayer1);
      if (updatedPlayer2) {
        setPlayer2(updatedPlayer2);
      }

      // Update cameras to follow players (if camera system is enabled)
      if (USE_CAMERA_SYSTEM) {
        if (player1CameraRef.current && updatedPlayer1) {
          player1CameraRef.current.update(updatedPlayer1.position, deltaTime);
          player1CameraRef.current.clampToBounds(maze.width, maze.height, VISUAL.CELL_SIZE);
        }

        if (player2CameraRef.current && updatedPlayer2) {
          player2CameraRef.current.update(updatedPlayer2.position, deltaTime);
          player2CameraRef.current.clampToBounds(maze.width, maze.height, VISUAL.CELL_SIZE);
        }
      }

      // Update progress indicators (throttled to every 5 frames for performance)
      frameCountRef.current += 1;
      if (frameCountRef.current >= 5) {
        frameCountRef.current = 0;

        // Calculate positions in pixels
        const startPixel = {
          x: maze.start.x * VISUAL.CELL_SIZE + VISUAL.CELL_SIZE / 2,
          y: maze.start.y * VISUAL.CELL_SIZE + VISUAL.CELL_SIZE / 2,
        };
        const goalPixel = {
          x: maze.goal.x * VISUAL.CELL_SIZE + VISUAL.CELL_SIZE / 2,
          y: maze.goal.y * VISUAL.CELL_SIZE + VISUAL.CELL_SIZE / 2,
        };

        // Calculate progress for player 1
        const p1Progress = calculateProgress(startPixel, updatedPlayer1.position, goalPixel);
        setPlayer1Progress(p1Progress);

        // Calculate progress for player 2 (if exists)
        if (updatedPlayer2) {
          const p2Progress = USE_RACING_MODE
            ? calculateProgress(startPixel, updatedPlayer2.position, goalPixel)
            : calculateProgress(goalPixel, updatedPlayer2.position, startPixel);
          setPlayer2Progress(p2Progress);
        }
      }

      // Check win conditions
      const goalPixel = {
        x: maze.goal.x * VISUAL.CELL_SIZE + VISUAL.CELL_SIZE / 2,
        y: maze.goal.y * VISUAL.CELL_SIZE + VISUAL.CELL_SIZE / 2,
      };

      const player1Won = hasReachedTarget(updatedPlayer1.position, goalPixel, VISUAL.CELL_SIZE * 0.7);
      const player2Won = updatedPlayer2 ? hasReachedTarget(updatedPlayer2.position, goalPixel, VISUAL.CELL_SIZE * 0.7) : false;

      if (player1Won || player2Won) {
        setGamePhase('finished');
        soundManager.playWin(); // Play win sound
        hapticManager.heavy(); // Heavy haptic on win

        // Handle single-player modes differently
        if (mode === 'single_player' || mode === 'campaign' || mode === 'time_trial') {
          const timeElapsed = (now - lastTimeRef.current) / 1000;
          const won = player1Won;

          // Navigate to single-player result screen
          navigation.replace('GameResult', {
            mode: mode as any,
            won,
            timeSeconds: timeElapsed,
            stars: won ? 3 : 0,
            xpEarned: won ? 100 : 50,
            leveledUp: false,
            newLevel: 1
          });
        } else {
          // Multiplayer mode
          let winner: 1 | 2;
          if (player1Won && player2Won) {
            // Tie - whoever is closer to exact center
            const dist1 = Math.sqrt(
              Math.pow(updatedPlayer1.position.x - goalPixel.x, 2) +
              Math.pow(updatedPlayer1.position.y - goalPixel.y, 2)
            );
            const dist2 = Math.sqrt(
              Math.pow(updatedPlayer2!.position.x - goalPixel.x, 2) +
              Math.pow(updatedPlayer2!.position.y - goalPixel.y, 2)
            );
            winner = dist1 <= dist2 ? 1 : 2;
          } else {
            winner = player1Won ? 1 : 2;
          }

          // Navigate to multiplayer win screen
          navigation.replace('Win', {
            winner,
            scores,
          });
        }
        return;
      }

      // Continue game loop
      animationFrameRef.current = requestAnimationFrame(gameLoop);
    };

    // Start the loop
    animationFrameRef.current = requestAnimationFrame(gameLoop);

    // Cleanup
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gamePhase, player1, player2, maze, navigation, scores]);

  // Pause handlers
  const handlePause = () => {
    setIsPaused(true);
    setGamePhase('paused');
  };

  const handleResume = () => {
    setIsPaused(false);
    setGamePhase('playing');
    lastTimeRef.current = Date.now(); // Reset time to avoid delta spike
  };

  const handleRestart = () => {
    // Reload the screen
    navigation.replace('Game', { difficulty, player1Emoji, player2Emoji });
  };

  const handleQuit = () => {
    navigation.navigate('Setup');
  };

  const handleHelp = () => {
    navigation.navigate('Help');
  };

  // Gesture handlers for Player 1 (bottom)
  const player1PanGesture = Gesture.Pan()
    .onEnd((event) => {
      if (gamePhase !== 'playing' || !player1) return;

      soundManager.playSwipe(); // Play swipe sound
      hapticManager.light(); // Light haptic on swipe

      // Convert gesture velocity to game velocity
      const velocity = {
        x: event.velocityX * PHYSICS.SWIPE_VELOCITY_SCALE,
        y: event.velocityY * PHYSICS.SWIPE_VELOCITY_SCALE,
      };

      // Clamp velocity to max speed
      const speed = Math.sqrt(velocity.x ** 2 + velocity.y ** 2);
      if (speed > PHYSICS.PLAYER_MAX_SPEED) {
        const scale = PHYSICS.PLAYER_MAX_SPEED / speed;
        velocity.x *= scale;
        velocity.y *= scale;
      }

      setPlayer1({
        ...player1,
        velocity,
        isMoving: true,
      });
    });

  const player1TapGesture = Gesture.Tap()
    .onEnd(() => {
      if (gamePhase !== 'playing' || !player1) return;

      soundManager.playTap(); // Play tap sound

      // Tap to stop
      setPlayer1({
        ...player1,
        velocity: { x: 0, y: 0 },
        isMoving: false,
      });
    });

  const player1Gesture = Gesture.Race(player1PanGesture, player1TapGesture);

  // Gesture handlers for Player 2 (top, rotated 180°)
  const player2PanGesture = Gesture.Pan()
    .onEnd((event) => {
      if (gamePhase !== 'playing' || !player2) return;

      soundManager.playSwipe(); // Play swipe sound
      hapticManager.light(); // Light haptic on swipe

      // IMPORTANT: Invert both X and Y for rotated player
      const velocity = {
        x: -event.velocityX * PHYSICS.SWIPE_VELOCITY_SCALE,
        y: -event.velocityY * PHYSICS.SWIPE_VELOCITY_SCALE,
      };

      // Clamp velocity to max speed
      const speed = Math.sqrt(velocity.x ** 2 + velocity.y ** 2);
      if (speed > PHYSICS.PLAYER_MAX_SPEED) {
        const scale = PHYSICS.PLAYER_MAX_SPEED / speed;
        velocity.x *= scale;
        velocity.y *= scale;
      }

      setPlayer2({
        ...player2,
        velocity,
        isMoving: true,
      });
    });

  const player2TapGesture = Gesture.Tap()
    .onEnd(() => {
      if (gamePhase !== 'playing' || !player2) return;

      soundManager.playTap(); // Play tap sound

      // Tap to stop
      setPlayer2({
        ...player2,
        velocity: { x: 0, y: 0 },
        isMoving: false,
      });
    });

  const player2Gesture = Gesture.Race(player2PanGesture, player2TapGesture);

  // Loading state
  if (!maze || !player1) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4ECDC4" />
        <Text style={styles.loadingText}>Generating Maze...</Text>
        <Text style={styles.loadingSubtext}>
          Creating the perfect challenge for you
        </Text>
      </View>
    );
  }

  // Get AI controller for rendering (if in single-player mode)
  const aiController = gameEngineRef.current?.getAIController();
  const showPlayer2 = mode === 'multiplayer' || mode === 'single_player' || mode === 'campaign';

  // Countdown overlay
  const renderCountdown = () => {
    if (gamePhase !== 'countdown') return null;

    return (
      <View style={styles.countdownOverlay}>
        <Animated.View
          style={{
            transform: [{ scale: countdownScale }],
            opacity: countdownOpacity,
          }}
        >
          <Text style={styles.countdownText}>
            {countdown > 0 ? countdown : 'GO!'}
          </Text>
        </Animated.View>
      </View>
    );
  };

  // Get Adventure Mode managers for rendering
  const adventureManagers = adventureManagerRef.current?.getManagers();
  const isAdventureModeActive = adventureManagerRef.current?.isActive() || false;

  // Convert pixel positions back to world coordinates for MazeView
  // MazeView expects pixel coordinates now
  return (
    <View style={styles.container}>
      {/* Adventure Tutorial */}
      {showAdventureTutorial && (
        <AdventureTutorial onClose={() => setShowAdventureTutorial(false)} />
      )}

      <SplitScreen
        topContent={
          <GestureDetector gesture={player2Gesture}>
            <View
              style={styles.mazeContainer}
              accessible={true}
              accessibilityLabel="Player 2 maze area"
              accessibilityHint="Swipe to move your character through the maze. Tap to stop."
            >
              {/* Pause button for Player 2 (rotated) */}
              <TouchableOpacity
                style={[styles.pauseButton, styles.pauseButtonTop]}
                onPress={handlePause}
                accessibilityLabel="Pause game"
                accessibilityHint="Pauses the game for both players"
                accessibilityRole="button"
              >
                <Text style={styles.pauseButtonText}>⏸</Text>
              </TouchableOpacity>

              {/* Progress indicator for Player 2 (rotated view) */}
              {gamePhase === 'playing' && (
                <ProgressIndicator
                  progress={player2Progress}
                  opponentProgress={player1Progress}
                  playerId={2}
                  position="bottom-left"
                />
              )}

              <MazeView
                maze={maze}
                playerPosition={player2.position}
                goalPosition={{
                  x: maze.goal.x * VISUAL.CELL_SIZE + VISUAL.CELL_SIZE / 2,
                  y: maze.goal.y * VISUAL.CELL_SIZE + VISUAL.CELL_SIZE / 2,
                }}
                playerColor={player2.color}
                playerEmoji={player2.emoji}
                cellSize={VISUAL.CELL_SIZE}
                camera={USE_CAMERA_SYSTEM ? player2CameraRef.current?.getState() : undefined}
              />

              {/* Adventure Mode entities for Player 2 viewport */}
              {isAdventureModeActive && adventureManagers && (
                <>
                  {/* Creatures */}
                  {adventureManagers.creatureManager && (
                    <CreatureRenderer
                      creatures={adventureManagers.creatureManager.getCreatures()}
                      camera={USE_CAMERA_SYSTEM ? player2CameraRef.current?.getState() : undefined}
                    />
                  )}

                  {/* Gates */}
                  {adventureManagers.keyGateManager && (
                    <>
                      {adventureManagers.keyGateManager.getGates().map((gate) => (
                        <GateSprite
                          key={gate.id}
                          gate={gate}
                          camera={USE_CAMERA_SYSTEM ? player2CameraRef.current?.getState() : undefined}
                        />
                      ))}
                    </>
                  )}

                  {/* Keys */}
                  {adventureManagers.keyGateManager && (
                    <>
                      {adventureManagers.keyGateManager.getKeys().map((key) => (
                        <KeySprite
                          key={key.id}
                          keyData={key}
                          camera={USE_CAMERA_SYSTEM ? player2CameraRef.current?.getState() : undefined}
                        />
                      ))}
                    </>
                  )}

                  {/* Items */}
                  {adventureManagers.itemManager && (
                    <>
                      {adventureManagers.itemManager.getState().itemSpawns.map((spawn) => (
                        <ItemSprite
                          key={spawn.id}
                          spawn={spawn}
                          camera={USE_CAMERA_SYSTEM ? player2CameraRef.current?.getState() : undefined}
                        />
                      ))}
                    </>
                  )}

                  {/* Key Counter HUD */}
                  {adventureManagers.keyGateManager && (
                    <KeyCounterHUD
                      playerId={2}
                      inventory={adventureManagers.keyGateManager.getInventory(2)}
                      position="bottom-left"
                    />
                  )}

                  {/* Item Inventory HUD */}
                  {adventureManagers.itemManager && (
                    <ItemInventoryHUD
                      playerIndex={1}
                      inventory={adventureManagers.itemManager.getInventory(1)}
                      position="bottom-right"
                    />
                  )}

                  {/* Player effect overlays */}
                  {adventureManagers.creatureManager && (
                    <PlayerEffectOverlay
                      playerIndex={1}
                      collisionSystem={adventureManagers.creatureManager.getCollisionSystem()}
                    />
                  )}

                  {/* Active item effects */}
                  {adventureManagers.itemManager && (
                    <ActiveEffectOverlay
                      playerIndex={1}
                      activeEffects={adventureManagers.itemManager.getState().activeEffects}
                    />
                  )}
                </>
              )}
            </View>
          </GestureDetector>
        }
        bottomContent={
          <GestureDetector gesture={player1Gesture}>
            <View
              style={styles.mazeContainer}
              accessible={true}
              accessibilityLabel="Player 1 maze area"
              accessibilityHint="Swipe to move your character through the maze. Tap to stop."
            >
              {/* Pause button for Player 1 */}
              <TouchableOpacity
                style={[styles.pauseButton, styles.pauseButtonBottom]}
                onPress={handlePause}
                accessibilityLabel="Pause game"
                accessibilityHint="Pauses the game for both players"
                accessibilityRole="button"
              >
                <Text style={styles.pauseButtonText}>⏸</Text>
              </TouchableOpacity>

              {/* Progress indicator for Player 1 */}
              {gamePhase === 'playing' && (
                <ProgressIndicator
                  progress={player1Progress}
                  opponentProgress={player2Progress}
                  playerId={1}
                  position="top-left"
                />
              )}

              <MazeView
                maze={maze}
                playerPosition={player1.position}
                goalPosition={{
                  x: maze.goal.x * VISUAL.CELL_SIZE + VISUAL.CELL_SIZE / 2,
                  y: maze.goal.y * VISUAL.CELL_SIZE + VISUAL.CELL_SIZE / 2,
                }}
                playerColor={player1.color}
                playerEmoji={player1.emoji}
                cellSize={VISUAL.CELL_SIZE}
                camera={USE_CAMERA_SYSTEM ? player1CameraRef.current?.getState() : undefined}
              />

              {/* Adventure Mode entities for Player 1 viewport */}
              {isAdventureModeActive && adventureManagers && (
                <>
                  {/* Creatures */}
                  {adventureManagers.creatureManager && (
                    <CreatureRenderer
                      creatures={adventureManagers.creatureManager.getCreatures()}
                      camera={USE_CAMERA_SYSTEM ? player1CameraRef.current?.getState() : undefined}
                    />
                  )}

                  {/* Gates */}
                  {adventureManagers.keyGateManager && (
                    <>
                      {adventureManagers.keyGateManager.getGates().map((gate) => (
                        <GateSprite
                          key={gate.id}
                          gate={gate}
                          camera={USE_CAMERA_SYSTEM ? player1CameraRef.current?.getState() : undefined}
                        />
                      ))}
                    </>
                  )}

                  {/* Keys */}
                  {adventureManagers.keyGateManager && (
                    <>
                      {adventureManagers.keyGateManager.getKeys().map((key) => (
                        <KeySprite
                          key={key.id}
                          keyData={key}
                          camera={USE_CAMERA_SYSTEM ? player1CameraRef.current?.getState() : undefined}
                        />
                      ))}
                    </>
                  )}

                  {/* Items */}
                  {adventureManagers.itemManager && (
                    <>
                      {adventureManagers.itemManager.getState().itemSpawns.map((spawn) => (
                        <ItemSprite
                          key={spawn.id}
                          spawn={spawn}
                          camera={USE_CAMERA_SYSTEM ? player1CameraRef.current?.getState() : undefined}
                        />
                      ))}
                    </>
                  )}

                  {/* Key Counter HUD */}
                  {adventureManagers.keyGateManager && (
                    <KeyCounterHUD
                      playerId={1}
                      inventory={adventureManagers.keyGateManager.getInventory(1)}
                      position="top-left"
                    />
                  )}

                  {/* Item Inventory HUD */}
                  {adventureManagers.itemManager && (
                    <ItemInventoryHUD
                      playerIndex={0}
                      inventory={adventureManagers.itemManager.getInventory(0)}
                      position="top-right"
                    />
                  )}

                  {/* Player effect overlays */}
                  {adventureManagers.creatureManager && (
                    <PlayerEffectOverlay
                      playerIndex={0}
                      collisionSystem={adventureManagers.creatureManager.getCollisionSystem()}
                    />
                  )}

                  {/* Active item effects */}
                  {adventureManagers.itemManager && (
                    <ActiveEffectOverlay
                      playerIndex={0}
                      activeEffects={adventureManagers.itemManager.getState().activeEffects}
                    />
                  )}
                </>
              )}
            </View>
          </GestureDetector>
        }
      />
      {renderCountdown()}

      {/* Pause Overlay */}
      <PauseOverlay
        visible={isPaused}
        onResume={handleResume}
        onRestart={handleRestart}
        onQuit={handleQuit}
        onHelp={handleHelp}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUNDS.DARK,
  },
  mazeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF8E7', // Cream background (from UX review)
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUNDS.DARK,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  loadingSubtext: {
    marginTop: 8,
    fontSize: 14,
    color: '#CCCCCC',
    fontStyle: 'italic',
  },
  countdownOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.UI.OVERLAY_MEDIUM,
    zIndex: 1000,
  },
  countdownText: {
    fontSize: 120,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: COLORS.PRIMARY.ELECTRIC_BLUE,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  pauseButton: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.UI.OVERLAY_LIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  pauseButtonTop: {
    top: 20,
    right: 20,
  },
  pauseButtonBottom: {
    bottom: 20,
    right: 20,
  },
  pauseButtonText: {
    fontSize: 30,
    color: '#FFFFFF',
  },
});

export default GameScreen;
