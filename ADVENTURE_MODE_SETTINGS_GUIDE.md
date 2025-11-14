# Adventure Mode Settings Guide

## Quick Start

1. **Open Settings**: Tap the Settings icon from the main menu
2. **Enable Adventure Mode**: Toggle "Enable Adventure Mode" switch to ON
3. **Choose Preset**: Select Lite, Standard, or Chaos
4. **Start Playing**: Begin a new game to experience Adventure Mode

Settings are saved automatically and persist across app restarts.

## Settings Location

**File**: `src/screens/SettingsScreen.tsx`

**Storage**: AsyncStorage key `@adventure_settings`

**Format**:
```json
{
  "enabled": true,
  "preset": "lite"
}
```

## Preset Details

### Lite Preset
**Recommended for**: Ages 8-10, First-time Adventure Mode players

**Configuration**:
```typescript
{
  creatures: {
    enabled: true,
    count: 2,
    allowedTypes: [CreatureType.CHASER, CreatureType.BLOCKER]
  },
  gates: {
    enabled: true,
    count: 1
  },
  items: {
    enabled: true,
    spawnRate: 'low',
    maxActive: 3,
    allowedCategories: [ItemCategory.DEFENSIVE]
  }
}
```

**Features**:
- 2 creatures (Chaser + Blocker)
- 1 gate with simple unlock
- Low item spawn rate
- Defensive items only (Shield, Speed Boost, Heal)
- Easy creature AI difficulty

**Best For**:
- Learning the basics
- Younger players
- Players who want light challenge
- Introduction to Adventure Mode mechanics

---

### Standard Preset
**Recommended for**: Ages 10-11, Experienced players

**Configuration**:
```typescript
{
  creatures: {
    enabled: true,
    count: 3,
    allowedTypes: [
      CreatureType.CHASER,
      CreatureType.FOG_DEMON,
      CreatureType.BLOCKER
    ]
  },
  gates: {
    enabled: true,
    count: 2
  },
  items: {
    enabled: true,
    spawnRate: 'medium',
    maxActive: 4,
    allowedCategories: [
      ItemCategory.DEFENSIVE,
      ItemCategory.OFFENSIVE,
      ItemCategory.UTILITY
    ]
  }
}
```

**Features**:
- 3 creatures (Chaser + Fog Demon + Blocker)
- 2 gates (mix of simple and double-lock)
- Medium item spawn rate
- All item categories available
- Medium creature AI difficulty

**Best For**:
- Balanced challenge
- Players comfortable with Lite preset
- Full feature experience
- Strategic gameplay

---

### Chaos Preset
**Recommended for**: Ages 11-12, Advanced players

**Configuration**:
```typescript
{
  creatures: {
    enabled: true,
    count: 5,
    allowedTypes: [
      CreatureType.CHASER,
      CreatureType.FOG_DEMON,
      CreatureType.BLOCKER,
      CreatureType.FLASHER
    ]
  },
  gates: {
    enabled: true,
    count: 3
  },
  items: {
    enabled: true,
    spawnRate: 'high',
    maxActive: 6,
    allowedCategories: [
      ItemCategory.DEFENSIVE,
      ItemCategory.OFFENSIVE,
      ItemCategory.UTILITY
    ]
  }
}
```

**Features**:
- 5 creatures (all types including Flasher)
- 3 gates (including sequence gates)
- High item spawn rate
- All item categories with epic drops
- Hard creature AI difficulty

**Best For**:
- Maximum challenge
- Experienced Adventure Mode players
- Chaotic, fast-paced gameplay
- Older age group (11-12)

## Implementation Details

### Settings Screen UI

**Toggle Switch**:
```tsx
<Switch
  value={adventureMode}
  onValueChange={handleAdventureModeToggle}
  trackColor={{
    false: COLORS.UI.BORDER_LIGHT,
    true: COLORS.PRIMARY.ELECTRIC_BLUE
  }}
  thumbColor={
    adventureMode
      ? COLORS.PRIMARY.SUNSHINE_YELLOW
      : COLORS.BACKGROUNDS.LIGHT
  }
/>
```

