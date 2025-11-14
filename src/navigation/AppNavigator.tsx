/**
 * AppNavigator - UPDATED WITH SINGLE PLAYER INTEGRATION
 *
 * Main navigation configuration for Maze Legends.
 * Now includes single-player modes, achievements, campaign, and more.
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import * as ScreenOrientation from 'expo-screen-orientation';

// Existing screens
import TutorialScreen from '../screens/TutorialScreen';
import SetupScreen from '../screens/SetupScreen';
import GameScreen from '../screens/GameScreen';
import WinScreen from '../screens/WinScreen';
import HelpScreen from '../screens/HelpScreen';
import SettingsScreen from '../screens/SettingsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import StatsScreen from '../screens/StatsScreen';

// New single-player screens
import HomeScreen from '../screens/HomeScreen';
import SinglePlayerMenu from '../screens/SinglePlayerMenu';
import AchievementsScreen from '../screens/AchievementsScreen';
import GameResultScreen from '../screens/GameResultScreen';
import DailyChallengeScreen from '../screens/DailyChallengeScreen';

// New placeholder screens (to be created)
import AIDifficultySelectScreen from '../screens/AIDifficultySelectScreen';
import CampaignLevelsScreen from '../screens/CampaignLevelsScreen';
import TimeTrialSelectScreen from '../screens/TimeTrialSelectScreen';

// Party Mode screens
import {
  PartyModeSelectScreen,
  PartyHostLobby,
  PartyClientJoin,
  PartyClientWaiting,
  PartyHostGame,
  PartyClientGame,
  PartyResults,
} from '../screens/party';

import { Difficulty } from '../types/game.types';
import { AIDifficultyLevel } from '../game/ai/AIDifficulty';
import { PartyGameSettings, PartyGameResults } from '../types/party.types';

// Define the root stack parameter list with all routes
export type RootStackParamList = {
  // Main flow
  Home: undefined;
  Tutorial: undefined;

  // Multiplayer
  Setup: undefined;

  // Single player
  SinglePlayerMenu: undefined;
  AIDifficultySelect: undefined;
  CampaignLevels: undefined;
  TimeTrialSelect: undefined;
  DailyChallenge: undefined;

  // Party Mode
  PartyModeSelect: undefined;
  PartyHostLobby: undefined;
  PartyClientJoin: undefined;
  PartyClientWaiting: {
    roomCode: string;
    playerName: string;
    emoji: string;
  };
  PartyHostGame: {
    roomCode: string;
    settings: PartyGameSettings;
  };
  PartyClientGame: {
    roomCode: string;
  };
  PartyResults: {
    results: PartyGameResults;
    isHost: boolean;
    localPlayerId: string;
  };

  // Game screens
  Game: {
    // Multiplayer params
    difficulty?: Difficulty;
    player1Emoji?: string;
    player2Emoji?: string;

    // Single player params
    mode?: 'multiplayer' | 'single_player' | 'campaign' | 'time_trial' | 'daily_challenge';
    aiDifficulty?: AIDifficultyLevel;
    aiEmoji?: string;
    campaignLevel?: number;
    timeTrialSize?: number;
    challengeId?: string;
  };

  // Result screens
  Win: {
    winner: 1 | 2;
    scores: {
      player1: number;
      player2: number;
    };
  };
  GameResult: {
    mode: 'single_player' | 'campaign' | 'time_trial' | 'daily_challenge';
    won: boolean;
    timeSeconds: number;
    stars?: number;
    xpEarned?: number;
    leveledUp?: boolean;
    newLevel?: number;
    nextLevelId?: number;
    personalBest?: boolean;
  };

  // Profile & progression
  Profile: undefined;
  Stats: undefined;
  Achievements: undefined;

  // Utility
  Help: undefined;
  Settings: undefined;
};

// Create the native stack navigator
const Stack = createNativeStackNavigator<RootStackParamList>();

// Export screen prop types for use in individual screens
export type SetupScreenProps = NativeStackScreenProps<RootStackParamList, 'Setup'>;
export type GameScreenProps = NativeStackScreenProps<RootStackParamList, 'Game'>;
export type WinScreenProps = NativeStackScreenProps<RootStackParamList, 'Win'>;
export type GameResultScreenProps = NativeStackScreenProps<RootStackParamList, 'GameResult'>;

// Export hook for type-safe navigation
export type RootStackScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  T
>;

interface AppNavigatorProps {
  onReady?: () => void;
}

const AppNavigator: React.FC<AppNavigatorProps> = ({ onReady }) => {
  // Lock screen orientation to landscape
  React.useEffect(() => {
    const lockOrientation = async () => {
      try {
        await ScreenOrientation.lockAsync(
          ScreenOrientation.OrientationLock.LANDSCAPE_LEFT
        );
      } catch (error) {
        // Failed to lock orientation
      }
    };

    lockOrientation();

    return () => {
      const unlockOrientation = async () => {
        try {
          await ScreenOrientation.unlockAsync();
        } catch (error) {
          // Failed to unlock orientation
        }
      };
      unlockOrientation();
    };
  }, []);

  return (
    <NavigationContainer onReady={onReady}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animationEnabled: true,
          animationTypeForReplace: true,
          cardStyle: { backgroundColor: '#1a1a1a' },
        }}
        initialRouteName="Home"
      >
        {/* Main Home Screen */}
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{
            headerShown: false,
            animationEnabled: false,
          }}
        />

        {/* Tutorial (accessed from settings) */}
        <Stack.Screen
          name="Tutorial"
          component={TutorialScreen}
          options={{
            headerShown: false,
            animationEnabled: true,
            presentation: 'modal',
          }}
        />

        {/* Single Player Flow */}
        <Stack.Screen
          name="SinglePlayerMenu"
          component={SinglePlayerMenu}
          options={{
            headerShown: false,
            animationEnabled: true,
          }}
        />

        <Stack.Screen
          name="AIDifficultySelect"
          component={AIDifficultySelectScreen}
          options={{
            headerShown: false,
            animationEnabled: true,
          }}
        />

        <Stack.Screen
          name="CampaignLevels"
          component={CampaignLevelsScreen}
          options={{
            headerShown: false,
            animationEnabled: true,
          }}
        />

        <Stack.Screen
          name="TimeTrialSelect"
          component={TimeTrialSelectScreen}
          options={{
            headerShown: false,
            animationEnabled: true,
          }}
        />

        <Stack.Screen
          name="DailyChallenge"
          component={DailyChallengeScreen}
          options={{
            headerShown: false,
            animationEnabled: true,
          }}
        />

        {/* Multiplayer Setup */}
        <Stack.Screen
          name="Setup"
          component={SetupScreen}
          options={{
            headerShown: false,
            animationEnabled: true,
          }}
        />

        {/* Party Mode Flow */}
        <Stack.Screen
          name="PartyModeSelect"
          component={PartyModeSelectScreen}
          options={{
            headerShown: false,
            animationEnabled: true,
          }}
        />

        <Stack.Screen
          name="PartyHostLobby"
          component={PartyHostLobby}
          options={{
            headerShown: false,
            animationEnabled: true,
          }}
        />

        <Stack.Screen
          name="PartyClientJoin"
          component={PartyClientJoin}
          options={{
            headerShown: false,
            animationEnabled: true,
          }}
        />

        <Stack.Screen
          name="PartyClientWaiting"
          component={PartyClientWaiting}
          options={{
            headerShown: false,
            animationEnabled: true,
          }}
        />

        <Stack.Screen
          name="PartyHostGame"
          component={PartyHostGame}
          options={{
            headerShown: false,
            animationEnabled: true,
            animationTypeForReplace: false,
          }}
        />

        <Stack.Screen
          name="PartyClientGame"
          component={PartyClientGame}
          options={{
            headerShown: false,
            animationEnabled: true,
            animationTypeForReplace: false,
          }}
        />

        <Stack.Screen
          name="PartyResults"
          component={PartyResults}
          options={{
            headerShown: false,
            animationEnabled: true,
            presentation: 'card',
          }}
        />

        {/* Game Screen (handles all modes) */}
        <Stack.Screen
          name="Game"
          component={GameScreen}
          options={{
            headerShown: false,
            animationEnabled: true,
            animationTypeForReplace: false,
          }}
        />

        {/* Result Screens */}
        <Stack.Screen
          name="Win"
          component={WinScreen}
          options={{
            headerShown: false,
            animationEnabled: true,
            animationTypeForReplace: true,
          }}
        />

        <Stack.Screen
          name="GameResult"
          component={GameResultScreen}
          options={{
            headerShown: false,
            animationEnabled: true,
            presentation: 'card',
          }}
        />

        {/* Profile & Progression */}
        <Stack.Screen
          name="Profile"
          component={ProfileScreen}
          options={{
            headerShown: false,
            animationEnabled: true,
          }}
        />

        <Stack.Screen
          name="Stats"
          component={StatsScreen}
          options={{
            headerShown: false,
            animationEnabled: true,
          }}
        />

        <Stack.Screen
          name="Achievements"
          component={AchievementsScreen}
          options={{
            headerShown: false,
            animationEnabled: true,
          }}
        />

        {/* Utility Screens */}
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{
            headerShown: false,
            animationEnabled: true,
            presentation: 'modal',
          }}
        />

        <Stack.Screen
          name="Help"
          component={HelpScreen}
          options={{
            headerShown: false,
            animationEnabled: true,
            presentation: 'modal',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
