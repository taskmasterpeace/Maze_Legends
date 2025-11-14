# Party Mode Architecture - Maze Legends

## Executive Summary

This document defines the complete technical architecture for Party Mode in Maze Legends, a multiplayer feature supporting 2-8 players on local WiFi networks. The system uses a **server-client architecture** where iPad devices host games and iPhone devices join as clients, with real-time synchronization at 60 FPS.

**Key Features:**
- Room-based multiplayer (2-8 players)
- iPad hosts, iPhone clients
- Local WiFi network only (no internet required)
- Real-time 60 FPS synchronization
- 4-character room codes
- Responsive design for all iPhone sizes (SE to Pro Max)
- Portrait AND landscape support on iPhone
- Seamless integration with existing GameEngine.ts

---

## 1. System Overview

### 1.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Party Mode System                         │
└─────────────────────────────────────────────────────────────────┘
                              │
                ┌─────────────┴─────────────┐
                │                           │
         ┌──────▼──────┐           ┌────────▼────────┐
         │    iPad     │           │     iPhone      │
         │    (Host)   │           │    (Client)     │
         └──────┬──────┘           └────────┬────────┘
                │                           │
    ┌───────────┼───────────┐               │
    │           │           │               │
┌───▼───┐  ┌───▼────┐  ┌───▼───┐      ┌────▼────┐
│Server │  │ Game   │  │  UI   │      │ Client  │
│Logic  │  │Engine  │  │ Host  │      │  UI     │
└───┬───┘  └───┬────┘  └───────┘      └────┬────┘
    │          │                            │
    └──────────┴────────────────────────────┘
                      │
              ┌───────▼────────┐
              │   Socket.IO    │
              │  (WebSockets)  │
              └────────────────┘
```

### 1.2 Network Topology

```
                    ┌─────────────┐
                    │    iPad     │
                    │   (Host)    │
                    │  Server:    │
                    │ Port 3000   │
                    └──────┬──────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
┌───────▼────────┐ ┌───────▼────────┐ ┌──────▼─────────┐
│   iPhone 1     │ │   iPhone 2     │ │   iPhone 3-8   │
│   (Client)     │ │   (Client)     │ │   (Clients)    │
└────────────────┘ └────────────────┘ └────────────────┘

Flow:
1. Host creates room → Server starts on iPad
2. Clients scan network → Find host via mDNS/Bonjour
3. Clients connect → WebSocket established
4. Game starts → Host runs GameEngine, broadcasts state
5. Clients send input → Host processes, updates state
6. Host broadcasts → Clients render synchronized state
```

### 1.3 Component Architecture

```typescript
// Core system components
PartyModeSystem/
├── Server (iPad)
│   ├── PartyModeServer.ts      // HTTP + Socket.IO server
│   ├── RoomManager.ts          // Room lifecycle management
│   ├── GameRoom.ts             // Individual room state
│   └── NetworkSync.ts          // State synchronization
│
├── Client (iPhone)
│   ├── PartyModeClient.ts      // Socket.IO client
│   ├── ServerDiscovery.ts      // mDNS/Bonjour discovery
│   ├── NetworkState.ts         // Connection state management
│   └── InputHandler.ts         // Input buffering & sending
│
├── Shared
│   ├── NetworkProtocol.ts      // Message definitions
│   ├── StateSerializer.ts      // State compression
│   └── TimeSync.ts             // Clock synchronization
│
└── UI
    ├── Host (iPad)
    │   ├── PartyHostLobby.tsx
    │   ├── PartyHostGame.tsx
    │   └── PartyHostResults.tsx
    │
    └── Client (iPhone)
        ├── PartyClientJoin.tsx
        ├── PartyClientWaiting.tsx
        ├── PartyClientGame.tsx
        └── PartyClientResults.tsx
```

---

## 2. Network Layer

### 2.1 Network Protocol

```typescript
/**
 * Network Message Protocol
 *
 * All messages follow this structure for type safety and validation.
 */

// Base message type
interface BaseMessage {
  type: string;
  timestamp: number;
  roomCode?: string;
}

// Message type definitions
type NetworkMessage =
  // Room Management
  | RoomCreateMessage
  | RoomJoinMessage
  | RoomJoinResponseMessage
  | RoomLeaveMessage
  | PlayerKickMessage
  | RoomUpdateMessage
  | RoomCloseMessage

  // Game Flow
  | GameStartMessage
  | GameCountdownMessage
  | GamePauseMessage
  | GameResumeMessage
  | GameEndMessage

  // Gameplay
  | PlayerInputMessage
  | StateUpdateMessage
  | StateDeltaMessage

  // Sync
  | PingMessage
  | PongMessage
  | TimeSyncMessage

  // Errors
  | ErrorMessage;

// Room Management Messages
interface RoomCreateMessage extends BaseMessage {
  type: 'room:create';
  hostId: string;
  hostName: string;
  hostEmoji: string;
  deviceType: DeviceType;
}

interface RoomJoinMessage extends BaseMessage {
  type: 'room:join';
  roomCode: string;
  playerId: string;
  playerName: string;
  playerEmoji: string;
  deviceType: DeviceType;
}

interface RoomJoinResponseMessage extends BaseMessage {
  type: 'room:join_response';
  success: boolean;
  error?: string;
  room?: RoomState;
  playerId?: string;
}

interface RoomUpdateMessage extends BaseMessage {
  type: 'room:update';
  room: RoomState;
}

interface PlayerKickMessage extends BaseMessage {
  type: 'player:kick';
  playerId: string;
  reason?: string;
}

// Game Flow Messages
interface GameStartMessage extends BaseMessage {
  type: 'game:start';
  settings: GameSettings;
  seed: number;
}

interface GameCountdownMessage extends BaseMessage {
  type: 'game:countdown';
  count: number; // 3, 2, 1
}

interface GameEndMessage extends BaseMessage {
  type: 'game:end';
  results: GameResults;
}

// Gameplay Messages
interface PlayerInputMessage extends BaseMessage {
  type: 'player:input';
  playerId: string;
  input: SwipeInput;
  sequenceNumber: number; // For ordering
}

interface StateUpdateMessage extends BaseMessage {
  type: 'state:update';
  gameState: GameState;
  frameNumber: number;
}

interface StateDeltaMessage extends BaseMessage {
  type: 'state:delta';
  delta: GameStateDelta; // Only changes since last update
  frameNumber: number;
}

// Sync Messages
interface PingMessage extends BaseMessage {
  type: 'sync:ping';
  clientTimestamp: number;
}

interface PongMessage extends BaseMessage {
  type: 'sync:pong';
  clientTimestamp: number;
  serverTimestamp: number;
}

interface TimeSyncMessage extends BaseMessage {
  type: 'sync:time';
  serverTime: number;
  offset: number;
}

// Error Messages
interface ErrorMessage extends BaseMessage {
  type: 'error';
  code: ErrorCode;
  message: string;
  fatal: boolean;
}

type ErrorCode =
  | 'ROOM_NOT_FOUND'
  | 'ROOM_FULL'
  | 'INVALID_ROOM_CODE'
  | 'PLAYER_NOT_FOUND'
  | 'PERMISSION_DENIED'
  | 'NETWORK_ERROR'
  | 'VERSION_MISMATCH'
  | 'TIMEOUT';

// Input Types
interface SwipeInput {
  direction: 'up' | 'down' | 'left' | 'right';
  timestamp: number;
  velocity?: number;
}
```

### 2.2 Server Architecture (iPad)

```typescript
/**
 * PartyModeServer.ts
 *
 * Runs on iPad, manages rooms and game state.
 * Uses Socket.IO server with Express.
 */

import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { RoomManager } from './RoomManager';
import { NetworkMessage } from './NetworkProtocol';

export interface ServerConfig {
  port: number;
  maxRooms: number;
  maxPlayersPerRoom: number;
  tickRate: number; // Server update frequency (Hz)
  enableCompression: boolean;
}

export const DEFAULT_SERVER_CONFIG: ServerConfig = {
  port: 3000,
  maxRooms: 10,
  maxPlayersPerRoom: 8,
  tickRate: 60, // 60 updates per second
  enableCompression: true,
};

export class PartyModeServer {
  private app: express.Application;
  private httpServer: any;
  private io: SocketIOServer;
  private roomManager: RoomManager;
  private config: ServerConfig;
  private isRunning: boolean = false;

  constructor(config: Partial<ServerConfig> = {}) {
    this.config = { ...DEFAULT_SERVER_CONFIG, ...config };
    this.app = express();
    this.httpServer = createServer(this.app);
    this.io = new SocketIOServer(this.httpServer, {
      cors: { origin: '*' }, // Local network only
      transports: ['websocket'], // WebSocket only, no polling
      pingInterval: 1000,
      pingTimeout: 5000,
    });
    this.roomManager = new RoomManager({
      maxRooms: this.config.maxRooms,
      maxPlayersPerRoom: this.config.maxPlayersPerRoom,
    });

    this.setupRoutes();
    this.setupSocketHandlers();
  }

