/**
 * Key Counter HUD Component
 *
 * Displays player's key collection progress:
 * - Key icon (🔑)
 * - Count (e.g., "× 2/5")
 * - Player color
 * - Positioned at top corners (P1 left, P2 right)
 *
 * Performance: Minimal re-renders with React.memo
 *
 * @module KeyCounterHUD
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { PlayerInventory } from '../../types';
import { COLORS, SPACING } from '../../../utils/constants';

interface KeyCounterHUDProps {
  playerId: 1 | 2;
  inventory: PlayerInventory;
  totalKeys: number;
}

export const KeyCounterHUD: React.FC<KeyCounterHUDProps> = React.memo(
  ({ playerId, inventory, totalKeys }) => {
    const totalCollected =
      inventory.keys.standard + inventory.keys.sequenceA + inventory.keys.sequenceB;

    const playerColor =
      playerId === 1 ? COLORS.PLAYERS.PLAYER_1 : COLORS.PLAYERS.PLAYER_2;

    const positionStyle = playerId === 1 ? { left: SPACING.MD } : { right: SPACING.MD };

    return (
      <View style={[styles.container, positionStyle]}>
        {/* Key icon */}
        <Text style={styles.icon}>🔑</Text>

        {/* Count */}
        <Text style={[styles.count, { color: playerColor }]}>
          × {totalCollected}/{totalKeys}
        </Text>

        {/* Gates unlocked indicator (if any) */}
        {inventory.gatesUnlocked.length > 0 && (
          <View style={styles.gatesUnlockedContainer}>
            <Text style={styles.gatesUnlockedText}>🔓 {inventory.gatesUnlocked.length}</Text>
          </View>
        )}
      </View>
    );
  }
);

KeyCounterHUD.displayName = 'KeyCounterHUD';

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: SPACING.MD,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  icon: {
    fontSize: 20,
  },
  count: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  gatesUnlockedContainer: {
    marginLeft: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: 'rgba(76, 175, 80, 0.3)',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.5)',
  },
  gatesUnlockedText: {
    fontSize: 12,
    color: '#4ADE80',
    fontWeight: 'bold',
  },
});
