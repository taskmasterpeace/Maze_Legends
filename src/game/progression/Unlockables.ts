/**
 * Unlockables Manager - Manages player unlockables
 *
 * Handles emojis, trails, themes, and sound packs that players unlock
 * through progression.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Storage key for unlockables data
 */
const UNLOCKABLES_STORAGE_KEY = '@unlockables';

/**
 * Unlockable category types
 */
export enum UnlockableCategory {
  EMOJI = 'emoji',
  TRAIL = 'trail',
  THEME = 'theme',
  SOUND_PACK = 'sound_pack',
}

/**
 * Emoji collection definition
 */
export interface EmojiCollection {
  id: string;
  name: string;
  level: number; // Level required to unlock
  emojis: string[];
  unlocked: boolean;
}

/**
 * Trail definition
 */
export interface Trail {
  id: string;
  name: string;
  level: number;
  unlocked: boolean;
  description: string;
}

/**
 * Theme definition
 */
export interface Theme {
  id: string;
  name: string;
  level: number;
  unlocked: boolean;
  description: string;
  primaryColor?: string;
  secondaryColor?: string;
}

/**
 * Sound pack definition
 */
export interface SoundPack {
  id: string;
  name: string;
  level: number;
  unlocked: boolean;
  description: string;
}

/**
 * Emoji collections with unlock requirements
 */
const EMOJI_COLLECTIONS: EmojiCollection[] = [
  {
    id: 'starter',
    name: 'Starter Pack',
    level: 1,
    emojis: ['😀', '😊', '😎', '🎉', '🏁'],
    unlocked: true,
  },
  {
    id: 'world1',
    name: 'Speed Runners',
    level: 5,
    emojis: ['🏃', '💨', '🚀', '⚡', '🔥'],
    unlocked: false,
  },
  {
    id: 'world2',
    name: 'Nature',
    level: 10,
    emojis: ['🌲', '🌳', '🍄', '🌸', '🦋'],
    unlocked: false,
  },
  {
    id: 'world3',
    name: 'Crystals',
    level: 20,
    emojis: ['💎', '💠', '🔮', '✨', '⭐'],
    unlocked: false,
  },
  {
    id: 'world4',
    name: 'Sky',
    level: 30,
    emojis: ['☁️', '⛅', '🌈', '🌟', '💫'],
    unlocked: false,
  },
  {
    id: 'world5',
    name: 'Champions',
    level: 40,
    emojis: ['👑', '🏆', '🎖️', '💪', '🦸'],
    unlocked: false,
  },
  {
    id: 'legendary',
    name: 'Legendary',
    level: 50,
    emojis: ['🐉', '🦄', '🌌', '🔱', '👾'],
    unlocked: false,
  },
  {
    id: 'animals',
    name: 'Animals',
    level: 12,
    emojis: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊'],
    unlocked: false,
  },
  {
    id: 'food',
    name: 'Food',
    level: 18,
    emojis: ['🍕', '🍔', '🍟', '🌮', '🍿', '🍩'],
    unlocked: false,
  },
  {
    id: 'sports',
    name: 'Sports',
    level: 25,
    emojis: ['⚽', '🏀', '🏈', '⚾', '🎾', '🏐'],
    unlocked: false,
  },
  {
    id: 'music',
    name: 'Music',
    level: 32,
    emojis: ['🎵', '🎶', '🎸', '🎹', '🎺', '🥁'],
    unlocked: false,
  },
  {
    id: 'space',
    name: 'Space',
    level: 38,
    emojis: ['🌍', '🌙', '⭐', '🪐', '🚀', '👽'],
    unlocked: false,
  },
];

/**
 * Trail effects with unlock requirements
 */
const TRAILS: Trail[] = [
  {
    id: 'none',
    name: 'No Trail',
    level: 1,
    unlocked: true,
    description: 'Classic look with no trail effect',
  },
  {
    id: 'sparkle',
    name: 'Sparkle Trail',
    level: 15,
    unlocked: false,
    description: 'Leave sparkles in your wake',
  },
  {
    id: 'fire',
    name: 'Fire Trail',
    level: 25,
    unlocked: false,
    description: 'Blazing trail of flames',
  },
  {
    id: 'rainbow',
    name: 'Rainbow Trail',
    level: 35,
    unlocked: false,
    description: 'Colorful rainbow path',
  },
  {
    id: 'lightning',
    name: 'Lightning Trail',
    level: 40,
    unlocked: false,
    description: 'Electric energy trail',
  },
  {
    id: 'galaxy',
    name: 'Galaxy Trail',
    level: 50,
    unlocked: false,
    description: 'Cosmic star trail',
  },
  {
    id: 'hearts',
    name: 'Heart Trail',
    level: 22,
    unlocked: false,
    description: 'Trail of floating hearts',
  },
  {
    id: 'bubbles',
    name: 'Bubble Trail',
    level: 28,
    unlocked: false,
    description: 'Floating bubble trail',
  },
];

