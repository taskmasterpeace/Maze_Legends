/**
 * MovementParticles Component
 *
 * Displays small particles trailing behind a moving player.
 * Particles appear only when the player is moving with sufficient velocity.
 */

import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface Particle {
  id: string;
  x: number;
  y: number;
  opacity: Animated.Value;
  createdAt: number;
}

interface MovementParticlesProps {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  color?: string;
  minVelocity?: number;
  particleCount?: number;
  fadeDuration?: number;
  particleRadius?: number;
}

/**
 * MovementParticles creates small fading dots behind the player
 * Only active when player velocity exceeds threshold
 */
const MovementParticles: React.FC<MovementParticlesProps> = ({
  x,
  y,
  velocityX,
  velocityY,
  color = '#4ECDC4',
  minVelocity = 0.5,
  particleCount = 5,
  fadeDuration = 300,
  particleRadius = 3,
}) => {
  const [particles, setParticles] = useState<Particle[]>([]);
  const lastParticleTime = useRef(0);

  // Calculate speed
  const speed = Math.sqrt(velocityX * velocityX + velocityY * velocityY);

  useEffect(() => {
    if (speed > minVelocity) {
      const now = Date.now();

      // Add new particle every 50ms
      if (now - lastParticleTime.current > 50) {
        lastParticleTime.current = now;

        const newParticle: Particle = {
          id: `${now}-${Math.random()}`,
          x,
          y,
          opacity: new Animated.Value(0.8),
          createdAt: now,
        };

        setParticles((prev) => {
          // Limit to particleCount
          const updated = [...prev, newParticle].slice(-particleCount);
          return updated;
        });

        // Fade out particle
        Animated.timing(newParticle.opacity, {
          toValue: 0,
          duration: fadeDuration,
          useNativeDriver: true,
        }).start();
      }
    }

    // Clean up old particles
    const now = Date.now();
    setParticles((prev) =>
      prev.filter((p) => now - p.createdAt < fadeDuration + 100)
    );
  }, [x, y, speed, minVelocity, particleCount, fadeDuration]);

  if (particles.length === 0) {
    return null;
  }

  return (
    <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
      {particles.map((particle) => (
        <AnimatedCircle
          key={particle.id}
          cx={particle.x}
          cy={particle.y}
          r={particleRadius}
          fill={color}
          opacity={particle.opacity}
        />
      ))}
    </Svg>
  );
};

export default MovementParticles;
