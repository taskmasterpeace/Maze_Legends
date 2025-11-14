/**
 * PartyResults
 *
 * Universal results screen for party mode.
 * Shows final rankings, stats, and next actions.
 * Works for both iPad (host) and iPhone (clients).
 */

import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { ResponsiveContainer } from '../../components/party';
import { useDeviceType } from '../../hooks/useDeviceType';
import { useResponsiveLayout } from '../../hooks/useResponsiveLayout';
import { COLORS, SPACING, RADIUS } from '../../utils/constants';
import { PartyGameResults, PartyPlayerState } from '../../types/party.types';
import Confetti from '../../components/Confetti';

type PartyResultsProps = NativeStackScreenProps<
  RootStackParamList,
  'PartyResults'
>;

interface PodiumPlaceProps {
  player: PartyPlayerState;
  place: 1 | 2 | 3;
}

const PodiumPlace: React.FC<PodiumPlaceProps> = ({ player, place }) => {
  const heights = { 1: 140, 2: 100, 3: 80 };
  const colors = {
    1: COLORS.PRIMARY.GOLDEN_TROPHY,
    2: '#C0C0C0',
    3: '#CD7F32',
  };
  const medals = { 1: '🥇', 2: '🥈', 3: '🥉' };

  return (
    <View style={[styles.podiumPlace, { height: heights[place] }]}>
      <View style={styles.podiumPlayer}>
        <Text style={styles.podiumMedal}>{medals[place]}</Text>
        <Text style={styles.podiumEmoji}>{player.emoji}</Text>
        <Text style={styles.podiumName} numberOfLines={1}>
          {player.name}
        </Text>
      </View>
      <View style={[styles.podiumBase, { backgroundColor: colors[place] }]}>
        <Text style={styles.podiumRank}>{place}</Text>
      </View>
    </View>
  );
};