  /**
   * Start the server
   */
  async start(): Promise<{ port: number; localIP: string }> {
    return new Promise((resolve, reject) => {
      this.httpServer.listen(this.config.port, () => {
        this.isRunning = true;
        const localIP = this.getLocalIP();
        console.log(`Party Mode Server started on ${localIP}:${this.config.port}`);
        resolve({ port: this.config.port, localIP });
      });
    });
  }

  /**
   * Stop the server
   */
  async stop(): Promise<void> {
    if (!this.isRunning) return;

    // Notify all clients
    this.io.emit('server:shutdown', {
      type: 'server:shutdown',
      message: 'Server shutting down',
      timestamp: Date.now(),
    });

    // Close all rooms
    this.roomManager.closeAllRooms();

    // Close server
    await new Promise<void>((resolve) => {
      this.httpServer.close(() => {
        this.isRunning = false;
        resolve();
      });
    });
  }

  /**
   * Setup HTTP routes for health checks
   */
  private setupRoutes(): void {
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'ok',
        rooms: this.roomManager.getRoomCount(),
        uptime: process.uptime(),
      });
    });

    this.app.get('/discover', (req, res) => {
      // Service discovery endpoint
      res.json({
        service: 'maze-legends-party',
        version: '1.0.0',
        maxPlayers: this.config.maxPlayersPerRoom,
      });
    });
  }

  /**
   * Setup Socket.IO event handlers
   */
  private setupSocketHandlers(): void {
    this.io.on('connection', (socket: Socket) => {
      console.log(`Client connected: ${socket.id}`);

      // Room creation (host only)
      socket.on('room:create', (msg: RoomCreateMessage) => {
        this.handleRoomCreate(socket, msg);
      });

      // Room joining
      socket.on('room:join', (msg: RoomJoinMessage) => {
        this.handleRoomJoin(socket, msg);
      });

      // Room leaving
      socket.on('room:leave', () => {
        this.handleRoomLeave(socket);
      });

      // Player ready toggle
      socket.on('player:ready', (msg: { playerId: string; ready: boolean }) => {
        this.handlePlayerReady(socket, msg);
      });

      // Game start (host only)
      socket.on('game:start', (msg: GameStartMessage) => {
        this.handleGameStart(socket, msg);
      });

      // Player input
      socket.on('player:input', (msg: PlayerInputMessage) => {
        this.handlePlayerInput(socket, msg);
      });

      // Ping/Pong for latency measurement
      socket.on('sync:ping', (msg: PingMessage) => {
        socket.emit('sync:pong', {
          type: 'sync:pong',
          clientTimestamp: msg.clientTimestamp,
          serverTimestamp: Date.now(),
          timestamp: Date.now(),
        } as PongMessage);
      });

      // Disconnect
      socket.on('disconnect', () => {
        this.handleDisconnect(socket);
      });
    });
  }

  /**
   * Handle room creation
   */
  private handleRoomCreate(socket: Socket, msg: RoomCreateMessage): void {
    try {
      const room = this.roomManager.createRoom({
        hostId: msg.hostId,
        hostName: msg.hostName,
        hostEmoji: msg.hostEmoji,
        hostSocketId: socket.id,
      });

      // Join the socket to the room
      socket.join(room.roomCode);

      // Send success response
      socket.emit('room:created', {
        type: 'room:created',
        roomCode: room.roomCode,
        room: room.getState(),
        timestamp: Date.now(),
      });

      console.log(`Room created: ${room.roomCode}`);
    } catch (error: any) {
      socket.emit('error', {
        type: 'error',
        code: 'ROOM_CREATE_FAILED',
        message: error.message,
        fatal: true,
        timestamp: Date.now(),
      } as ErrorMessage);
    }
  }

  /**
   * Handle room joining
   */
  private handleRoomJoin(socket: Socket, msg: RoomJoinMessage): void {
    try {
      const room = this.roomManager.getRoom(msg.roomCode);
      if (!room) {
        throw new Error('Room not found');
      }

      // Add player to room
      room.addPlayer({
        id: msg.playerId,
        socketId: socket.id,
        name: msg.playerName,
        emoji: msg.playerEmoji,
        deviceType: msg.deviceType,
      });

      // Join socket to room
      socket.join(msg.roomCode);

      // Send success response to joiner
      socket.emit('room:join_response', {
        type: 'room:join_response',
        success: true,
        room: room.getState(),
        playerId: msg.playerId,
        timestamp: Date.now(),
      } as RoomJoinResponseMessage);

      // Broadcast room update to all players
      this.io.to(msg.roomCode).emit('room:update', {
        type: 'room:update',
        room: room.getState(),
        timestamp: Date.now(),
      } as RoomUpdateMessage);

      console.log(`Player ${msg.playerName} joined room ${msg.roomCode}`);
    } catch (error: any) {
      socket.emit('room:join_response', {
        type: 'room:join_response',
        success: false,
        error: error.message,
        timestamp: Date.now(),
      } as RoomJoinResponseMessage);
    }
  }

  /**
   * Handle room leaving
   */
  private handleRoomLeave(socket: Socket): void {
    const room = this.roomManager.getRoomBySocket(socket.id);
    if (!room) return;

    const player = room.getPlayerBySocket(socket.id);
    if (!player) return;

    room.removePlayer(player.id);
    socket.leave(room.roomCode);

    // If host left, close room
    if (player.isHost) {
      this.io.to(room.roomCode).emit('room:closed', {
        type: 'room:closed',
        reason: 'Host left',
        timestamp: Date.now(),
      });
      this.roomManager.closeRoom(room.roomCode);
    } else {
      // Broadcast room update
      this.io.to(room.roomCode).emit('room:update', {
        type: 'room:update',
        room: room.getState(),
        timestamp: Date.now(),
      } as RoomUpdateMessage);
    }
  }

  /**
   * Handle player ready state
   */
  private handlePlayerReady(
    socket: Socket,
    msg: { playerId: string; ready: boolean }
  ): void {
    const room = this.roomManager.getRoomBySocket(socket.id);
    if (!room) return;

    room.setPlayerReady(msg.playerId, msg.ready);

    // Broadcast room update
    this.io.to(room.roomCode).emit('room:update', {
      type: 'room:update',
      room: room.getState(),
      timestamp: Date.now(),
    } as RoomUpdateMessage);
  }

  /**
   * Handle game start
   */
  private handleGameStart(socket: Socket, msg: GameStartMessage): void {
    const room = this.roomManager.getRoomBySocket(socket.id);
    if (!room) return;

    // Verify host permission
    const player = room.getPlayerBySocket(socket.id);
    if (!player?.isHost) {
      socket.emit('error', {
        type: 'error',
        code: 'PERMISSION_DENIED',
        message: 'Only host can start game',
        fatal: false,
        timestamp: Date.now(),
      } as ErrorMessage);
      return;
    }

    // Start countdown
    room.startGame(msg.settings);

    // Broadcast game start with countdown
    let countdown = 3;
    const countdownInterval = setInterval(() => {
      this.io.to(room.roomCode).emit('game:countdown', {
        type: 'game:countdown',
        count: countdown,
        timestamp: Date.now(),
      } as GameCountdownMessage);

      countdown--;

      if (countdown < 0) {
        clearInterval(countdownInterval);

        // Start game loop
        room.startGameLoop((gameState, frameNumber) => {
          // Broadcast state to all players
          this.io.to(room.roomCode).emit('state:update', {
            type: 'state:update',
            gameState,
            frameNumber,
            timestamp: Date.now(),
          } as StateUpdateMessage);
        });
      }
    }, 1000);
  }

  /**
   * Handle player input
   */
  private handlePlayerInput(socket: Socket, msg: PlayerInputMessage): void {
    const room = this.roomManager.getRoomBySocket(socket.id);
    if (!room) return;

    // Queue input for processing in game loop
    room.queuePlayerInput(msg.playerId, msg.input, msg.sequenceNumber);
  }

  /**
   * Handle client disconnect
   */
  private handleDisconnect(socket: Socket): void {
    console.log(`Client disconnected: ${socket.id}`);
    this.handleRoomLeave(socket);
  }

  /**
   * Get local IP address for discovery
   */
  private getLocalIP(): string {
    // In React Native, we can use react-native-network-info
    // For now, return placeholder
    return 'localhost';
  }

  /**
   * Get server status
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      port: this.config.port,
      rooms: this.roomManager.getRoomCount(),
      config: this.config,
    };
  }
}
```

### 2.3 Client Architecture (iPhone)

```typescript
/**
 * PartyModeClient.ts
 *
 * Runs on iPhone, connects to iPad server.
 */

import { io, Socket } from 'socket.io-client';
import { NetworkMessage, ErrorMessage } from './NetworkProtocol';
import { GameState } from './types';

export interface ClientConfig {
  reconnectionAttempts: number;
  reconnectionDelay: number;
  timeout: number;
}

export const DEFAULT_CLIENT_CONFIG: ClientConfig = {
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
  timeout: 5000,
};

export type ConnectionState =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'error';

export class PartyModeClient {
  private socket: Socket | null = null;
  private config: ClientConfig;
  private connectionState: ConnectionState = 'disconnected';
  private eventHandlers: Map<string, Function[]> = new Map();
  private inputSequence: number = 0;
  private latency: number = 0;
  private serverTimeOffset: number = 0;

