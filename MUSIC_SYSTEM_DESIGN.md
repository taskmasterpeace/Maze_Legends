# Music System - Implementation Guide

**Purpose**: Add background music to Maze Legends with context-aware track selection and full user control

---

## 🎵 System Overview

### Features
- ✅ **Background Music** - Contextual tracks for different game states
- ✅ **Dynamic Switching** - Seamless transitions between tracks
- ✅ **Volume Control** - Independent music volume (separate from SFX)
- ✅ **Music Packs** - Unlockable music collections
- ✅ **Loop Support** - Continuous playback with smooth looping
- ✅ **Pause/Resume** - Handles app backgrounding
- ✅ **Crossfade** - Smooth transitions between tracks

---

## 📁 File Structure

### Where to Put Music Files

```
MazeLegends/
├── assets/
│   └── audio/
│       └── music/
│           ├── menu/
│           │   ├── main_menu.mp3
│           │   ├── single_player_menu.mp3
│           │   └── settings_menu.mp3
│           ├── gameplay/
│           │   ├── racing_easy.mp3
│           │   ├── racing_medium.mp3
│           │   ├── racing_hard.mp3
│           │   ├── adventure_lite.mp3
│           │   ├── adventure_standard.mp3
│           │   └── adventure_chaos.mp3
│           ├── campaign/
│           │   ├── world1_theme.mp3
│           │   ├── world2_theme.mp3
│           │   ├── world3_theme.mp3
│           │   ├── world4_theme.mp3
│           │   ├── world5_theme.mp3
│           │   └── boss_battle.mp3
│           ├── time_trial/
│           │   ├── speedrun_mode.mp3
│           │   └── ghost_race.mp3
│           ├── result/
│           │   ├── victory.mp3
│           │   ├── defeat.mp3
│           │   └── level_complete.mp3
│           └── special/
│               ├── achievement_unlock.mp3
│               ├── level_up.mp3
│               └── daily_challenge.mp3
```

### Recommended Music Tracks

**Total Needed**: 20-25 tracks

**Priority 1 - Essential (6 tracks)**:
1. Main menu theme (calm, welcoming)
2. Gameplay racing (upbeat, energetic)
3. Boss battle (intense, dramatic)
4. Victory (triumphant, celebratory)
5. Defeat (sympathetic, encouraging)
6. Adventure mode (mysterious, exciting)

**Priority 2 - Enhanced (8 tracks)**:
7. Single-player menu (focused energy)
8. World 1 theme (beginner-friendly)
9. World 2 theme (forest vibes)
10. World 3 theme (crystal/cave ambiance)
11. World 4 theme (sky/clouds feel)
12. World 5 theme (epic/legendary)
13. Time trial (fast-paced, intense)
14. Achievement unlock (short jingle, 5-10 seconds)

**Priority 3 - Polish (6 tracks)**:
15. Campaign map (exploration feel)
16. Daily challenge (special event)
17. Level up (short jingle, 3-5 seconds)
18. Settings menu (calm background)
19. Profile screen (personal, reflective)
20. Loading screen (ambient loop)

---

## 🎼 Music Specifications

### File Format
- **Format**: MP3 (best compatibility)
- **Alternative**: M4A, AAC (also supported)
- **Sample Rate**: 44.1 kHz (standard)
- **Bitrate**: 128-192 kbps (good quality, reasonable size)
- **Channels**: Stereo

### Duration Guidelines
- **Menu tracks**: 1-2 minutes (looping)
- **Gameplay tracks**: 2-3 minutes (looping)
- **Boss battles**: 2-4 minutes (looping)
- **Result tracks**: 30-60 seconds (non-looping or short loop)
- **Jingles** (achievement, level-up): 3-10 seconds (non-looping)

### File Size Targets
- **Menu/Gameplay**: 1-3 MB per track
- **Jingles**: 50-200 KB per track
- **Total music**: 30-50 MB (acceptable for game)

