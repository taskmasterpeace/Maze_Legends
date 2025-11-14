/**
 * Creature Renderer Component
 * Main component that renders all creatures with appropriate sprites
 */

import React from 'react';
import { View } from 'react-native';
import { Creature, Chaser, FogDemon, Blocker, Flasher } from '../../entities/Creature';
import { CreatureType } from '../../types';
import { ChaserSprite } from './ChaserSprite';
import { FogDemonSprite } from './FogDemonSprite';
import { BlockerSprite } from './BlockerSprite';
import { FlasherSprite } from './FlasherSprite';

interface CreatureRendererProps {
  creatures: Creature[];
  scale?: number;
  currentTime: number;
}

export const CreatureRenderer: React.FC<CreatureRendererProps> = ({
  creatures,
  scale = 1,
  currentTime,
}) => {
  return (
    <View
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
      }}
    >
      {creatures.map((creature) => {
        switch (creature.type) {
          case CreatureType.CHASER:
            return (
              <ChaserSprite
                key={creature.id}
                creature={creature as Chaser}
                scale={scale}
              />
            );

          case CreatureType.FOG_DEMON:
            return (
              <FogDemonSprite
                key={creature.id}
                creature={creature as FogDemon}
                scale={scale}
              />
            );

          case CreatureType.BLOCKER:
            return (
              <BlockerSprite
                key={creature.id}
                creature={creature as Blocker}
                scale={scale}
                currentTime={currentTime}
              />
            );

          case CreatureType.FLASHER:
            return (
              <FlasherSprite
                key={creature.id}
                creature={creature as Flasher}
                scale={scale}
                currentTime={currentTime}
              />
            );

          default:
            return null;
        }
      })}
    </View>
  );
};
