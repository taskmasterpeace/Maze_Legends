/**
 * PartyClientWaiting
 *
 * iPhone waiting room screen.
 * Shows player list, ready status, and waits for host to start.
 * Supports both portrait and landscape orientations.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { ResponsiveContainer, PlayerCard } from '../../components/party';
import { useResponsiveLayout } from '../../hooks/useResponsiveLayout';
import { COLORS, SPACING, RADIUS } from '../../utils/constants';
import { PartyPlayer } from '../../types/party.types';

type PartyClientWaitingProps = NativeStackScreenProps<
  RootStackParamList,
  'PartyClientWaiting'
>;

const PartyClientWaiting: React.FC<PartyClientWaitingProps> = ({
  navigation,
  route
}) => {
  const { roomCode, playerName, emoji } = route.params;
  const layout = useResponsiveLayout();
  const [players, setPlayers] = useState<PartyPlayer[]>([]);
  const [isReady, setIsReady] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'connecting' | 'error'>('connecting');
  const [localPlayerId] = useState('client-' + Date.now());

  useEffect(() => {
    // TODO: Connect to server
    // TODO: Listen for player join/leave events
    // TODO: Listen for ready status changes
    // TODO: Listen for game start event

    // Simulate connection
    setTimeout(() => {
      setConnectionStatus('connected');

      // Mock initial players
      const mockPlayers: PartyPlayer[] = [
        {
          id: 'host',
          name: 'Host',
          emoji: '👑',
          isReady: true,
          isHost: true,
          deviceType: 'ipad',
          color: COLORS.PRIMARY.ELECTRIC_BLUE,
          joinedAt: Date.now() - 5000,
        },
        {
          id: localPlayerId,
          name: playerName,
          emoji: emoji,
          isReady: false,
          isHost: false,
          deviceType: 'iphone',
          color: COLORS.PRIMARY.SKY_BLUE,
          joinedAt: Date.now(),
        },
      ];
      setPlayers(mockPlayers);
    }, 1000);

    return () => {
      // TODO: Disconnect from server
    };
  }, []);

  const toggleReady = () => {
    const newReadyState = !isReady;
    setIsReady(newReadyState);

    // TODO: Send ready status to server

    // Update local player
    setPlayers(prevPlayers =>
      prevPlayers.map(p =>
        p.id === localPlayerId ? { ...p, isReady: newReadyState } : p
      )
    );
  };

  const handleLeave = () => {
    Alert.alert(
      'Leave Party',
      'Are you sure you want to leave this party?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: () => {
            // TODO: Disconnect from server
            navigation.goBack();
          },
        },
      ]
    );
  };

  if (connectionStatus === 'connecting') {
    return (
      <ResponsiveContainer>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.PRIMARY.ELECTRIC_BLUE} />
          <Text style={styles.loadingText}>Connecting to party...</Text>
          <Text style={styles.loadingSubtext}>Room: {roomCode}</Text>
        </View>
      </ResponsiveContainer>
    );
  }

  if (connectionStatus === 'error') {
    return (
      <ResponsiveContainer>
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorTitle}>Connection Failed</Text>
          <Text style={styles.errorMessage}>
            Could not connect to the party room.
          </Text>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.errorButton}
          >
            <Text style={styles.errorButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </ResponsiveContainer>
    );
  }

  const readyCount = players.filter(p => p.isReady).length;

  return (
    <ResponsiveContainer>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          layout.isLandscape && styles.scrollContentLandscape,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.title}>Waiting Room</Text>
            <View style={styles.roomCodeBadge}>
              <Text style={styles.roomCodeLabel}>Room</Text>
              <Text style={styles.roomCodeText}>{roomCode}</Text>
            </View>
          </View>
        </View>

        {/* Status Message */}
        <View style={styles.statusContainer}>
          <Text style={styles.statusIcon}>⏳</Text>
          <Text style={styles.statusTitle}>Waiting for Host...</Text>
          <Text style={styles.statusSubtitle}>
            {readyCount}/{players.length} players ready
          </Text>
        </View>

        {/* Player List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Players ({players.length}/8)
          </Text>

          <View style={styles.playerList}>
            {players.map(player => (
              <PlayerCard
                key={player.id}
                player={player}
                showKickButton={false}
              />
            ))}
          </View>
        </View>

        {/* Ready Toggle */}
        <View style={styles.readySection}>
          <TouchableOpacity
            onPress={toggleReady}
            accessible={true}
            accessibilityLabel={isReady ? 'Mark as not ready' : 'Mark as ready'}
            accessibilityRole="button"
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={
                isReady
                  ? COLORS.GRADIENTS.BUTTON_SUCCESS
                  : COLORS.GRADIENTS.BUTTON_PRIMARY
              }
              style={styles.readyButton}
            >
              <Text style={styles.readyButtonIcon}>
                {isReady ? '✓' : '○'}
              </Text>
              <Text style={styles.readyButtonText}>
                {isReady ? 'Ready!' : 'Not Ready'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          {isReady && (
            <View style={styles.readyMessage}>
              <Text style={styles.readyMessageText}>
                Waiting for other players and host to start...
              </Text>
            </View>
          )}
        </View>

        {/* Leave Button */}
        <TouchableOpacity
          onPress={handleLeave}
          style={styles.leaveButton}
          accessible={true}
          accessibilityLabel="Leave party"
          accessibilityRole="button"
        >
          <Text style={styles.leaveButtonText}>Leave Party</Text>
        </TouchableOpacity>
      </ScrollView>
    </ResponsiveContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: SPACING.XXL,
  },
  scrollContentLandscape: {
    paddingBottom: SPACING.XL,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.TEXT.PRIMARY,
    marginTop: SPACING.LG,
  },
  loadingSubtext: {
    fontSize: 14,
    color: COLORS.TEXT.SECONDARY,
    marginTop: SPACING.SM,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.XL,
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: SPACING.LG,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.STATUS.DANGER,
    marginBottom: SPACING.MD,
  },
  errorMessage: {
    fontSize: 16,
    color: COLORS.TEXT.SECONDARY,
    textAlign: 'center',
    marginBottom: SPACING.XL,
  },
  errorButton: {
    backgroundColor: COLORS.PRIMARY.ELECTRIC_BLUE,
    paddingHorizontal: SPACING.XL,
    paddingVertical: SPACING.MD,
    borderRadius: RADIUS.LG,
  },
  errorButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
  },
  header: {
    marginBottom: SPACING.XL,
  },
  headerContent: {
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.PRIMARY.ELECTRIC_BLUE,
    marginBottom: SPACING.MD,
  },
  roomCodeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.SM,
    borderRadius: RADIUS.LG,
    borderWidth: 2,
    borderColor: COLORS.PRIMARY.SKY_BLUE,
  },
  roomCodeLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.TEXT.SECONDARY,
    marginRight: SPACING.SM,
    textTransform: 'uppercase',
  },
  roomCodeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.PRIMARY.SUNSHINE_YELLOW,
    letterSpacing: 2,
  },
  statusContainer: {
    alignItems: 'center',
    padding: SPACING.XL,
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    borderRadius: RADIUS.LG,
    marginBottom: SPACING.XL,
    borderWidth: 1,
    borderColor: COLORS.UI.BORDER_LIGHT,
  },
  statusIcon: {
    fontSize: 48,
    marginBottom: SPACING.MD,
  },
  statusTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
    marginBottom: SPACING.SM,
  },
  statusSubtitle: {
    fontSize: 16,
    color: COLORS.TEXT.SECONDARY,
  },
  section: {
    marginBottom: SPACING.XL,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.PRIMARY.SKY_BLUE,
    marginBottom: SPACING.MD,
  },
  playerList: {
    // Styles handled by PlayerCard
  },
  readySection: {
    marginBottom: SPACING.XL,
  },
  readyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.LG,
    borderRadius: RADIUS.LG,
  },
  readyButtonIcon: {
    fontSize: 28,
    marginRight: SPACING.MD,
    color: COLORS.TEXT.PRIMARY,
  },
  readyButtonText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
  },
  readyMessage: {
    marginTop: SPACING.MD,
    padding: SPACING.MD,
    backgroundColor: COLORS.STATUS.INFO + '20',
    borderRadius: RADIUS.MD,
    borderWidth: 1,
    borderColor: COLORS.STATUS.INFO,
  },
  readyMessageText: {
    fontSize: 14,
    color: COLORS.TEXT.PRIMARY,
    textAlign: 'center',
  },
  leaveButton: {
    padding: SPACING.LG,
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    borderRadius: RADIUS.LG,
    borderWidth: 2,
    borderColor: COLORS.STATUS.DANGER,
    alignItems: 'center',
  },
  leaveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.STATUS.DANGER,
  },
});

export default PartyClientWaiting;
