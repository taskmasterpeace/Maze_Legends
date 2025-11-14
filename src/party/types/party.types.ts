/**
 * Party Mode Type Definitions
 *
 * Complete type system for Party Mode multiplayer.
 */

import { Position, Difficulty } from '../../types/game.types';
import { MazeData } from '../../game/types';
import { AdventurePreset } from '../../game/config/AdventureConfig';

// ============================================================================
// Device & Platform Types
// ============================================================================

export type DeviceType = 'ipad' | 'iphone' | 'unknown';
export type ScreenSize = 'small' | 'medium' | 'large';
export type Orientation = 'portrait' | 'landscape';

export interface DeviceInfo {
  deviceType: DeviceType;
  screenSize: ScreenSize;
  orientation: Orientation;
  dimensions: {
    width: number;
    height: number;
  };
  pixelRatio: number;
  isSmallScreen: boolean;
  isMediumScreen: boolean;
  isLargeScreen: boolean;
}

// ============================================================================
// Room & Player Types
// ============================================================================

export type RoomStatus = 'lobby' | 'countdown' | 'playing' | 'paused' | 'finished';

export interface Player {
  id: string;
  socketId: string;
  name: string;
  emoji: string;
  color: string;
  deviceType: DeviceType;
  isHost: boolean;
  isReady: boolean;
  isConnected: boolean;
  latency: number;
  joinedAt: number;
}

export interface RoomState {
  roomCode: string;
  hostId: string;
  players: Player[];
  status: RoomStatus;
  settings: GameSettings;
  maxPlayers: number;
  createdAt: number;
  version: string; // App version for compatibility
}

export interface GameSettings {
  mazeSize: number;
  difficulty: Difficulty;
  adventureMode: boolean;
  adventurePreset?: AdventurePreset;
  enableCreatures: boolean;
  enableItems: boolean;
  enableGates: boolean;
  enablePowerups: boolean;
  timeLimit?: number; // seconds, optional
  customSeed?: number;
}

// ============================================================================
// Game State Types
// ============================================================================

export interface GameState {
  players: PlayerState[];
  mazeData: MazeData;
  timestamp: number;
  elapsedTime: number;
  frameNumber: number;
  status: RoomStatus;
}

export interface PlayerState {
  id: string;
  position: Position;
  velocity: Position;
  isMoving: boolean;
  progress: number; // 0-100
  hasFinished: boolean;
  finishTime?: number;
  effects?: PlayerEffect[];
  items?: string[];
  keysCollected?: number;
}

export interface PlayerEffect {
  type: 'stun' | 'fog' | 'flash' | 'speed' | 'shield' | 'invisibility';
  duration: number;
  strength: number;
  expiresAt: number;
}

export interface GameStateDelta {
  frameNumber: number;
  timestamp: number;
  changedPlayers: Array<{
    id: string;
    position?: Position;
    velocity?: Position;
    isMoving?: boolean;
    progress?: number;
    hasFinished?: boolean;
    effects?: PlayerEffect[];
  }>;
}

// ============================================================================
// Input Types
// ============================================================================

export type SwipeDirection = 'up' | 'down' | 'left' | 'right';

export interface SwipeInput {
  direction: SwipeDirection;
  timestamp: number;
  velocity?: number;
  strength?: number; // 0-1
}

export interface QueuedInput {
  input: SwipeInput;
  sequenceNumber: number;
  timestamp: number;
  playerId: string;
}

// ============================================================================
// Results & Rankings Types
// ============================================================================

export interface GameResults {
  rankings: PlayerRanking[];
  duration: number;
  completedAt: number;
  xpEarned: Record<string, number>;
  achievements: string[];
  stats: GameStats;
}

export interface PlayerRanking {
  playerId: string;
  playerName: string;
  playerEmoji: string;
  playerColor: string;
  rank: number;
  time: number; // milliseconds
  progress: number; // 0-100
  score: number;
  bonuses: RankingBonus[];
}

export interface RankingBonus {
  type: 'fastest' | 'perfect' | 'combo' | 'collector';
  name: string;
  value: number;
  xp: number;
}

export interface GameStats {
  totalPlayers: number;
  finishers: number;
  averageTime: number;
  fastestTime: number;
  totalDistance: number;
  itemsCollected: number;
  creaturesEncountered: number;
}

// ============================================================================
// Network Protocol Types
// ============================================================================

