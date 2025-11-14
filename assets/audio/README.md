# Audio Assets Guide for Maze Legends

This directory contains all audio assets for Maze Legends, including background music and sound effects.

## Directory Structure

```
assets/audio/
├── music/              # Background music tracks (MP3 format)
│   ├── menu/          # Menu screen music (3 tracks)
│   ├── gameplay/      # Gameplay music (6 tracks)
│   ├── campaign/      # Campaign mode music (6 tracks)
│   ├── time_trial/    # Time trial music (2 tracks)
│   ├── result/        # Result screen music (3 tracks)
│   └── special/       # Special event jingles (3 tracks)
│
├── sfx/               # Sound effects (MP3 format)
│   └── *.mp3          # Individual sound effect files (19 total)
│
└── README.md          # This file
```

## Adding Music Files

### Quick Start

1. Remove the `.placeholder` extension from any music file you want to replace
2. Place your MP3 file with the exact same name in the same directory
3. Restart the app to load the new music

### Music Categories

#### Menu Music (3 files)
- `menu/main_menu.mp3` - Main menu/home screen background music
- `menu/single_player_menu.mp3` - Single player menu selection screen
- `menu/settings_menu.mp3` - Settings screen music

#### Gameplay Music (6 files)
- `gameplay/racing_easy.mp3` - Easy difficulty racing mode
- `gameplay/racing_medium.mp3` - Medium difficulty racing mode
- `gameplay/racing_hard.mp3` - Hard/Expert difficulty racing mode
- `gameplay/adventure_lite.mp3` - Adventure Mode Lite preset
- `gameplay/adventure_standard.mp3` - Adventure Mode Standard preset
- `gameplay/adventure_chaos.mp3` - Adventure Mode Chaos preset

#### Campaign Music (6 files)
- `campaign/world1_theme.mp3` - World 1 (Levels 1-5) theme
- `campaign/world2_theme.mp3` - World 2 (Levels 6-10) theme
- `campaign/world3_theme.mp3` - World 3 (Levels 11-15) theme
- `campaign/world4_theme.mp3` - World 4 (Levels 16-20) theme
- `campaign/world5_theme.mp3` - World 5 (Levels 21-25) theme
- `campaign/boss_battle.mp3` - Boss battle music

#### Time Trial Music (2 files)
- `time_trial/speedrun_mode.mp3` - Standard time trial mode
- `time_trial/ghost_race.mp3` - Ghost race mode

#### Result Music (3 files)
- `result/victory.mp3` - Victory screen (short jingle, 10-20s)
- `result/defeat.mp3` - Defeat screen (short jingle, 10-20s)
- `result/level_complete.mp3` - Level completion (15-30s)

#### Special Event Music (3 files)
- `special/achievement_unlock.mp3` - Achievement unlocked (3-5s stinger)
- `special/level_up.mp3` - Player level up (3-5s stinger)
- `special/daily_challenge.mp3` - Daily challenge intro (5-8s)

### Music File Requirements

**Format**: MP3
**Sample Rate**: 44.1kHz or 48kHz
**Bit Rate**: 128-192 kbps (balance between quality and file size)
**Channels**: Stereo recommended
**Normalization**: -3dB to -6dB peak (prevents clipping)

**Duration Guidelines**:
- Menu tracks: 1-2 minutes (loopable)
- Gameplay tracks: 2-3 minutes (loopable)
- Campaign tracks: 2-3 minutes (loopable)
- Time trial tracks: 2-3 minutes (loopable)
- Result tracks: 10-30 seconds (non-looping)
- Special event tracks: 3-8 seconds (stingers)

**Looping**:
- All menu and gameplay tracks should loop seamlessly
- Ensure the end transitions smoothly back to the beginning
- Use fade-out at end and fade-in at start if needed

### How Music Selection Works

The game automatically selects appropriate music based on context:

1. **Main Menu**: Plays `main_menu.mp3`
2. **Settings**: Plays `settings_menu.mp3`
3. **Single Player Menu**: Plays `single_player_menu.mp3`

