# Party Mode - Quick Reference Guide

A condensed reference for developers implementing Party Mode features.

---

## Quick Links

- [Architecture](./PARTY_MODE_ARCHITECTURE.md) - Complete system design
- [File Structure](./PARTY_MODE_FILE_STRUCTURE.md) - Directory organization
- [Checklist](./PARTY_MODE_IMPLEMENTATION_CHECKLIST.md) - Task breakdown
- [Responsive Design](./PARTY_MODE_RESPONSIVE_DESIGN.md) - UI guidelines
- [Summary](./PARTY_MODE_SUMMARY.md) - Executive overview
- [Types](./src/party/types/party.types.ts) - Type definitions

---

## Common Code Snippets

### 1. Device Detection

```typescript
import { getDeviceInfo, isIPad, isIPhone } from '../utils/DeviceDetection';

// Get device info
const deviceInfo = getDeviceInfo();

// Quick checks
if (isIPad()) {
  // iPad-specific code
}

if (isIPhone()) {
  // iPhone-specific code
}
```

### 2. Responsive Layout Hook

```typescript
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';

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
        Text
      </Text>
    </View>
  );
};
```

### 3. Server Setup (iPad)

```typescript
import { PartyModeServer } from '../party/server/PartyModeServer';

// Create server
const server = new PartyModeServer();

// Start server
const { port, localIP } = await server.start();
console.log(`Server started at ${localIP}:${port}`);

// Stop server
await server.stop();
```

### 4. Client Setup (iPhone)

```typescript
import { PartyModeClient } from '../party/client/PartyModeClient';

// Create client
const client = new PartyModeClient();

// Connect to server
await client.connect('http://192.168.1.100:3000');

// Join room
const roomState = await client.joinRoom('ABCD', {
  id: 'player123',
  name: 'Player 1',
  emoji: '😀',
  deviceType: 'iphone',
});

// Send input
client.sendInput({
  direction: 'up',
  timestamp: Date.now(),
});

// Listen for updates
client.on('state:update', (gameState) => {
  // Update UI
});

// Disconnect
client.disconnect();
```

### 5. Room Code Generation

```typescript
import { generateRoomCode } from '../party/utils/roomCodeGenerator';

// Generate unique room code
const roomCode = generateRoomCode(); // e.g., "ABCD"
```

### 6. Network Messages

```typescript
import { NetworkMessage, PlayerInputMessage } from '../party/types/party.types';

// Create input message
const inputMsg: PlayerInputMessage = {
  type: 'player:input',
  playerId: 'player123',
  input: {
    direction: 'up',
    timestamp: Date.now(),
  },
  sequenceNumber: 42,
  timestamp: Date.now(),
};

// Send via socket
socket.emit('player:input', inputMsg);
```

### 7. State Serialization

```typescript
import { StateSerializer } from '../party/shared/StateSerializer';

// Serialize state
const buffer = StateSerializer.serializeFullState(gameState);

// Send over network
socket.emit('state:update', buffer);

// Deserialize on client
const gameState = StateSerializer.deserializeState(buffer);
```

### 8. Responsive Components

```typescript
// Conditional rendering based on orientation
{layout.isPortrait ? (
  <PortraitLayout />
) : (
  <LandscapeLayout />
)}

// Conditional styling
<View style={[
  styles.base,
  layout.isPortrait && styles.portrait,
  layout.isLandscape && styles.landscape,
  layout.isSmallScreen && styles.small,
]} />

// Device-specific rendering
{layout.isIPad && <FullView />}
{layout.isIPhone && <CompactView />}
```

### 9. Safe Area Handling

```typescript
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const MyComponent = () => {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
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

### 10. Party Mode Navigation

```typescript
// Navigate to Party Mode
navigation.navigate('PartyModeSelect');

// Navigate to Host Lobby
navigation.navigate('PartyHostLobby');