**Preset Buttons**:
```tsx
<TouchableOpacity
  onPress={() => handlePresetChange(AdventurePreset.LITE)}
  style={[
    styles.presetButton,
    adventurePreset === AdventurePreset.LITE && styles.presetButtonActive
  ]}
>
  <Text style={styles.presetTitle}>LITE</Text>
  <Text style={styles.presetDescription}>
    {getPresetDescription(AdventurePreset.LITE)}
  </Text>
</TouchableOpacity>
```

### State Management

**Loading Settings**:
```typescript
const loadAdventureSettings = async () => {
  try {
    const saved = await AsyncStorage.getItem('@adventure_settings');
    if (saved) {
      const parsed = JSON.parse(saved);
      setAdventureMode(parsed.enabled);
      setAdventurePreset(parsed.preset);
    }
  } catch (error) {
    console.error('Failed to load adventure settings:', error);
  }
};
```

**Saving Settings**:
```typescript
const saveAdventureSettings = async (
  enabled: boolean,
  preset: AdventurePreset
) => {
  try {
    await AsyncStorage.setItem('@adventure_settings', JSON.stringify({
      enabled,
      preset
    }));
  } catch (error) {
    console.error('Failed to save adventure settings:', error);
  }
};
```

### Game Integration

**Loading in GameScreen**:
```typescript
const adventureManager = new AdventureGameStateManager();
await adventureManager.initialize(mazeData, VISUAL.CELL_SIZE);
  ↓
AdventureGameStateManager.loadSettings()
  ↓
if (settings.enabled) {
  config = ADVENTURE_PRESETS[settings.preset];
  // Initialize systems...
}
```

## User Experience Flow

### First Time Enabling

1. User opens Settings
2. Sees "Adventure Mode" section
3. Toggles switch to ON
4. Preset selector appears (defaults to Lite)
5. Info box explains preset recommendations
6. User selects preset
7. Settings auto-save
8. User starts new game
9. Tutorial modal appears (first time only)
10. Adventure Mode is now active

### Changing Presets

1. User opens Settings (Adventure Mode already enabled)
2. Sees current preset highlighted
3. Taps different preset button
4. Button highlights, haptic feedback
5. Settings auto-save
6. Next game uses new preset

### Disabling Adventure Mode

1. User opens Settings
2. Toggles "Enable Adventure Mode" to OFF
3. Preset selector disappears
4. Settings auto-save (preset preserved for re-enable)
5. Next game is Classic mode
6. All Adventure systems disabled

## Accessibility Features

### Visual
- High contrast preset buttons
- Active state clearly indicated
- Readable fonts (16px+ for body text)
- Color-blind friendly indicators

### Haptic Feedback
- Light haptic on toggle
- Light haptic on preset selection
- Confirms user action

### Screen Reader Support
```tsx
<Switch
  accessibilityLabel="Toggle Adventure Mode"
  accessibilityRole="switch"
/>

<TouchableOpacity
  accessibilityLabel="Select Lite preset"
  accessibilityHint="2 creatures, 1 gate, defensive items only"
  accessibilityRole="button"
>
```

## Troubleshooting

### Settings Not Saving

**Problem**: Settings revert after app restart

**Solutions**:
1. Check AsyncStorage permissions
2. Verify no errors in console
3. Clear app data and re-save
4. Check for storage quota issues

**Debug Code**:
```typescript
// Add to saveAdventureSettings
console.log('Saving settings:', { enabled, preset });
const result = await AsyncStorage.setItem('@adventure_settings', JSON.stringify({ enabled, preset }));
console.log('Save result:', result);

// Add to loadAdventureSettings
const raw = await AsyncStorage.getItem('@adventure_settings');
console.log('Raw saved data:', raw);
```

### Preset Not Applying

**Problem**: Selected preset doesn't match in-game behavior

**Solutions**:
1. Verify `AdventureGameStateManager.initialize()` called
2. Check `ADVENTURE_PRESETS` configuration
3. Ensure settings loaded before game initialization
4. Check for race conditions in async loading

**Debug Code**:
```typescript
// In AdventureGameStateManager.initialize()
console.log('Loading preset:', settings.preset);
console.log('Config:', this.state.config);
console.log('Creature count:', this.state.config.creatures.count);
```

