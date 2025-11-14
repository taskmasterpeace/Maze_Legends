/**
 * Trail Preview Component
 *
 * Displays a preview and selection for player trails.
 */

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import type { Trail } from '../game/progression/Unlockables';

interface TrailPreviewProps {
  trails: Trail[];
  selectedTrail: string;
  onSelect: (trailId: string) => void;
}

export const TrailPreview: React.FC<TrailPreviewProps> = ({
  trails,
  selectedTrail,
  onSelect,
}) => {
  const renderTrail = (trail: Trail) => {
    const isSelected = trail.id === selectedTrail;
    const isLocked = !trail.unlocked;

    return (
      <TouchableOpacity
        key={trail.id}
        style={[
          styles.trailCard,
          isSelected && styles.trailCardSelected,
          isLocked && styles.trailCardLocked,
        ]}
        onPress={() => !isLocked && onSelect(trail.id)}
        activeOpacity={isLocked ? 1 : 0.7}
        disabled={isLocked}
      >
        <View style={styles.trailHeader}>
          <Text style={styles.trailIcon}>{getTrailIcon(trail.id)}</Text>
          {isLocked && <Text style={styles.lockIcon}>🔒</Text>}
        </View>
        <Text style={[styles.trailName, isLocked && styles.lockedText]}>
          {trail.name}
        </Text>
        <Text style={[styles.trailDescription, isLocked && styles.lockedText]}>
          {trail.description}
        </Text>
        {isLocked && (
          <Text style={styles.levelRequirement}>Level {trail.level}</Text>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {trails.map(renderTrail)}
    </ScrollView>
  );
};

/**
 * Get visual icon for trail type
 */
function getTrailIcon(trailId: string): string {
  switch (trailId) {
    case 'none':
      return '⚪';
    case 'sparkle':
      return '✨';
    case 'fire':
      return '🔥';
    case 'rainbow':
      return '🌈';
    case 'lightning':
      return '⚡';
    case 'galaxy':
      return '🌌';
    case 'hearts':
      return '💖';
    case 'bubbles':
      return '🫧';
    default:
      return '⭐';
  }
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  trailCard: {
    width: 160,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 6,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  trailCardSelected: {
    borderColor: '#4A90E2',
    borderWidth: 3,
    backgroundColor: '#E3F2FD',
  },
  trailCardLocked: {
    opacity: 0.6,
    backgroundColor: '#F5F5F5',
  },
  trailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  trailIcon: {
    fontSize: 36,
  },
  lockIcon: {
    fontSize: 20,
  },
  trailName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  trailDescription: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
  },
  lockedText: {
    color: '#999',
  },
  levelRequirement: {
    fontSize: 11,
    color: '#FF6B6B',
    fontWeight: 'bold',
    marginTop: 8,
  },
});