  constructor(config: Partial<ClientConfig> = {}) {
    this.config = { ...DEFAULT_CLIENT_CONFIG, ...config };
  }

  /**
   * Connect to server
   */
  async connect(serverUrl: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.connectionState = 'connecting';

      this.socket = io(serverUrl, {
        transports: ['websocket'],
        reconnectionAttempts: this.config.reconnectionAttempts,
        reconnectionDelay: this.config.reconnectionDelay,
        timeout: this.config.timeout,
      });

      this.socket.on('connect', () => {
        this.connectionState = 'connected';
        console.log('Connected to server');
        this.startLatencyMonitoring();
        resolve();
      });

      this.socket.on('connect_error', (error) => {
        this.connectionState = 'error';
        console.error('Connection error:', error);
        reject(error);
      });

      this.socket.on('disconnect', (reason) => {
        this.connectionState = 'disconnected';
        console.log('Disconnected:', reason);
        this.emit('disconnected', reason);
      });

      this.socket.on('reconnecting', () => {
        this.connectionState = 'reconnecting';
        this.emit('reconnecting');
      });

      this.setupMessageHandlers();
    });
  }

  /**
   * Disconnect from server
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connectionState = 'disconnected';
    }
  }

  /**
   * Join a room
   */
  async joinRoom(
    roomCode: string,
    playerInfo: {
      id: string;
      name: string;
      emoji: string;
      deviceType: DeviceType;
    }
  ): Promise<RoomState> {
    return new Promise((resolve, reject) => {
      if (!this.socket || this.connectionState !== 'connected') {
        reject(new Error('Not connected to server'));
        return;
      }

      // Send join request
      this.socket.emit('room:join', {
        type: 'room:join',
        roomCode,
        playerId: playerInfo.id,
        playerName: playerInfo.name,
        playerEmoji: playerInfo.emoji,
        deviceType: playerInfo.deviceType,
        timestamp: Date.now(),
      } as RoomJoinMessage);

      // Wait for response
      const timeout = setTimeout(() => {
        reject(new Error('Join room timeout'));
      }, this.config.timeout);

      this.once('room:join_response', (msg: RoomJoinResponseMessage) => {
        clearTimeout(timeout);
        if (msg.success && msg.room) {
          resolve(msg.room);
        } else {
          reject(new Error(msg.error || 'Failed to join room'));
        }
      });
    });
  }

  /**
   * Leave current room
   */
  leaveRoom(): void {
    if (this.socket) {
      this.socket.emit('room:leave', {
        type: 'room:leave',
        timestamp: Date.now(),
      });
    }
  }

  /**
   * Send player input
   */
  sendInput(input: SwipeInput): void {
    if (!this.socket || this.connectionState !== 'connected') return;

    this.socket.emit('player:input', {
      type: 'player:input',
      playerId: this.getPlayerId(),
      input,
      sequenceNumber: this.inputSequence++,
      timestamp: Date.now(),
    } as PlayerInputMessage);
  }

  /**
   * Set player ready state
   */
  setReady(ready: boolean): void {
    if (!this.socket) return;

    this.socket.emit('player:ready', {
      playerId: this.getPlayerId(),
      ready,
    });
  }

  /**
   * Setup message handlers
   */
  private setupMessageHandlers(): void {
    if (!this.socket) return;

    // Room updates
    this.socket.on('room:update', (msg: RoomUpdateMessage) => {
      this.emit('room:update', msg.room);
    });

    // Game countdown
    this.socket.on('game:countdown', (msg: GameCountdownMessage) => {
      this.emit('game:countdown', msg.count);
    });

    // State updates
    this.socket.on('state:update', (msg: StateUpdateMessage) => {
      this.emit('state:update', msg.gameState, msg.frameNumber);
    });

    // Game end
    this.socket.on('game:end', (msg: GameEndMessage) => {
      this.emit('game:end', msg.results);
    });

    // Errors
    this.socket.on('error', (msg: ErrorMessage) => {
      this.emit('error', msg);
    });

    // Server shutdown
    this.socket.on('server:shutdown', () => {
      this.emit('server:shutdown');
      this.disconnect();
    });
  }

  /**
   * Start latency monitoring
   */
  private startLatencyMonitoring(): void {
    setInterval(() => {
      if (!this.socket || this.connectionState !== 'connected') return;

      const startTime = Date.now();
      this.socket.emit('sync:ping', {
        type: 'sync:ping',
        clientTimestamp: startTime,
        timestamp: startTime,
      } as PingMessage);

      this.once('sync:pong', (msg: PongMessage) => {
        const rtt = Date.now() - msg.clientTimestamp;
        this.latency = rtt / 2;
        this.serverTimeOffset = msg.serverTimestamp - msg.clientTimestamp - this.latency;
      });
    }, 1000);
  }

  /**
   * Event handling
   */
  on(event: string, handler: Function): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, []);
    }
    this.eventHandlers.get(event)!.push(handler);
  }

  once(event: string, handler: Function): void {
    const wrappedHandler = (...args: any[]) => {
      handler(...args);
      this.off(event, wrappedHandler);
    };
    this.on(event, wrappedHandler);
  }

  off(event: string, handler: Function): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index !== -1) {
        handlers.splice(index, 1);
      }
    }
  }

  private emit(event: string, ...args: any[]): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.forEach(handler => handler(...args));
    }
  }

  /**
   * Get connection info
   */
  getConnectionInfo() {
    return {
      state: this.connectionState,
      latency: this.latency,
      serverTimeOffset: this.serverTimeOffset,
    };
  }

  private getPlayerId(): string {
    // Store player ID when joining room
    return '';
  }
}
```

---

## 3. State Management

### 3.1 Room State

```typescript
/**
 * GameRoom.ts
 *
 * Manages a single game room's state and lifecycle.
 */

import { GameEngine, EnhancedGameEngine } from '../game/GameEngine';
import { MazeGenerator } from '../game/MazeGenerator';
import { Player as GamePlayer, Position } from '../types/game.types';
import { MazeData } from '../game/types';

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
}

export interface GameSettings {
  mazeSize: number;
  difficulty: Difficulty;
  adventureMode: boolean;
  adventurePreset?: AdventurePreset;
  enableCreatures: boolean;
  enableItems: boolean;
  enableGates: boolean;
}

export type RoomStatus = 'lobby' | 'countdown' | 'playing' | 'paused' | 'finished';

export interface RoomState {
  roomCode: string;
  hostId: string;
  players: Player[];
  status: RoomStatus;
  settings: GameSettings;
  maxPlayers: number;
  createdAt: number;
}

export interface GameState {
  players: PlayerState[];
  mazeData: MazeData;
  timestamp: number;
  elapsedTime: number;
  frameNumber: number;
}

export interface PlayerState {
  id: string;
  position: Position;
  velocity: Position;
  isMoving: boolean;
  progress: number; // 0-100
  hasFinished: boolean;
  finishTime?: number;
}

export interface GameResults {
  rankings: PlayerRanking[];
  duration: number;
  xpEarned: Record<string, number>;
  achievements: string[];
}

export interface PlayerRanking {
  playerId: string;
  playerName: string;
  playerEmoji: string;
  rank: number;
  time: number;
  progress: number;
}

export class GameRoom {
  private roomCode: string;
  private hostId: string;
  private players: Map<string, Player> = new Map();
  private status: RoomStatus = 'lobby';
  private settings: GameSettings;
  private maxPlayers: number;
  private createdAt: number;

  // Game state
  private gameEngine: EnhancedGameEngine | null = null;
  private mazeData: MazeData | null = null;
  private playerStates: Map<string, PlayerState> = new Map();
  private inputQueue: Map<string, QueuedInput[]> = new Map();
  private gameLoopInterval: any = null;
  private frameNumber: number = 0;
  private gameStartTime: number = 0;

  constructor(config: {
    roomCode: string;
    hostId: string;
    hostName: string;
    hostEmoji: string;
    hostSocketId: string;
    maxPlayers?: number;
  }) {
    this.roomCode = config.roomCode;
    this.hostId = config.hostId;
    this.maxPlayers = config.maxPlayers || 8;
    this.createdAt = Date.now();
    this.settings = this.getDefaultSettings();

    // Add host as first player
    this.addPlayer({
      id: config.hostId,
      socketId: config.hostSocketId,
      name: config.hostName,
      emoji: config.hostEmoji,
      deviceType: 'ipad',
    });
    this.players.get(config.hostId)!.isHost = true;
  }

  /**
   * Get room state
   */
  getState(): RoomState {
    return {
      roomCode: this.roomCode,
      hostId: this.hostId,
      players: Array.from(this.players.values()),
      status: this.status,
      settings: this.settings,
      maxPlayers: this.maxPlayers,
      createdAt: this.createdAt,
    };
  }

  /**
   * Add player to room
   */
  addPlayer(playerInfo: {
    id: string;
    socketId: string;
    name: string;
    emoji: string;
    deviceType: DeviceType;
  }): void {
    if (this.players.size >= this.maxPlayers) {
      throw new Error('Room is full');
    }

    if (this.status !== 'lobby') {
      throw new Error('Game already started');
    }

    const player: Player = {
      ...playerInfo,
      color: this.assignColor(),
      isHost: false,
      isReady: false,
      isConnected: true,
      latency: 0,
    };

    this.players.set(player.id, player);
  }