// Navigate to Client Join
navigation.navigate('PartyClientJoin');

// Navigate to Game
navigation.navigate('PartyGame', {
  mode: 'party',
  isHost: true,
  roomCode: 'ABCD',
});

// Navigate to Results
navigation.navigate('PartyResults', {
  isHost: false,
  results: gameResults,
});
```

---

## Common Patterns

### Pattern 1: Host Server Lifecycle

```typescript
const HostLobby = () => {
  const [server, setServer] = useState<PartyModeServer | null>(null);
  const [room, setRoom] = useState<RoomState | null>(null);

  useEffect(() => {
    // Initialize server
    const initServer = async () => {
      const newServer = new PartyModeServer();
      await newServer.start();
      setServer(newServer);

      // Create room
      const roomCode = generateRoomCode();
      const newRoom = await newServer.createRoom({
        hostId: 'host123',
        hostName: 'Host',
        hostEmoji: '👑',
      });
      setRoom(newRoom);
    };

    initServer();

    return () => {
      // Cleanup
      if (server) {
        server.stop();
      }
    };
  }, []);

  return <View>{/* Lobby UI */}</View>;
};
```

### Pattern 2: Client Join Flow

```typescript
const ClientJoin = () => {
  const [client, setClient] = useState<PartyModeClient | null>(null);
  const [roomCode, setRoomCode] = useState('');

  const handleJoin = async () => {
    const newClient = new PartyModeClient();
    await newClient.connect('http://192.168.1.100:3000');

    const roomState = await newClient.joinRoom(roomCode, {
      id: generatePlayerId(),
      name: 'Player',
      emoji: '😀',
      deviceType: 'iphone',
    });

    setClient(newClient);
    navigation.navigate('PartyClientWaiting', { roomState });
  };

  return (
    <View>
      <TextInput
        value={roomCode}
        onChangeText={setRoomCode}
        maxLength={4}
      />
      <Button title="Join" onPress={handleJoin} />
    </View>
  );
};
```

### Pattern 3: Real-time State Updates

```typescript
const PartyGame = () => {
  const [gameState, setGameState] = useState<GameState | null>(null);

  useEffect(() => {
    // Listen for state updates
    client.on('state:update', (state: GameState) => {
      setGameState(state);
    });

    return () => {
      client.off('state:update');
    };
  }, [client]);

  return <MazeView gameState={gameState} />;
};
```

### Pattern 4: Input Handling

```typescript
const PlayerControls = ({ client, playerId }) => {
  const handleSwipe = (direction: SwipeDirection) => {
    client.sendInput({
      direction,
      timestamp: Date.now(),
    });
  };

  return (
    <GestureDetector
      gesture={Gesture.Pan().onEnd((e) => {
        const direction = getSwipeDirection(e);
        handleSwipe(direction);
      })}
    >
      <View>{/* Game view */}</View>
    </GestureDetector>
  );
};
```

### Pattern 5: Error Handling

```typescript
const PartyScreen = () => {
  const [error, setError] = useState<Error | null>(null);

  const handleError = (err: Error) => {
    setError(err);
    // Show error UI
    Alert.alert('Error', err.message);
  };

  useEffect(() => {
    client.on('error', handleError);

    return () => {
      client.off('error', handleError);
    };
  }, [client]);

  if (error) {
    return <ErrorDisplay error={error} onRetry={retry} />;
  }

  return <View>{/* Normal UI */}</View>;
};
```

---

## Constants Reference

### Network Constants

```typescript
const PORT = 3000;
const DISCOVERY_PORT = 3001;
const ROOM_CODE_LENGTH = 4;
const MIN_PLAYERS = 2;
const MAX_PLAYERS = 8;
const PROTOCOL_VERSION = '1.0.0';
```

### Performance Targets

```typescript
const TARGETS = {
  TARGET_FPS: 60,
  MIN_FPS: 50,
  MAX_BANDWIDTH: 50 * 1024, // 50 KB/s
  MAX_LATENCY: 100, // ms
  MAX_MEMORY: 100 * 1024 * 1024, // 100 MB
};
```

### Player Colors

```typescript
const PLAYER_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A',
  '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2',
];
```

### Default Emojis

```typescript
const DEFAULT_EMOJIS = [
  '😀', '😎', '🤖', '👾', '🦁', '🐯', '🦊', '🐼',
  '🐨', '🐸', '🦄', '🐲', '🦖', '🦕', '🐙', '🦑',
];
```

---

## Type Quick Reference

### Core Types

```typescript
type DeviceType = 'ipad' | 'iphone' | 'unknown';
type Orientation = 'portrait' | 'landscape';
type RoomStatus = 'lobby' | 'countdown' | 'playing' | 'paused' | 'finished';
type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'reconnecting' | 'error';
type SwipeDirection = 'up' | 'down' | 'left' | 'right';
```

### Key Interfaces

```typescript
interface Player {
  id: string;
  name: string;
  emoji: string;
  color: string;
  isHost: boolean;
  isReady: boolean;
}