export type NetworkMessageType =
  // Room Management
  | 'room:create'
  | 'room:created'
  | 'room:join'
  | 'room:join_response'
  | 'room:leave'
  | 'room:update'
  | 'room:closed'

  // Player Management
  | 'player:ready'
  | 'player:kick'
  | 'player:disconnect'

  // Game Flow
  | 'game:start'
  | 'game:countdown'
  | 'game:pause'
  | 'game:resume'
  | 'game:end'

  // Gameplay
  | 'player:input'
  | 'state:update'
  | 'state:delta'

  // Sync
  | 'sync:ping'
  | 'sync:pong'
  | 'sync:time'

  // Server
  | 'server:shutdown'

  // Errors
  | 'error';

export interface BaseMessage {
  type: NetworkMessageType;
  timestamp: number;
  roomCode?: string;
}

// Room Management Messages
export interface RoomCreateMessage extends BaseMessage {
  type: 'room:create';
  hostId: string;
  hostName: string;
  hostEmoji: string;
  deviceType: DeviceType;
  version: string;
}

export interface RoomCreatedMessage extends BaseMessage {
  type: 'room:created';
  roomCode: string;
  room: RoomState;
}

export interface RoomJoinMessage extends BaseMessage {
  type: 'room:join';
  roomCode: string;
  playerId: string;
  playerName: string;
  playerEmoji: string;
  deviceType: DeviceType;
  version: string;
}

export interface RoomJoinResponseMessage extends BaseMessage {
  type: 'room:join_response';
  success: boolean;
  error?: string;
  room?: RoomState;
  playerId?: string;
}

export interface RoomLeaveMessage extends BaseMessage {
  type: 'room:leave';
  playerId?: string;
}

export interface RoomUpdateMessage extends BaseMessage {
  type: 'room:update';
  room: RoomState;
}

export interface RoomClosedMessage extends BaseMessage {
  type: 'room:closed';
  reason: string;
}

// Player Management Messages
export interface PlayerReadyMessage extends BaseMessage {
  type: 'player:ready';
  playerId: string;
  ready: boolean;
}

export interface PlayerKickMessage extends BaseMessage {
  type: 'player:kick';
  playerId: string;
  reason?: string;
}

export interface PlayerDisconnectMessage extends BaseMessage {
  type: 'player:disconnect';
  playerId: string;
}

// Game Flow Messages
export interface GameStartMessage extends BaseMessage {
  type: 'game:start';
  settings: GameSettings;
  seed: number;
}

export interface GameCountdownMessage extends BaseMessage {
  type: 'game:countdown';
  count: number; // 3, 2, 1, 0 (go!)
}

export interface GamePauseMessage extends BaseMessage {
  type: 'game:pause';
  reason: string;
}

export interface GameResumeMessage extends BaseMessage {
  type: 'game:resume';
}

export interface GameEndMessage extends BaseMessage {
  type: 'game:end';
  results: GameResults;
}

// Gameplay Messages
export interface PlayerInputMessage extends BaseMessage {
  type: 'player:input';
  playerId: string;
  input: SwipeInput;
  sequenceNumber: number;
}

export interface StateUpdateMessage extends BaseMessage {
  type: 'state:update';
  gameState: GameState;
  frameNumber: number;
}

export interface StateDeltaMessage extends BaseMessage {
  type: 'state:delta';
  delta: GameStateDelta;
  frameNumber: number;
}

// Sync Messages
export interface PingMessage extends BaseMessage {
  type: 'sync:ping';
  clientTimestamp: number;
}

export interface PongMessage extends BaseMessage {
  type: 'sync:pong';
  clientTimestamp: number;
  serverTimestamp: number;
}

export interface TimeSyncMessage extends BaseMessage {
  type: 'sync:time';
  serverTime: number;
  offset: number;
}

// Server Messages
export interface ServerShutdownMessage extends BaseMessage {
  type: 'server:shutdown';
  message: string;
}

// Error Messages
export type ErrorCode =
  | 'ROOM_NOT_FOUND'
  | 'ROOM_FULL'
  | 'ROOM_ALREADY_STARTED'
  | 'INVALID_ROOM_CODE'
  | 'PLAYER_NOT_FOUND'
  | 'PERMISSION_DENIED'
  | 'NETWORK_ERROR'
  | 'VERSION_MISMATCH'
  | 'TIMEOUT'
  | 'SERVER_ERROR'
  | 'UNKNOWN_ERROR';

