/**
 * MenuButton Component
 *
 * Reusable button for main menu navigation with icon, title, and subtitle.
 */

import React, { useRef } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  StyleSheet,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS } from '../utils/constants';

interface MenuButtonProps {
  icon: string;
  title: string;
  subtitle: string;
  onPress: () => void;
  featured?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

const MenuButton: React.FC<MenuButtonProps> = ({
  icon,
  title,
  subtitle,
  onPress,
  featured = false,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 0.96,
        useNativeDriver: true,
        speed: 50,
        bounciness: 4,
      }),
      Animated.timing(glowAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: false,
      }),
    ]).start();
  };

  const handlePressOut = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        speed: 50,
        bounciness: 4,
      }),
      Animated.timing(glowAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: false,
      }),
    ]).start();
  };

  const gradientColors = featured
    ? [COLORS.PRIMARY.ELECTRIC_BLUE, COLORS.PRIMARY.SKY_BLUE]
    : [COLORS.BACKGROUNDS.MEDIUM, COLORS.BACKGROUNDS.DARK];

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      activeOpacity={1}
      accessibilityLabel={accessibilityLabel || title}
      accessibilityHint={accessibilityHint}
      accessibilityRole="button"
      style={styles.touchable}
    >
      <Animated.View
        style={[
          styles.container,
          {
            transform: [{ scale: scaleAnim }],
            opacity: disabled ? 0.5 : 1,
          },
        ]}
      >
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.gradient,
            featured && styles.featuredGradient,
          ]}
        >
          <View style={styles.content}>
            <View style={styles.iconContainer}>
              <Text style={[styles.icon, featured && styles.featuredIcon]}>
                {icon}
              </Text>
            </View>
            <View style={styles.textContainer}>
              <Text style={[styles.title, featured && styles.featuredTitle]}>
                {title}
              </Text>
              <Text style={[styles.subtitle, featured && styles.featuredSubtitle]}>
                {subtitle}
              </Text>
            </View>
            <Text style={[styles.arrow, featured && styles.featuredArrow]}>
              ›
            </Text>
          </View>
        </LinearGradient>
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  touchable: {
    marginBottom: SPACING.MD,
  },
  container: {
    borderRadius: RADIUS.XL,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  gradient: {
    borderRadius: RADIUS.XL,
    borderWidth: 2,
    borderColor: COLORS.UI.BORDER_LIGHT,
  },
  featuredGradient: {
    borderColor: COLORS.PRIMARY.SUNSHINE_YELLOW,
    borderWidth: 3,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.LG,
    minHeight: 90,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.UI.OVERLAY_LIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.MD,
  },
  icon: {
    fontSize: 32,
  },
  featuredIcon: {
    fontSize: 36,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
    marginBottom: 4,
  },
  featuredTitle: {
    fontSize: 24,
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.TEXT.SECONDARY,
  },
  featuredSubtitle: {
    fontSize: 15,
    color: '#FFFFFFCC',
  },
  arrow: {
    fontSize: 40,
    fontWeight: '300',
    color: COLORS.TEXT.TERTIARY,
    marginLeft: SPACING.SM,
  },
  featuredArrow: {
    color: '#FFFFFF',
  },
});

export default MenuButton;
