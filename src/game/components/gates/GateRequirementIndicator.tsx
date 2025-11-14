/**
 * Gate Requirement Indicator Component
 *
 * Displays tooltip when player approaches locked gate:
 * - "Need Key" message
 * - Number of keys required
 * - Positioned above gate
 * - Only shown when player is close
 *
 * Performance: Minimal re-renders with React.memo
 *
 * @module GateRequirementIndicator
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Gate, GateType, DoubleLockGate, SequenceGate } from '../../entities/Gate';
import { Position } from '../../types';
import { KEYGATE } from '../../../utils/constants';

interface GateRequirementIndicatorProps {
  gate: Gate;
  playerPosition: Position;
}

export const GateRequirementIndicator: React.FC<GateRequirementIndicatorProps> = React.memo(
  ({ gate, playerPosition }) => {
    // Calculate distance
    const distance = Math.sqrt(
      Math.pow(gate.worldPosition.x - playerPosition.x, 2) +
        Math.pow(gate.worldPosition.y - playerPosition.y, 2)
    );

    // Only show when player is near and gate is locked
    if (distance > KEYGATE.GATE_REQUIREMENT_DISPLAY_DISTANCE || !gate.locked) {
      return null;
    }

    // Get requirement message
    const message = getRequirementMessage(gate);

    return (
      <View
        style={[
          styles.container,
          {
            left: gate.worldPosition.x - 40,
            top: gate.worldPosition.y - 50,
          },
        ]}
      >
        <Text style={styles.message}>{message}</Text>
      </View>
    );
  }
);

GateRequirementIndicator.displayName = 'GateRequirementIndicator';

/**
 * Get requirement message based on gate type
 */
function getRequirementMessage(gate: Gate): string {
  switch (gate.type) {
    case GateType.SIMPLE:
      return 'Need 🔑 × 1';

    case GateType.DOUBLE_LOCK:
      const doubleLockGate = gate as DoubleLockGate;
      const remaining = doubleLockGate.data.locksRemaining;
      return `Need 🔑 × ${remaining}`;

    case GateType.SEQUENCE:
      const sequenceGate = gate as SequenceGate;
      const state = sequenceGate.getSequenceState();

      if (state.failed) {
        return '❌ Wrong order!';
      }

      if (state.current.length === 0) {
        return 'Need 🔑 A first';
      } else if (state.current.length === 1) {
        return 'Need 🔑 B next';
      } else {
        return 'Unlocking...';
      }

    default:
      return 'Need key';
  }
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  message: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