---

## 🏗️ Implementation Architecture

### MusicManager Class

**File**: `src/utils/musicManager.ts`

```typescript
class MusicManager {
  // Core functionality
  - playTrack(trackName: string, loop: boolean): Promise<void>
  - stopCurrentTrack(): void
  - pauseMusic(): void
  - resumeMusic(): void
  - setVolume(volume: number): void
  - crossfadeToTrack(newTrack: string, duration: number): Promise<void>

  // State management
  - isPlaying(): boolean
  - getCurrentTrack(): string | null
  - getVolume(): number

  // Music packs (unlockable)
  - setMusicPack(packId: string): void
  - getCurrentPack(): string
}
```

### Music Context System

Maps game states to appropriate music:

```typescript
const MUSIC_CONTEXTS = {
  HOME_SCREEN: 'menu/main_menu.mp3',
  SINGLE_PLAYER_MENU: 'menu/single_player_menu.mp3',
  SETTINGS: 'menu/settings_menu.mp3',

  MULTIPLAYER_GAME: 'gameplay/racing_easy.mp3',
  SINGLE_PLAYER_EASY: 'gameplay/racing_easy.mp3',
  SINGLE_PLAYER_MEDIUM: 'gameplay/racing_medium.mp3',
  SINGLE_PLAYER_HARD: 'gameplay/racing_hard.mp3',

  ADVENTURE_LITE: 'gameplay/adventure_lite.mp3',
  ADVENTURE_STANDARD: 'gameplay/adventure_standard.mp3',
  ADVENTURE_CHAOS: 'gameplay/adventure_chaos.mp3',

  CAMPAIGN_WORLD_1: 'campaign/world1_theme.mp3',
  CAMPAIGN_WORLD_2: 'campaign/world2_theme.mp3',
  CAMPAIGN_WORLD_3: 'campaign/world3_theme.mp3',
  CAMPAIGN_WORLD_4: 'campaign/world4_theme.mp3',
  CAMPAIGN_WORLD_5: 'campaign/world5_theme.mp3',
  BOSS_BATTLE: 'campaign/boss_battle.mp3',

  TIME_TRIAL: 'time_trial/speedrun_mode.mp3',
  TIME_TRIAL_GHOST: 'time_trial/ghost_race.mp3',

  VICTORY: 'result/victory.mp3',
  DEFEAT: 'result/defeat.mp3',
  LEVEL_COMPLETE: 'result/level_complete.mp3',

  // Jingles (short, play once)
  ACHIEVEMENT_UNLOCK: 'special/achievement_unlock.mp3',
  LEVEL_UP: 'special/level_up.mp3',
  DAILY_CHALLENGE: 'special/daily_challenge.mp3'
};
```

---

## 🎛️ Settings Integration

### SettingsScreen Updates

Add music controls section:

```typescript
<View style={styles.section}>
  <Text style={styles.sectionTitle}>Music</Text>

  {/* Music On/Off Toggle */}
  <View style={styles.settingRow}>
    <Text style={styles.settingLabel}>Background Music</Text>
    <Switch
      value={musicEnabled}
      onValueChange={handleMusicToggle}
    />
  </View>

  {/* Volume Slider (when music enabled) */}
  {musicEnabled && (
    <View style={styles.settingRow}>
      <Text style={styles.settingLabel}>Music Volume</Text>
      <Slider
        value={musicVolume}
        onValueChange={handleMusicVolumeChange}
        minimumValue={0}
        maximumValue={1}
        step={0.1}
      />
      <Text>{Math.round(musicVolume * 100)}%</Text>
    </View>
  )}

  {/* Music Pack Selection (unlockable) */}
  {musicPacksUnlocked.length > 1 && (
    <View style={styles.settingRow}>
      <Text style={styles.settingLabel}>Music Pack</Text>
      <Picker
        selectedValue={selectedMusicPack}
        onValueChange={handleMusicPackChange}
      >
        <Picker.Item label="Default 🎵" value="default" />
        <Picker.Item label="Retro 🎮" value="retro" />
        <Picker.Item label="Orchestra 🎻" value="orchestra" />
        <Picker.Item label="Electronic 🎹" value="electronic" />
      </Picker>
    </View>
  )}
</View>
```