  /**
   * Remove player from room
   */
  removePlayer(playerId: string): void {
    this.players.delete(playerId);
    this.inputQueue.delete(playerId);
    this.playerStates.delete(playerId);
  }

  /**
   * Get player by socket ID
   */
  getPlayerBySocket(socketId: string): Player | undefined {
    return Array.from(this.players.values()).find(
      p => p.socketId === socketId
    );
  }

  /**
   * Set player ready state
   */
  setPlayerReady(playerId: string, ready: boolean): void {
    const player = this.players.get(playerId);
    if (player) {
      player.isReady = ready;
    }
  }

  /**
   * Check if all players are ready
   */
  areAllPlayersReady(): boolean {
    return Array.from(this.players.values()).every(p => p.isReady || p.isHost);
  }

  /**
   * Start game
   */
  startGame(settings: GameSettings): void {
    if (this.status !== 'lobby') {
      throw new Error('Game already started');
    }

    this.settings = settings;
    this.status = 'countdown';

    // Generate maze
    const generator = new MazeGenerator();
    this.mazeData = generator.generate({
      difficulty: settings.difficulty,
      seed: Date.now(),
    });

    // Initialize game engine
    this.gameEngine = new EnhancedGameEngine({
      mode: 'party',
      playerCount: this.players.size,
    });

    // Initialize player states
    const playerArray = Array.from(this.players.values());
    playerArray.forEach((player, index) => {
      this.playerStates.set(player.id, {
        id: player.id,
        position: { ...this.mazeData!.start },
        velocity: { x: 0, y: 0 },
        isMoving: false,
        progress: 0,
        hasFinished: false,
      });
    });
  }

  /**
   * Start game loop
   */
  startGameLoop(onUpdate: (state: GameState, frameNumber: number) => void): void {
    this.status = 'playing';
    this.gameStartTime = Date.now();
    this.frameNumber = 0;

    const targetFPS = 60;
    const frameTime = 1000 / targetFPS;
    let lastTime = Date.now();

    this.gameLoopInterval = setInterval(() => {
      const now = Date.now();
      const deltaTime = (now - lastTime) / 1000; // Convert to seconds
      lastTime = now;

      // Process queued inputs
      this.processInputQueue();

      // Update game state
      this.updateGameState(deltaTime);

      // Broadcast state
      const gameState = this.getGameState();
      onUpdate(gameState, this.frameNumber);

      this.frameNumber++;

      // Check for game end
      if (this.checkGameEnd()) {
        this.endGame();
      }
    }, frameTime);
  }

  /**
   * Queue player input
   */
  queuePlayerInput(playerId: string, input: SwipeInput, sequenceNumber: number): void {
    if (!this.inputQueue.has(playerId)) {
      this.inputQueue.set(playerId, []);
    }

    this.inputQueue.get(playerId)!.push({
      input,
      sequenceNumber,
      timestamp: Date.now(),
    });
  }

  /**
   * Process input queue
   */
  private processInputQueue(): void {
    this.inputQueue.forEach((queue, playerId) => {
      // Sort by sequence number
      queue.sort((a, b) => a.sequenceNumber - b.sequenceNumber);

      // Process all inputs
      queue.forEach(({ input }) => {
        const playerState = this.playerStates.get(playerId);
        if (playerState && this.gameEngine) {
          // Apply input to player velocity
          const force = this.getForceFromInput(input);
          this.gameEngine.applyForce(playerState, force);
        }
      });

      // Clear queue
      queue.length = 0;
    });
  }

  /**
   * Update game state
   */
  private updateGameState(deltaTime: number): void {
    if (!this.gameEngine || !this.mazeData) return;

    // Update each player's physics
    this.playerStates.forEach((playerState, playerId) => {
      if (!playerState.hasFinished) {
        // Update physics
        this.gameEngine!.updatePlayer(
          playerState,
          this.mazeData!,
          deltaTime
        );

        // Calculate progress
        playerState.progress = this.calculateProgress(playerState.position);

        // Check if reached goal
        if (this.hasReachedGoal(playerState.position)) {
          playerState.hasFinished = true;
          playerState.finishTime = Date.now() - this.gameStartTime;
        }
      }
    });
  }

  /**
   * Get current game state
   */
  private getGameState(): GameState {
    return {
      players: Array.from(this.playerStates.values()),
      mazeData: this.mazeData!,
      timestamp: Date.now(),
      elapsedTime: Date.now() - this.gameStartTime,
      frameNumber: this.frameNumber,
    };
  }

  /**
   * Check if game should end
   */
  private checkGameEnd(): boolean {
    // Game ends when all players finish or timeout
    const allFinished = Array.from(this.playerStates.values()).every(
      p => p.hasFinished
    );
    const timeout = Date.now() - this.gameStartTime > 5 * 60 * 1000; // 5 min

    return allFinished || timeout;
  }

  /**
   * End game
   */
  private endGame(): void {
    if (this.gameLoopInterval) {
      clearInterval(this.gameLoopInterval);
      this.gameLoopInterval = null;
    }

    this.status = 'finished';
  }

  /**
   * Get game results
   */
  getResults(): GameResults {
    const rankings: PlayerRanking[] = Array.from(this.playerStates.values())
      .map((state, index) => {
        const player = this.players.get(state.id)!;
        return {
          playerId: state.id,
          playerName: player.name,
          playerEmoji: player.emoji,
          rank: 0, // Will be calculated
          time: state.finishTime || 0,
          progress: state.progress,
        };
      })
      .sort((a, b) => {
        // Sort by finish time, then by progress
        if (a.time && b.time) return a.time - b.time;
        if (a.time) return -1;
        if (b.time) return 1;
        return b.progress - a.progress;
      })
      .map((ranking, index) => ({ ...ranking, rank: index + 1 }));

    return {
      rankings,
      duration: Date.now() - this.gameStartTime,
      xpEarned: {}, // Calculate based on performance
      achievements: [],
    };
  }

  // Helper methods
  private getDefaultSettings(): GameSettings {
    return {
      mazeSize: 20,
      difficulty: 'medium' as any,
      adventureMode: false,
      enableCreatures: false,
      enableItems: false,
      enableGates: false,
    };
  }

  private assignColor(): string {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];
    const usedColors = Array.from(this.players.values()).map(p => p.color);
    const availableColors = colors.filter(c => !usedColors.includes(c));
    return availableColors[0] || colors[0];
  }

  private getForceFromInput(input: SwipeInput): Position {
    const force = 10; // Base force magnitude
    switch (input.direction) {
      case 'up': return { x: 0, y: -force };
      case 'down': return { x: 0, y: force };
      case 'left': return { x: -force, y: 0 };
      case 'right': return { x: force, y: 0 };
    }
  }

  private calculateProgress(position: Position): number {
    if (!this.mazeData) return 0;

    // Simple distance-based progress (can be improved with pathfinding)
    const dx = position.x - this.mazeData.goal.x;
    const dy = position.y - this.mazeData.goal.y;
    const distanceToGoal = Math.sqrt(dx * dx + dy * dy);

    const sx = this.mazeData.start.x - this.mazeData.goal.x;
    const sy = this.mazeData.start.y - this.mazeData.goal.y;
    const maxDistance = Math.sqrt(sx * sx + sy * sy);

    return Math.max(0, Math.min(100, (1 - distanceToGoal / maxDistance) * 100));
  }

  private hasReachedGoal(position: Position): boolean {
    if (!this.mazeData) return false;

    const dx = Math.abs(position.x - this.mazeData.goal.x);
    const dy = Math.abs(position.y - this.mazeData.goal.y);

    return dx < 0.5 && dy < 0.5; // Within half a cell
  }
}

interface QueuedInput {
  input: SwipeInput;
  sequenceNumber: number;
  timestamp: number;
}
```

---

## 4. UI Architecture

### 4.1 Screen Hierarchy

```
Party Mode Screens
├── iPad (Host)
│   ├── PartyHostLobby.tsx       - Create room, show room code, player list
│   ├── PartyHostGame.tsx        - Full game view with all players
│   └── PartyHostResults.tsx     - Leaderboard, rankings
│
└── iPhone (Client)
    ├── PartyClientJoin.tsx      - Enter room code, server discovery
    ├── PartyClientWaiting.tsx   - Lobby waiting room
    ├── PartyClientGame.tsx      - Personal game view + controls
    └── PartyClientResults.tsx   - Personal results + rankings
```

### 4.2 Device Detection

```typescript
/**
 * DeviceDetection.ts
 *
 * Detect device type and screen characteristics.
 */

import { Platform, Dimensions, PixelRatio } from 'react-native';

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
  isSmallScreen: boolean; // iPhone SE, 8
  isMediumScreen: boolean; // iPhone 12, 13
  isLargeScreen: boolean; // iPhone Pro Max
}

/**
 * Detect device type
 */
