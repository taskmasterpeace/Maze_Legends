/**
 * PartyHostLobby
 *
 * iPad-only host lobby screen.
 * Displays room code, QR code, player list, and game settings.
 * Host can configure game and start when all players are ready.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { RoomCodeDisplay, PlayerCard, ResponsiveContainer } from '../../components/party';
import { COLORS, SPACING, RADIUS } from '../../utils/constants';
import { PartyPlayer, PartyGameSettings } from '../../types/party.types';
import { Difficulty } from '../../types/game.types';

type PartyHostLobbyProps = NativeStackScreenProps<
  RootStackParamList,
  'PartyHostLobby'
>;

const PartyHostLobby: React.FC<PartyHostLobbyProps> = ({ navigation }) => {
  const [roomCode, setRoomCode] = useState<string>('');
  const [players, setPlayers] = useState<PartyPlayer[]>([]);
  const [settings, setSettings] = useState<PartyGameSettings>({
    mazeSize: 15,
    difficulty: Difficulty.Medium,
    adventureMode: false,
    enableCreatures: true,
    enableItems: true,
  });

  useEffect(() => {
    // Initialize room and generate code
    initializeRoom();

    // TODO: Set up WebSocket/networking server
    // Listen for player join/leave events
    // Handle player ready state changes

    return () => {
      // Clean up server when leaving
    };
  }, []);

  const initializeRoom = () => {
    // Generate random 6-digit room code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setRoomCode(code);

    // Add host as first player
    const hostPlayer: PartyPlayer = {
      id: 'host',
      name: 'Host',
      emoji: '👑',
      isReady: true,
      isHost: true,
      deviceType: 'ipad',
      color: COLORS.PRIMARY.ELECTRIC_BLUE,
      joinedAt: Date.now(),
    };
    setPlayers([hostPlayer]);
  };

  const handleKickPlayer = (playerId: string) => {
    Alert.alert(
      'Kick Player',
      'Are you sure you want to remove this player?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Kick',
          style: 'destructive',
          onPress: () => {
            // TODO: Send kick event to server
            setPlayers(players.filter(p => p.id !== playerId));
          },
        },
      ]
    );
  };

  const handleStartGame = () => {
    const readyPlayers = players.filter(p => p.isReady);
    const totalPlayers = players.length;

    if (totalPlayers < 2) {
      Alert.alert('Not Enough Players', 'You need at least 2 players to start.');
      return;
    }

    if (readyPlayers.length !== totalPlayers) {
      Alert.alert(
        'Players Not Ready',
        `${totalPlayers - readyPlayers.length} player(s) are not ready yet.`
      );
      return;
    }

    // Navigate to game screen
    navigation.navigate('PartyHostGame', {
      roomCode,
      settings,
    });
  };

  const handleBack = () => {
    Alert.alert(
      'Close Party',
      'Are you sure you want to close this party? All players will be disconnected.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Close',
          style: 'destructive',
          onPress: () => {
            // TODO: Close server and disconnect all players
            navigation.goBack();
          },
        },
      ]
    );
  };

  const readyCount = players.filter(p => p.isReady).length;
  const canStart = players.length >= 2 && readyCount === players.length;

  return (
    <ResponsiveContainer>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={handleBack}
            style={styles.backButton}
            accessible={true}
            accessibilityLabel="Close party"
            accessibilityRole="button"
          >
            <Text style={styles.backIcon}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Host Lobby</Text>
          <View style={styles.backButton} />
        </View>

        {/* Room Code Display */}
        <RoomCodeDisplay code={roomCode} showQR={true} />

        {/* Player List */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Players ({players.length}/8)
            </Text>
            <View style={styles.readyIndicator}>
              <Text style={styles.readyText}>
                {readyCount}/{players.length} ready
              </Text>
            </View>
          </View>

          <View style={styles.playerList}>
            {players.map(player => (
              <PlayerCard
                key={player.id}
                player={player}
                showKickButton={!player.isHost}
                onKick={handleKickPlayer}
              />
            ))}
          </View>

          {players.length < 8 && (
            <View style={styles.waitingMessage}>
              <Text style={styles.waitingText}>
                Waiting for players to join...
              </Text>
            </View>
          )}
        </View>

        {/* Game Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Game Settings</Text>

          {/* Maze Size */}
          <View style={styles.setting}>
            <Text style={styles.settingLabel}>Maze Size</Text>
            <View style={styles.segmentedControl}>
              {[10, 15, 20, 25].map(size => (
                <TouchableOpacity
                  key={size}
                  style={[
                    styles.segment,
                    settings.mazeSize === size && styles.segmentActive,
                  ]}
                  onPress={() => setSettings({ ...settings, mazeSize: size })}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      settings.mazeSize === size && styles.segmentTextActive,
                    ]}
                  >
                    {size}×{size}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Difficulty */}
          <View style={styles.setting}>
            <Text style={styles.settingLabel}>Difficulty</Text>
            <View style={styles.segmentedControl}>
              {[Difficulty.Easy, Difficulty.Medium, Difficulty.Hard].map(diff => (
                <TouchableOpacity
                  key={diff}
                  style={[
                    styles.segment,
                    settings.difficulty === diff && styles.segmentActive,
                  ]}
                  onPress={() => setSettings({ ...settings, difficulty: diff })}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      settings.difficulty === diff && styles.segmentTextActive,
                    ]}
                  >
                    {diff.charAt(0).toUpperCase() + diff.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Adventure Mode */}
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Adventure Mode</Text>
              <Text style={styles.settingDescription}>
                Creatures and obstacles
              </Text>
            </View>
            <Switch
              value={settings.adventureMode}
              onValueChange={value =>
                setSettings({ ...settings, adventureMode: value })
              }
              trackColor={{
                false: COLORS.UI.BORDER_LIGHT,
                true: COLORS.PRIMARY.SKY_BLUE,
              }}
              thumbColor={COLORS.TEXT.PRIMARY}
            />
          </View>

          {/* Enable Creatures */}
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Creatures</Text>
              <Text style={styles.settingDescription}>
                Maze enemies and hazards
              </Text>
            </View>
            <Switch
              value={settings.enableCreatures}
              onValueChange={value =>
                setSettings({ ...settings, enableCreatures: value })
              }
              trackColor={{
                false: COLORS.UI.BORDER_LIGHT,
                true: COLORS.PRIMARY.SKY_BLUE,
              }}
              thumbColor={COLORS.TEXT.PRIMARY}
            />
          </View>

          {/* Enable Items */}
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Power-Ups</Text>
              <Text style={styles.settingDescription}>
                Collectible items and boosts
              </Text>
            </View>
            <Switch
              value={settings.enableItems}
              onValueChange={value =>
                setSettings({ ...settings, enableItems: value })
              }
              trackColor={{
                false: COLORS.UI.BORDER_LIGHT,
                true: COLORS.PRIMARY.SKY_BLUE,
              }}
              thumbColor={COLORS.TEXT.PRIMARY}
            />
          </View>
        </View>

        {/* Start Button */}
        <TouchableOpacity
          onPress={handleStartGame}
          disabled={!canStart}
          accessible={true}
          accessibilityLabel="Start game"
          accessibilityRole="button"
          accessibilityState={{ disabled: !canStart }}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={
              canStart
                ? COLORS.GRADIENTS.BUTTON_SUCCESS
                : [COLORS.UI.BORDER_LIGHT, COLORS.UI.BORDER_DARK]
            }
            style={[styles.startButton, !canStart && styles.startButtonDisabled]}
          >
            <Text style={styles.startButtonText}>
              {canStart
                ? `Start Game (${readyCount}/${players.length} ready)`
                : players.length < 2
                ? 'Waiting for players...'
                : 'Waiting for all players to be ready...'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </ResponsiveContainer>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.XL,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 28,
    color: COLORS.STATUS.DANGER,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.PRIMARY.ELECTRIC_BLUE,
  },
  section: {
    marginTop: SPACING.XL,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.MD,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.PRIMARY.SKY_BLUE,
  },
  readyIndicator: {
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    borderRadius: RADIUS.MD,
  },
  readyText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.PRIMARY.SUNSHINE_YELLOW,
  },
  playerList: {
    marginBottom: SPACING.MD,
  },
  waitingMessage: {
    padding: SPACING.LG,
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    borderRadius: RADIUS.MD,
    borderWidth: 1,
    borderColor: COLORS.UI.BORDER_LIGHT,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  waitingText: {
    fontSize: 14,
    color: COLORS.TEXT.SECONDARY,
    fontStyle: 'italic',
  },
  setting: {
    marginBottom: SPACING.LG,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.MD,
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    borderRadius: RADIUS.MD,
    marginBottom: SPACING.MD,
  },
  settingInfo: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.TEXT.PRIMARY,
    marginBottom: SPACING.XXS,
  },
  settingDescription: {
    fontSize: 13,
    color: COLORS.TEXT.SECONDARY,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    borderRadius: RADIUS.MD,
    padding: 4,
    marginTop: SPACING.SM,
  },
  segment: {
    flex: 1,
    paddingVertical: SPACING.SM,
    paddingHorizontal: SPACING.MD,
    borderRadius: RADIUS.SM,
    alignItems: 'center',
  },
  segmentActive: {
    backgroundColor: COLORS.PRIMARY.ELECTRIC_BLUE,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.TEXT.SECONDARY,
  },
  segmentTextActive: {
    color: COLORS.TEXT.PRIMARY,
    fontWeight: 'bold',
  },
  startButton: {
    padding: SPACING.LG,
    borderRadius: RADIUS.LG,
    alignItems: 'center',
    marginTop: SPACING.XL,
    marginBottom: SPACING.XL,
  },
  startButtonDisabled: {
    opacity: 0.5,
  },
  startButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
  },
});

export default PartyHostLobby;