---

## 🎮 Integration Points

### 1. HomeScreen
```typescript
useEffect(() => {
  musicManager.playTrack('HOME_SCREEN', true);
  return () => musicManager.stopCurrentTrack();
}, []);
```

### 2. GameScreen
```typescript
useEffect(() => {
  // Determine music based on mode and difficulty
  let musicContext = 'MULTIPLAYER_GAME';

  if (mode === 'campaign') {
    if (isBossLevel) {
      musicContext = 'BOSS_BATTLE';
    } else {
      musicContext = `CAMPAIGN_WORLD_${worldId}`;
    }
  } else if (mode === 'time_trial') {
    musicContext = hasGhost ? 'TIME_TRIAL_GHOST' : 'TIME_TRIAL';
  } else if (adventureMode) {
    musicContext = `ADVENTURE_${adventurePreset.toUpperCase()}`;
  } else if (mode === 'single_player') {
    musicContext = `SINGLE_PLAYER_${aiDifficulty.toUpperCase()}`;
  }

  musicManager.crossfadeToTrack(musicContext, 1000); // 1 second crossfade

  return () => musicManager.fadeOutAndStop(500);
}, [mode, worldId, adventureMode]);
```

### 3. Result Screen
```typescript
useEffect(() => {
  const resultMusic = isWinner ? 'VICTORY' : 'DEFEAT';
  musicManager.playTrack(resultMusic, false); // Don't loop result music
}, [isWinner]);
```

### 4. Achievement Notification
```typescript
const showAchievementNotification = () => {
  musicManager.playJingle('ACHIEVEMENT_UNLOCK'); // Plays on top of current music
  // ... show notification UI
};
```

---

## 📦 Music Packs (Unlockable Content)

### Default Pack (Free)
- Starter music included with game
- Kid-friendly, upbeat tracks
- Covers all game modes

### Retro Pack (Level 20 Unlock)
- 8-bit style chiptune music
- Nostalgic gaming vibes
- Unlocked at player level 20

### Orchestra Pack (Level 30 Unlock)
- Orchestral arrangements
- Epic, cinematic feel
- Unlocked at player level 30

### Electronic Pack (Level 40 Unlock)
- Electronic/EDM tracks
- High-energy, modern sound
- Unlocked at player level 40

### Custom Pack (Future Feature)
- Allow users to select their own music
- Import from device music library
- Premium feature or level 50 unlock

---

## 🛠️ Implementation Steps

### Step 1: Add Music Files
```bash
# Create music directory structure
mkdir -p MazeLegends/assets/audio/music/{menu,gameplay,campaign,time_trial,result,special}

# Copy your MP3 files to appropriate folders
# (You'll provide these files)
```

### Step 2: Update react-native.config.js
```javascript
// Ensure assets are included in build
module.exports = {
  project: {
    ios: {},
    android: {}
  },
  assets: [
    './assets/fonts/',
    './assets/audio/'  // Include audio assets
  ]
};
```

### Step 3: Link Assets (React Native CLI)
```bash
npx react-native link
```

### Step 4: Create MusicManager
Implement the `src/utils/musicManager.ts` with:
- react-native-sound for playback
- Crossfade logic
- Volume control
- AsyncStorage persistence

### Step 5: Integrate with Screens
Add music playback calls to:
- HomeScreen
- GameScreen
- Result screens
- SettingsScreen

### Step 6: Add Settings UI
Update SettingsScreen with music controls

### Step 7: Test on Device
- Test all music transitions
- Verify looping works
- Check volume control
- Test app backgrounding

---

## 🎼 Music Integration Workflow

### When You Provide Music Files

