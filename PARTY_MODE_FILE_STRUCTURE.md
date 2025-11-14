# Party Mode - Complete File Structure & Implementation Guide

This document provides a complete reference for all files needed for Party Mode implementation.

## Directory Tree

```
MazeLegends/
├── src/
│   ├── party/
│   │   ├── server/
│   │   │   ├── PartyModeServer.ts          [Core server logic]
│   │   │   ├── RoomManager.ts              [Room lifecycle management]
│   │   │   ├── GameRoom.ts                 [Individual room state]
│   │   │   ├── NetworkSync.ts              [State synchronization]
│   │   │   ├── index.ts                    [Server exports]
│   │   │   └── README.md                   [Server documentation]
│   │   │
│   │   ├── client/
│   │   │   ├── PartyModeClient.ts          [Core client logic]
│   │   │   ├── ServerDiscovery.ts          [mDNS/Bonjour discovery]
│   │   │   ├── NetworkState.ts             [Connection state management]
│   │   │   ├── InputHandler.ts             [Input buffering & sending]
│   │   │   ├── ClientPrediction.ts         [Client-side prediction]
│   │   │   ├── StateInterpolation.ts       [Smooth state updates]
│   │   │   ├── index.ts                    [Client exports]
│   │   │   └── README.md                   [Client documentation]
│   │   │
│   │   ├── shared/
│   │   │   ├── NetworkProtocol.ts          [Message definitions]
│   │   │   ├── StateSerializer.ts          [State compression]
│   │   │   ├── TimeSync.ts                 [Clock synchronization]
│   │   │   ├── ProtocolVersion.ts          [Version management]
│   │   │   ├── index.ts                    [Shared exports]
│   │   │   └── README.md                   [Protocol documentation]
│   │   │
│   │   ├── screens/
│   │   │   ├── host/
│   │   │   │   ├── PartyHostLobby.tsx      [iPad: Create & manage lobby]
│   │   │   │   ├── PartyHostGame.tsx       [iPad: Full game view]
│   │   │   │   ├── PartyHostResults.tsx    [iPad: Results & leaderboard]
│   │   │   │   ├── styles.ts               [Shared styles for host screens]
│   │   │   │   └── index.ts                [Host screen exports]
│   │   │   │
│   │   │   ├── client/
│   │   │   │   ├── PartyClientJoin.tsx     [iPhone: Join screen]
│   │   │   │   ├── PartyClientWaiting.tsx  [iPhone: Waiting lobby]
│   │   │   │   ├── PartyClientGame.tsx     [iPhone: Game + controls]
│   │   │   │   ├── PartyClientResults.tsx  [iPhone: Personal results]
│   │   │   │   ├── styles.ts               [Shared styles for client screens]
│   │   │   │   └── index.ts                [Client screen exports]
│   │   │   │
│   │   │   └── PartyModeSelect.tsx         [Device role selection]
│   │   │
│   │   ├── components/
│   │   │   ├── RoomCodeDisplay.tsx         [Large room code display]
│   │   │   ├── RoomCodeInput.tsx           [Room code input field]
│   │   │   ├── PlayerList.tsx              [List of players in room]
│   │   │   ├── PlayerListItem.tsx          [Individual player item]
│   │   │   ├── Leaderboard.tsx             [Rankings display]
│   │   │   ├── LeaderboardItem.tsx         [Individual ranking item]
│   │   │   ├── ResponsiveContainer.tsx     [Orientation-aware container]
│   │   │   ├── PartyModeSettingsPanel.tsx  [Game settings panel]
│   │   │   ├── ServerListItem.tsx          [Discovered server item]
│   │   │   ├── ConnectionStatus.tsx        [Connection status indicator]
│   │   │   ├── LatencyIndicator.tsx        [Network latency display]
│   │   │   ├── ReadyButton.tsx             [Player ready toggle]
│   │   │   ├── KickButton.tsx              [Kick player button]
│   │   │   ├── PartyCountdown.tsx          [Game start countdown]
│   │   │   ├── PartyModeHUD.tsx            [In-game HUD overlay]
│   │   │   ├── PlayerProgress.tsx          [Player progress indicator]
│   │   │   ├── MiniLeaderboard.tsx         [Compact in-game leaderboard]
│   │   │   ├── EmojiPicker.tsx             [Avatar emoji selector]
│   │   │   ├── ColorPicker.tsx             [Player color selector]
│   │   │   ├── SettingToggle.tsx           [Settings toggle switch]
│   │   │   ├── SettingSlider.tsx           [Settings slider]
│   │   │   ├── ErrorDisplay.tsx            [Error message display]
│   │   │   ├── LoadingOverlay.tsx          [Loading state overlay]
│   │   │   ├── styles.ts                   [Shared component styles]
│   │   │   └── index.ts                    [Component exports]
│   │   │
│   │   ├── hooks/
│   │   │   ├── usePartyMode.ts             [Main party mode hook]
│   │   │   ├── usePartyServer.ts           [Server management hook]
│   │   │   ├── usePartyClient.ts           [Client management hook]
│   │   │   ├── useNetworkState.ts          [Network state hook]
│   │   │   ├── useResponsiveLayout.ts      [Responsive layout hook]
│   │   │   ├── useDeviceType.ts            [Device detection hook]
│   │   │   ├── useOrientation.ts           [Orientation detection hook]
│   │   │   ├── useServerDiscovery.ts       [Server discovery hook]
│   │   │   ├── useRoomCode.ts              [Room code management hook]
│   │   │   ├── usePlayerList.ts            [Player list management hook]
│   │   │   ├── useGameSettings.ts          [Settings management hook]
│   │   │   ├── useLatency.ts               [Latency monitoring hook]
│   │   │   ├── usePerformance.ts           [Performance monitoring hook]
│   │   │   ├── useReconnect.ts             [Reconnection logic hook]
│   │   │   ├── index.ts                    [Hook exports]
│   │   │   └── README.md                   [Hook documentation]
│   │   │
│   │   ├── types/
│   │   │   ├── party.types.ts              [All type definitions]
│   │   │   ├── network.types.ts            [Network-specific types]
│   │   │   ├── ui.types.ts                 [UI component types]
│   │   │   └── index.ts                    [Type exports]
│   │   │
│   │   ├── utils/
│   │   │   ├── roomCodeGenerator.ts        [Room code generation]
│   │   │   ├── colorAssigner.ts            [Player color assignment]
│   │   │   ├── performanceMonitor.ts       [Performance tracking]
│   │   │   ├── errorHandler.ts             [Error handling utilities]
│   │   │   ├── networkUtils.ts             [Network helper functions]
│   │   │   ├── stateCompression.ts         [State compression utilities]
│   │   │   ├── inputValidator.ts           [Input validation]
│   │   │   ├── timeSync.ts                 [Time synchronization]
│   │   │   ├── interpolation.ts            [Position interpolation]
│   │   │   ├── prediction.ts               [Prediction utilities]
│   │   │   ├── logger.ts                   [Logging utilities]
│   │   │   ├── constants.ts                [Party mode constants]
│   │   │   ├── index.ts                    [Utility exports]
│   │   │   └── README.md                   [Utility documentation]
│   │   │
│   │   ├── __tests__/
│   │   │   ├── unit/
│   │   │   │   ├── PartyModeServer.test.ts
│   │   │   │   ├── PartyModeClient.test.ts
│   │   │   │   ├── GameRoom.test.ts
│   │   │   │   ├── RoomManager.test.ts
│   │   │   │   ├── NetworkProtocol.test.ts
│   │   │   │   ├── StateSerializer.test.ts
│   │   │   │   ├── TimeSync.test.ts
│   │   │   │   ├── ServerDiscovery.test.ts
│   │   │   │   ├── ClientPrediction.test.ts
│   │   │   │   ├── roomCodeGenerator.test.ts
│   │   │   │   └── colorAssigner.test.ts
│   │   │   │
│   │   │   ├── integration/
│   │   │   │   ├── PartyMode.integration.test.ts
│   │   │   │   ├── ServerClient.integration.test.ts
│   │   │   │   ├── GameFlow.integration.test.ts
│   │   │   │   ├── Reconnection.integration.test.ts
│   │   │   │   └── MultiPlayer.integration.test.ts
│   │   │   │
│   │   │   ├── performance/
│   │   │   │   ├── PartyMode.performance.test.ts
│   │   │   │   ├── NetworkBandwidth.test.ts
│   │   │   │   ├── StateSync.performance.test.ts
│   │   │   │   └── FrameRate.test.ts
│   │   │   │
│   │   │   ├── e2e/
│   │   │   │   ├── FullGameFlow.e2e.test.ts
│   │   │   │   ├── PlayerDisconnect.e2e.test.ts
│   │   │   │   ├── HostMigration.e2e.test.ts
│   │   │   │   └── Settings.e2e.test.ts
│   │   │   │
│   │   │   ├── mocks/
│   │   │   │   ├── mockServer.ts
│   │   │   │   ├── mockClient.ts
│   │   │   │   ├── mockRoom.ts
│   │   │   │   ├── mockPlayer.ts
│   │   │   │   └── mockNetworkMessages.ts
│   │   │   │
│   │   │   ├── fixtures/
│   │   │   │   ├── testPlayers.ts
│   │   │   │   ├── testRooms.ts
│   │   │   │   ├── testGameStates.ts
│   │   │   │   └── testNetworkMessages.ts
│   │   │   │
│   │   │   └── utils/
│   │   │       ├── testHelpers.ts
│   │   │       ├── testSetup.ts
│   │   │       └── testTeardown.ts
│   │   │
│   │   ├── engine/
│   │   │   ├── PartyModeGameEngine.ts      [Party mode game engine]
│   │   │   ├── MultiPlayerPhysics.ts       [Multi-player physics]
│   │   │   ├── StateReconciliation.ts      [State reconciliation]
│   │   │   └── index.ts                    [Engine exports]
│   │   │
│   │   └── docs/
│   │       ├── SETUP.md                    [Setup instructions]
│   │       ├── API.md                      [API documentation]
│   │       ├── PROTOCOL.md                 [Network protocol spec]
│   │       ├── TROUBLESHOOTING.md          [Common issues & solutions]
│   │       └── EXAMPLES.md                 [Code examples]
│   │
│   ├── utils/
│   │   ├── DeviceDetection.ts              [Device type detection]
│   │   ├── NetworkInfo.ts                  [Network information]
│   │   └── (existing utils...)
│   │
│   ├── navigation/
│   │   └── AppNavigator.tsx                [UPDATED: Add party screens]
│   │
│   └── (existing folders...)
│
├── package.json                            [UPDATED: Add dependencies]
├── tsconfig.json                           [TypeScript config]
└── PARTY_MODE_ARCHITECTURE.md              [Architecture documentation]
```