### Toggle Not Responding

**Problem**: Switch doesn't toggle or state reverts

**Solutions**:
1. Check `handleAdventureModeToggle` is called
2. Verify state updates correctly
3. Check for conflicting state management
4. Ensure no errors in save function

**Debug Code**:
```typescript
const handleAdventureModeToggle = (value: boolean) => {
  console.log('Toggle to:', value);
  setAdventureMode(value);
  saveAdventureSettings(value, adventurePreset);
};
```

## Advanced Configuration

### Custom Presets (Future)

For developers wanting to add custom presets:

```typescript
// In AdventureConfig.ts
export const ADVENTURE_PRESETS: Record<AdventurePreset, AdventureModeConfig> = {
  // ... existing presets

  [AdventurePreset.CUSTOM]: {
    enabled: true,
    preset: AdventurePreset.CUSTOM,
    creatures: {
      enabled: true,
      count: 4,
      allowedTypes: [CreatureType.CHASER, CreatureType.FOG_DEMON]
    },
    gates: {
      enabled: true,
      count: 2
    },
    items: {
      enabled: true,
      spawnRate: 'medium',
      maxActive: 5,
      allowedCategories: [ItemCategory.DEFENSIVE, ItemCategory.UTILITY]
    }
  }
};
```

### Dynamic Preset Adjustment

For adaptive difficulty based on player performance:

```typescript
// In AdventureGameStateManager
adjustDifficulty(playerPerformance: 'good' | 'average' | 'poor') {
  if (playerPerformance === 'poor' && this.state.config) {
    // Reduce creature count
    this.state.config.creatures.count = Math.max(1, this.state.config.creatures.count - 1);

    // Increase item spawn
    if (this.state.config.items.spawnRate === 'low') {
      this.state.config.items.spawnRate = 'medium';
    }
  }
  // Re-initialize with adjusted config
}
```

## Best Practices

### For Users

1. **Start with Lite**: Don't skip to Chaos immediately
2. **Read Tutorial**: First-time modal provides valuable info
3. **Adjust as Needed**: If too easy/hard, change preset
4. **Enable Haptics**: Improves feedback for actions

### For Developers

1. **Always validate**: Check settings exist before using
2. **Handle errors**: AsyncStorage can fail
3. **Provide defaults**: Graceful fallback if settings missing
4. **Test persistence**: Verify settings survive app restart
5. **Document changes**: Update this guide when adding presets

## Migration Guide

### Adding New Preset

1. Add to `AdventurePreset` enum
2. Define configuration in `ADVENTURE_PRESETS`
3. Add description to `getPresetDescription()`
4. Add button to `SettingsScreen.tsx`
5. Test initialization and gameplay
6. Update documentation

### Changing Existing Preset

1. Modify configuration in `ADVENTURE_PRESETS`
2. Test thoroughly for balance
3. Update description if needed
4. Version settings if breaking change
5. Update documentation

## Appendix

### Complete Settings Schema

```typescript
interface AdventureSettings {
  enabled: boolean;
  preset: 'lite' | 'standard' | 'chaos';
}

interface AdventureModeConfig {
  enabled: boolean;
  preset: AdventurePreset;

  creatures: {
    enabled: boolean;
    count: number;
    allowedTypes: CreatureType[];
  };

  gates: {
    enabled: boolean;
    count: number;
  };

  items: {
    enabled: boolean;
    spawnRate: 'low' | 'medium' | 'high';
    maxActive: number;
    allowedCategories: ItemCategory[];
  };
}
```

### Storage Keys Reference

- `@adventure_settings` - Main settings (enabled + preset)
- `@adventure_tutorial_completed` - Tutorial completion flag

### Related Files

- `src/game/config/AdventureConfig.ts` - Preset definitions
- `src/screens/SettingsScreen.tsx` - UI implementation
- `src/game/AdventureGameState.ts` - State management
- `ADVENTURE_MODE_INTEGRATION.md` - Technical integration guide

---

**Document Version**: 1.0
**Last Updated**: 2025-11-13
**Status**: Production Ready