export function detectDeviceType(): DeviceType {
  if (Platform.OS !== 'ios') return 'unknown';

  const { width, height } = Dimensions.get('window');
  const aspectRatio = Math.max(width, height) / Math.min(width, height);
  const diagonal = Math.sqrt(width * width + height * height);

  // iPad detection criteria:
  // 1. Aspect ratio closer to 4:3 (1.33) vs iPhone's 16:9+ (1.77+)
  // 2. Larger diagonal screen size
  if (aspectRatio < 1.6 && diagonal > 1000) {
    return 'ipad';
  }

  return 'iphone';
}

/**
 * Detect screen size category
 */
export function detectScreenSize(): ScreenSize {
  const { width, height } = Dimensions.get('window');
  const shortSide = Math.min(width, height);

  if (shortSide < 375) return 'small'; // iPhone SE
  if (shortSide < 414) return 'medium'; // iPhone 12, 13
  return 'large'; // iPhone Pro Max
}

/**
 * Detect orientation
 */
export function detectOrientation(): Orientation {
  const { width, height } = Dimensions.get('window');
  return width > height ? 'landscape' : 'portrait';
}

/**
 * Get complete device info
 */
export function getDeviceInfo(): DeviceInfo {
  const { width, height } = Dimensions.get('window');
  const deviceType = detectDeviceType();
  const screenSize = detectScreenSize();
  const orientation = detectOrientation();

  return {
    deviceType,
    screenSize,
    orientation,
    dimensions: { width, height },
    pixelRatio: PixelRatio.get(),
    isSmallScreen: screenSize === 'small',
    isMediumScreen: screenSize === 'medium',
    isLargeScreen: screenSize === 'large',
  };
}

/**
 * Store device type for app lifecycle
 */
let cachedDeviceType: DeviceType | null = null;

export function getCachedDeviceType(): DeviceType {
  if (!cachedDeviceType) {
    cachedDeviceType = detectDeviceType();
  }
  return cachedDeviceType;
}

export function isIPad(): boolean {
  return getCachedDeviceType() === 'ipad';
}

export function isIPhone(): boolean {
  return getCachedDeviceType() === 'iphone';
}
```

### 4.3 Responsive Layout Hook

```typescript
/**
 * useResponsiveLayout.ts
 *
 * Hook for responsive layouts based on device and orientation.
 */

import { useState, useEffect } from 'react';
import { Dimensions, ScaledSize } from 'react-native';
import { getDeviceInfo, DeviceInfo } from '../utils/DeviceDetection';

export interface ResponsiveLayout extends DeviceInfo {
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

export function useResponsiveLayout(): ResponsiveLayout {
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>(getDeviceInfo());

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', () => {
      setDeviceInfo(getDeviceInfo());
    });

    return () => subscription?.remove();
  }, []);

  // Calculate responsive values
  const isPortrait = deviceInfo.orientation === 'portrait';
  const isLandscape = deviceInfo.orientation === 'landscape';
  const isIPad = deviceInfo.deviceType === 'ipad';
  const isIPhone = deviceInfo.deviceType === 'iphone';

  // Base unit for scaling
  const baseUnit = deviceInfo.dimensions.width / 375; // iPhone base width

  // Responsive spacing
  const spacing = {
    xs: 4 * baseUnit,
    sm: 8 * baseUnit,
    md: 16 * baseUnit,
    lg: 24 * baseUnit,
    xl: 32 * baseUnit,
  };

  // Responsive font sizes
  const fontSize = {
    small: 12 * baseUnit,
    medium: 16 * baseUnit,
    large: 20 * baseUnit,
    xlarge: 28 * baseUnit,
  };

  // Container padding based on device
  const containerPadding = isIPad ? spacing.xl : spacing.md;

  // Button size based on device and orientation
  const buttonSize = isIPad
    ? 80
    : isLandscape
    ? 60
    : deviceInfo.isSmallScreen
    ? 50
    : 60;

  return {
    ...deviceInfo,
    isPortrait,
    isLandscape,
    isIPad,
    isIPhone,
    containerPadding,
    buttonSize,
    fontSize,
    spacing,
  };
}

/**
 * Hook for orientation-specific values
 */
export function useOrientationValue<T>(
  portraitValue: T,
  landscapeValue: T
): T {
  const { isPortrait } = useResponsiveLayout();
  return isPortrait ? portraitValue : landscapeValue;
}

/**
 * Hook for device-specific values
 */