## File Count Summary

- **Server**: 6 files
- **Client**: 7 files
- **Shared**: 5 files
- **Screens**: 9 files
- **Components**: 25 files
- **Hooks**: 15 files
- **Types**: 4 files
- **Utils**: 13 files
- **Tests**: 29 files
- **Engine**: 4 files
- **Docs**: 5 files

**Total**: ~122 files

## Implementation Priority

### Phase 1: Foundation (Week 1)

**Priority: Critical**

1. `src/party/types/party.types.ts` ✅ COMPLETE
2. `src/utils/DeviceDetection.ts`
3. `src/party/utils/constants.ts`
4. `src/party/shared/NetworkProtocol.ts`
5. `src/party/shared/ProtocolVersion.ts`
6. `src/party/utils/roomCodeGenerator.ts`

### Phase 2: Server Core (Week 1-2)

**Priority: Critical**

1. `src/party/server/PartyModeServer.ts`
2. `src/party/server/RoomManager.ts`
3. `src/party/server/GameRoom.ts`
4. `src/party/server/NetworkSync.ts`
5. Tests: `PartyModeServer.test.ts`, `GameRoom.test.ts`

### Phase 3: Client Core (Week 2)

**Priority: Critical**

1. `src/party/client/PartyModeClient.ts`
2. `src/party/client/ServerDiscovery.ts`
3. `src/party/client/NetworkState.ts`
4. `src/party/client/InputHandler.ts`
5. Tests: `PartyModeClient.test.ts`, `ServerDiscovery.test.ts`