interface RoomState {
  roomCode: string;
  hostId: string;
  players: Player[];
  status: RoomStatus;
  settings: GameSettings;
}

interface GameState {
  players: PlayerState[];
  mazeData: MazeData;
  timestamp: number;
  frameNumber: number;
}

interface PlayerState {
  id: string;
  position: Position;
  velocity: Position;
  isMoving: boolean;
  progress: number;
  hasFinished: boolean;
}
```

---

## Testing Snippets

### Unit Test Template

```typescript
import { PartyModeServer } from '../PartyModeServer';

describe('PartyModeServer', () => {
  let server: PartyModeServer;

  beforeEach(async () => {
    server = new PartyModeServer();
    await server.start();
  });

  afterEach(async () => {
    await server.stop();
  });

  it('should create room', async () => {
    const room = await server.createRoom({
      hostId: 'host1',
      hostName: 'Host',
      hostEmoji: '👑',
    });

    expect(room.roomCode).toHaveLength(4);
    expect(room.players).toHaveLength(1);
  });
});
```

### Integration Test Template

```typescript
import { PartyModeServer } from '../server/PartyModeServer';
import { PartyModeClient } from '../client/PartyModeClient';

describe('Party Mode Integration', () => {
  let server: PartyModeServer;
  let client1: PartyModeClient;
  let client2: PartyModeClient;

  beforeEach(async () => {
    // Setup server
    server = new PartyModeServer();
    await server.start();

    // Setup clients
    client1 = new PartyModeClient();
    client2 = new PartyModeClient();
  });

  afterEach(async () => {
    client1.disconnect();
    client2.disconnect();
    await server.stop();
  });

  it('should allow multiple clients to join', async () => {
    // Create room
    const room = await server.createRoom({
      hostId: 'host1',
      hostName: 'Host',
      hostEmoji: '👑',
    });

    // Connect clients
    await client1.connect('http://localhost:3000');
    await client2.connect('http://localhost:3000');

    // Join room
    await client1.joinRoom(room.roomCode, {
      id: 'player1',
      name: 'Player 1',
      emoji: '😀',
      deviceType: 'iphone',
    });

    await client2.joinRoom(room.roomCode, {
      id: 'player2',
      name: 'Player 2',
      emoji: '😎',
      deviceType: 'iphone',
    });

    // Verify
    const updatedRoom = server.getRoom(room.roomCode);
    expect(updatedRoom.players).toHaveLength(3); // Host + 2 clients
  });
});
```

---

## Troubleshooting

### Issue: Server not starting

```typescript
// Check port availability
const server = new PartyModeServer({ port: 3001 });

// Enable debug mode
const server = new PartyModeServer({ debugMode: true });
```

### Issue: Client can't connect

```typescript
// Verify server URL
console.log('Server URL:', serverUrl);