export interface ErrorMessage extends BaseMessage {
  type: 'error';
  code: ErrorCode;
  message: string;
  fatal: boolean;
}

// Union type of all network messages
export type NetworkMessage =
  | RoomCreateMessage
  | RoomCreatedMessage
  | RoomJoinMessage
  | RoomJoinResponseMessage
  | RoomLeaveMessage
  | RoomUpdateMessage
  | RoomClosedMessage
  | PlayerReadyMessage
  | PlayerKickMessage
  | PlayerDisconnectMessage
  | GameStartMessage
  | GameCountdownMessage
  | GamePauseMessage
  | GameResumeMessage
  | GameEndMessage
  | PlayerInputMessage
  | StateUpdateMessage
  | StateDeltaMessage
  | PingMessage
  | PongMessage
  | TimeSyncMessage
  | ServerShutdownMessage
  | ErrorMessage;

// ============================================================================
// Server Configuration Types
// ============================================================================

export interface ServerConfig {
  port: number;
  maxRooms: number;
  maxPlayersPerRoom: number;
  tickRate: number; // Server update frequency (Hz)
  enableCompression: boolean;
  enableDeltaUpdates: boolean;
  debugMode: boolean;
}

export interface ServerInfo {
  isRunning: boolean;
  port: number;
  localIP: string;
  roomCount: number;
  playerCount: number;
  uptime: number;
}

// ============================================================================
// Client Configuration Types
// ============================================================================

export interface ClientConfig {
  reconnectionAttempts: number;
  reconnectionDelay: number;
  timeout: number;
  enablePrediction: boolean;
  debugMode: boolean;
}

export type ConnectionState =
  | 'disconnected'
  | 'discovering'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'error';

export interface ConnectionInfo {
  state: ConnectionState;
  latency: number;
  serverTimeOffset: number;
  packetsReceived: number;
  packetsSent: number;
  bytesReceived: number;
  bytesSent: number;
}

// ============================================================================
// Server Discovery Types
// ============================================================================

export interface DiscoveredServer {
  id: string;
  name: string;
  url: string;
  port: number;
  localIP: string;
  version: string;
  maxPlayers: number;
  currentPlayers: number;
  availableRooms: number;
  distance?: number; // Network distance
  lastSeen: number;
}

export interface DiscoveryConfig {
  timeout: number;
  retries: number;
  broadcastPort: number;
}

// ============================================================================
// Performance Monitoring Types
// ============================================================================

export interface PerformanceMetrics {
  fps: number;
  averageFps: number;
  minFps: number;
  maxFps: number;
  frameTime: number;
  bandwidth: number;
  memoryUsage: number;
  latency: number;
  packetLoss: number;
  timestamp: number;
}

export interface PerformanceTargets {
  targetFPS: number;
  minFPS: number;
  maxBandwidth: number;
  maxLatency: number;
  maxMemory: number;
  maxPacketLoss: number;
}

// ============================================================================
// Room Management Types
// ============================================================================

export interface RoomManagerConfig {
  maxRooms: number;
  maxPlayersPerRoom: number;
  roomCodeLength: number;
  inactivityTimeout: number; // milliseconds
}

export interface RoomListItem {
  roomCode: string;
  playerCount: number;
  maxPlayers: number;
  status: RoomStatus;
  settings: GameSettings;
  createdAt: number;
}

// ============================================================================
// UI Component Props Types
// ============================================================================

export interface RoomCodeDisplayProps {
  roomCode: string;
  size?: 'small' | 'medium' | 'large';
  showCopyButton?: boolean;
  onCopy?: () => void;
}

export interface PlayerListProps {
  players: Player[];
  currentPlayerId?: string;
  showKickButton?: boolean;
  showReadyState?: boolean;
  onKick?: (playerId: string) => void;
  onPlayerSelect?: (playerId: string) => void;
}

export interface PlayerListItemProps {
  player: Player;
  isCurrentPlayer?: boolean;
  showKickButton?: boolean;
  showReadyState?: boolean;
  onKick?: () => void;
  onSelect?: () => void;
}

export interface LeaderboardProps {
  rankings: PlayerRanking[];
  currentPlayerId?: string;
  showDetails?: boolean;
  animated?: boolean;
}

export interface LeaderboardItemProps {
  ranking: PlayerRanking;
  isCurrentPlayer?: boolean;
  animated?: boolean;
}

