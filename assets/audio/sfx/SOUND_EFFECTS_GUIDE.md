# Sound Effects Guide for Maze Legends

This guide provides recommendations for all sound effects needed for Maze Legends. All sounds should be in MP3 format and placed in the `assets/audio/sfx/` directory.

## Overview

Maze Legends uses 19 different sound effects across four categories:
- **Directional Swipes** (4 sounds) - Movement feedback
- **Collisions/Impacts** (3 sounds) - Collision feedback
- **Collections** (3 sounds) - Item pickup feedback
- **UI Sounds** (5 sounds) - Menu and interface feedback
- **Game Events** (4 sounds) - Countdown, win, goal

Total: **19 sound effects**

---

## 1. Directional Swipe Sounds (4 files)

These sounds provide spatial audio feedback for player movement in different directions.

### `swipe_up.mp3`
- **Purpose**: Player swipes up to move forward
- **Style**: Ascending whoosh sound
- **Duration**: 100-200ms
- **Pitch**: Higher pitch (600-800 Hz start)
- **Characteristics**:
  - Quick, clean whoosh
  - Ascending frequency
  - Slight stereo widening
- **Recommendation**: "Whoosh Up" or "Swish Ascend" type sounds

### `swipe_down.mp3`
- **Purpose**: Player swipes down to move backward
- **Style**: Descending whoosh sound
- **Duration**: 100-200ms
- **Pitch**: Lower pitch (300-500 Hz start)
- **Characteristics**:
  - Quick, clean whoosh
  - Descending frequency
  - Slightly deeper than up
- **Recommendation**: "Whoosh Down" or "Swish Descend" type sounds

### `swipe_left.mp3`
- **Purpose**: Player swipes left to move left
- **Style**: Left-panned lateral whoosh
- **Duration**: 100-200ms
- **Pitch**: Mid-range (400-600 Hz)
- **Characteristics**:
  - Pan from center to left
  - Horizontal movement feel
  - Clean, directional
- **Recommendation**: "Whoosh Left" with stereo panning

### `swipe_right.mp3`
- **Purpose**: Player swipes right to move right
- **Style**: Right-panned lateral whoosh
- **Duration**: 100-200ms
- **Pitch**: Mid-range (400-600 Hz)
- **Characteristics**:
  - Pan from center to right
  - Mirror of left swipe
  - Clean, directional
- **Recommendation**: "Whoosh Right" with stereo panning

**Tips for Swipe Sounds**:
- Keep them short and snappy
- Avoid harsh or startling sounds
- Ensure all four sound related but distinct
- Test at various volumes to ensure they don't get annoying with repeated use

---

## 2. Collision/Impact Sounds (3 files)

### `wall_hit.mp3`
- **Purpose**: Player bumps into a maze wall
- **Style**: Soft, kid-friendly bump/thud
- **Duration**: 150-300ms
- **Pitch**: Mid-low (200-400 Hz)
- **Characteristics**:
  - Gentle, not harsh
  - Slightly padded/muffled
  - Not punishing or scary
  - Like bumping into a cushion
- **Recommendation**: "Soft Thud", "Padded Bump", "Gentle Impact"
- **Avoid**: Glass breaking, harsh crashes, painful sounds

### `creature_hit.mp3`
- **Purpose**: Player collides with a creature in Adventure Mode
- **Style**: Slightly different bump sound
- **Duration**: 150-300ms
- **Pitch**: Mid (300-500 Hz) - higher than wall hit
- **Characteristics**:
  - Bouncy, less rigid than wall
  - Playful, not threatening
  - Could have slight "boing" quality
  - Distinctive from wall hit
- **Recommendation**: "Soft Boing", "Creature Bump", "Playful Impact"

### `collision.mp3` (Legacy - Optional)
- **Purpose**: Generic collision (fallback)
- **Style**: General bump sound
- **Duration**: 150-300ms
- **Note**: Used as fallback if wall_hit.mp3 not available

---

## 3. Collection Sounds (3 files)

### `key_collect.mp3`
- **Purpose**: Player picks up a key in Adventure Mode
- **Style**: Pleasant chime/ding
- **Duration**: 200-400ms
- **Pitch**: Mid-high (800-1200 Hz)
- **Characteristics**:
  - Clear, bell-like tone
  - Positive and rewarding
  - Slightly magical quality
  - Could have gentle reverb tail
- **Recommendation**: "Bell Ding", "Chime Collect", "Key Pickup"
- **Reference**: Zelda rupee collect, Mario coin (but softer)