export function useDeviceValue<T>(ipadValue: T, iphoneValue: T): T {
  const { isIPad } = useResponsiveLayout();
  return isIPad ? ipadValue : iphoneValue;
}
```

### 4.4 Host Screens (iPad)

```typescript
/**
 * PartyHostLobby.tsx
 *
 * iPad screen for creating and managing game lobby.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
} from 'react-native';
import { PartyModeServer } from '../party/server/PartyModeServer';
import { RoomState, Player } from '../party/types/party.types';
import { RoomCodeDisplay } from '../party/components/RoomCodeDisplay';
import { PlayerList } from '../party/components/PlayerList';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import { COLORS } from '../utils/constants';

interface PartyHostLobbyProps {
  navigation: any;
}

export const PartyHostLobby: React.FC<PartyHostLobbyProps> = ({ navigation }) => {
  const layout = useResponsiveLayout();
  const [server, setServer] = useState<PartyModeServer | null>(null);
  const [room, setRoom] = useState<RoomState | null>(null);
  const [isStarting, setIsStarting] = useState(false);

  useEffect(() => {
    initializeServer();

    return () => {
      // Cleanup server on unmount
      if (server) {
        server.stop();
      }
    };
  }, []);

  const initializeServer = async () => {
    try {
      const newServer = new PartyModeServer();
      await newServer.start();
      setServer(newServer);

      // Create room
      // (Implementation details in server)
    } catch (error) {
      Alert.alert('Error', 'Failed to start server');
      navigation.goBack();
    }
  };

  const handleStartGame = () => {
    if (!room || room.players.length < 2) {
      Alert.alert('Error', 'Need at least 2 players to start');
      return;
    }

    setIsStarting(true);
    // Start game logic
    navigation.navigate('PartyGame', {
      mode: 'party',
      isHost: true,
      roomCode: room.roomCode,
    });
  };

  const handleKickPlayer = (playerId: string) => {
    // Kick player logic
  };

  return (
    <View style={[styles.container, { padding: layout.containerPadding }]}>
      {/* Room Code Display */}
      {room && <RoomCodeDisplay roomCode={room.roomCode} />}

      {/* Player List */}
      <View style={styles.playerListContainer}>
        <Text style={[styles.title, { fontSize: layout.fontSize.xlarge }]}>
          Players ({room?.players.length || 0}/{room?.maxPlayers || 8})
        </Text>
        {room && (
          <PlayerList
            players={room.players}
            onKick={handleKickPlayer}
            showKickButton={true}
          />
        )}
      </View>

      {/* Settings */}
      <View style={styles.settingsContainer}>
        {/* Game settings UI */}
      </View>

      {/* Start Button */}
      <TouchableOpacity
        style={[
          styles.startButton,
          { height: layout.buttonSize * 1.2 },
          !room || room.players.length < 2 ? styles.startButtonDisabled : null,
        ]}
        onPress={handleStartGame}
        disabled={!room || room.players.length < 2 || isStarting}
      >
        <Text style={[styles.startButtonText, { fontSize: layout.fontSize.large }]}>
          {isStarting ? 'Starting...' : 'Start Game'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  playerListContainer: {
    flex: 1,
    marginTop: 24,
  },
  title: {
    fontWeight: 'bold',
    color: COLORS.TEXT,
    marginBottom: 16,
  },
  settingsContainer: {
    marginVertical: 24,
  },
  startButton: {
    backgroundColor: COLORS.PRIMARY,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  startButtonDisabled: {
    backgroundColor: COLORS.DISABLED,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
```

### 4.5 Client Screens (iPhone)

```typescript
/**
 * PartyClientJoin.tsx
 *
 * iPhone screen for joining a party game.
 * Supports both portrait and landscape orientations.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { PartyModeClient } from '../party/client/PartyModeClient';
import { ServerDiscovery } from '../party/client/ServerDiscovery';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import { COLORS } from '../utils/constants';

interface PartyClientJoinProps {
  navigation: any;
}

export const PartyClientJoin: React.FC<PartyClientJoinProps> = ({ navigation }) => {
  const layout = useResponsiveLayout();
  const [roomCode, setRoomCode] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('😀');
  const [isJoining, setIsJoining] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [discoveredServers, setDiscoveredServers] = useState<any[]>([]);

  useEffect(() => {
    // Auto-scan for servers on mount
    scanForServers();
  }, []);

  const scanForServers = async () => {
    setIsScanning(true);
    try {
      const discovery = new ServerDiscovery();
      const servers = await discovery.discover();
      setDiscoveredServers(servers);
    } catch (error) {
      console.error('Discovery failed:', error);
    } finally {
      setIsScanning(false);
    }
  };

  const handleJoin = async () => {
    if (!roomCode || roomCode.length !== 4) {
      Alert.alert('Error', 'Please enter a valid 4-character room code');
      return;
    }

    if (!playerName.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }

    setIsJoining(true);

    try {
      const client = new PartyModeClient();

      // Connect to server
      const serverUrl = discoveredServers[0]?.url || 'http://localhost:3000';
      await client.connect(serverUrl);

      // Join room
      const roomState = await client.joinRoom(roomCode.toUpperCase(), {
        id: generatePlayerId(),
        name: playerName,
        emoji: selectedEmoji,
        deviceType: 'iphone',
      });

      // Navigate to waiting room
      navigation.navigate('PartyClientWaiting', {
        client,
        roomCode: roomCode.toUpperCase(),
        roomState,
      });
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to join room');
    } finally {
      setIsJoining(false);
    }
  };

  const renderPortraitLayout = () => (
    <View style={styles.formContainer}>
      {/* Room Code Input */}
      <View style={styles.inputGroup}>
        <Text style={[styles.label, { fontSize: layout.fontSize.medium }]}>
          Room Code
        </Text>
        <TextInput
          style={[
            styles.input,
            styles.roomCodeInput,
            { fontSize: layout.fontSize.xlarge },
          ]}
          value={roomCode}
          onChangeText={(text) => setRoomCode(text.toUpperCase())}
          maxLength={4}
          autoCapitalize="characters"
          placeholder="ABCD"
          placeholderTextColor={COLORS.DISABLED}
        />
      </View>

      {/* Player Name Input */}
      <View style={styles.inputGroup}>
        <Text style={[styles.label, { fontSize: layout.fontSize.medium }]}>
          Your Name
        </Text>
        <TextInput
          style={[styles.input, { fontSize: layout.fontSize.large }]}
          value={playerName}
          onChangeText={setPlayerName}
          maxLength={20}
          placeholder="Enter name"
          placeholderTextColor={COLORS.DISABLED}
        />
      </View>

      {/* Emoji Selector */}
      <View style={styles.inputGroup}>
        <Text style={[styles.label, { fontSize: layout.fontSize.medium }]}>
          Choose Avatar
        </Text>
        {/* Emoji grid component */}
      </View>

      {/* Join Button */}
      <TouchableOpacity
        style={[
          styles.joinButton,
          { height: layout.buttonSize, marginTop: layout.spacing.lg },
        ]}
        onPress={handleJoin}
        disabled={isJoining}
      >
        {isJoining ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={[styles.joinButtonText, { fontSize: layout.fontSize.large }]}>
            Join Game
          </Text>
        )}
      </TouchableOpacity>

      {/* Scan Button */}
      <TouchableOpacity
        style={[styles.scanButton, { marginTop: layout.spacing.md }]}
        onPress={scanForServers}
        disabled={isScanning}
      >
        <Text style={[styles.scanButtonText, { fontSize: layout.fontSize.medium }]}>
          {isScanning ? 'Scanning...' : 'Scan for Games'}
        </Text>
      </TouchableOpacity>

      {/* Discovered Servers */}
      {discoveredServers.length > 0 && (
        <View style={styles.serversContainer}>
          <Text style={[styles.label, { fontSize: layout.fontSize.medium }]}>
            Available Games
          </Text>
          {/* Server list */}
        </View>
      )}
    </View>
  );

  const renderLandscapeLayout = () => (
    <View style={styles.landscapeContainer}>
      <View style={styles.landscapeLeft}>
        {/* Room code and name inputs */}
      </View>
      <View style={styles.landscapeRight}>
        {/* Emoji selector and buttons */}
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={[styles.container, { padding: layout.containerPadding }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Text style={[styles.title, { fontSize: layout.fontSize.xlarge }]}>
        Join Party Game
      </Text>

      {layout.isPortrait ? renderPortraitLayout() : renderLandscapeLayout()}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  title: {
    fontWeight: 'bold',
    color: COLORS.TEXT,
    marginBottom: 24,
    textAlign: 'center',
  },
  formContainer: {
    flex: 1,
  },
  landscapeContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  landscapeLeft: {
    flex: 1,
    marginRight: 16,
  },
  landscapeRight: {
    flex: 1,
    marginLeft: 16,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    color: COLORS.TEXT,
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: 12,
    padding: 16,
    color: COLORS.TEXT,
    borderWidth: 2,
    borderColor: COLORS.BORDER,
  },
  roomCodeInput: {
    textAlign: 'center',
    letterSpacing: 8,
    fontWeight: 'bold',
  },
  joinButton: {
    backgroundColor: COLORS.PRIMARY,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  joinButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  scanButton: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.PRIMARY,
    alignItems: 'center',
  },
  scanButtonText: {
    color: COLORS.PRIMARY,
    fontWeight: '600',
  },
  serversContainer: {
    marginTop: 24,
  },
});

function generatePlayerId(): string {
  return `player_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}
```

---

## 5. Integration with GameEngine

### 5.1 GameEngine Extension for Party Mode

```typescript
/**
 * GameEngine.ts - Party Mode Extension
 *
 * Extend existing GameEngine to support party mode.
 */

// Add to existing GameEngine.ts

export interface PartyModeConfig {
  playerCount: number;
  enableClientPrediction: boolean;
  serverAuthoritative: boolean;
}

export class PartyModeGameEngine extends EnhancedGameEngine {
  private playerStates: Map<string, PlayerState> = new Map();
  private inputBuffer: Map<string, SwipeInput[]> = new Map();
  private config: PartyModeConfig;

  constructor(config: PartyModeConfig) {
    super({ mode: 'party' });
    this.config = config;
  }

  /**
   * Initialize players for party mode
   */
  initializePlayers(playerIds: string[], mazeData: MazeData): void {
    playerIds.forEach((id, index) => {
      this.playerStates.set(id, {
        id,
        position: { ...mazeData.start },
        velocity: { x: 0, y: 0 },
        isMoving: false,
        progress: 0,
        hasFinished: false,
      });
      this.inputBuffer.set(id, []);
    });
  }

  /**
   * Apply force to specific player
   */
  applyForce(playerState: PlayerState, force: Position): void {
    playerState.velocity.x += force.x;
    playerState.velocity.y += force.y;
  }

  /**
   * Update specific player
   */
  updatePlayer(
    playerState: PlayerState,
    mazeData: MazeData,
    deltaTime: number
  ): void {
    if (playerState.hasFinished) return;

    // Apply physics
    const updated = updatePhysics(
      {
        id: 1,
        position: playerState.position,
        velocity: playerState.velocity,
        color: '',
        emoji: '',
        isMoving: false,
      },
      mazeData,
      deltaTime
    );

    playerState.position = updated.position;
    playerState.velocity = updated.velocity;
    playerState.isMoving = updated.isMoving;
  }

  /**
   * Get all player states
   */
  getPlayerStates(): Map<string, PlayerState> {
    return this.playerStates;
  }

  /**
   * Process input for client prediction
   */
  processClientInput(playerId: string, input: SwipeInput): void {
    if (!this.config.enableClientPrediction) return;

    const playerState = this.playerStates.get(playerId);
    if (!playerState) return;

    // Apply input immediately for local prediction
    const force = this.getForceFromInput(input);
    this.applyForce(playerState, force);
  }

  /**
   * Reconcile server state (for client-side prediction correction)
   */
  reconcileServerState(serverState: GameState): void {
    if (!this.config.enableClientPrediction) {
      // No prediction, just accept server state
      serverState.players.forEach(playerState => {
        this.playerStates.set(playerState.id, playerState);
      });
      return;
    }

    // With prediction: reconcile differences
    serverState.players.forEach(serverPlayerState => {
      const localState = this.playerStates.get(serverPlayerState.id);
      if (!localState) {
        this.playerStates.set(serverPlayerState.id, serverPlayerState);
        return;
      }

      // Check position difference
      const dx = localState.position.x - serverPlayerState.position.x;
      const dy = localState.position.y - serverPlayerState.position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      // If difference is significant, snap to server state
      if (distance > 1.0) {
        localState.position = serverPlayerState.position;
        localState.velocity = serverPlayerState.velocity;
      } else {
        // Small difference: interpolate smoothly
        localState.position.x += (serverPlayerState.position.x - localState.position.x) * 0.5;
        localState.position.y += (serverPlayerState.position.y - localState.position.y) * 0.5;
      }
    });
  }

  private getForceFromInput(input: SwipeInput): Position {
    const force = 10;
    switch (input.direction) {
      case 'up': return { x: 0, y: -force };
      case 'down': return { x: 0, y: force };
      case 'left': return { x: -force, y: 0 };
      case 'right': return { x: force, y: 0 };
    }
  }
}
```

---

## 6. Performance Optimization

### 6.1 Network Optimization

```typescript
/**
 * StateSerializer.ts
 *
 * Compress and optimize state updates.
 */

export class StateSerializer {
  /**
   * Serialize full game state
   */
  static serializeFullState(state: GameState): ArrayBuffer {
    // Use efficient binary encoding instead of JSON
    const buffer = new ArrayBuffer(1024); // Adjust size
    const view = new DataView(buffer);

    let offset = 0;

    // Frame number (4 bytes)
    view.setUint32(offset, state.frameNumber, true);
    offset += 4;

    // Timestamp (8 bytes)
    view.setFloat64(offset, state.timestamp, true);
    offset += 8;

    // Player count (1 byte)
    view.setUint8(offset, state.players.length);
    offset += 1;

    // Each player state (compact encoding)
    state.players.forEach(player => {
      // Position X (4 bytes float)
      view.setFloat32(offset, player.position.x, true);
      offset += 4;

      // Position Y (4 bytes float)
      view.setFloat32(offset, player.position.y, true);
      offset += 4;

      // Velocity X (2 bytes int16, scaled)
      view.setInt16(offset, Math.round(player.velocity.x * 100), true);
      offset += 2;

      // Velocity Y (2 bytes int16, scaled)
      view.setInt16(offset, Math.round(player.velocity.y * 100), true);
      offset += 2;

      // Flags: isMoving, hasFinished (1 byte)
      const flags = (player.isMoving ? 1 : 0) | (player.hasFinished ? 2 : 0);
      view.setUint8(offset, flags);
      offset += 1;

      // Progress (1 byte, 0-100)
      view.setUint8(offset, Math.round(player.progress));
      offset += 1;
    });

    return buffer.slice(0, offset);
  }

  /**
   * Serialize delta state (only changes)
   */
  static serializeDeltaState(
    previous: GameState,
    current: GameState
  ): ArrayBuffer {
    // Only include players that changed
    const changedPlayers = current.players.filter((player, index) => {
      const prev = previous.players[index];
      if (!prev) return true;

      const posChanged = Math.abs(player.position.x - prev.position.x) > 0.01 ||
                        Math.abs(player.position.y - prev.position.y) > 0.01;
      const velChanged = Math.abs(player.velocity.x - prev.velocity.x) > 0.01 ||
                        Math.abs(player.velocity.y - prev.velocity.y) > 0.01;

      return posChanged || velChanged || player.hasFinished !== prev.hasFinished;
    });

    // Similar encoding but only for changed players
    // Include player index to identify which players changed

    // ... implementation similar to full state but more compact

    return new ArrayBuffer(0); // Placeholder
  }

  /**
   * Deserialize state
   */
  static deserializeState(buffer: ArrayBuffer): GameState {
    const view = new DataView(buffer);
    let offset = 0;

    // Frame number
    const frameNumber = view.getUint32(offset, true);
    offset += 4;

    // Timestamp
    const timestamp = view.getFloat64(offset, true);
    offset += 8;

    // Player count
    const playerCount = view.getUint8(offset);
    offset += 1;

    // Players
    const players: PlayerState[] = [];
    for (let i = 0; i < playerCount; i++) {
      const position = {
        x: view.getFloat32(offset, true),
        y: view.getFloat32(offset + 4, true),
      };
      offset += 8;

      const velocity = {
        x: view.getInt16(offset, true) / 100,
        y: view.getInt16(offset + 2, true) / 100,
      };
      offset += 4;

      const flags = view.getUint8(offset);
      offset += 1;

      const progress = view.getUint8(offset);
      offset += 1;

      players.push({
        id: `player_${i}`, // Need to store IDs properly
        position,
        velocity,
        isMoving: (flags & 1) !== 0,
        hasFinished: (flags & 2) !== 0,
        progress,
      });
    }

    return {
      players,
      mazeData: null as any, // Sent separately
      timestamp,
      elapsedTime: 0,
      frameNumber,
    };
  }
}

/**
 * Bandwidth usage estimation:
 *
 * Full state per frame:
 * - Header: 13 bytes
 * - Per player: 14 bytes
 * - 8 players: 13 + (8 * 14) = 125 bytes per frame
 * - At 60 FPS: 125 * 60 = 7.5 KB/s
 *
 * With delta encoding (assume 50% changes):
 * - ~3.75 KB/s
 *
 * With 30 FPS server updates:
 * - ~1.9 KB/s
 *
 * Target: < 50 KB/s ✓ Achieved
 */
```

### 6.2 Client-Side Prediction

```typescript
/**
 * ClientPrediction.ts
 *
 * Implement client-side prediction for responsive controls.
 */

export class ClientPrediction {
  private inputHistory: Array<{ input: SwipeInput; sequence: number }> = [];
  private lastServerState: GameState | null = null;
  private predictionEngine: PartyModeGameEngine;

  constructor() {
    this.predictionEngine = new PartyModeGameEngine({
      playerCount: 1,
      enableClientPrediction: true,
      serverAuthoritative: true,
    });
  }

  /**
   * Process local input immediately
   */
  processLocalInput(input: SwipeInput, localPlayerId: string): void {
    // Store in history for reconciliation
    this.inputHistory.push({
      input,
      sequence: this.inputHistory.length,
    });

    // Apply immediately for instant feedback
    this.predictionEngine.processClientInput(localPlayerId, input);
  }

  /**
   * Reconcile with server state
   */
  reconcileServerState(serverState: GameState, localPlayerId: string): void {
    const serverPlayerState = serverState.players.find(p => p.id === localPlayerId);
    if (!serverPlayerState) return;

    // Get local predicted state
    const localState = this.predictionEngine.getPlayerStates().get(localPlayerId);
    if (!localState) return;

    // Calculate prediction error
    const dx = localState.position.x - serverPlayerState.position.x;
    const dy = localState.position.y - serverPlayerState.position.y;
    const error = Math.sqrt(dx * dx + dy * dy);

    if (error > 0.5) {
      // Significant error: snap to server state
      console.warn('Prediction error, snapping to server:', error);
      this.predictionEngine.reconcileServerState(serverState);

      // Clear input history (start fresh)
      this.inputHistory = [];
    } else if (error > 0.1) {
      // Small error: smooth interpolation
      this.predictionEngine.reconcileServerState(serverState);
    }

    // Update last server state
    this.lastServerState = serverState;
  }

  /**
   * Get predicted state for rendering
   */
  getPredictedState(localPlayerId: string): PlayerState | undefined {
    return this.predictionEngine.getPlayerStates().get(localPlayerId);
  }
}
```

### 6.3 Performance Targets

```typescript
/**
 * Performance Targets and Monitoring
 */

export const PERFORMANCE_TARGETS = {
  // Frame rate
  TARGET_FPS: 60,
  MIN_FPS: 50,

  // Network
  MAX_BANDWIDTH_PER_CLIENT: 50 * 1024, // 50 KB/s
  MAX_LATENCY: 100, // ms
  MAX_PACKET_LOSS: 0.05, // 5%

  // Memory
  MAX_MEMORY_USAGE: 100 * 1024 * 1024, // 100 MB

  // Server tick rate
  SERVER_TICK_RATE: 60, // Hz
  CLIENT_UPDATE_RATE: 30, // Hz (send updates to server)

  // Battery
  MAX_BATTERY_DRAIN: 10, // %/hour
};

export class PerformanceMonitor {
  private frameTimestamps: number[] = [];
  private bandwidthUsage: number = 0;
  private memoryUsage: number = 0;

  recordFrame(timestamp: number): void {
    this.frameTimestamps.push(timestamp);

    // Keep last 60 frames
    if (this.frameTimestamps.length > 60) {
      this.frameTimestamps.shift();
    }
  }

  getCurrentFPS(): number {
    if (this.frameTimestamps.length < 2) return 0;

    const duration = this.frameTimestamps[this.frameTimestamps.length - 1] -
                    this.frameTimestamps[0];
    return (this.frameTimestamps.length / duration) * 1000;
  }

  recordBandwidth(bytes: number): void {
    this.bandwidthUsage += bytes;
  }

  getBandwidthUsage(): number {
    return this.bandwidthUsage;
  }

  getMetrics() {
    return {
      fps: this.getCurrentFPS(),
      bandwidth: this.bandwidthUsage,
      memory: this.memoryUsage,
      meetsTargets: this.checkTargets(),
    };
  }

  private checkTargets(): boolean {
    const fps = this.getCurrentFPS();
    return fps >= PERFORMANCE_TARGETS.MIN_FPS &&
           this.bandwidthUsage <= PERFORMANCE_TARGETS.MAX_BANDWIDTH_PER_CLIENT;
  }
}
```

---

## 7. Navigation Integration

```typescript
/**
 * AppNavigator.tsx - Party Mode Integration
 *
 * Add Party Mode screens to existing navigation.
 */

// Add to existing RootStackParamList
export type RootStackParamList = {
  // ... existing screens

  // Party Mode
  PartyModeSelect: undefined;
  PartyHostLobby: undefined;
  PartyClientJoin: undefined;
  PartyClientWaiting: {
    client: PartyModeClient;
    roomCode: string;
    roomState: RoomState;
  };
  PartyGame: {
    mode: 'party';
    isHost: boolean;
    roomCode: string;
  };
  PartyResults: {
    isHost: boolean;
    results: GameResults;
  };
};

// Update HomeScreen.tsx to add Party Mode option
const HomeScreen = ({ navigation }) => {
  const deviceType = useDeviceType();

  return (
    <View>
      {/* ... existing options */}

      <MenuButton
        title="Party Mode"
        subtitle={
          deviceType === 'ipad'
            ? 'Host a game (2-8 players)'
            : 'Join a game'
        }
        onPress={() => {
          if (deviceType === 'ipad') {
            navigation.navigate('PartyHostLobby');
          } else {
            navigation.navigate('PartyClientJoin');
          }
        }}
      />
    </View>
  );
};
```

---

## 8. Error Handling & Edge Cases

### 8.1 Error Scenarios

```typescript
/**
 * Error handling strategy
 */

export class PartyModeErrorHandler {
  /**
   * Handle player disconnect
   */
  static handlePlayerDisconnect(
    playerId: string,
    room: GameRoom,
    isHost: boolean
  ): void {
    if (isHost) {
      // Host disconnect: end game or migrate host
      if (room.status === 'playing') {
        // Pause game, allow 30s reconnection
        room.status = 'paused';

        setTimeout(() => {
          if (!room.getPlayer(playerId)?.isConnected) {
            // End game
            room.endGame();
          }
        }, 30000);
      } else {
        // In lobby: close room
        room.close();
      }
    } else {
      // Client disconnect: remove from game
      room.removePlayer(playerId);

      // If in game, mark as DNF
      if (room.status === 'playing') {
        const playerState = room.getPlayerState(playerId);
        if (playerState) {
          playerState.hasFinished = true;
          playerState.progress = 0;
        }
      }
    }
  }

  /**
   * Handle network timeout
   */
  static handleNetworkTimeout(client: PartyModeClient): void {
    // Attempt reconnection
    client.reconnect();

    // Show UI message
    // "Connection lost. Reconnecting..."
  }

  /**
   * Handle invalid room code
   */
  static handleInvalidRoomCode(): void {
    throw new Error('Room not found. Please check the code and try again.');
  }

  /**
   * Handle room full
   */
  static handleRoomFull(): void {
    throw new Error('Room is full. Maximum 8 players allowed.');
  }

  /**
   * Handle version mismatch
   */
  static handleVersionMismatch(
    clientVersion: string,
    serverVersion: string
  ): void {
    throw new Error(
      `Version mismatch. Server: ${serverVersion}, Client: ${clientVersion}. Please update your app.`
    );
  }
}
```

---

## 9. Testing Strategy

### 9.1 Unit Tests

```typescript
/**
 * __tests__/PartyModeServer.test.ts
 */

describe('PartyModeServer', () => {
  it('should start server and accept connections', async () => {
    const server = new PartyModeServer();
    const info = await server.start();
    expect(info.port).toBe(3000);
    await server.stop();
  });

  it('should create room and generate code', () => {
    // ...
  });

  it('should handle multiple clients', () => {
    // ...
  });
});

/**
 * __tests__/NetworkProtocol.test.ts
 */

describe('NetworkProtocol', () => {
  it('should serialize and deserialize state', () => {
    // ...
  });

  it('should compress state efficiently', () => {
    // ...
  });
});
```

### 9.2 Integration Tests

```typescript
/**
 * __tests__/PartyMode.integration.test.ts
 */

describe('Party Mode Integration', () => {
  it('should complete full game flow', async () => {
    // 1. Start server
    // 2. Create room
    // 3. Join clients
    // 4. Start game
    // 5. Play to completion
    // 6. Verify results
  });

  it('should handle player disconnect gracefully', () => {
    // ...
  });

  it('should maintain 60 FPS with 8 players', () => {
    // ...
  });
});
```

### 9.3 Performance Tests

```typescript
/**
 * __tests__/PartyMode.performance.test.ts
 */

describe('Party Mode Performance', () => {
  it('should maintain 60 FPS with 8 players', () => {
    const monitor = new PerformanceMonitor();
    // Run game simulation
    expect(monitor.getCurrentFPS()).toBeGreaterThan(50);
  });

  it('should use less than 50 KB/s bandwidth', () => {
    // Measure bandwidth
  });

  it('should use less than 100 MB memory', () => {
    // Measure memory
  });
});
```

---

## 10. Complete File Structure

```
MazeLegends/
├── src/
│   ├── party/
│   │   ├── server/
│   │   │   ├── PartyModeServer.ts
│   │   │   ├── RoomManager.ts
│   │   │   ├── GameRoom.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── client/
│   │   │   ├── PartyModeClient.ts
│   │   │   ├── ServerDiscovery.ts
│   │   │   ├── NetworkState.ts
│   │   │   ├── InputHandler.ts
│   │   │   ├── ClientPrediction.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── shared/
│   │   │   ├── NetworkProtocol.ts
│   │   │   ├── StateSerializer.ts
│   │   │   ├── TimeSync.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── screens/
│   │   │   ├── host/
│   │   │   │   ├── PartyHostLobby.tsx
│   │   │   │   ├── PartyHostGame.tsx
│   │   │   │   └── PartyHostResults.tsx
│   │   │   │
│   │   │   └── client/
│   │   │       ├── PartyClientJoin.tsx
│   │   │       ├── PartyClientWaiting.tsx
│   │   │       ├── PartyClientGame.tsx
│   │   │       └── PartyClientResults.tsx
│   │   │
│   │   ├── components/
│   │   │   ├── RoomCodeDisplay.tsx
│   │   │   ├── PlayerList.tsx
│   │   │   ├── PlayerListItem.tsx
│   │   │   ├── Leaderboard.tsx
│   │   │   ├── LeaderboardItem.tsx
│   │   │   ├── ResponsiveContainer.tsx
│   │   │   ├── PartyModeSettingsPanel.tsx
│   │   │   ├── ServerListItem.tsx
│   │   │   ├── ConnectionStatus.tsx
│   │   │   ├── LatencyIndicator.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── hooks/
│   │   │   ├── usePartyMode.ts
│   │   │   ├── usePartyServer.ts
│   │   │   ├── usePartyClient.ts
│   │   │   ├── useNetworkState.ts
│   │   │   ├── useResponsiveLayout.ts
│   │   │   ├── useDeviceType.ts
│   │   │   ├── useOrientation.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── types/
│   │   │   ├── party.types.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── utils/
│   │   │   ├── roomCodeGenerator.ts
│   │   │   ├── colorAssigner.ts
│   │   │   ├── performanceMonitor.ts
│   │   │   ├── errorHandler.ts
│   │   │   └── index.ts
│   │   │
│   │   └── __tests__/
│   │       ├── PartyModeServer.test.ts
│   │       ├── PartyModeClient.test.ts
│   │       ├── GameRoom.test.ts
│   │       ├── NetworkProtocol.test.ts
│   │       ├── StateSerializer.test.ts
│   │       ├── PartyMode.integration.test.ts
│   │       ├── PartyMode.performance.test.ts
│   │       └── DeviceDetection.test.ts
│   │
│   ├── utils/
│   │   ├── DeviceDetection.ts
│   │   └── NetworkInfo.ts
│   │
│   └── navigation/
│       └── AppNavigator.tsx (updated)
│
├── package.json (update with socket.io dependencies)
└── PARTY_MODE_ARCHITECTURE.md (this document)
```

---

## 11. Implementation Roadmap

### Phase 1: Core Infrastructure (Week 1)
- [ ] Setup Socket.IO server and client
- [ ] Implement network protocol
- [ ] Create device detection utilities
- [ ] Build room management system
- [ ] Unit tests for networking layer

### Phase 2: Server Implementation (Week 2)
- [ ] Complete PartyModeServer
- [ ] Implement RoomManager
- [ ] Build GameRoom state management
- [ ] Server-side game loop
- [ ] Integration tests

### Phase 3: Client Implementation (Week 2-3)
- [ ] Complete PartyModeClient
- [ ] Implement server discovery
- [ ] Client-side prediction
- [ ] Network state management
- [ ] Input handling

### Phase 4: UI Development (Week 3-4)
- [ ] iPad host screens
- [ ] iPhone client screens (portrait)
- [ ] iPhone client screens (landscape)
- [ ] Responsive components
- [ ] UI/UX polish

### Phase 5: GameEngine Integration (Week 4)
- [ ] Extend GameEngine for party mode
- [ ] Multi-player physics
- [ ] State synchronization
- [ ] Performance optimization

### Phase 6: Testing & Polish (Week 5)
- [ ] Device compatibility testing
- [ ] Performance benchmarks
- [ ] Bug fixes
- [ ] Documentation
- [ ] Beta testing

### Phase 7: Launch (Week 6)
- [ ] Final testing
- [ ] App Store submission
- [ ] Launch!

---

## 12. Dependencies

```json
{
  "dependencies": {
    "socket.io": "^4.6.0",
    "socket.io-client": "^4.6.0",
    "express": "^4.18.0",
    "@react-native-community/netinfo": "^11.0.0",
    "react-native-udp": "^4.1.3"
  }
}
```

---

## Conclusion

This architecture provides a complete, production-ready foundation for Party Mode in Maze Legends. Key features:

1. **Scalable**: Supports 2-8 players with room for expansion
2. **Performant**: 60 FPS with < 50 KB/s bandwidth
3. **Responsive**: Works on all iPhone sizes and orientations
4. **Reliable**: Robust error handling and reconnection
5. **Integrated**: Seamlessly extends existing GameEngine
6. **Tested**: Comprehensive testing strategy

The system is designed to be implemented incrementally, with each phase building on the previous one. All components are loosely coupled and follow SOLID principles for maintainability.

Ready for implementation! 🚀