/**
 * Maze themes with unlock requirements
 */
const THEMES: Theme[] = [
  {
    id: 'default',
    name: 'Classic',
    level: 1,
    unlocked: true,
    description: 'Classic maze theme',
    primaryColor: '#4A90E2',
    secondaryColor: '#E8F4F8',
  },
  {
    id: 'forest',
    name: 'Forest',
    level: 20,
    unlocked: false,
    description: 'Enchanted forest maze',
    primaryColor: '#2D5016',
    secondaryColor: '#8BC34A',
  },
  {
    id: 'crystal',
    name: 'Crystal Caves',
    level: 30,
    unlocked: false,
    description: 'Sparkling crystal caverns',
    primaryColor: '#9C27B0',
    secondaryColor: '#E1BEE7',
  },
  {
    id: 'sky',
    name: 'Sky Castle',
    level: 35,
    unlocked: false,
    description: 'Floating castle in the clouds',
    primaryColor: '#03A9F4',
    secondaryColor: '#B3E5FC',
  },
  {
    id: 'lava',
    name: 'Lava Temple',
    level: 45,
    unlocked: false,
    description: 'Volcanic temple maze',
    primaryColor: '#FF5722',
    secondaryColor: '#FFCCBC',
  },
  {
    id: 'galaxy',
    name: 'Galaxy',
    level: 50,
    unlocked: false,
    description: 'Cosmic space maze',
    primaryColor: '#311B92',
    secondaryColor: '#7C4DFF',
  },
  {
    id: 'ocean',
    name: 'Ocean Depths',
    level: 27,
    unlocked: false,
    description: 'Underwater coral maze',
    primaryColor: '#006064',
    secondaryColor: '#80DEEA',
  },
  {
    id: 'candy',
    name: 'Candy Land',
    level: 33,
    unlocked: false,
    description: 'Sweet candy-themed maze',
    primaryColor: '#E91E63',
    secondaryColor: '#F8BBD0',
  },
];

/**
 * Sound packs with unlock requirements
 */
const SOUND_PACKS: SoundPack[] = [
  {
    id: 'default',
    name: 'Classic',
    level: 1,
    unlocked: true,
    description: 'Original game sounds',
  },
  {
    id: 'retro',
    name: 'Retro',
    level: 15,
    unlocked: false,
    description: '8-bit retro sound effects',
  },
  {
    id: 'nature',
    name: 'Nature',
    level: 45,
    unlocked: false,
    description: 'Natural ambient sounds',
  },
  {
    id: 'scifi',
    name: 'Sci-Fi',
    level: 42,
    unlocked: false,
    description: 'Futuristic sound effects',
  },
  {
    id: 'orchestra',
    name: 'Orchestra',
    level: 50,
    unlocked: false,
    description: 'Orchestral music and sounds',
  },
];

/**
 * Persistent unlockables data
 */
interface UnlockablesData {
  emojiCollections: EmojiCollection[];
  trails: Trail[];
  themes: Theme[];
  soundPacks: SoundPack[];
  lastUpdated: number;
}

/**
 * Unlockables Manager Class
 *
 * Manages all player unlockables including emojis, trails, themes, and sound packs.
 */
export class UnlockablesManager {
  private data: UnlockablesData;
  private listeners: Array<(category: UnlockableCategory, item: string) => void> = [];

  constructor() {
    this.data = {
      emojiCollections: JSON.parse(JSON.stringify(EMOJI_COLLECTIONS)),
      trails: JSON.parse(JSON.stringify(TRAILS)),
      themes: JSON.parse(JSON.stringify(THEMES)),
      soundPacks: JSON.parse(JSON.stringify(SOUND_PACKS)),
      lastUpdated: Date.now(),
    };
  }

  /**
   * Initialize the unlockables manager
   */
  async initialize(): Promise<void> {
    await this.load();
  }

  /**
   * Unlock items based on player level
   */
  async unlockByLevel(level: number): Promise<string[]> {
    const unlocked: string[] = [];

    // Unlock emoji collections
    this.data.emojiCollections.forEach(collection => {
      if (!collection.unlocked && collection.level <= level) {
        collection.unlocked = true;
        unlocked.push(`${collection.name} Emojis`);
        this.notifyListeners(UnlockableCategory.EMOJI, collection.id);
      }
    });

    // Unlock trails
    this.data.trails.forEach(trail => {
      if (!trail.unlocked && trail.level <= level) {
        trail.unlocked = true;
        unlocked.push(trail.name);
        this.notifyListeners(UnlockableCategory.TRAIL, trail.id);
      }
    });

    // Unlock themes
    this.data.themes.forEach(theme => {
      if (!theme.unlocked && theme.level <= level) {
        theme.unlocked = true;
        unlocked.push(theme.name);
        this.notifyListeners(UnlockableCategory.THEME, theme.id);
      }
    });

    // Unlock sound packs
    this.data.soundPacks.forEach(pack => {
      if (!pack.unlocked && pack.level <= level) {
        pack.unlocked = true;
        unlocked.push(pack.name);
        this.notifyListeners(UnlockableCategory.SOUND_PACK, pack.id);
      }
    });

    if (unlocked.length > 0) {
      this.data.lastUpdated = Date.now();
      await this.save();
    }

    return unlocked;
  }