1. **Send me the MP3 files** (or provide download links)
2. **Tell me your preferences**:
   - Which track for which context?
   - Should tracks loop?
   - Preferred crossfade duration?
   - Volume balance with SFX?

3. **I'll implement**:
   - Create directory structure
   - Place files in correct locations
   - Update MusicManager with track mappings
   - Integrate with all screens
   - Add settings controls
   - Test and validate

---

## 🎵 Music Recommendations

### Style Guidelines (Ages 8-12)

**Good**:
- Upbeat, positive energy
- Clear melodies
- Moderate tempo (not too slow, not too frantic)
- Instrumental or minimal vocals
- Loopable without obvious seams
- Kid-appropriate themes

**Avoid**:
- Dark or scary themes
- Jarring transitions
- Lyrics with inappropriate content
- Overly complex/avant-garde
- Very loud or harsh sounds
- Copyright issues (use royalty-free or licensed)

### Sources for Royalty-Free Music

If you don't have music yet:
- **Epidemic Sound** - High quality, game music
- **Artlist** - Professional music library
- **AudioJungle** - Purchase individual tracks
- **Free Music Archive** - Creative commons
- **Incompetech** - Free with attribution
- **Bensound** - Free loops and tracks
- **YouTube Audio Library** - Free music

---

## 🧪 Testing Checklist

After implementation:

- [ ] Music plays on app launch
- [ ] Music transitions between screens
- [ ] Crossfades are smooth
- [ ] Volume control works
- [ ] Music can be muted
- [ ] Music persists across screen changes
- [ ] Music pauses when app backgrounds
- [ ] Music resumes when app foregrounds
- [ ] No music overlap/conflicts
- [ ] Loops are seamless
- [ ] Jingles play correctly
- [ ] Settings persist across app restarts
- [ ] No performance impact (60 FPS maintained)
- [ ] No memory leaks from audio files

---

## 📊 Performance Considerations

### Memory Usage
- **Preload** frequently used tracks (menu, gameplay)
- **Load on-demand** for less common tracks (boss battles)
- **Unload** tracks when not needed
- **Compress** files appropriately (128-192 kbps)

### File Size Budget
- Total music: 30-50 MB (acceptable)
- Single track: Max 3 MB
- Jingles: Max 500 KB
- Keep total app size under 200 MB for App Store

### CPU Impact
- Modern devices handle MP3 decoding easily
- Crossfading uses minimal CPU
- No impact on 60 FPS target
- Test on older iPads (2018+) to verify

---

## 🎯 Next Steps

1. **Provide your MP3 files** or tell me:
   - Upload them somewhere (Google Drive, Dropbox, etc.)
   - Or describe what you want and I'll recommend sources
   - Or let me know if you want me to proceed with placeholder structure

2. **Specify preferences**:
   - Which mood for each game mode?
   - Loop all tracks or just some?
   - Crossfade duration (500ms, 1000ms, 2000ms)?
   - Default volume level?

3. **I'll implement**:
   - Complete MusicManager system
   - Integrate with all screens
   - Add settings controls
   - Test and validate
   - Provide usage guide

---

## 💡 Quick Implementation Preview

Once you provide files, implementation will include:

**File**: `src/utils/musicManager.ts` (~400 lines)
**File**: `src/utils/musicTracks.ts` (~100 lines) - Track definitions
**Updates**: SettingsScreen.tsx (~50 lines added)
**Updates**: HomeScreen.tsx (~10 lines added)
**Updates**: GameScreen.tsx (~30 lines added)
**Updates**: Result screens (~10 lines each)
**Tests**: musicManager.test.ts (~200 lines)
**Docs**: MUSIC_IMPLEMENTATION.md (~300 lines)

**Total**: ~1,200 lines of code + your music files

---

Ready to proceed! Just send me your music files (or links to them), and I'll integrate everything into Maze Legends with full playback control, context-aware switching, and user settings. 🎵
