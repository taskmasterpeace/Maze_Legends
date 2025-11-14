/**
 * PartyHostGame
 *
 * iPad host game screen.
 * Displays full maze with all players racing in real-time.
 * Shows leaderboard overlay and game timer.
 */

import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { Leaderboard } from '../../components/party';
import { COLORS, SPACING, RADIUS } from '../../utils/constants';
import { PartyGameState, PartyPlayerState } from '../../types/party.types';
import MazeView from '../../components/MazeView';

type PartyHostGameProps = NativeStackScreenProps<
  RootStackParamList,
  'PartyHostGame'
>;

const PartyHostGame: React.FC<PartyHostGameProps> = ({ navigation, route }) => {
  const { roomCode, settings } = route.params;
  const [gameState, setGameState] = useState<PartyGameState | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const gameLoopRef = useRef<number>();

  useEffect(() => {
    // TODO: Initialize game with settings
    // TODO: Generate maze
    // TODO: Set up game loop
    // TODO: Broadcast state updates to clients

    // Mock game state
    const mockState: PartyGameState = {
      roomCode,
      phase: 'playing',
      players: [],
      settings,
      mazeData: null, // TODO: Generate maze
      elapsedTime: 0,
      startTime: Date.now(),
    };
    setGameState(mockState);

    // Start timer
    const startTime = Date.now();
    gameLoopRef.current = setInterval(() => {
      setElapsedTime(Date.now() - startTime);
    }, 100) as unknown as number;

    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, []);

  const formatTime = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const milliseconds = Math.floor((ms % 1000) / 10);
    return `${minutes}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;
  };

  if (!gameState) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>Initializing game...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Full Maze View */}
      <View style={styles.mazeContainer}>
        {gameState.mazeData && (
          <MazeView
            maze={gameState.mazeData}
            // Additional props for rendering players
          />
        )}
      </View>

      {/* Timer Overlay */}
      <View style={styles.timerOverlay}>
        <Text style={styles.timerText}>{formatTime(elapsedTime)}</Text>
      </View>

      {/* Leaderboard Overlay */}
      <View style={styles.leaderboardOverlay}>
        <Leaderboard
          players={gameState.players}
          compact={true}
        />
      </View>

      {/* Room Code Badge */}
      <View style={styles.roomCodeBadge}>
        <Text style={styles.roomCodeText}>Room: {roomCode}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUNDS.MAZE,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUNDS.DARK,
  },
  loadingText: {
    fontSize: 18,
    color: COLORS.TEXT.PRIMARY,
  },
  mazeContainer: {
    flex: 1,
  },
  timerOverlay: {
    position: 'absolute',
    top: SPACING.LG,
    left: SPACING.LG,
    backgroundColor: COLORS.BACKGROUNDS.DARK + 'E6',
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.MD,
    borderRadius: RADIUS.LG,
    borderWidth: 2,
    borderColor: COLORS.PRIMARY.ELECTRIC_BLUE,
  },
  timerText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.PRIMARY.SUNSHINE_YELLOW,
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace' }),
  },
  leaderboardOverlay: {
    position: 'absolute',
    top: SPACING.LG,
    right: SPACING.LG,
    width: 300,
  },
  roomCodeBadge: {
    position: 'absolute',
    bottom: SPACING.LG,
    left: SPACING.LG,
    backgroundColor: COLORS.BACKGROUNDS.DARK + 'E6',
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    borderRadius: RADIUS.MD,
  },
  roomCodeText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.TEXT.SECONDARY,
  },
});

export default PartyHostGame;