### Phase 4: State Management (Week 2-3)

**Priority: High**

1. `src/party/shared/StateSerializer.ts`
2. `src/party/shared/TimeSync.ts`
3. `src/party/client/ClientPrediction.ts`
4. `src/party/client/StateInterpolation.ts`
5. `src/party/utils/stateCompression.ts`
6. Tests: `StateSerializer.test.ts`, `TimeSync.test.ts`

### Phase 5: UI Components (Week 3)

**Priority: High**

1. `src/hooks/useResponsiveLayout.ts`
2. `src/hooks/useDeviceType.ts`
3. `src/party/components/ResponsiveContainer.tsx`
4. `src/party/components/RoomCodeDisplay.tsx`
5. `src/party/components/PlayerList.tsx`
6. `src/party/components/Leaderboard.tsx`
7. `src/party/components/ConnectionStatus.tsx`

### Phase 6: Host Screens (Week 3-4)

**Priority: High**

1. `src/party/screens/host/PartyHostLobby.tsx`
2. `src/party/screens/host/PartyHostGame.tsx`
3. `src/party/screens/host/PartyHostResults.tsx`
4. `src/party/hooks/usePartyServer.ts`

### Phase 7: Client Screens (Week 4)

**Priority: High**

1. `src/party/screens/client/PartyClientJoin.tsx`
2. `src/party/screens/client/PartyClientWaiting.tsx`
3. `src/party/screens/client/PartyClientGame.tsx`
4. `src/party/screens/client/PartyClientResults.tsx`
5. `src/party/hooks/usePartyClient.ts`