### `gate_unlock.mp3`
- **Purpose**: Player unlocks a gate with a key
- **Style**: Satisfying mechanical unlock/click
- **Duration**: 300-500ms
- **Pitch**: Low-mid (150-400 Hz)
- **Characteristics**:
  - Mechanical "clunk" or "ka-chunk"
  - Heavy, satisfying
  - Could have metal-on-metal quality
  - Sense of opening/release
- **Recommendation**: "Lock Open", "Gate Unlock", "Latch Release"

### `item_collect.mp3`
- **Purpose**: Player picks up power-up items
- **Style**: Uplifting pickup sound
- **Duration**: 200-400ms
- **Pitch**: High (1000-1500 Hz)
- **Characteristics**:
  - Sparkly, positive
  - Quick ascending tone
  - Magical/fantastical
  - Rewarding feeling
- **Recommendation**: "Power Up", "Item Get", "Collectible Pickup"
- **Reference**: Mario power-up, Sonic ring

---

## 4. UI Sounds (5 files)

### `button_press.mp3`
- **Purpose**: Player presses a menu button
- **Style**: Clean, satisfying click
- **Duration**: 50-150ms
- **Pitch**: Mid (400-600 Hz)
- **Characteristics**:
  - Crisp, immediate
  - Tactile feel
  - Not too loud
  - Professional
- **Recommendation**: "UI Click", "Button Tap", "Menu Select"

### `menu_open.mp3`
- **Purpose**: Menu or modal opens
- **Style**: Slide-in/appear sound
- **Duration**: 200-400ms
- **Pitch**: Rising (400-800 Hz)
- **Characteristics**:
  - Whoosh or slide quality
  - Ascending pitch
  - Smooth entrance
  - Welcoming
- **Recommendation**: "Menu Appear", "Slide In", "UI Open"

### `menu_close.mp3`
- **Purpose**: Menu or modal closes
- **Style**: Slide-out/dismiss sound
- **Duration**: 200-400ms
- **Pitch**: Falling (800-400 Hz)
- **Characteristics**:
  - Opposite of menu_open
  - Descending pitch
  - Smooth exit
  - Gentle dismissal
- **Recommendation**: "Menu Dismiss", "Slide Out", "UI Close"

### `achievement_popup.mp3`
- **Purpose**: Achievement notification appears
- **Style**: Celebratory chime
- **Duration**: 300-500ms
- **Pitch**: High (1000-2000 Hz)
- **Characteristics**:
  - Triumphant, positive
  - Multi-note melody possible
  - Attention-grabbing but pleasant
  - Sense of accomplishment
- **Recommendation**: "Achievement", "Success Chime", "Trophy Unlock"

### `level_up_popup.mp3`
- **Purpose**: Player levels up
- **Style**: Short success fanfare
- **Duration**: 400-600ms
- **Pitch**: Mid-high (600-1500 Hz)
- **Characteristics**:
  - Fanfare-like
  - Ascending notes
  - Celebratory
  - More elaborate than achievement
- **Recommendation**: "Level Up", "Rank Up", "Victory Fanfare (short)"

---

## 5. Game Event Sounds (4 files)

### `win.mp3`
- **Purpose**: Player wins the race/level
- **Style**: Victory fanfare
- **Duration**: 1-2 seconds
- **Pitch**: Full range, melodic
- **Characteristics**:
  - Triumphant, celebratory
  - Can be multi-note melody
  - Exciting but not overly long
  - Kid-friendly victory theme
- **Recommendation**: "Victory", "Win Fanfare", "Success Theme"

### `countdown.mp3`
- **Purpose**: Countdown beep (3, 2, 1, GO)
- **Style**: Electronic beep
- **Duration**: 100-200ms
- **Pitch**: Mid-high (800-1000 Hz)
- **Characteristics**:
  - Clear, audible
  - Electronic beep tone
  - Consistent with racing games
  - Builds anticipation
- **Recommendation**: "Beep", "Countdown Tick", "Race Start Beep"

### `goal.mp3`
- **Purpose**: Player reaches the goal/finish
- **Style**: Arrival/completion sound
- **Duration**: 300-600ms
- **Pitch**: Rising (600-1200 Hz)
- **Characteristics**:
  - Satisfying completion
  - Positive, conclusive
  - Not as elaborate as "win"
  - Checkpoint-like
- **Recommendation**: "Goal Reach", "Checkpoint", "Arrival"

### `tap.mp3` (Legacy)
- **Purpose**: Generic tap/button sound
- **Style**: Simple tap
- **Duration**: 50-100ms
- **Note**: Used as fallback for button_press if not available

---

## Recommended Sound Sources

### Free Sources
1. **Freesound.org**
   - Search for: "whoosh", "button click", "chime", "beep"
   - Filter by Creative Commons license
   - High quality community sounds

2. **ZapSplat.com**
   - Free account required
   - Huge library of game sounds
   - Search categories: UI, Game, Cartoon

