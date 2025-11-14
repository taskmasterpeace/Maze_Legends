/**
 * TutorialScreen Component
 *
 * Interactive tutorial showing kids how to play Maze Legends.
 * Features animated demonstrations of swipe-to-move and tap-to-stop.
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import Svg, { Circle, Line, Path, G } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS } from '../utils/constants';

type TutorialScreenProps = NativeStackScreenProps<RootStackParamList, 'Setup'>;

const TutorialScreen: React.FC<TutorialScreenProps> = ({ navigation }) => {
  const [step, setStep] = useState(0);

  // Animation values
  const handPosX = useRef(new Animated.Value(0)).current;
  const handPosY = useRef(new Animated.Value(0)).current;
  const playerPosX = useRef(new Animated.Value(100)).current;
  const playerPosY = useRef(new Animated.Value(100)).current;
  const glowOpacity = useRef(new Animated.Value(0)).current;

  // Slide-in animation for content
  const slideAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const screenWidth = Dimensions.get('window').width;
  const screenHeight = Dimensions.get('window').height;

  // Tutorial steps
  const steps = [
    {
      title: '👋 Welcome to Maze Legends!',
      description: 'Race against a friend to reach the goal first!',
      animation: 'welcome',
    },
    {
      title: '👆 Swipe to Move',
      description: 'Swipe in any direction to make your player zoom!',
      animation: 'swipe',
    },
    {
      title: '✋ Tap to Stop',
      description: 'Tap anywhere on your screen to brake!',
      animation: 'tap',
    },
    {
      title: '🏆 Reach the Goal',
      description: 'First player to the golden square wins!',
      animation: 'goal',
    },
  ];

  // Slide-in animation when step changes
  useEffect(() => {
    // Reset position off-screen
    slideAnim.setValue(300);
    fadeAnim.setValue(0);

    // Animate in
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 65,
        friction: 8,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [step]);

  // Swipe animation
  useEffect(() => {
    if (step === 1) {
      // Animate swipe gesture
      const animateSwipe = () => {
        Animated.sequence([
          // Hand appears
          Animated.parallel([
            Animated.timing(handPosX, {
              toValue: 100,
              duration: 0,
              useNativeDriver: true,
            }),
            Animated.timing(handPosY, {
              toValue: 150,
              duration: 0,
              useNativeDriver: true,
            }),
          ]),
          // Wait a moment
          Animated.delay(500),
          // Swipe right
          Animated.parallel([
            Animated.timing(handPosX, {
              toValue: 200,
              duration: 400,
              useNativeDriver: true,
            }),
            Animated.timing(playerPosX, {
              toValue: 200,
              duration: 600,
              useNativeDriver: true,
            }),
          ]),
          // Pause
          Animated.delay(500),
          // Reset
          Animated.parallel([
            Animated.timing(handPosX, {
              toValue: 100,
              duration: 0,
              useNativeDriver: true,
            }),
            Animated.timing(playerPosX, {
              toValue: 100,
              duration: 0,
              useNativeDriver: true,
            }),
          ]),
        ]).start(() => animateSwipe());
      };

      animateSwipe();
    }

    // Tap animation
    if (step === 2) {
      const animateTap = () => {
        Animated.sequence([
          // Hand appears
          Animated.parallel([
            Animated.timing(handPosX, {
              toValue: 150,
              duration: 0,
              useNativeDriver: true,
            }),
            Animated.timing(handPosY, {
              toValue: 150,
              duration: 0,
              useNativeDriver: true,
            }),
          ]),
          Animated.delay(300),
          // Glow appears (tap effect)
          Animated.timing(glowOpacity, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(glowOpacity, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
          // Player stops
          Animated.timing(playerPosX, {
            toValue: 150,
            duration: 0,
            useNativeDriver: true,
          }),
          Animated.delay(800),
        ]).start(() => animateTap());
      };

      animateTap();
    }

    // Goal animation
    if (step === 3) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowOpacity, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(glowOpacity, {
            toValue: 0.3,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }

    return () => {
      handPosX.stopAnimation();
      handPosY.stopAnimation();
      playerPosX.stopAnimation();
      playerPosY.stopAnimation();
      glowOpacity.stopAnimation();
    };
  }, [step]);

  const renderAnimation = () => {
    const currentStep = steps[step];

    switch (currentStep.animation) {
      case 'welcome':
        return (
          <View style={styles.animationContainer}>
            <Text style={styles.bigEmoji}>🎮</Text>
            <Text style={styles.bigEmoji}>🏁</Text>
          </View>
        );

      case 'swipe':
        return (
          <View style={styles.animationContainer}>
            <Svg width={300} height={200}>
              {/* Mini maze walls */}
              <Line x1="50" y1="50" x2="250" y2="50" stroke="#333" strokeWidth="3" />
              <Line x1="50" y1="50" x2="50" y2="150" stroke="#333" strokeWidth="3" />
              <Line x1="250" y1="50" x2="250" y2="150" stroke="#333" strokeWidth="3" />
              <Line x1="50" y1="150" x2="250" y2="150" stroke="#333" strokeWidth="3" />

              {/* Player */}
              <Animated.View
                style={{
                  position: 'absolute',
                  transform: [
                    { translateX: playerPosX },
                    { translateY: playerPosY },
                  ],
                }}
              >
                <Circle cx="0" cy="0" r="15" fill="#FF6B6B" />
              </Animated.View>

              {/* Hand cursor */}
              <Animated.View
                style={{
                  position: 'absolute',
                  transform: [
                    { translateX: handPosX },
                    { translateY: handPosY },
                  ],
                }}
              >
                <Text style={styles.handEmoji}>👆</Text>
              </Animated.View>

              {/* Swipe trail */}
              <Path
                d="M 100 150 Q 150 130, 200 150"
                stroke="#4ECDC4"
                strokeWidth="3"
                fill="none"
                strokeDasharray="10,5"
                opacity="0.5"
              />
            </Svg>
          </View>
        );

      case 'tap':
        return (
          <View style={styles.animationContainer}>
            <Svg width={300} height={200}>
              {/* Player */}
              <Circle cx="150" cy="100" r="20" fill="#FF6B6B" />

              {/* Tap glow effect */}
              <Animated.View style={{ opacity: glowOpacity }}>
                <Circle cx="150" cy="100" r="40" fill="#4ECDC4" opacity="0.3" />
              </Animated.View>

              {/* Hand */}
              <Animated.View
                style={{
                  position: 'absolute',
                  left: 130,
                  top: 80,
                  transform: [
                    { translateX: handPosX },
                    { translateY: handPosY },
                  ],
                }}
              >
                <Text style={styles.handEmoji}>👆</Text>
              </Animated.View>
            </Svg>
          </View>
        );

      case 'goal':
        return (
          <View style={styles.animationContainer}>
            <Svg width={300} height={200}>
              {/* Goal */}
              <Animated.View style={{ opacity: glowOpacity }}>
                <Circle cx="150" cy="100" r="50" fill="#FFD700" opacity="0.3" />
              </Animated.View>
              <G x="125" y="75">
                <Text style={styles.goalEmoji}>🎯</Text>
              </G>
            </Svg>
          </View>
        );

      default:
        return null;
    }
  };

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      // Tutorial complete - navigate to setup
      navigation.replace('Setup');
    }
  };

  const handleSkip = () => {
    navigation.replace('Setup');
  };

  return (
    <View style={styles.container}>
      {/* Skip button */}
      <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
        <Text style={styles.skipText}>Skip →</Text>
      </TouchableOpacity>

      {/* Content */}
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateX: slideAnim }],
          },
        ]}
      >
        <Text style={styles.title}>{steps[step].title}</Text>
        <Text style={styles.description}>{steps[step].description}</Text>

        {renderAnimation()}

        {/* Progress dots */}
        <View style={styles.dotsContainer}>
          {steps.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === step && styles.dotActive,
              ]}
            />
          ))}
        </View>

        {/* Next/Start button */}
        <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
          <LinearGradient
            colors={COLORS.GRADIENTS.BUTTON_PRIMARY}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.nextButtonGradient}
          >
            <Text style={styles.nextButtonText}>
              {step === steps.length - 1 ? "Let's Play! 🚀" : 'Next'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8E7',
  },
  skipButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    padding: 10,
    zIndex: 10,
  },
  skipText: {
    fontSize: 18,
    color: '#666',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.TEXT.DARK_PRIMARY,
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 20,
    color: COLORS.TEXT.DARK_SECONDARY,
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 28,
  },
  animationContainer: {
    width: 300,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 40,
  },
  bigEmoji: {
    fontSize: 80,
    margin: 20,
  },
  handEmoji: {
    fontSize: 40,
  },
  goalEmoji: {
    fontSize: 50,
  },
  dotsContainer: {
    flexDirection: 'row',
    marginVertical: 30,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.UI.BORDER_LIGHT,
    marginHorizontal: 5,
  },
  dotActive: {
    backgroundColor: COLORS.PRIMARY.ELECTRIC_BLUE,
    width: 30,
  },
  nextButton: {
    minWidth: 200,
    borderRadius: 25,
    overflow: 'hidden',
  },
  nextButtonGradient: {
    paddingHorizontal: 40,
    paddingVertical: 16,
    alignItems: 'center',
  },
  nextButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
});

export default TutorialScreen;