  /**
   * Get all unlocked emojis
   */
  getUnlockedEmojis(): string[] {
    return this.data.emojiCollections
      .filter(collection => collection.unlocked)
      .flatMap(collection => collection.emojis);
  }

  /**
   * Get all emoji collections
   */
  getEmojiCollections(): EmojiCollection[] {
    return [...this.data.emojiCollections];
  }

  /**
   * Get unlocked emoji collections
   */
  getUnlockedEmojiCollections(): EmojiCollection[] {
    return this.data.emojiCollections.filter(c => c.unlocked);
  }

  /**
   * Get all trails
   */
  getTrails(): Trail[] {
    return [...this.data.trails];
  }

  /**
   * Get unlocked trails
   */
  getUnlockedTrails(): Trail[] {
    return this.data.trails.filter(t => t.unlocked);
  }

  /**
   * Get all themes
   */
  getThemes(): Theme[] {
    return [...this.data.themes];
  }

  /**
   * Get unlocked themes
   */
  getUnlockedThemes(): Theme[] {
    return this.data.themes.filter(t => t.unlocked);
  }

  /**
   * Get all sound packs
   */
  getSoundPacks(): SoundPack[] {
    return [...this.data.soundPacks];
  }

  /**
   * Get unlocked sound packs
   */
  getUnlockedSoundPacks(): SoundPack[] {
    return this.data.soundPacks.filter(p => p.unlocked);
  }

  /**
   * Check if a specific emoji is unlocked
   */
  isEmojiUnlocked(emoji: string): boolean {
    return this.getUnlockedEmojis().includes(emoji);
  }

  /**
   * Check if a specific trail is unlocked
   */
  isTrailUnlocked(trailId: string): boolean {
    const trail = this.data.trails.find(t => t.id === trailId);
    return trail ? trail.unlocked : false;
  }

  /**
   * Check if a specific theme is unlocked
   */
  isThemeUnlocked(themeId: string): boolean {
    const theme = this.data.themes.find(t => t.id === themeId);
    return theme ? theme.unlocked : false;
  }

  /**
   * Check if a specific sound pack is unlocked
   */
  isSoundPackUnlocked(packId: string): boolean {
    const pack = this.data.soundPacks.find(p => p.id === packId);
    return pack ? pack.unlocked : false;
  }

  /**
   * Get unlock summary statistics
   */
  getUnlockStats(): {
    totalEmojis: number;
    unlockedEmojis: number;
    totalTrails: number;
    unlockedTrails: number;
    totalThemes: number;
    unlockedThemes: number;
    totalSoundPacks: number;
    unlockedSoundPacks: number;
    overallProgress: number;
  } {
    const totalEmojis = this.data.emojiCollections.reduce(
      (sum, c) => sum + c.emojis.length,
      0
    );
    const unlockedEmojis = this.getUnlockedEmojis().length;

    const totalTrails = this.data.trails.length;
    const unlockedTrails = this.data.trails.filter(t => t.unlocked).length;

    const totalThemes = this.data.themes.length;
    const unlockedThemes = this.data.themes.filter(t => t.unlocked).length;

    const totalSoundPacks = this.data.soundPacks.length;
    const unlockedSoundPacks = this.data.soundPacks.filter(p => p.unlocked).length;

    const totalItems =
      this.data.emojiCollections.length +
      totalTrails +
      totalThemes +
      totalSoundPacks;
    const unlockedItems =
      this.data.emojiCollections.filter(c => c.unlocked).length +
      unlockedTrails +
      unlockedThemes +
      unlockedSoundPacks;

    const overallProgress = totalItems > 0 ? (unlockedItems / totalItems) * 100 : 0;

    return {
      totalEmojis,
      unlockedEmojis,
      totalTrails,
      unlockedTrails,
      totalThemes,
      unlockedThemes,
      totalSoundPacks,
      unlockedSoundPacks,
      overallProgress: Math.round(overallProgress),
    };
  }