3. **Sonniss Game Audio GDC Bundles**
   - Annual free bundles
   - Professional quality
   - Searchable library

4. **OpenGameArt.org**
   - Game-specific sounds
   - Various licenses
   - Community contributions

### Paid Sources
1. **Unity Asset Store**
   - "Casual Game SFX" packs
   - "UI Sound Effects" collections
   - Usually $5-30 per pack

2. **AudioJungle (Envato)**
   - Individual sounds or packs
   - High quality, royalty-free
   - Search: "game UI", "cartoon", "casual game"

3. **GameAudioGDC.com**
   - Professional game audio
   - Curated collections
   - Indie-friendly pricing

---

## Technical Specifications

### Format Requirements
- **File Format**: MP3
- **Sample Rate**: 44.1kHz or 48kHz
- **Bit Rate**: 128-192 kbps (balance quality/size)
- **Channels**: Stereo (for directional sounds) or Mono (for simple effects)
- **Normalization**: -3dB to -6dB peak (prevent clipping)

### File Naming
- Use exact filenames as listed in this guide
- Lowercase with underscores
- No spaces or special characters
- Must match exactly what soundManager.ts expects

### Quality Guidelines
- No harsh frequencies or distortion
- Clean start and end (no pops/clicks)
- Consistent volume levels across all sounds
- Kid-friendly (no scary or violent sounds)
- Test at various volumes (kids may use at high volume)

---

## Implementation Notes

All sounds are loaded by `soundManager.ts` on app startup. If a sound file is missing:
- The manager logs a warning
- The game continues without that sound
- No crash or error shown to user

Default volumes are set in code:
- Swipes: 30% of master volume
- Collisions: 40-50% of master volume
- Collections: 60-70% of master volume
- UI: 40-50% of master volume
- Game events: 50-80% of master volume

Users can adjust master sound volume in Settings (0-100%).

---

## Testing Checklist

When adding sounds, test the following:

- [ ] All 19 sound files present in `assets/audio/sfx/`
- [ ] Files named exactly as specified
- [ ] Sounds play at appropriate volume
- [ ] No clipping or distortion
- [ ] Directional swipes feel spatially different
- [ ] Collision sounds are not harsh or scary
- [ ] Collection sounds are rewarding
- [ ] UI sounds are professional and clean
- [ ] No awkward silence gaps in sounds
- [ ] Sounds loop gracefully if triggered rapidly
- [ ] Works on both iOS and Android
- [ ] Sounds respect user's volume settings

---

## Quick Reference Table

| Filename | Type | Duration | Pitch | Priority |
|----------|------|----------|-------|----------|
| swipe_up.mp3 | Movement | 100-200ms | High | High |
| swipe_down.mp3 | Movement | 100-200ms | Low | High |
| swipe_left.mp3 | Movement | 100-200ms | Mid | High |
| swipe_right.mp3 | Movement | 100-200ms | Mid | High |
| wall_hit.mp3 | Impact | 150-300ms | Mid-Low | High |
| creature_hit.mp3 | Impact | 150-300ms | Mid | Medium |
| collision.mp3 | Impact | 150-300ms | Mid | Low (fallback) |
| key_collect.mp3 | Collection | 200-400ms | High | High |
| gate_unlock.mp3 | Collection | 300-500ms | Low-Mid | High |
| item_collect.mp3 | Collection | 200-400ms | High | Medium |
| button_press.mp3 | UI | 50-150ms | Mid | Medium |
| menu_open.mp3 | UI | 200-400ms | Rising | Low |
| menu_close.mp3 | UI | 200-400ms | Falling | Low |
| achievement_popup.mp3 | UI | 300-500ms | High | Medium |
| level_up_popup.mp3 | UI | 400-600ms | Mid-High | Medium |
| win.mp3 | Event | 1-2s | Full | High |
| countdown.mp3 | Event | 100-200ms | Mid-High | High |
| goal.mp3 | Event | 300-600ms | Rising | High |
| tap.mp3 | Legacy | 50-100ms | Mid | Low (fallback) |

**Priority Legend**:
- **High**: Essential for core gameplay
- **Medium**: Important but game works without
- **Low**: Fallback/legacy, optional

---

## Need Help?

If you're having trouble finding appropriate sounds:

1. Start with the free sources listed above
2. Search for similar games (casual maze, puzzle games)
3. Use keywords: "cartoon", "casual", "kid-friendly", "playful"
4. Test sounds with the target age group (kids)
5. Prioritize quality over quantity - a few good sounds beat many mediocre ones

Remember: The goal is to create a fun, welcoming, kid-friendly audio experience. All sounds should be pleasant, clear, and never harsh or startling.