4. **Gameplay - Racing Mode**:
   - Easy difficulty → `racing_easy.mp3`
   - Medium difficulty → `racing_medium.mp3`
   - Hard/Expert difficulty → `racing_hard.mp3`

5. **Gameplay - Adventure Mode**:
   - Lite preset → `adventure_lite.mp3`
   - Standard preset → `adventure_standard.mp3`
   - Chaos preset → `adventure_chaos.mp3`

6. **Campaign Mode**:
   - Levels 1-5 → `world1_theme.mp3`
   - Levels 6-10 → `world2_theme.mp3`
   - Levels 11-15 → `world3_theme.mp3`
   - Levels 16-20 → `world4_theme.mp3`
   - Levels 21-25 → `world5_theme.mp3`
   - Boss battles → `boss_battle.mp3`

7. **Time Trial**:
   - Standard → `speedrun_mode.mp3`
   - With ghost → `ghost_race.mp3`

8. **Results**:
   - Win → `victory.mp3`
   - Lose → `defeat.mp3`
   - Level complete → `level_complete.mp3`

## Adding Sound Effects

### Required Sound Files (19 total)

All sound effects should be placed directly in the `sfx/` directory.

See `sfx/SOUND_EFFECTS_GUIDE.md` for detailed specifications for each sound.

**Quick Reference**:

**Movement** (4 files):
- `swipe_up.mp3` - Upward swipe sound
- `swipe_down.mp3` - Downward swipe sound
- `swipe_left.mp3` - Left swipe sound
- `swipe_right.mp3` - Right swipe sound

**Collisions** (3 files):
- `wall_hit.mp3` - Wall collision
- `creature_hit.mp3` - Creature collision
- `collision.mp3` - Generic collision (fallback)

**Collections** (3 files):
- `key_collect.mp3` - Key pickup
- `gate_unlock.mp3` - Gate unlock
- `item_collect.mp3` - Item pickup

**UI** (5 files):
- `button_press.mp3` - Button press
- `menu_open.mp3` - Menu open
- `menu_close.mp3` - Menu close
- `achievement_popup.mp3` - Achievement notification
- `level_up_popup.mp3` - Level up notification

**Game Events** (4 files):
- `win.mp3` - Win fanfare
- `countdown.mp3` - Countdown beep
- `goal.mp3` - Goal reached
- `tap.mp3` - Generic tap (fallback)

### Sound Effect Requirements

