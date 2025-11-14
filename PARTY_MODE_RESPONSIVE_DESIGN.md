# Party Mode Responsive Design Guide

Complete guide for implementing responsive layouts that work across all iOS devices and orientations.

---

## Table of Contents

1. [Device Specifications](#device-specifications)
2. [Design Principles](#design-principles)
3. [Layout Strategies](#layout-strategies)
4. [Component Examples](#component-examples)
5. [Testing Matrix](#testing-matrix)

---

## 1. Device Specifications

### iPad Models (Host)

```typescript
const IPAD_SPECS = {
  // iPad 10.9" (10th gen)
  iPad_10_9: {
    dimensions: {
      portrait: { width: 820, height: 1180 },
      landscape: { width: 1180, height: 820 },
    },
    aspectRatio: 1.44,
    pixelRatio: 2,
    safeArea: { top: 24, bottom: 24, left: 0, right: 0 },
  },

  // iPad Pro 12.9" (6th gen)
  iPad_12_9: {
    dimensions: {
      portrait: { width: 1024, height: 1366 },
      landscape: { width: 1366, height: 1024 },
    },
    aspectRatio: 1.33,
    pixelRatio: 2,
    safeArea: { top: 24, bottom: 24, left: 0, right: 0 },
  },
};
```

### iPhone Models (Client)

```typescript
const IPHONE_SPECS = {
  // iPhone SE (3rd gen) - SMALL
  iPhone_SE: {
    dimensions: {
      portrait: { width: 375, height: 667 },
      landscape: { width: 667, height: 375 },
    },
    aspectRatio: 1.78,
    pixelRatio: 2,
    safeArea: {
      portrait: { top: 20, bottom: 0, left: 0, right: 0 },
      landscape: { top: 0, bottom: 0, left: 44, right: 44 },
    },
  },

  // iPhone 13 - MEDIUM
  iPhone_13: {
    dimensions: {
      portrait: { width: 390, height: 844 },
      landscape: { width: 844, height: 390 },
    },
    aspectRatio: 2.16,
    pixelRatio: 3,
    safeArea: {
      portrait: { top: 47, bottom: 34, left: 0, right: 0 },
      landscape: { top: 0, bottom: 21, left: 47, right: 47 },
    },
  },

  // iPhone 15 Pro Max - LARGE
  iPhone_15_Pro_Max: {
    dimensions: {
      portrait: { width: 430, height: 932 },
      landscape: { width: 932, height: 430 },
    },
    aspectRatio: 2.17,
    pixelRatio: 3,
    safeArea: {
      portrait: { top: 59, bottom: 34, left: 0, right: 0 },
      landscape: { top: 0, bottom: 21, left: 59, right: 59 },
    },
  },
};
```

---

## 2. Design Principles

### Principle 1: Mobile-First, Then Scale

Start with iPhone SE (smallest screen), then scale up.

```typescript
// Bad - Desktop-first
const styles = {
  container: {
    padding: 40, // Too much for mobile
    fontSize: 20, // Too large for mobile
  },
};

// Good - Mobile-first
const styles = {
  container: {
    padding: 16, // Good for mobile
    fontSize: 14, // Good for mobile
    // Scale up for larger screens via responsive hook
  },
};
```

### Principle 2: Orientation-Aware

Design for both portrait and landscape from the start.

```typescript
// Portrait-first layout
const PortraitLayout = () => (
  <View style={styles.portraitContainer}>
    <View style={styles.portraitTop}>
      {/* Header */}
    </View>
    <View style={styles.portraitContent}>
      {/* Content stacked vertically */}
    </View>
    <View style={styles.portraitBottom}>
      {/* Controls */}
    </View>
  </View>
);

// Landscape layout
const LandscapeLayout = () => (
  <View style={styles.landscapeContainer}>
    <View style={styles.landscapeLeft}>
      {/* Content */}
    </View>
    <View style={styles.landscapeRight}>
      {/* Controls side-by-side */}
    </View>
  </View>
);
```

### Principle 3: Touch Target Size

Minimum 44x44pt touch targets (Apple HIG).

```typescript
const TOUCH_TARGETS = {
  minimum: 44, // Apple minimum
  comfortable: 60, // Comfortable size
  large: 80, // Large buttons
};

// Bad
const BadButton = {
  width: 30,
  height: 30, // Too small!
};

// Good
const GoodButton = {
  minWidth: 44,
  minHeight: 44,
  padding: 12, // Extra padding for comfort
};
```

### Principle 4: Responsive Typography

Scale text based on screen size.

```typescript
const getResponsiveFontSize = (baseSize: number, screenWidth: number) => {
  const scaleFactor = screenWidth / 375; // iPhone SE base
  return Math.round(baseSize * scaleFactor);
};

const TYPOGRAPHY = {
  small: getResponsiveFontSize(12, screenWidth),
  medium: getResponsiveFontSize(16, screenWidth),
  large: getResponsiveFontSize(20, screenWidth),
  xlarge: getResponsiveFontSize(28, screenWidth),
};
```

### Principle 5: Flexible Spacing

Use relative spacing that scales with screen size.

```typescript
const BASE_UNIT = 8;

const SPACING = {
  xs: BASE_UNIT * 0.5,    // 4
  sm: BASE_UNIT,          // 8
  md: BASE_UNIT * 2,      // 16
  lg: BASE_UNIT * 3,      // 24
  xl: BASE_UNIT * 4,      // 32
  xxl: BASE_UNIT * 6,     // 48
};
```

---

## 3. Layout Strategies

### Strategy 1: Flexbox for Adaptive Layouts

```typescript
// Container that adapts to orientation
const ResponsiveContainer = ({ isPortrait, children }) => (
  <View
    style={[
      styles.container,
      isPortrait ? styles.portraitContainer : styles.landscapeContainer,
    ]}
  >
    {children}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  portraitContainer: {
    flexDirection: 'column',
    padding: 16,
  },
  landscapeContainer: {
    flexDirection: 'row',
    padding: 24,
  },
});
```

### Strategy 2: Conditional Rendering

```typescript
const AdaptiveLayout = () => {
  const { isPortrait, isSmallScreen } = useResponsiveLayout();

  if (isPortrait) {
    return <PortraitLayout />;
  }

  if (isSmallScreen) {
    return <CompactLandscapeLayout />;
  }

  return <FullLandscapeLayout />;
};
```

### Strategy 3: Grid Systems

```typescript
// Responsive grid
const Grid = ({ columns, children }) => {
  const { screenWidth } = useResponsiveLayout();

  // Calculate column width based on screen size
  const getColumns = () => {
    if (screenWidth < 375) return 2; // Small
    if (screenWidth < 414) return 3; // Medium
    return 4; // Large
  };

  return (
    <View style={styles.grid}>
      {React.Children.map(children, (child, index) => (
        <View
          style={{
            width: `${100 / getColumns()}%`,
            padding: 8,
          }}
        >
          {child}
        </View>
      ))}
    </View>
  );
};
```

### Strategy 4: Safe Area Handling

```typescript
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const SafeLayout = () => {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        flex: 1,
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
        paddingLeft: insets.left,
        paddingRight: insets.right,
      }}
    >
      {/* Content */}
    </View>
  );
};
```

---

## 4. Component Examples

### Example 1: Party Client Join Screen

```typescript
/**
 * PartyClientJoin.tsx - Fully Responsive
 */

import React from 'react';
import { View, StyleSheet, KeyboardAvoidingView } from 'react-native';
import { useResponsiveLayout } from '../../hooks/useResponsiveLayout';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const PartyClientJoin = () => {
  const layout = useResponsiveLayout();
  const insets = useSafeAreaInsets();

  // Conditional rendering based on orientation
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior="padding"
    >
      <View
        style={[
          styles.content,
          {
            paddingTop: insets.top,
            paddingBottom: insets.bottom,
            paddingLeft: insets.left + layout.spacing.md,
            paddingRight: insets.right + layout.spacing.md,
          },
        ]}
      >
        {layout.isPortrait ? (
          <PortraitJoinLayout layout={layout} />
        ) : (
          <LandscapeJoinLayout layout={layout} />
        )}
      </View>
    </KeyboardAvoidingView>
  );
};

// Portrait Layout (Vertical stacking)
const PortraitJoinLayout = ({ layout }) => (
  <View style={styles.portraitLayout}>
    {/* Title */}
    <Text style={[styles.title, { fontSize: layout.fontSize.xlarge }]}>
      Join Party Game
    </Text>

    {/* Room Code Input */}
    <View style={[styles.inputSection, { marginTop: layout.spacing.lg }]}>
      <RoomCodeInput />
    </View>

    {/* Player Name Input */}
    <View style={[styles.inputSection, { marginTop: layout.spacing.md }]}>
      <PlayerNameInput />
    </View>

    {/* Emoji Picker */}
    <View style={[styles.emojiSection, { marginTop: layout.spacing.lg }]}>
      <EmojiPicker />
    </View>

    {/* Spacer */}
    <View style={{ flex: 1 }} />

    {/* Join Button */}
    <View style={{ marginTop: layout.spacing.lg }}>
      <TouchableOpacity
        style={[
          styles.joinButton,
          {
            height: layout.buttonSize,
            borderRadius: layout.buttonSize / 2,
          },
        ]}
      >
        <Text style={[styles.buttonText, { fontSize: layout.fontSize.large }]}>
          Join Game
        </Text>
      </TouchableOpacity>
    </View>

    {/* Scan Button */}
    <TouchableOpacity
      style={[styles.scanButton, { marginTop: layout.spacing.md }]}
    >
      <Text style={{ fontSize: layout.fontSize.medium }}>Scan for Games</Text>
    </TouchableOpacity>
  </View>
);

// Landscape Layout (Side-by-side)
const LandscapeJoinLayout = ({ layout }) => (
  <View style={styles.landscapeLayout}>
    {/* Left Side - Inputs */}
    <View style={[styles.landscapeLeft, { paddingRight: layout.spacing.lg }]}>
      <Text style={[styles.title, { fontSize: layout.fontSize.large }]}>
        Join Party Game
      </Text>

      <View style={{ marginTop: layout.spacing.md }}>
        <RoomCodeInput />
      </View>

      <View style={{ marginTop: layout.spacing.md }}>
        <PlayerNameInput />
      </View>

      <View style={{ flex: 1 }} />

      <TouchableOpacity
        style={[
          styles.joinButton,
          {
            height: layout.buttonSize * 0.8,
            borderRadius: (layout.buttonSize * 0.8) / 2,
          },
        ]}
      >
        <Text style={[styles.buttonText, { fontSize: layout.fontSize.medium }]}>
          Join Game
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.scanButton, { marginTop: layout.spacing.sm }]}
      >
        <Text style={{ fontSize: layout.fontSize.small }}>Scan for Games</Text>
      </TouchableOpacity>
    </View>

    {/* Right Side - Emoji Picker */}
    <View style={[styles.landscapeRight, { paddingLeft: layout.spacing.lg }]}>
      <Text style={[styles.label, { fontSize: layout.fontSize.medium }]}>
        Choose Avatar
      </Text>
      <EmojiPicker compact />
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A2E',
  },
  content: {
    flex: 1,
  },
  portraitLayout: {
    flex: 1,
  },
  landscapeLayout: {
    flex: 1,
    flexDirection: 'row',
  },
  landscapeLeft: {
    flex: 1,
  },
  landscapeRight: {
    flex: 1,
  },
  title: {
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  inputSection: {
    // Inputs
  },
  emojiSection: {
    // Emoji picker
  },
  joinButton: {
    backgroundColor: '#4ECDC4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  scanButton: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#4ECDC4',
    alignItems: 'center',
  },
  label: {
    color: '#FFFFFF',
    marginBottom: 8,
  },
});
```

### Example 2: Room Code Display

```typescript
/**
 * RoomCodeDisplay.tsx - Responsive Room Code
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useResponsiveLayout } from '../../hooks/useResponsiveLayout';
import Clipboard from '@react-native-clipboard/clipboard';

interface RoomCodeDisplayProps {
  roomCode: string;
  size?: 'small' | 'medium' | 'large';
}

export const RoomCodeDisplay: React.FC<RoomCodeDisplayProps> = ({
  roomCode,
  size = 'large',
}) => {
  const layout = useResponsiveLayout();

  const getSizeConfig = () => {
    const baseSize = {
      small: { fontSize: 24, letterSpacing: 4, padding: 12 },
      medium: { fontSize: 36, letterSpacing: 8, padding: 16 },
      large: { fontSize: 48, letterSpacing: 12, padding: 24 },
    }[size];

    // Scale based on device
    const scaleFactor = layout.isIPad ? 1.5 : layout.isSmallScreen ? 0.8 : 1;

    return {
      fontSize: baseSize.fontSize * scaleFactor,
      letterSpacing: baseSize.letterSpacing * scaleFactor,
      padding: baseSize.padding * scaleFactor,
    };
  };

  const sizeConfig = getSizeConfig();

  const handleCopy = () => {
    Clipboard.setString(roomCode);
    // Show toast or feedback
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { fontSize: layout.fontSize.medium }]}>
        Room Code
      </Text>

      <TouchableOpacity
        style={[
          styles.codeContainer,
          {
            padding: sizeConfig.padding,
            borderRadius: sizeConfig.padding / 2,
          },
        ]}
        onPress={handleCopy}
        activeOpacity={0.8}
      >
        <Text
          style={[
            styles.code,
            {
              fontSize: sizeConfig.fontSize,
              letterSpacing: sizeConfig.letterSpacing,
            },
          ]}
        >
          {roomCode}
        </Text>
      </TouchableOpacity>

      <Text style={[styles.hint, { fontSize: layout.fontSize.small }]}>
        Tap to copy
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  label: {
    color: '#FFFFFF',
    marginBottom: 8,
    fontWeight: '600',
  },
  codeContainer: {
    backgroundColor: '#2E2E48',
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#4ECDC4',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  code: {
    fontFamily: 'Courier',
    fontWeight: 'bold',
    color: '#4ECDC4',
    textAlign: 'center',
  },
  hint: {
    color: '#888',
    marginTop: 8,
    fontStyle: 'italic',
  },
});
```

### Example 3: Player List

```typescript
/**
 * PlayerList.tsx - Responsive Player List
 */

import React from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { useResponsiveLayout } from '../../hooks/useResponsiveLayout';
import { Player } from '../../types/party.types';

interface PlayerListProps {
  players: Player[];
  showKickButton?: boolean;
  onKick?: (playerId: string) => void;
}

export const PlayerList: React.FC<PlayerListProps> = ({
  players,
  showKickButton,
  onKick,
}) => {
  const layout = useResponsiveLayout();

  // Determine number of columns based on screen size and orientation
  const getNumColumns = () => {
    if (layout.isIPad) {
      return layout.isLandscape ? 3 : 2;
    }
    return layout.isPortrait ? 1 : 2;
  };

  return (
    <FlatList
      data={players}
      keyExtractor={(item) => item.id}
      numColumns={getNumColumns()}
      key={`player-list-${getNumColumns()}`} // Force re-render on column change
      renderItem={({ item }) => (
        <View
          style={[
            styles.itemContainer,
            {
              width: layout.isPortrait && !layout.isIPad ? '100%' : '50%',
              padding: layout.spacing.xs,
            },
          ]}
        >
          <PlayerListItem
            player={item}
            showKickButton={showKickButton}
            onKick={() => onKick?.(item.id)}
          />
        </View>
      )}
      contentContainerStyle={{
        padding: layout.spacing.sm,
      }}
    />
  );
};

const styles = StyleSheet.create({
  itemContainer: {
    // Flex item
  },
});
```

### Example 4: Responsive Button Sizes

```typescript
/**
 * ResponsiveButton.tsx - Touch-Friendly Buttons
 */

import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useResponsiveLayout } from '../../hooks/useResponsiveLayout';

interface ResponsiveButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  size?: 'small' | 'medium' | 'large';
}

export const ResponsiveButton: React.FC<ResponsiveButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
}) => {
  const layout = useResponsiveLayout();

  const getButtonSize = () => {
    const sizes = {
      small: layout.buttonSize * 0.7,
      medium: layout.buttonSize,
      large: layout.buttonSize * 1.2,
    };
    return sizes[size];
  };

  const getFontSize = () => {
    const sizes = {
      small: layout.fontSize.small,
      medium: layout.fontSize.medium,
      large: layout.fontSize.large,
    };
    return sizes[size];
  };

  const buttonSize = getButtonSize();
  const fontSize = getFontSize();

  return (
    <TouchableOpacity
      style={[
        styles.button,
        variant === 'primary' ? styles.primaryButton : styles.secondaryButton,
        {
          height: buttonSize,
          minHeight: 44, // Apple minimum
          borderRadius: buttonSize / 2,
          paddingHorizontal: layout.spacing.lg,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text
        style={[
          styles.buttonText,
          variant === 'primary' ? styles.primaryText : styles.secondaryText,
          { fontSize },
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#4ECDC4',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#4ECDC4',
  },
  buttonText: {
    fontWeight: 'bold',
  },
  primaryText: {
    color: '#FFFFFF',
  },
  secondaryText: {
    color: '#4ECDC4',
  },
});
```

---

## 5. Testing Matrix

### Test Scenarios

```typescript
const TEST_SCENARIOS = [
  // Device x Orientation combinations
  { device: 'iPhone SE', orientation: 'portrait' },
  { device: 'iPhone SE', orientation: 'landscape' },
  { device: 'iPhone 13', orientation: 'portrait' },
  { device: 'iPhone 13', orientation: 'landscape' },
  { device: 'iPhone 15 Pro Max', orientation: 'portrait' },
  { device: 'iPhone 15 Pro Max', orientation: 'landscape' },
  { device: 'iPad 10.9"', orientation: 'portrait' },
  { device: 'iPad 10.9"', orientation: 'landscape' },
  { device: 'iPad 12.9"', orientation: 'portrait' },
  { device: 'iPad 12.9"', orientation: 'landscape' },
];

const TEST_CHECKLIST = {
  layout: {
    '✓ Content visible': false,
    '✓ No overflow': false,
    '✓ Proper spacing': false,
    '✓ Correct alignment': false,
  },
  typography: {
    '✓ Readable font sizes': false,
    '✓ Appropriate line height': false,
    '✓ Proper contrast': false,
  },
  interactions: {
    '✓ Touch targets >= 44pt': false,
    '✓ Buttons accessible': false,
    '✓ Inputs functional': false,
    '✓ Gestures work': false,
  },
  performance: {
    '✓ No lag on rotation': false,
    '✓ Smooth animations': false,
    '✓ Fast re-renders': false,
  },
};
```

### Automated Tests

```typescript
/**
 * ResponsiveLayout.test.tsx
 */

import { renderHook } from '@testing-library/react-hooks';
import { useResponsiveLayout } from '../useResponsiveLayout';
import { Dimensions } from 'react-native';

describe('useResponsiveLayout', () => {
  it('should detect iPhone SE as small screen', () => {
    // Mock dimensions
    jest.spyOn(Dimensions, 'get').mockReturnValue({
      width: 375,
      height: 667,
    });

    const { result } = renderHook(() => useResponsiveLayout());

    expect(result.current.isSmallScreen).toBe(true);
    expect(result.current.isIPhone).toBe(true);
    expect(result.current.isPortrait).toBe(true);
  });

  it('should detect iPad as large screen', () => {
    jest.spyOn(Dimensions, 'get').mockReturnValue({
      width: 1024,
      height: 1366,
    });

    const { result } = renderHook(() => useResponsiveLayout());

    expect(result.current.isIPad).toBe(true);
    expect(result.current.isPortrait).toBe(true);
  });

  it('should adjust button size for device', () => {
    // iPhone SE
    jest.spyOn(Dimensions, 'get').mockReturnValue({
      width: 375,
      height: 667,
    });

    const { result: iphoneResult } = renderHook(() => useResponsiveLayout());

    // iPad
    jest.spyOn(Dimensions, 'get').mockReturnValue({
      width: 1024,
      height: 1366,
    });

    const { result: ipadResult } = renderHook(() => useResponsiveLayout());

    expect(ipadResult.current.buttonSize).toBeGreaterThan(
      iphoneResult.current.buttonSize
    );
  });
});
```

---

## Quick Reference

### Responsive Layout Hook Usage

```typescript
// In any component
const MyComponent = () => {
  const layout = useResponsiveLayout();

  return (
    <View
      style={{
        padding: layout.containerPadding,
        flexDirection: layout.isPortrait ? 'column' : 'row',
      }}
    >
      <Text style={{ fontSize: layout.fontSize.large }}>
        Hello World
      </Text>

      <TouchableOpacity
        style={{
          height: layout.buttonSize,
          width: layout.isIPad ? 200 : '100%',
        }}
      >
        <Text>Button</Text>
      </TouchableOpacity>
    </View>
  );
};
```

### Common Patterns

```typescript
// Pattern 1: Conditional rendering
{layout.isPortrait ? <PortraitView /> : <LandscapeView />}

// Pattern 2: Conditional styling
<View style={[
  styles.base,
  layout.isPortrait && styles.portrait,
  layout.isLandscape && styles.landscape,
]} />

// Pattern 3: Responsive sizing
<View style={{
  width: layout.isIPad ? 400 : '100%',
  height: layout.buttonSize * 1.5,
  padding: layout.spacing.md,
}} />

// Pattern 4: Device-specific
{layout.isIPhone && <CompactHeader />}
{layout.isIPad && <FullHeader />}

// Pattern 5: Screen size-specific
{layout.isSmallScreen && <SimplifiedView />}
{layout.isLargeScreen && <DetailedView />}
```

---

## Best Practices

1. **Always test on real devices** - Simulators are not enough
2. **Support both orientations** - Users expect it
3. **Use safe area insets** - Avoid notch/home indicator
4. **Scale touch targets** - Bigger on iPad, accessible on iPhone
5. **Responsive typography** - Scale text appropriately
6. **Flexible layouts** - Use flex, not fixed sizes
7. **Performance first** - Avoid heavy re-renders on rotation
8. **Accessibility** - Consider voice over and dynamic type

---

Ready to build beautiful, responsive UIs! 📱➡️🖥️
