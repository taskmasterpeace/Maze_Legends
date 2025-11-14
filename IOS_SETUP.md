# iOS Setup Guide - MazeLegends

This guide walks you through setting up the MazeLegends project for iOS development with iPad-only deployment and landscape orientation.

## Prerequisites

- macOS with Xcode 14.0 or later installed
- Node.js 20 or later
- CocoaPods installed (`sudo gem install cocoapods`)
- An Apple Developer account (for device deployment)

## Quick Start

### 1. Install Dependencies

Run the automated setup script:

```bash
npm run ios:setup
```

This script will:
- Install CocoaPods dependencies
- Configure the iOS project
- Display next steps

### 2. Open Xcode

Open the workspace (not the .xcodeproj file):

```bash
npm run ios:open
```

Or manually:
```bash
open ios/MazeLegends.xcworkspace
```

## Xcode Configuration

### iPad-Only Deployment

The project is configured for iPad-only deployment. To verify or modify:

1. **Select the MazeLegends project** in the Project Navigator (left sidebar)
2. **Select the MazeLegends target** under TARGETS
3. **Go to the General tab**
4. **Under Deployment Info:**
   - Ensure only **iPad** is checked
   - Uncheck iPhone if it's selected

### Landscape Orientation Lock

The app is configured to support landscape orientation only:

1. **In the same General tab** under Deployment Info
2. **Device Orientation section:**
   - Uncheck "Portrait"
   - Check "Landscape Left"
   - Check "Landscape Right"
   - Uncheck "Upside Down"

### Info.plist Configuration

The Info.plist has been pre-configured with:

```xml
<key>UIDeviceFamily</key>
<array>
    <string>2</string>  <!-- 2 = iPad only -->
</array>

<key>UISupportedInterfaceOrientations~ipad</key>
<array>
    <string>UIInterfaceOrientationLandscapeLeft</string>
    <string>UIInterfaceOrientationLandscapeRight</string>
</array>

<key>UIRequiresFullScreen</key>
<true/>  <!-- Prevents multitasking split view -->
```

### Signing & Capabilities

Before running on a device:

1. **Go to Signing & Capabilities tab**
2. **Check "Automatically manage signing"**
3. **Select your Team** from the dropdown
4. **Update Bundle Identifier** if needed (must be unique)

## Building & Running

### Run on Simulator

```bash
npm run ios
```

Or specify an iPad simulator:
```bash
npx react-native run-ios --simulator="iPad Pro (12.9-inch)"
```

### Run on Physical iPad

1. Connect your iPad via USB
2. In Xcode, select your iPad from the device dropdown
3. Click the Run button (or press Cmd+R)

Or via command line:
```bash
npx react-native run-ios --device "Your iPad Name"
```

## Troubleshooting

### Pod Install Fails

**Problem:** CocoaPods installation fails with errors

**Solutions:**
```bash
# Clean CocoaPods cache
cd ios
pod cache clean --all
pod deintegrate
pod install

# If still failing, try updating CocoaPods
sudo gem install cocoapods
```

### Build Fails with "No such module"

**Problem:** Xcode can't find React Native modules

**Solutions:**
1. Make sure you opened the `.xcworkspace` file, not `.xcodeproj`
2. Clean build folder: In Xcode, Product > Clean Build Folder (Cmd+Shift+K)
3. Delete derived data:
   ```bash
   rm -rf ~/Library/Developer/Xcode/DerivedData
   ```
4. Reinstall pods:
   ```bash
   cd ios && pod install
   ```

### App Runs in Portrait Mode

**Problem:** App still shows portrait orientation

**Solutions:**
1. Verify Info.plist orientation settings (see above)
2. Check Xcode General tab deployment settings
3. In your React Native code, you may need to add orientation locks
4. Clean and rebuild the project

### Signing Errors

**Problem:** "Signing for MazeLegends requires a development team"

**Solutions:**
1. Go to Signing & Capabilities in Xcode
2. Select a valid development team
3. If no team is available, you need to:
   - Add your Apple ID in Xcode > Preferences > Accounts
   - Or get added to an existing development team

### Simulator Not Available

**Problem:** iPad simulator not found

**Solutions:**
```bash
# List available simulators
xcrun simctl list devices

# Install iPad simulators via Xcode
# Xcode > Preferences > Components > Select iPad simulators to download
```

### Metro Bundler Issues

**Problem:** "Unable to resolve module" errors

**Solutions:**
```bash
# Reset Metro bundler
npm start -- --reset-cache

# Or
npx react-native start --reset-cache
```

### Runtime Errors on Device

**Problem:** App crashes or shows errors on physical iPad

**Solutions:**
1. Check device logs in Xcode (Window > Devices and Simulators)
2. Ensure your iPad iOS version is compatible
3. Verify all permissions in Info.plist are properly configured
4. Check bundle identifier matches your provisioning profile

## Project Structure

```
MazeLegends/
├── ios/
│   ├── MazeLegends/
│   │   ├── Info.plist           # Main configuration file
│   │   ├── AppDelegate.mm       # App entry point
│   │   └── LaunchScreen.storyboard
│   ├── MazeLegends.xcodeproj    # Xcode project (don't open this)
│   ├── MazeLegends.xcworkspace  # Open this in Xcode
│   └── Podfile                  # CocoaPods dependencies
├── scripts/
│   └── setup-ios.sh             # Automated setup script
└── package.json                 # npm scripts
```

## Additional Configuration

### Performance Optimization

For optimal iPad performance:

1. Enable Hermes engine (should be enabled by default in React Native 0.82)
2. In Xcode, set appropriate deployment target (iOS 13.0+)
3. Test on real devices for accurate performance metrics

### App Icons

To add app icons:

1. Create icon images in required sizes (20x20 to 1024x1024)
2. Use an online tool like [appicon.co](https://appicon.co/)
3. In Xcode: Assets.xcassets > AppIcon
4. Drag and drop icons to appropriate slots

### Launch Screen

To customize the launch screen:

1. Open `ios/MazeLegends/LaunchScreen.storyboard` in Xcode
2. Use Interface Builder to design your launch screen
3. Keep it simple for faster load times

## Useful Commands

```bash
# Setup iOS environment
npm run ios:setup

# Open Xcode workspace
npm run ios:open

# Run on simulator
npm run ios

# Run on specific simulator
npx react-native run-ios --simulator="iPad Air"

# Run on connected device
npx react-native run-ios --device

# Clean build
cd ios && xcodebuild clean

# Update pods
cd ios && pod update
```

## Resources

- [React Native Documentation](https://reactnative.dev/docs/getting-started)
- [Xcode Documentation](https://developer.apple.com/documentation/xcode)
- [CocoaPods Guides](https://guides.cocoapods.org/)
- [iOS Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/ios)

## Support

For issues specific to this project:
1. Check the troubleshooting section above
2. Review Xcode build logs for detailed error messages
3. Check the React Native and iOS directories for configuration issues

For React Native issues:
- [React Native Community](https://github.com/react-native-community)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/react-native)
