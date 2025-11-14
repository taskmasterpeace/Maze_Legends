/**
 * LoadingScreen Component
 *
 * Full-screen loading indicator with animated spinner and messages.
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING } from '../utils/constants';

interface LoadingScreenProps {
  message?: string;
  submessage?: string;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({
  message = 'Loading...',
  submessage,
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }),
    ]).start();
  }, []);

  return (
    <LinearGradient
      colors={COLORS.GRADIENTS.BACKGROUND_DARK}
      style={styles.container}
    >
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <ActivityIndicator size="large" color={COLORS.PRIMARY.ELECTRIC_BLUE} />
        <Text style={styles.message}>{message}</Text>
        {submessage && (
          <Text style={styles.submessage}>{submessage}</Text>
        )}
      </Animated.View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    padding: SPACING.XL,
  },
  message: {
    marginTop: 20,
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.TEXT.PRIMARY,
    textAlign: 'center',
  },
  submessage: {
    marginTop: 8,
    fontSize: 15,
    color: COLORS.TEXT.SECONDARY,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default LoadingScreen;