**Format**: MP3
**Sample Rate**: 44.1kHz
**Bit Rate**: 128 kbps (sound effects don't need high bitrate)
**Channels**: Stereo (for directional sounds) or Mono (for simple effects)
**Duration**: See SOUND_EFFECTS_GUIDE.md for specific durations
**Normalization**: -6dB peak (prevents distortion)

## Testing Your Audio

### Testing Music

1. Add your MP3 file to the appropriate directory
2. Launch the app
3. Navigate to the screen/mode that uses that music
4. Verify:
   - Music starts playing smoothly
   - Volume is appropriate
   - No distortion or clipping
   - Loops seamlessly (if applicable)
   - Crossfades work between screens

### Testing Sound Effects

1. Place MP3 files in `sfx/` directory
2. Launch the app
3. Navigate to Settings > Audio
4. Enable Sound Effects
5. Test by performing actions (swipe, collect items, etc.)
6. Verify:
   - Sounds play at appropriate times
   - Volume is balanced
   - No distortion
   - Not too loud or too quiet

## Volume Control

Users can control audio in Settings:

- **Music Volume**: 0-100% (adjustable in 10% increments)
- **SFX Volume**: 0-100% (adjustable in 10% increments)
- **Master Enable/Disable**: Toggle for music and SFX separately

Music and sound effects respect the device's system volume as well.

## Troubleshooting

### Music Not Playing

1. **Check file exists**: Verify MP3 file is in correct directory
2. **Check filename**: Must match exactly (case-sensitive)
3. **Check format**: Must be MP3, not M4A, WAV, or other formats
4. **Check settings**: Music must be enabled in Settings
5. **Check logs**: Look for console warnings about failed loads
6. **Restart app**: Sounds are loaded on app startup

### Music Cuts Off or Stutters

1. **Check file size**: Large files may cause issues, keep under 5MB
2. **Check bit rate**: Use 128-192 kbps, not higher
3. **Check sample rate**: Use 44.1kHz or 48kHz
4. **Check encoding**: Use standard MP3 encoding (not VBR)

### Sound Effects Not Playing

1. **Check file exists**: Verify MP3 file is in `sfx/` directory
2. **Check filename**: Must match exactly from list above
3. **Check format**: Must be MP3
4. **Check settings**: Sound effects must be enabled in Settings
5. **Check volume**: SFX volume must be above 0%

### Poor Loop Quality

1. **Check loop points**: Ensure audio ends at same point it begins
2. **Add crossfade**: Use 100-200ms fade at start and end
3. **Match phase**: Ensure waveform phase matches at loop point
4. **Test in audio editor**: Preview loop before exporting

## Recommended Tools

### Audio Editing
- **Audacity** (Free) - Great for editing, normalizing, and loop testing
- **Reaper** (Free trial) - Professional DAW for music production
- **GarageBand** (Mac, Free) - Easy music creation and editing

### Format Conversion
- **FFmpeg** (Free) - Command-line audio conversion
- **Audacity** (Free) - Can export to MP3
- **Online converters** - CloudConvert, FreeConvert, etc.

### Normalization
- **Audacity**: Effect > Normalize > Set to -3dB or -6dB
- **FFmpeg**: `ffmpeg -i input.mp3 -af "loudnorm" output.mp3`

## Where to Find Audio

### Free Music Sources
1. **Incompetech** (incompetech.com) - Royalty-free music
2. **FreePD** (freepd.com) - Public domain music
3. **Purple Planet** (purple-planet.com) - Free game music
4. **Bensound** (bensound.com) - Free music with attribution

### Free Sound Effect Sources
1. **Freesound.org** - Community sound library
2. **ZapSplat.com** - Free game sounds
3. **Sonniss GDC** - Annual free bundles
4. **OpenGameArt.org** - Game-specific sounds

### Paid Sources
1. **Unity Asset Store** - Game audio packs ($5-50)
2. **AudioJungle** - Individual tracks and packs ($1-50)
3. **Epidemic Sound** - Subscription service ($15/month)
4. **Artlist** - Subscription service ($16/month)

## License Considerations

When adding audio to your game:

1. **Commercial Use**: Ensure you have rights for commercial use
2. **Attribution**: Some free music requires attribution
3. **Royalty-Free**: Recommended for game development
4. **Public Domain**: Safe to use without restrictions
5. **Creative Commons**: Check specific license terms

Always keep track of:
- Source URL
- License type
- Attribution requirements
- Commercial use permission

## File Size Optimization

Target file sizes:
- Menu music: 1-2 MB per track
- Gameplay music: 2-4 MB per track
- Sound effects: 10-100 KB per file

Total audio budget: ~50-100 MB for all assets

To optimize:
1. Use 128-192 kbps bit rate (not 320 kbps)
2. Use 44.1 kHz sample rate (not 96 kHz)
3. Trim silence at start/end
4. Use mono for non-directional sounds

## Need Help?

If you're having trouble adding audio:

1. Check the console logs for error messages
2. Verify file format with `file` command or audio editor
3. Test with a known-good MP3 file first
4. Consult the SOUND_EFFECTS_GUIDE.md for specific requirements
5. Ensure you're using standard MP3 encoding

## Future Features

Planned audio features:

- **Music Packs**: Allow users to choose different music collections
- **Custom Music**: Let users add their own music files
- **Dynamic Music**: Music that changes based on game intensity
- **Spatial Audio**: 3D positional sound for creatures and items
- **Voice Acting**: Character voices for tutorials and achievements

---

**Version**: 1.0
**Last Updated**: 2025-11-14
**For**: Maze Legends v1.0.0