export interface ConnectionStatusProps {
  connectionState: ConnectionState;
  latency: number;
  showDetails?: boolean;
}

export interface LatencyIndicatorProps {
  latency: number;
  thresholds?: {
    good: number;
    ok: number;
    bad: number;
  };
}

export interface ResponsiveContainerProps {
  children: React.ReactNode;
  orientation?: Orientation;
  deviceType?: DeviceType;
  style?: any;
}

// ============================================================================
// Navigation Types
// ============================================================================

export type PartyModeScreens = {
  PartyModeSelect: undefined;
  PartyHostLobby: undefined;
  PartyHostGame: {
    roomCode: string;
  };
  PartyHostResults: {
    results: GameResults;
  };
  PartyClientJoin: undefined;
  PartyClientWaiting: {
    roomCode: string;
    roomState: RoomState;
  };
  PartyClientGame: {
    roomCode: string;
  };
  PartyClientResults: {
    results: GameResults;
    personalRanking: PlayerRanking;
  };
};

// ============================================================================
// Hook Return Types
// ============================================================================

export interface UsePartyServerReturn {
  server: any | null; // PartyModeServer
  room: RoomState | null;
  isStarted: boolean;
  error: Error | null;
  startServer: () => Promise<void>;
  stopServer: () => Promise<void>;
  createRoom: (hostInfo: Partial<Player>) => Promise<string>;
  kickPlayer: (playerId: string) => void;
  startGame: (settings: GameSettings) => void;
}

export interface UsePartyClientReturn {
  client: any | null; // PartyModeClient
  connectionState: ConnectionState;
  room: RoomState | null;
  connectionInfo: ConnectionInfo;
  error: Error | null;
  connect: (serverUrl: string) => Promise<void>;
  disconnect: () => void;
  joinRoom: (roomCode: string, playerInfo: Partial<Player>) => Promise<void>;
  leaveRoom: () => void;
  setReady: (ready: boolean) => void;
  sendInput: (input: SwipeInput) => void;
}

export interface UseNetworkStateReturn {
  isConnected: boolean;
  latency: number;
  bandwidth: number;
  packetLoss: number;
  quality: 'excellent' | 'good' | 'fair' | 'poor';
}

export interface UseResponsiveLayoutReturn extends DeviceInfo {
  isPortrait: boolean;
  isLandscape: boolean;
  isIPad: boolean;
  isIPhone: boolean;
  containerPadding: number;
  buttonSize: number;
  fontSize: {
    small: number;
    medium: number;
    large: number;
    xlarge: number;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
}

// ============================================================================
// Utility Types
// ============================================================================

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type AsyncResult<T> =
  | { success: true; data: T }
  | { success: false; error: Error };

export type Callback<T = void> = (data: T) => void;
export type AsyncCallback<T = void> = (data: T) => Promise<void>;

// ============================================================================
// Constants
// ============================================================================

export const ROOM_CODE_LENGTH = 4;
export const ROOM_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Exclude confusing chars
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 8;
export const DEFAULT_PORT = 3000;
export const DISCOVERY_PORT = 3001;
export const PROTOCOL_VERSION = '1.0.0';

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  mazeSize: 20,
  difficulty: 'medium',
  adventureMode: false,
  enableCreatures: false,
  enableItems: false,
  enableGates: false,
  enablePowerups: false,
};

export const PERFORMANCE_TARGETS_CONFIG: PerformanceTargets = {
  targetFPS: 60,
  minFPS: 50,
  maxBandwidth: 50 * 1024, // 50 KB/s
  maxLatency: 100, // 100ms
  maxMemory: 100 * 1024 * 1024, // 100 MB
  maxPacketLoss: 0.05, // 5%
};

export const LATENCY_THRESHOLDS = {
  excellent: 30,
  good: 50,
  fair: 100,
  poor: 200,
};

export const PLAYER_COLORS = [
  '#FF6B6B', // Red
  '#4ECDC4', // Cyan
  '#45B7D1', // Blue
  '#FFA07A', // Light Salmon
  '#98D8C8', // Teal
  '#F7DC6F', // Yellow
  '#BB8FCE', // Purple
  '#85C1E2', // Light Blue
];

export const DEFAULT_EMOJIS = [
  '😀', '😎', '🤖', '👾', '🦁', '🐯', '🦊', '🐼',
  '🐨', '🐸', '🦄', '🐲', '🦖', '🦕', '🐙', '🦑',
];
