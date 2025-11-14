/**
 * PlayerCard Component
 *
 * Displays a player in the party lobby with ready status.
 * Shows kick option for host (if applicable).
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS } from '../../utils/constants';
import { PartyPlayer } from '../../types/party.types';

interface PlayerCardProps {
  player: PartyPlayer;
  showKickButton?: boolean;
  onKick?: (playerId: string) => void;
}

const PlayerCard: React.FC<PlayerCardProps> = ({
  player,
  showKickButton = false,
  onKick
}) => {
  const handleKick = () => {
    if (onKick) {
      onKick(player.id);
    }
  };

  return (
    <LinearGradient
      colors={
        player.isReady
          ? [COLORS.STATUS.SUCCESS + '40', COLORS.STATUS.SUCCESS + '20']
          : [COLORS.BACKGROUNDS.MEDIUM, COLORS.BACKGROUNDS.DARK]
      }
      style={styles.container}
    >
      {/* Player Info */}
      <View style={styles.playerInfo}>
        <Text style={styles.emoji}>{player.emoji}</Text>
        <View style={styles.textContainer}>
          <View style={styles.nameRow}>
            <Text
              style={styles.name}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {player.name}
            </Text>
            {player.isHost && (
              <View style={styles.hostBadge}>
                <Text style={styles.hostText}>HOST</Text>
              </View>
            )}
          </View>
          <Text style={styles.deviceType}>
            {player.deviceType === 'ipad' ? '📱 iPad' : '📱 iPhone'}
          </Text>
        </View>
      </View>

      {/* Ready Status */}
      <View style={styles.statusContainer}>
        {player.isReady ? (
          <View style={styles.readyBadge}>
            <Text style={styles.readyText}>✓ Ready</Text>
          </View>
        ) : (
          <View style={styles.notReadyBadge}>
            <Text style={styles.notReadyText}>Waiting...</Text>
          </View>
        )}
      </View>

      {/* Kick Button (for host) */}
      {showKickButton && !player.isHost && (
        <TouchableOpacity
          style={styles.kickButton}
          onPress={handleKick}
          accessible={true}
          accessibilityLabel={`Kick ${player.name}`}
          accessibilityRole="button"
          accessibilityHint="Remove this player from the party"
        >
          <Text style={styles.kickIcon}>✕</Text>
        </TouchableOpacity>
      )}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.MD,
    borderRadius: RADIUS.MD,
    marginBottom: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.UI.BORDER_LIGHT,
  },
  playerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 40,
    marginRight: SPACING.MD,
  },
  textContainer: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.XXS,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.TEXT.PRIMARY,
    marginRight: SPACING.SM,
  },
  hostBadge: {
    backgroundColor: COLORS.PRIMARY.ELECTRIC_BLUE,
    paddingHorizontal: SPACING.SM,
    paddingVertical: 2,
    borderRadius: RADIUS.SM,
  },
  hostText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
    letterSpacing: 0.5,
  },
  deviceType: {
    fontSize: 12,
    color: COLORS.TEXT.SECONDARY,
  },
  statusContainer: {
    marginLeft: SPACING.MD,
  },
  readyBadge: {
    backgroundColor: COLORS.STATUS.SUCCESS,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    borderRadius: RADIUS.MD,
  },
  readyText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
  },
  notReadyBadge: {
    backgroundColor: COLORS.UI.BORDER_LIGHT,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    borderRadius: RADIUS.MD,
  },
  notReadyText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.TEXT.SECONDARY,
  },
  kickButton: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.ROUND,
    backgroundColor: COLORS.STATUS.DANGER,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: SPACING.MD,
  },
  kickIcon: {
    fontSize: 18,
    color: COLORS.TEXT.PRIMARY,
    fontWeight: 'bold',
  },
});

export default PlayerCard;
