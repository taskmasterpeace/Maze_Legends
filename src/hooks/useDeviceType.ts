/**
 * useDeviceType Hook
 *
 * Determines device type (iPad vs iPhone) for Party Mode features.
 * iPad = Host capabilities (host or join)
 * iPhone = Client only (join)
 */

import { useState, useEffect } from 'react';
import { Platform, Dimensions } from 'react-native';

export interface DeviceTypeInfo {
  isIPad: boolean;
  isIPhone: boolean;
  isTablet: boolean;
  screenWidth: number;
  screenHeight: number;
  deviceType: 'ipad' | 'iphone' | 'android_tablet' | 'android_phone' | 'unknown';
}

/**
 * Hook to determine device type
 * iPad detection based on screen size and platform
 */
export const useDeviceType = (): DeviceTypeInfo => {
  const [deviceInfo, setDeviceInfo] = useState<DeviceTypeInfo>(() =>
    calculateDeviceType()
  );

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', () => {
      setDeviceInfo(calculateDeviceType());
    });

    return () => subscription?.remove();
  }, []);

  return deviceInfo;
};

/**
 * Calculate device type based on screen dimensions and platform
 */
function calculateDeviceType(): DeviceTypeInfo {
  const { width, height } = Dimensions.get('window');
  const screenWidth = Math.max(width, height);
  const screenHeight = Math.min(width, height);

  // Aspect ratio and diagonal calculation
  const aspectRatio = screenWidth / screenHeight;
  const diagonalInches = Math.sqrt(
    Math.pow(screenWidth, 2) + Math.pow(screenHeight, 2)
  ) / 163; // Approximate pixels per inch

  let deviceType: DeviceTypeInfo['deviceType'] = 'unknown';
  let isTablet = false;

  if (Platform.OS === 'ios') {
    // iPad detection:
    // - Diagonal > 9 inches
    // - OR width > 768 (iPad mini and up in portrait)
    // - OR specific aspect ratios (iPad Pro)
    const isIPadSize =
      diagonalInches > 9 ||
      screenWidth >= 1024 ||
      screenHeight >= 768;

    if (isIPadSize) {
      deviceType = 'ipad';
      isTablet = true;
    } else {
      deviceType = 'iphone';
      isTablet = false;
    }
  } else if (Platform.OS === 'android') {
    // Android tablet detection
    // Generally tablets have width >= 600dp
    const isAndroidTablet = screenWidth >= 600 || diagonalInches > 7;

    if (isAndroidTablet) {
      deviceType = 'android_tablet';
      isTablet = true;
    } else {
      deviceType = 'android_phone';
      isTablet = false;
    }
  }

  return {
    isIPad: deviceType === 'ipad',
    isIPhone: deviceType === 'iphone',
    isTablet,
    screenWidth,
    screenHeight,
    deviceType,
  };
}

export default useDeviceType;