  /**
   * Get next unlockable items
   */
  getNextUnlockables(currentLevel: number, count: number = 5): Array<{
    category: string;
    name: string;
    level: number;
    levelsRemaining: number;
  }> {
    const nextItems: Array<{
      category: string;
      name: string;
      level: number;
      levelsRemaining: number;
    }> = [];

    // Get locked items from all categories
    const lockedCollections = this.data.emojiCollections
      .filter(c => !c.unlocked && c.level > currentLevel)
      .map(c => ({
        category: 'Emoji Collection',
        name: c.name,
        level: c.level,
        levelsRemaining: c.level - currentLevel,
      }));

    const lockedTrails = this.data.trails
      .filter(t => !t.unlocked && t.level > currentLevel)
      .map(t => ({
        category: 'Trail',
        name: t.name,
        level: t.level,
        levelsRemaining: t.level - currentLevel,
      }));

    const lockedThemes = this.data.themes
      .filter(t => !t.unlocked && t.level > currentLevel)
      .map(t => ({
        category: 'Theme',
        name: t.name,
        level: t.level,
        levelsRemaining: t.level - currentLevel,
      }));

    const lockedPacks = this.data.soundPacks
      .filter(p => !p.unlocked && p.level > currentLevel)
      .map(p => ({
        category: 'Sound Pack',
        name: p.name,
        level: p.level,
        levelsRemaining: p.level - currentLevel,
      }));

    // Combine and sort by level
    nextItems.push(...lockedCollections, ...lockedTrails, ...lockedThemes, ...lockedPacks);
    nextItems.sort((a, b) => a.level - b.level);

    return nextItems.slice(0, count);
  }

  /**
   * Subscribe to unlock events
   */
  subscribe(listener: (category: UnlockableCategory, item: string) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Notify listeners of unlock
   */
  private notifyListeners(category: UnlockableCategory, item: string): void {
    this.listeners.forEach(listener => listener(category, item));
  }

  /**
   * Get all data
   */
  getData(): UnlockablesData {
    return JSON.parse(JSON.stringify(this.data));
  }

  /**
   * Save unlockables data to AsyncStorage
   */
  async save(): Promise<void> {
    try {
      const jsonData = JSON.stringify(this.data);
      await AsyncStorage.setItem(UNLOCKABLES_STORAGE_KEY, jsonData);
    } catch (error) {
      console.error('Failed to save unlockables data:', error);
      throw error;
    }
  }

  /**
   * Load unlockables data from AsyncStorage
   */
  async load(): Promise<void> {
    try {
      const jsonData = await AsyncStorage.getItem(UNLOCKABLES_STORAGE_KEY);
      if (jsonData) {
        const loadedData = JSON.parse(jsonData);

        // Merge with default data to add any new items
        this.data = {
          emojiCollections: this.mergeCollections(
            EMOJI_COLLECTIONS,
            loadedData.emojiCollections
          ),
          trails: this.mergeItems(TRAILS, loadedData.trails),
          themes: this.mergeItems(THEMES, loadedData.themes),
          soundPacks: this.mergeItems(SOUND_PACKS, loadedData.soundPacks),
          lastUpdated: loadedData.lastUpdated || Date.now(),
        };
      }
    } catch (error) {
      console.error('Failed to load unlockables data:', error);
      // Continue with default data
    }
  }

  /**
   * Merge emoji collections from save data with defaults
   */
  private mergeCollections(
    defaults: EmojiCollection[],
    saved: EmojiCollection[]
  ): EmojiCollection[] {
    return defaults.map(defaultItem => {
      const savedItem = saved?.find(s => s.id === defaultItem.id);
      if (savedItem) {
        return {
          ...defaultItem,
          unlocked: savedItem.unlocked,
        };
      }
      return { ...defaultItem };
    });
  }

  /**
   * Merge items from save data with defaults
   */
  private mergeItems<T extends { id: string; unlocked: boolean }>(
    defaults: T[],
    saved: T[]
  ): T[] {
    return defaults.map(defaultItem => {
      const savedItem = saved?.find(s => s.id === defaultItem.id);
      if (savedItem) {
        return {
          ...defaultItem,
          unlocked: savedItem.unlocked,
        };
      }
      return { ...defaultItem };
    });
  }

  /**
   * Reset all unlockables
   */
  async reset(): Promise<void> {
    this.data = {
      emojiCollections: JSON.parse(JSON.stringify(EMOJI_COLLECTIONS)),
      trails: JSON.parse(JSON.stringify(TRAILS)),
      themes: JSON.parse(JSON.stringify(THEMES)),
      soundPacks: JSON.parse(JSON.stringify(SOUND_PACKS)),
      lastUpdated: Date.now(),
    };
    await this.save();
  }
}

/**
 * Singleton instance
 */
let instance: UnlockablesManager | null = null;

/**
 * Get singleton unlockables manager instance
 */
export function getUnlockablesManager(): UnlockablesManager {
  if (!instance) {
    instance = new UnlockablesManager();
  }
  return instance;
}

/**
 * Reset singleton (for testing)
 */
export function resetUnlockablesManagerInstance(): void {
  instance = null;
}
