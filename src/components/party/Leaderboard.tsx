/**
 * Leaderboard Component
 *
 * Real-time leaderboard for party mode game.
 * Shows player rankings based on progress or finish time.
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS } from '../../utils/constants';
import { PartyPlayerState } from '../../types/party.types';

interface LeaderboardProps {
  players: PartyPlayerState[];
  localPlayerId?: string;
  compact?: boolean;
}

const Leaderboard: React.FC<LeaderboardProps> = ({
  players,
  localPlayerId,
  compact = false
}) => {
  // Sort players by progress (desc) or finish time (asc)
  const sortedPlayers = [...players].sort((a, b) => {
    if (a.hasFinished && b.hasFinished) {
      return (a.finishTime || 0) - (b.finishTime || 0);
    }
    if (a.hasFinished) return -1;
    if (b.hasFinished) return 1;
    return b.progress - a.progress;
  });

  const getRankColor = (rank: number): string => {
    switch (rank) {
      case 1:
        return COLORS.PRIMARY.GOLDEN_TROPHY;
      case 2:
        return '#C0C0C0'; // Silver
      case 3:
        return '#CD7F32'; // Bronze
      default:
        return COLORS.TEXT.SECONDARY;
    }
  };

  const getRankEmoji = (rank: number): string => {
    switch (rank) {
      case 1:
        return '🥇';
      case 2:
        return '🥈';
      case 3:
        return '🥉';
      default:
        return `${rank}`;
    }
  };

  const formatTime = (milliseconds?: number): string => {
    if (!milliseconds) return '--:--';
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={[styles.container, compact && styles.compactContainer]}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {sortedPlayers.map((player, index) => {
          const rank = index + 1;
          const isLocalPlayer = player.id === localPlayerId;

          return (
            <LinearGradient
              key={player.id}
              colors={
                isLocalPlayer
                  ? [COLORS.PRIMARY.ELECTRIC_BLUE + '40', COLORS.PRIMARY.SKY_BLUE + '20']
                  : ['transparent', 'transparent']
              }
              style={[
                styles.item,
                compact && styles.compactItem,
                isLocalPlayer && styles.localPlayerItem
              ]}
            >
              {/* Rank */}
              <View style={styles.rankContainer}>
                <Text style={[styles.rank, { color: getRankColor(rank) }]}>
                  {getRankEmoji(rank)}
                </Text>
              </View>

              {/* Player Info */}
              <View style={styles.playerInfo}>
                <Text style={styles.emoji}>{player.emoji}</Text>
                <View style={styles.textContainer}>
                  <Text
                    style={[
                      styles.name,
                      isLocalPlayer && styles.localPlayerName
                    ]}
                    numberOfLines={1}
                  >
                    {player.name}
                    {isLocalPlayer && ' (You)'}
                  </Text>
                  {!compact && player.hasFinished && (
                    <Text style={styles.finishTime}>
                      Finished: {formatTime(player.finishTime)}
                    </Text>
                  )}
                </View>
              </View>

              {/* Progress */}
              <View style={styles.progressContainer}>
                {player.hasFinished ? (
                  <Text style={styles.finishedText}>✓ Done</Text>
                ) : (
                  <>
                    <Text style={styles.progressText}>
                      {Math.round(player.progress)}%
                    </Text>
                    {!compact && (
                      <View style={styles.progressBar}>
                        <View
                          style={[
                            styles.progressFill,
                            { width: `${player.progress}%` }
                          ]}
                        />
                      </View>
                    )}
                  </>
                )}
              </View>
            </LinearGradient>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.BACKGROUNDS.DARK + 'E6',
    borderRadius: RADIUS.LG,
    padding: SPACING.MD,
    maxHeight: 400,
  },
  compactContainer: {
    maxHeight: 200,
  },
  scrollView: {
    flex: 1,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.MD,
    paddingHorizontal: SPACING.SM,
    borderRadius: RADIUS.MD,
    marginBottom: SPACING.SM,
  },
  compactItem: {
    paddingVertical: SPACING.SM,
  },
  localPlayerItem: {
    borderWidth: 2,
    borderColor: COLORS.PRIMARY.ELECTRIC_BLUE,
  },
  rankContainer: {
    width: 40,
    alignItems: 'center',
  },
  rank: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  playerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: SPACING.SM,
  },
  emoji: {
    fontSize: 28,
    marginRight: SPACING.SM,
  },
  textContainer: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.TEXT.PRIMARY,
  },
  localPlayerName: {
    color: COLORS.PRIMARY.SKY_BLUE,
    fontWeight: '700',
  },
  finishTime: {
    fontSize: 12,
    color: COLORS.TEXT.SECONDARY,
    marginTop: 2,
  },
  progressContainer: {
    alignItems: 'flex-end',
    minWidth: 80,
  },
  progressText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.PRIMARY.SUNSHINE_YELLOW,
  },
  progressBar: {
    width: 60,
    height: 6,
    backgroundColor: COLORS.UI.BORDER_LIGHT,
    borderRadius: RADIUS.SM,
    marginTop: SPACING.XXS,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.PRIMARY.SUNSHINE_YELLOW,
    borderRadius: RADIUS.SM,
  },
  finishedText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.STATUS.SUCCESS,
  },
});

export default Leaderboard;