const PartyResults: React.FC<PartyResultsProps> = ({ navigation, route }) => {
  const { results, isHost, localPlayerId } = route.params;
  const { isIPad } = useDeviceType();
  const layout = useResponsiveLayout();
  const [showConfetti, setShowConfetti] = React.useState(false);

  useEffect(() => {
    // Check if local player won
    if (results.rankings[0]?.id === localPlayerId) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 5000);
    }
  }, []);

  const formatTime = (ms?: number): string => {
    if (!ms) return '--:--';
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePlayAgain = () => {
    // TODO: Reset game state and return to lobby
    navigation.navigate('PartyHostLobby');
  };

  const handleNewParty = () => {
    navigation.navigate('PartyModeSelect');
  };

  const handleLeave = () => {
    navigation.navigate('Home');
  };

  const topThree = results.rankings.slice(0, 3);
  const restOfPlayers = results.rankings.slice(3);
  const localPlayer = results.rankings.find(p => p.id === localPlayerId);

  return (
    <ResponsiveContainer>
      {showConfetti && <Confetti />}

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          layout.isLandscape && styles.scrollContentLandscape,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Race Complete!</Text>
          <Text style={styles.subtitle}>
            Room: {results.roomCode}
          </Text>
        </View>

        {/* Winner Celebration */}
        {localPlayer?.rank === 1 && (
          <View style={styles.winnerBanner}>
            <Text style={styles.winnerText}>🎉 You Won! 🎉</Text>
          </View>
        )}

        {/* Podium (Top 3) */}
        {topThree.length >= 3 && (
          <View style={styles.podium}>
            <PodiumPlace player={topThree[1]} place={2} />
            <PodiumPlace player={topThree[0]} place={1} />
            <PodiumPlace player={topThree[2]} place={3} />
          </View>
        )}

        {/* Full Rankings */}
        <View style={styles.rankingsSection}>
          <Text style={styles.sectionTitle}>Final Rankings</Text>

          {results.rankings.map((player, index) => {
            const isLocal = player.id === localPlayerId;
            const rank = index + 1;

            return (
              <LinearGradient
                key={player.id}
                colors={
                  isLocal
                    ? [COLORS.PRIMARY.ELECTRIC_BLUE + '40', COLORS.PRIMARY.SKY_BLUE + '20']
                    : ['transparent', 'transparent']
                }
                style={[styles.rankingItem, isLocal && styles.localPlayerItem]}
              >
                <View style={styles.rankBadge}>
                  <Text style={styles.rankNumber}>{rank}</Text>
                </View>

                <Text style={styles.playerEmoji}>{player.emoji}</Text>

                <View style={styles.playerInfo}>
                  <Text style={[styles.playerName, isLocal && styles.localPlayerName]}>
                    {player.name}
                    {isLocal && ' (You)'}
                  </Text>
                  <Text style={styles.playerStats}>
                    {formatTime(player.finishTime)} • {Math.round(player.progress)}%
                  </Text>
                </View>

                {rank <= 3 && (
                  <Text style={styles.medalIcon}>
                    {rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉'}
                  </Text>
                )}
              </LinearGradient>
            );
          })}
        </View>

        {/* Game Stats */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Game Stats</Text>

          <View style={styles.statGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{results.rankings.length}</Text>
              <Text style={styles.statLabel}>Players</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                {formatTime(results.duration)}
              </Text>
              <Text style={styles.statLabel}>Duration</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                {results.settings.mazeSize}×{results.settings.mazeSize}
              </Text>
              <Text style={styles.statLabel}>Maze Size</Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          {isHost && isIPad ? (
            <>
              <TouchableOpacity
                onPress={handlePlayAgain}
                accessible={true}
                accessibilityLabel="Play again"
                accessibilityRole="button"
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={COLORS.GRADIENTS.BUTTON_SUCCESS}
                  style={styles.actionButton}
                >
                  <Text style={styles.actionButtonText}>Play Again</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleNewParty}
                style={styles.secondaryButton}
                accessible={true}
                accessibilityLabel="New party"
                accessibilityRole="button"
              >
                <Text style={styles.secondaryButtonText}>New Party</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              onPress={handleLeave}
              accessible={true}
              accessibilityLabel="Leave party"
              accessibilityRole="button"
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={COLORS.GRADIENTS.BUTTON_PRIMARY}
                style={styles.actionButton}
              >
                <Text style={styles.actionButtonText}>Leave Party</Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
        </View>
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
  header: {
    alignItems: 'center',
    marginBottom: SPACING.XL,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.PRIMARY.ELECTRIC_BLUE,
    marginBottom: SPACING.SM,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.TEXT.SECONDARY,
  },
  winnerBanner: {
    backgroundColor: COLORS.PRIMARY.GOLDEN_TROPHY + '40',
    padding: SPACING.LG,
    borderRadius: RADIUS.LG,
    marginBottom: SPACING.XL,
    borderWidth: 2,
    borderColor: COLORS.PRIMARY.GOLDEN_TROPHY,
  },
  winnerText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
    textAlign: 'center',
  },
  podium: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    marginBottom: SPACING.XXL,
    gap: SPACING.MD,
  },
  podiumPlace: {
    width: 100,
    alignItems: 'center',
  },
  podiumPlayer: {
    alignItems: 'center',
    marginBottom: SPACING.SM,
  },
  podiumMedal: {
    fontSize: 36,
    marginBottom: SPACING.SM,
  },
  podiumEmoji: {
    fontSize: 32,
    marginBottom: SPACING.XS,
  },
  podiumName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.TEXT.PRIMARY,
    textAlign: 'center',
  },
  podiumBase: {
    width: '100%',
    borderTopLeftRadius: RADIUS.MD,
    borderTopRightRadius: RADIUS.MD,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: SPACING.SM,
  },
  podiumRank: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
  },
  rankingsSection: {
    marginBottom: SPACING.XL,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.PRIMARY.SKY_BLUE,
    marginBottom: SPACING.MD,
  },
  rankingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.MD,
    borderRadius: RADIUS.MD,
    marginBottom: SPACING.SM,
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
  },
  localPlayerItem: {
    borderWidth: 2,
    borderColor: COLORS.PRIMARY.ELECTRIC_BLUE,
  },
  rankBadge: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.ROUND,
    backgroundColor: COLORS.UI.BORDER_LIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.MD,
  },
  rankNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
  },
  playerEmoji: {
    fontSize: 32,
    marginRight: SPACING.MD,
  },
  playerInfo: {
    flex: 1,
  },
  playerName: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.TEXT.PRIMARY,
    marginBottom: SPACING.XXS,
  },
  localPlayerName: {
    color: COLORS.PRIMARY.SKY_BLUE,
  },
  playerStats: {
    fontSize: 13,
    color: COLORS.TEXT.SECONDARY,
  },
  medalIcon: {
    fontSize: 28,
  },
  statsSection: {
    marginBottom: SPACING.XL,
  },
  statGrid: {
    flexDirection: 'row',
    gap: SPACING.MD,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    padding: SPACING.LG,
    borderRadius: RADIUS.LG,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.UI.BORDER_LIGHT,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.PRIMARY.SUNSHINE_YELLOW,
    marginBottom: SPACING.XS,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.TEXT.SECONDARY,
    textTransform: 'uppercase',
  },
  actions: {
    gap: SPACING.MD,
  },
  actionButton: {
    padding: SPACING.LG,
    borderRadius: RADIUS.LG,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
  },
  secondaryButton: {
    padding: SPACING.LG,
    borderRadius: RADIUS.LG,
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    borderWidth: 2,
    borderColor: COLORS.UI.BORDER_LIGHT,
  },
  secondaryButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
  },
});

export default PartyResults;