// Check network connectivity
import NetInfo from '@react-native-community/netinfo';
const netInfo = await NetInfo.fetch();
console.log('Network:', netInfo);

// Enable client logging
const client = new PartyModeClient({ debugMode: true });
```

### Issue: Poor performance

```typescript
// Enable performance monitoring
import { PerformanceMonitor } from '../party/utils/performanceMonitor';

const monitor = new PerformanceMonitor();
monitor.startMonitoring();

// Check metrics
const metrics = monitor.getMetrics();
console.log('FPS:', metrics.fps);
console.log('Bandwidth:', metrics.bandwidth);
console.log('Memory:', metrics.memoryUsage);
```

### Issue: High latency

```typescript
// Monitor latency
client.on('sync:pong', (msg) => {
  const latency = Date.now() - msg.clientTimestamp;
  console.log('Latency:', latency, 'ms');
});

// Enable client prediction
const client = new PartyModeClient({
  enablePrediction: true,
});
```

---

## Performance Tips

1. **Optimize State Updates**
   ```typescript
   // Use delta updates instead of full state
   const delta = computeDelta(previousState, currentState);
   socket.emit('state:delta', delta);
   ```

2. **Throttle Input**
   ```typescript
   // Send input at 30-40 FPS instead of every frame
   const throttledSendInput = throttle(
     (input) => client.sendInput(input),
     1000 / 30 // 30 FPS
   );
   ```

3. **Use Binary Encoding**
   ```typescript
   // Serialize state to binary instead of JSON
   const buffer = StateSerializer.serializeFullState(state);
   // ~10x smaller than JSON
   ```

4. **Enable Client Prediction**
   ```typescript
   // Instant local feedback
   const client = new PartyModeClient({
     enablePrediction: true,
   });
   ```

5. **Interpolate Remote Players**
   ```typescript
   // Smooth other players' movement
   const interpolated = interpolatePosition(
     previousPos,
     currentPos,
     alpha
   );
   ```

---

## Accessibility

### Minimum Touch Targets

```typescript
const TOUCH_TARGET = {
  minimum: 44, // Apple HIG
  comfortable: 60,
  large: 80,
};

<TouchableOpacity
  style={{
    minWidth: TOUCH_TARGET.minimum,
    minHeight: TOUCH_TARGET.minimum,
  }}
/>
```

### Font Scaling

```typescript
// Support dynamic type
import { Text } from 'react-native';

<Text
  style={{ fontSize: layout.fontSize.medium }}
  allowFontScaling={true}
  maxFontSizeMultiplier={2}
>
  Text
</Text>
```

### Color Contrast

```typescript
// Ensure WCAG AAA compliance (7:1 ratio)
const COLORS = {
  background: '#1A1A2E',
  text: '#FFFFFF', // 15.2:1 ratio ✅
  primary: '#4ECDC4',
};
```

---

## Git Workflow

```bash
# Create feature branch
git checkout -b feature/party-mode-server

# Make changes
git add src/party/server/

# Commit
git commit -m "feat(party): implement PartyModeServer"

# Push
git push origin feature/party-mode-server

# Create PR
# (Use GitHub/GitLab UI)
```

---

## Useful Commands

```bash
# Install dependencies
npm install socket.io socket.io-client express

# Run tests
npm test

# Run specific test
npm test PartyModeServer.test.ts

# Watch mode
npm test -- --watch

# Coverage
npm test -- --coverage

# Type check
npx tsc --noEmit

# Lint
npm run lint

# Format
npm run format
```

---

## Resources

- [Socket.IO Docs](https://socket.io/docs/v4/)
- [React Native Docs](https://reactnative.dev/)
- [React Navigation](https://reactnavigation.org/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/)

---

**Last Updated**: November 2024
**Version**: 1.0.0

Need more help? Check the full documentation in PARTY_MODE_ARCHITECTURE.md
