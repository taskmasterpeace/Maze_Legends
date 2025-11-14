/**
 * HelpScreen Component
 *
 * In-game help screen accessible during gameplay.
 * Shows controls, tips, and game rules in a quick reference format.
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS } from '../utils/constants';

type HelpScreenProps = NativeStackScreenProps<RootStackParamList, 'Help'>;

const HelpScreen: React.FC<HelpScreenProps> = ({ navigation }) => {
  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={COLORS.GRADIENTS.BUTTON_PRIMARY}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>🎮 Quick Help</Text>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Close help screen"
        >
          <Text style={styles.closeButtonText}>✕</Text>
        </TouchableOpacity>
      </LinearGradient>

      {/* Scrollable Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Quick Start Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚡ Quick Start</Text>

          <View style={styles.quickStartBox}>
            <View style={styles.quickStartItem}>
              <Text style={styles.quickStartNumber}>1️⃣</Text>
              <Text style={styles.quickStartText}>Sit across from your friend with the iPad between you</Text>
            </View>

            <View style={styles.quickStartItem}>
              <Text style={styles.quickStartNumber}>2️⃣</Text>
              <Text style={styles.quickStartText}>Pick your side - top or bottom half of the screen</Text>
            </View>

            <View style={styles.quickStartItem}>
              <Text style={styles.quickStartNumber}>3️⃣</Text>
              <Text style={styles.quickStartText}>Swipe on YOUR half to move - race to the golden goal!</Text>
            </View>

            <View style={styles.quickStartItem}>
              <Text style={styles.quickStartNumber}>4️⃣</Text>
              <Text style={styles.quickStartText}>Tap your half to stop - first to the goal wins!</Text>
            </View>
          </View>
        </View>

        {/* Split-Screen Setup Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📱 Split-Screen Racing</Text>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🪑</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Sit Face-to-Face</Text>
              <Text style={styles.helpDescription}>
                Place the iPad on a table between you. One player sits at each end!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>⬆️</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Top Player (Player 2)</Text>
              <Text style={styles.helpDescription}>
                Your maze is rotated so you can play from across the table. Everything's upside-down for you!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>⬇️</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Bottom Player (Player 1)</Text>
              <Text style={styles.helpDescription}>
                You get the normal view. Sit on this side if you want right-side-up!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>📊</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Progress Bars</Text>
              <Text style={styles.helpDescription}>
                "You: 65%" = you're more than halfway there! "Them: 45%" = they're behind you. Race on!
              </Text>
            </View>
          </View>
        </View>

        {/* Controls Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🕹️ How to Play</Text>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>👆</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Swipe to Zoom</Text>
              <Text style={styles.helpDescription}>
                Swipe any direction on YOUR half. Short swipe = slow cruise. Long swipe = ZOOM!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>✋</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Tap to Stop</Text>
              <Text style={styles.helpDescription}>
                Tap your half to brake! Perfect for tight corners or when you're about to crash.
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>⏸️</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Pause Button</Text>
              <Text style={styles.helpDescription}>
                Need a break? Tap pause in your corner. Your friend can't move while paused!
              </Text>
            </View>
          </View>
        </View>

        {/* How to Win Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏆 How to Win</Text>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🏁</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Get to the Goal First!</Text>
              <Text style={styles.helpDescription}>
                Find the golden goal flag. First one there wins! Check your progress bar to see who's ahead.
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>⚡</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Speed vs. Control</Text>
              <Text style={styles.helpDescription}>
                Big swipes = super fast but harder to turn. Small swipes = easier control but slower. You choose!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>💥</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Avoid the Walls!</Text>
              <Text style={styles.helpDescription}>
                Crash into walls and you'll slow way down. Stay in the clear paths to keep your speed!
              </Text>
            </View>
          </View>
        </View>

        {/* Tips & Tricks Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💡 Smart Racing Tips</Text>

          <View style={styles.tipItem}>
            <Text style={styles.tipBullet}>👀</Text>
            <Text style={styles.tipText}>
              <Text style={styles.tipBold}>Look ahead!</Text> Spot the path before you swipe. Better than fixing crashes!
            </Text>
          </View>

          <View style={styles.tipItem}>
            <Text style={styles.tipBullet}>🛑</Text>
            <Text style={styles.tipText}>
              <Text style={styles.tipBold}>Stop before tight turns.</Text> Tap to brake, then swipe carefully around the corner.
            </Text>
          </View>

          <View style={styles.tipItem}>
            <Text style={styles.tipBullet}>📊</Text>
            <Text style={styles.tipText}>
              <Text style={styles.tipBold}>Check your progress bar.</Text> Winning? Keep going! Losing? Time to speed up!
            </Text>
          </View>

          <View style={styles.tipItem}>
            <Text style={styles.tipBullet}>🚀</Text>
            <Text style={styles.tipText}>
              <Text style={styles.tipBold}>On Easy mode, swipe big!</Text> Wide paths mean you can zoom without fear.
            </Text>
          </View>

          <View style={styles.tipItem}>
            <Text style={styles.tipBullet}>🐌</Text>
            <Text style={styles.tipText}>
              <Text style={styles.tipBold}>On Hard mode, go slow.</Text> Narrow paths need tiny, careful swipes.
            </Text>
          </View>

          <View style={styles.tipItem}>
            <Text style={styles.tipBullet}>🏃</Text>
            <Text style={styles.tipText}>
              <Text style={styles.tipBold}>Long hallways = speed time!</Text> Big swipes in straight sections win races.
            </Text>
          </View>
        </View>

        {/* Pro Tips Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🌟 Pro Tips</Text>

          <View style={styles.proTipBox}>
            <Text style={styles.proTipTitle}>🎯 Master the Swipe Length</Text>
            <Text style={styles.proTipText}>
              Practice different swipe sizes. A medium swipe is often the sweet spot - fast but still controllable!
            </Text>
          </View>

          <View style={styles.proTipBox}>
            <Text style={styles.proTipTitle}>🔄 Quick Direction Changes</Text>
            <Text style={styles.proTipText}>
              Need to turn fast? Tap to stop, then immediately swipe the new direction. Way faster than slow turns!
            </Text>
          </View>

          <View style={styles.proTipBox}>
            <Text style={styles.proTipTitle}>👁️ Watch Your Opponent</Text>
            <Text style={styles.proTipText}>
              Glance at their maze too! If they're stuck, you can take your time and navigate carefully.
            </Text>
          </View>

          <View style={styles.proTipBox}>
            <Text style={styles.proTipTitle}>🧠 Learn the Patterns</Text>
            <Text style={styles.proTipText}>
              Mazes have patterns! After a few games, you'll spot the best routes faster.
            </Text>
          </View>
        </View>

        {/* Game Modes Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎮 Game Modes</Text>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🤖</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Quick Race</Text>
              <Text style={styles.helpDescription}>
                Race against AI opponents! Pick Easy, Medium, Hard, or Expert difficulty. Perfect for solo practice!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>📖</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Campaign Mode</Text>
              <Text style={styles.helpDescription}>
                50 epic levels across 5 worlds! Battle boss levels every 10 levels. Earn stars and unlock new worlds!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>⏱️</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Time Trial</Text>
              <Text style={styles.helpDescription}>
                Race against your own ghost! Beat your personal best times. Unlock at level 20!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>📅</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Daily Challenge</Text>
              <Text style={styles.helpDescription}>
                New maze every day! Compete for streaks and bonus XP. Everyone gets the same maze!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>👥</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Multiplayer</Text>
              <Text style={styles.helpDescription}>
                Local split-screen racing! Sit face-to-face with a friend and race to the goal!
              </Text>
            </View>
          </View>
        </View>

        {/* Party Mode Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎉 Party Mode</Text>

          <Text style={styles.helpDescription} style={{ marginBottom: 16 }}>
            Multiplayer racing with up to 8 players! iPad hosts the game, iPhones become controllers.
            Everyone needs to be on the same WiFi network for the magic to work!
          </Text>

          {/* What is Party Mode */}
          <View style={styles.partyModeIntro}>
            <Text style={styles.partyModeIntroTitle}>📱 What is Party Mode?</Text>
            <Text style={styles.partyModeIntroText}>
              • Race with 2-8 players at once!{'\n'}
              • iPad shows the full maze with everyone racing{'\n'}
              • iPhone becomes your personal controller{'\n'}
              • Same swipe controls you already know{'\n'}
              • Real-time racing action - first to finish wins!
            </Text>
          </View>

          {/* How to Host */}
          <Text style={styles.sectionSubtitle}>📺 How to Host a Game (iPad)</Text>

          <View style={styles.quickStartBox}>
            <View style={styles.quickStartItem}>
              <Text style={styles.quickStartNumber}>1️⃣</Text>
              <Text style={styles.quickStartText}>Tap "Party Mode" then "Host Game" on your iPad</Text>
            </View>

            <View style={styles.quickStartItem}>
              <Text style={styles.quickStartNumber}>2️⃣</Text>
              <Text style={styles.quickStartText}>Share the 6-digit room code with your friends</Text>
            </View>

            <View style={styles.quickStartItem}>
              <Text style={styles.quickStartNumber}>3️⃣</Text>
              <Text style={styles.quickStartText}>Players can type the code OR scan the QR code on screen</Text>
            </View>

            <View style={styles.quickStartItem}>
              <Text style={styles.quickStartNumber}>4️⃣</Text>
              <Text style={styles.quickStartText}>Pick maze size, difficulty, and turn Adventure Mode on/off</Text>
            </View>

            <View style={styles.quickStartItem}>
              <Text style={styles.quickStartNumber}>5️⃣</Text>
              <Text style={styles.quickStartText}>Wait for everyone to join and click "Ready"</Text>
            </View>

            <View style={styles.quickStartItem}>
              <Text style={styles.quickStartNumber}>6️⃣</Text>
              <Text style={styles.quickStartText}>Hit "Start Game" when all players are ready - let's race!</Text>
            </View>
          </View>

          {/* How to Join */}
          <Text style={styles.sectionSubtitle}>📱 How to Join a Game (iPhone)</Text>

          <View style={styles.quickStartBox} style={{ backgroundColor: '#E1F5FE', borderColor: '#03A9F4' }}>
            <View style={styles.quickStartItem}>
              <Text style={styles.quickStartNumber}>1️⃣</Text>
              <Text style={styles.quickStartText}>Tap "Party Mode" then "Join Game" on your iPhone</Text>
            </View>

            <View style={styles.quickStartItem}>
              <Text style={styles.quickStartNumber}>2️⃣</Text>
              <Text style={styles.quickStartText}>Type in your player name (make it cool!)</Text>
            </View>

            <View style={styles.quickStartItem}>
              <Text style={styles.quickStartNumber}>3️⃣</Text>
              <Text style={styles.quickStartText}>Enter the 6-digit room code OR tap "Scan QR Code"</Text>
            </View>

            <View style={styles.quickStartItem}>
              <Text style={styles.quickStartNumber}>4️⃣</Text>
              <Text style={styles.quickStartText}>Wait in the lobby - you'll see other players join</Text>
            </View>

            <View style={styles.quickStartItem}>
              <Text style={styles.quickStartNumber}>5️⃣</Text>
              <Text style={styles.quickStartText}>Tap "Ready" when you're ready to race</Text>
            </View>

            <View style={styles.quickStartItem}>
              <Text style={styles.quickStartNumber}>6️⃣</Text>
              <Text style={styles.quickStartText}>Host will start the game - get ready to zoom!</Text>
            </View>
          </View>

          {/* Room Codes */}
          <Text style={styles.sectionSubtitle}>🔢 About Room Codes</Text>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🎯</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Easy to Share</Text>
              <Text style={styles.helpDescription}>
                Room codes are 6 numbers like "123456". Just shout them out to your friends!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>📷</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>QR Code Shortcut</Text>
              <Text style={styles.helpDescription}>
                Too lazy to type? Scan the QR code on the iPad screen to join instantly!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>⏱️</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Rooms Stay Open</Text>
              <Text style={styles.helpDescription}>
                The room stays active until the host closes it. Play multiple races with the same group!
              </Text>
            </View>
          </View>

          {/* Gameplay */}
          <Text style={styles.sectionSubtitle}>🎮 Party Mode Gameplay</Text>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>📺</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>iPad Shows Everything</Text>
              <Text style={styles.helpDescription}>
                The iPad displays the full maze with all players' positions. Perfect spectator view!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>📱</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Your iPhone = Your Controller</Text>
              <Text style={styles.helpDescription}>
                Your iPhone shows your personal view plus a mini-map. Swipe to move just like single-player!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>👆</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Same Controls!</Text>
              <Text style={styles.helpDescription}>
                Swipe to move, tap to stop. If you can play single-player, you can play Party Mode!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🏁</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>First to Finish Wins!</Text>
              <Text style={styles.helpDescription}>
                Race to the golden goal! Rankings update in real-time on both iPad and iPhone screens.
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🗺️</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Mini-Map Helper</Text>
              <Text style={styles.helpDescription}>
                Your iPhone shows a mini-map so you can see where you are and plan your route!
              </Text>
            </View>
          </View>

          {/* Tips for Party Play */}
          <Text style={styles.sectionSubtitle}>💡 Tips for Party Play</Text>

          <View style={styles.proTipBox}>
            <Text style={styles.proTipTitle}>📶 Same WiFi Network</Text>
            <Text style={styles.proTipText}>
              Make sure ALL devices (iPad + all iPhones) are connected to the same WiFi network. No WiFi = no party!
            </Text>
          </View>

          <View style={styles.proTipBox}>
            <Text style={styles.proTipTitle}>📡 Stay Close to Router</Text>
            <Text style={styles.proTipText}>
              Keep the iPad and all iPhones close to your WiFi router for best connection. Weak signal = laggy gameplay!
            </Text>
          </View>

          <View style={styles.proTipBox}>
            <Text style={styles.proTipTitle}>🔋 Charge Your Devices</Text>
            <Text style={styles.proTipText}>
              Multiplayer uses more battery than single-player. Keep devices charged or plugged in for marathon sessions!
            </Text>
          </View>

          <View style={styles.proTipBox}>
            <Text style={styles.proTipTitle}>👥 4-6 Players is Perfect</Text>
            <Text style={styles.proTipText}>
              You can play with 2-8 players, but 4-6 is the sweet spot for the best racing experience!
            </Text>
          </View>

          <View style={styles.proTipBox}>
            <Text style={styles.proTipTitle}>🎥 Place iPad Where Everyone Can See</Text>
            <Text style={styles.proTipText}>
              Put the iPad where spectators can watch! Non-players love seeing the full race unfold!
            </Text>
          </View>

          <View style={styles.proTipBox}>
            <Text style={styles.proTipTitle}>🏃 Practice in Single-Player First</Text>
            <Text style={styles.proTipText}>
              New to the game? Play a few single-player races first to get the hang of controls before jumping into Party Mode!
            </Text>
          </View>

          {/* Troubleshooting */}
          <Text style={styles.sectionSubtitle}>🔧 Party Mode Troubleshooting</Text>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>❌</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Can't Connect?</Text>
              <Text style={styles.helpDescription}>
                Check that all devices are on the SAME WiFi network. Different networks won't work!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🔍</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Room Not Found?</Text>
              <Text style={styles.helpDescription}>
                Double-check the room code carefully. One wrong digit and you won't find the room!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🚫</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Can't Join Room?</Text>
              <Text style={styles.helpDescription}>
                Room might be full (8 player max) or the host might have already started the game.
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🐌</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Laggy Gameplay?</Text>
              <Text style={styles.helpDescription}>
                Move closer to the WiFi router! Weak WiFi signal causes lag. Also, make sure no one's downloading huge files on the network.
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🔌</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Connection Dropped?</Text>
              <Text style={styles.helpDescription}>
                If someone disconnects, they can rejoin with the same room code! The game pauses until they're back.
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>📵</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>No Cellular Data!</Text>
              <Text style={styles.helpDescription}>
                Party Mode needs WiFi, not cellular data. Make sure your iPhone is connected to WiFi!
              </Text>
            </View>
          </View>
        </View>

        {/* Adventure Mode Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚔️ Adventure Mode</Text>

          <Text style={styles.helpDescription} style={{ marginBottom: 16 }}>
            Turn on Adventure Mode in Settings for extra challenges! Watch out for creatures and collect keys!
          </Text>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>👾</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Chaser</Text>
              <Text style={styles.helpDescription}>
                Patrols the maze. If it sees you, it will chase you! Stay out of its vision cone!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🌫️</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Fog Demon</Text>
              <Text style={styles.helpDescription}>
                Creates fog when you get close! Can't see through the fog - avoid it!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🚧</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Blocker</Text>
              <Text style={styles.helpDescription}>
                Blocks your path temporarily! Wait for it to move or find another route.
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>⚡</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Flasher</Text>
              <Text style={styles.helpDescription}>
                Flashes bright light! Blinds you temporarily if you're too close when it flashes!
              </Text>
            </View>
          </View>
        </View>

        {/* Keys & Gates Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔑 Keys & Gates</Text>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🟡</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Simple Gate (Yellow)</Text>
              <Text style={styles.helpDescription}>
                Find 1 yellow key to unlock it. Keys are scattered around the maze!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🔴</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Double-Lock Gate (Red)</Text>
              <Text style={styles.helpDescription}>
                Needs 2 red keys! Collect both to unlock this tough gate.
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🔵</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Sequence Gate (Blue)</Text>
              <Text style={styles.helpDescription}>
                Collect Key A then Key B in ORDER! Get the sequence wrong and it resets!
              </Text>
            </View>
          </View>
        </View>

        {/* Items Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎁 Power-Up Items</Text>

          <Text style={styles.sectionSubtitle}>🛡️ Defensive Items</Text>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🛡️</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Shield</Text>
              <Text style={styles.helpDescription}>
                Protects from next creature hit! Lasts 10 seconds.
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>⚡</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Speed Boost</Text>
              <Text style={styles.helpDescription}>
                2x speed for 5 seconds! Great for long corridors.
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🔦</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Torch</Text>
              <Text style={styles.helpDescription}>
                See through fog for 8 seconds! Counters Fog Demons.
              </Text>
            </View>
          </View>

          <Text style={styles.sectionSubtitle}>⚔️ Offensive Items</Text>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🧱</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Wall Trap</Text>
              <Text style={styles.helpDescription}>
                Place a temporary wall! Blocks your opponent for 3 seconds.
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🌫️</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Fog Cloud</Text>
              <Text style={styles.helpDescription}>
                Create fog around opponent! They can't see for 5 seconds.
              </Text>
            </View>
          </View>

          <Text style={styles.sectionSubtitle}>🔮 Utility Items</Text>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🗺️</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Map Reveal</Text>
              <Text style={styles.helpDescription}>
                Shows entire maze for 5 seconds! Plan the perfect route!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🧲</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Key Magnet</Text>
              <Text style={styles.helpDescription}>
                Auto-collect nearby keys! Great for sequence gates.
              </Text>
            </View>
          </View>
        </View>

        {/* Progression Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📈 Leveling Up</Text>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>⭐</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Earn XP</Text>
              <Text style={styles.helpDescription}>
                Win races, complete campaigns, beat time trials, unlock achievements! Everything gives XP!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🎨</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Unlock Rewards</Text>
              <Text style={styles.helpDescription}>
                Level up to unlock emojis, trails, themes, and sound packs! 90+ unlockables!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🏆</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Achievements</Text>
              <Text style={styles.helpDescription}>
                120 achievements to unlock! Complete challenges to earn bonus XP!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>⭐⭐⭐</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Star Ratings</Text>
              <Text style={styles.helpDescription}>
                Campaign levels give stars based on time! Gold = fastest, Silver = good, Bronze = completed!
              </Text>
            </View>
          </View>
        </View>

        {/* Troubleshooting Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔧 Need Help?</Text>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>❓</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Not moving?</Text>
              <Text style={styles.helpDescription}>
                Swipe on YOUR half only! Bottom = Player 1, Top = Player 2.
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🐢</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Moving too slow?</Text>
              <Text style={styles.helpDescription}>
                Swipe longer and faster! Big swipes = big speed.
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>💨</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>Moving too fast?</Text>
              <Text style={styles.helpDescription}>
                Use shorter, gentler swipes for better control.
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>🔊</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>No sound?</Text>
              <Text style={styles.helpDescription}>
                Go to Settings from the main menu to turn sound on!
              </Text>
            </View>
          </View>

          <View style={styles.helpItem}>
            <Text style={styles.emoji}>📳</Text>
            <View style={styles.helpText}>
              <Text style={styles.helpTitle}>No vibration?</Text>
              <Text style={styles.helpDescription}>
                Check Settings for haptic feedback. Also check if your iPad is on silent mode!
              </Text>
            </View>
          </View>
        </View>

        {/* For Parents Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>👨‍👩‍👧‍👦 For Parents</Text>

          <View style={styles.parentBox}>
            <Text style={styles.parentText}>
              <Text style={styles.parentBold}>Safe & Kid-Friendly:</Text> Maze Legends is a 100% offline game with no ads, no in-app purchases, and no internet connection needed. Just pure racing fun!
            </Text>
          </View>

          <View style={styles.parentBox}>
            <Text style={styles.parentText}>
              <Text style={styles.parentBold}>Educational Benefits:</Text> This game helps kids develop hand-eye coordination, spatial reasoning, quick decision-making, and healthy competition skills.
            </Text>
          </View>

          <View style={styles.parentBox}>
            <Text style={styles.parentText}>
              <Text style={styles.parentBold}>Social Play:</Text> Best played face-to-face with a friend or sibling. Encourages real-world interaction instead of solo screen time!
            </Text>
          </View>

          <View style={styles.parentBox}>
            <Text style={styles.parentText}>
              <Text style={styles.parentBold}>Accessibility:</Text> Simple swipe controls work for ages 6+. Settings allow you to adjust sound and haptics to your child's preferences.
            </Text>
          </View>
        </View>

        {/* Bottom Padding */}
        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Footer Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Go back to previous screen"
        >
          <LinearGradient
            colors={COLORS.GRADIENTS.BUTTON_SUCCESS}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.backButtonGradient}
          >
            <Text style={styles.backButtonText}>Got It! 👍</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8E7',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 24,
    color: '#FFF',
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  sectionSubtitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#555',
    marginTop: 12,
    marginBottom: 10,
  },
  helpItem: {
    flexDirection: 'row',
    marginBottom: 20,
    alignItems: 'flex-start',
  },
  emoji: {
    fontSize: 36,
    marginRight: 16,
    width: 50,
  },
  helpText: {
    flex: 1,
  },
  helpTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  helpDescription: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
  },
  tipItem: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  tipBullet: {
    fontSize: 20,
    color: '#4ECDC4',
    marginRight: 12,
    marginTop: 2,
  },
  tipText: {
    flex: 1,
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
  },
  tipBold: {
    fontWeight: 'bold',
    color: '#333',
  },
  difficultyItem: {
    marginBottom: 16,
  },
  difficultyLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    overflow: 'hidden',
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  easyLabel: {
    backgroundColor: COLORS.STATUS.SUCCESS,
    color: '#1A5A1A',
  },
  mediumLabel: {
    backgroundColor: COLORS.STATUS.WARNING,
    color: '#6B5000',
  },
  hardLabel: {
    backgroundColor: COLORS.STATUS.DANGER,
    color: '#5C0000',
  },
  difficultyDescription: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
    marginLeft: 4,
  },
  bottomPadding: {
    height: 20,
  },
  footer: {
    padding: 20,
    backgroundColor: '#FFF8E7',
    borderTopWidth: 1,
    borderTopColor: '#DDD',
  },
  backButton: {
    borderRadius: 25,
    overflow: 'hidden',
  },
  backButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
  quickStartBox: {
    backgroundColor: '#E8F5E9',
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  quickStartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  quickStartNumber: {
    fontSize: 28,
    marginRight: 12,
  },
  quickStartText: {
    flex: 1,
    fontSize: 16,
    color: '#2E7D32',
    fontWeight: '600',
    lineHeight: 22,
  },
  proTipBox: {
    backgroundColor: '#FFF3E0',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  proTipTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#E65100',
    marginBottom: 6,
  },
  proTipText: {
    fontSize: 15,
    color: '#5D4037',
    lineHeight: 21,
  },
  parentBox: {
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  parentText: {
    fontSize: 15,
    color: '#1565C0',
    lineHeight: 21,
  },
  parentBold: {
    fontWeight: 'bold',
    color: '#0D47A1',
  },
  partyModeIntro: {
    backgroundColor: '#F3E5F5',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#9C27B0',
  },
  partyModeIntroTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6A1B9A',
    marginBottom: 10,
  },
  partyModeIntroText: {
    fontSize: 16,
    color: '#4A148C',
    lineHeight: 24,
  },
});

export default HelpScreen;