### Phase 8: Engine Integration (Week 4)

**Priority: Critical**

1. `src/party/engine/PartyModeGameEngine.ts`
2. `src/party/engine/MultiPlayerPhysics.ts`
3. `src/party/engine/StateReconciliation.ts`
4. `src/game/GameEngine.ts` (UPDATE)

### Phase 9: Navigation & Polish (Week 5)

**Priority: Medium**

1. `src/navigation/AppNavigator.tsx` (UPDATE)
2. `src/party/screens/PartyModeSelect.tsx`
3. All remaining components
4. All remaining hooks
5. Polish & UX improvements

### Phase 10: Testing & Optimization (Week 5-6)

**Priority: High**

1. Integration tests
2. Performance tests
3. E2E tests
4. Performance optimization
5. Bug fixes

## Dependencies to Add

Add to `package.json`:

```json
{
  "dependencies": {
    "socket.io": "^4.6.0",
    "socket.io-client": "^4.6.0",
    "express": "^4.18.0",
    "@react-native-community/netinfo": "^11.0.0",
    "react-native-udp": "^4.1.3",
    "react-native-zeroconf": "^1.0.0"
  },
  "devDependencies": {
    "@types/socket.io": "^3.0.0",
    "@types/socket.io-client": "^3.0.0",
    "@types/express": "^4.17.0"
  }
}
```

## Critical Files Reference

### Must Implement First

1. **party.types.ts** - All type definitions (✅ DONE)
2. **DeviceDetection.ts** - Device/orientation detection
3. **PartyModeServer.ts** - Server core
4. **PartyModeClient.ts** - Client core
5. **GameRoom.ts** - Room state management
6. **NetworkProtocol.ts** - Message definitions
7. **StateSerializer.ts** - State compression

### Essential UI Components

1. **ResponsiveContainer.tsx** - Adaptive layouts
2. **RoomCodeDisplay.tsx** - Room code UI
3. **PlayerList.tsx** - Player list
4. **Leaderboard.tsx** - Rankings
5. **ConnectionStatus.tsx** - Network status

### Essential Hooks

1. **useResponsiveLayout.ts** - Responsive design
2. **useDeviceType.ts** - Device detection
3. **usePartyServer.ts** - Server management
4. **usePartyClient.ts** - Client management
5. **useNetworkState.ts** - Network monitoring

## File Templates

### Component Template

```typescript
/**
 * ComponentName.tsx
 *
 * Brief description of what this component does.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useResponsiveLayout } from '../../hooks/useResponsiveLayout';
import { COLORS } from '../../utils/constants';

interface ComponentNameProps {
  // Props
}

export const ComponentName: React.FC<ComponentNameProps> = (props) => {
  const layout = useResponsiveLayout();

  return (
    <View style={styles.container}>
      <Text>Component</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
```

### Hook Template

```typescript
/**
 * useHookName.ts
 *
 * Brief description of what this hook does.
 */

import { useState, useEffect } from 'react';

export interface UseHookNameReturn {
  // Return values
}

export function useHookName(): UseHookNameReturn {
  const [state, setState] = useState();

  useEffect(() => {
    // Effect logic
  }, []);

  return {
    // Return values
  };
}
```

### Test Template

```typescript
/**
 * ComponentName.test.ts
 *
 * Tests for ComponentName
 */

describe('ComponentName', () => {
  it('should do something', () => {
    // Test logic
  });
});
```

## Next Steps

1. Review architecture document
2. Set up development environment
3. Install dependencies
4. Create file structure
5. Begin Phase 1 implementation
6. Follow priority order

## Documentation Files

- `PARTY_MODE_ARCHITECTURE.md` - Complete architecture (✅ DONE)
- `PARTY_MODE_FILE_STRUCTURE.md` - This file (✅ DONE)
- `PARTY_MODE_IMPLEMENTATION_CHECKLIST.md` - Detailed checklist (Next)
- `PARTY_MODE_API.md` - API documentation (Later)
- `PARTY_MODE_TESTING.md` - Testing guide (Later)

---

Ready to implement! 🚀
