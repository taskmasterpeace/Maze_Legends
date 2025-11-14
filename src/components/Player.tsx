/**
 * Player Component
 *
 * Reusable player avatar component for rendering player indicators.
 * Can be used standalone or integrated into MazeView.
 */

import React from 'react';
import { Circle, Text as SvgText, G } from 'react-native-svg';

interface PlayerProps {
  x: number;
  y: number;
  radius: number;
  color: string;
  emoji: string;
  emojiSize?: number;
  opacity?: number;
}

/**
 * Player renders a circular avatar with an emoji in SVG.
 * Designed to be used within an SVG context.
 */
const Player: React.FC<PlayerProps> = React.memo(({
  x,
  y,
  radius,
  color,
  emoji,
  emojiSize,
  opacity = 0.8,
}) => {
  const fontSize = emojiSize || radius * 1.6;

  return (
    <G>
      {/* Player circle background */}
      <Circle
        cx={x}
        cy={y}
        r={radius}
        fill={color}
        opacity={opacity}
      />

      {/* Player emoji */}
      <SvgText
        x={x}
        y={y}
        fontSize={fontSize}
        textAnchor="middle"
        alignmentBaseline="central"
      >
        {emoji}
      </SvgText>
    </G>
  );
});

Player.displayName = 'Player';

export default Player;
