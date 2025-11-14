/**
 * ResponsiveContainer Component
 *
 * A container that automatically adapts to device type and orientation.
 * Provides consistent spacing and layout across all devices.
 */

import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDeviceType } from '../../hooks/useDeviceType';
import { useResponsiveLayout, getResponsiveSpacing } from '../../hooks/useResponsiveLayout';
import { COLORS, SPACING } from '../../utils/constants';

interface ResponsiveContainerProps {
  children: React.ReactNode;
  useSafeArea?: boolean;
  backgroundColor?: string;
  fullWidth?: boolean;
  style?: ViewStyle;
}

const ResponsiveContainer: React.FC<ResponsiveContainerProps> = ({
  children,
  useSafeArea = true,
  backgroundColor = COLORS.BACKGROUNDS.DARK,
  fullWidth = false,
  style
}) => {
  const { isIPad, isIPhone } = useDeviceType();
  const layout = useResponsiveLayout();

  // Calculate responsive padding
  const padding = getResponsiveSpacing(
    layout.isPortrait ? SPACING.LG : SPACING.MD,
    layout.screenSize
  );

  const containerStyle: ViewStyle = {
    flex: 1,
    backgroundColor,
    padding: fullWidth ? 0 : padding,
  };

  // Add device-specific styles
  if (isIPad) {
    Object.assign(containerStyle, styles.ipadContainer);
  } else if (isIPhone) {
    if (layout.isPortrait) {
      Object.assign(containerStyle, styles.iphonePortraitContainer);
    } else {
      Object.assign(containerStyle, styles.iphoneLandscapeContainer);
    }
  }

  const Container = useSafeArea ? SafeAreaView : View;

  return (
    <Container style={[containerStyle, style]}>
      {children}
    </Container>
  );
};

const styles = StyleSheet.create({
  ipadContainer: {
    paddingHorizontal: SPACING.XXL,
    paddingVertical: SPACING.XL,
  },
  iphonePortraitContainer: {
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.MD,
  },
  iphoneLandscapeContainer: {
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
  },
});

export default ResponsiveContainer;
