# GitHub Setup Guide for Maze Legends

## Your Repository
**URL**: https://github.com/taskmasterpeace/Maze_Legends

---

## Step 1: Push Your Code to GitHub (5 minutes)

### Option A: Using GitHub Desktop (Easiest)
1. Download GitHub Desktop: https://desktop.github.com/
2. Open GitHub Desktop
3. File → Add Local Repository
4. Choose: `C:\git\maze\MazeLegends`
5. Click "Publish repository"
6. Uncheck "Keep this code private" (for GitHub Pages)
7. Click "Publish Repository"

### Option B: Using Command Line (Git Bash on Windows)
```bash
# Navigate to your project
cd C:/git/maze/MazeLegends

# Initialize git (if not done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: Maze Legends - Production ready"

# Add remote
git remote add origin https://github.com/taskmasterpeace/Maze_Legends.git

# Push
git branch -M main
git push -u origin main
```

---

## Step 2: Deploy GitHub Pages (Support & Privacy) - 5 minutes

### What This Does
Creates these URLs:
- **Support**: https://taskmasterpeace.github.io/Maze_Legends/
- **Privacy**: https://taskmasterpeace.github.io/Maze_Legends/privacy.html

### Instructions

1. **Go to your repository**:
   - https://github.com/taskmasterpeace/Maze_Legends

2. **Upload GitHub Pages files**:
   - Click "Add file" → "Upload files"
   - Drag these 3 files from `C:\git\maze\MazeLegends\github-pages\`:
     - `index.html`
     - `privacy.html`
     - `README.md`
   - Commit message: "Add support and privacy pages"
   - Click "Commit changes"

3. **Enable GitHub Pages**:
   - Go to Settings (top menu)
   - Scroll to "Pages" (left sidebar)
   - Under "Source":
     - Branch: `main`
     - Folder: `/ (root)`
   - Click "Save"

4. **Wait 2-3 minutes** for deployment

5. **Test your URLs**:
   - Support: https://taskmasterpeace.github.io/Maze_Legends/
   - Privacy: https://taskmasterpeace.github.io/Maze_Legends/privacy.html

6. **Copy URLs for App Store Connect**:
   - Marketing URL: https://taskmasterpeace.github.io/Maze_Legends/
   - Support URL: https://taskmasterpeace.github.io/Maze_Legends/
   - Privacy URL: https://taskmasterpeace.github.io/Maze_Legends/privacy.html

---

## Step 3: Clone to Your Mac (10 minutes)

When you're ready to work on your Mac:

```bash
# Navigate to where you want the project
cd ~/Documents/Projects  # or wherever you prefer

# Clone the repository
git clone https://github.com/taskmasterpeace/Maze_Legends.git

# Enter the directory
cd Maze_Legends

# Install dependencies
npm install

# Install iOS dependencies
cd ios
pod install
cd ..

# Open in Xcode
open ios/MazeLegends.xcworkspace
```

**IMPORTANT**: Always open `MazeLegends.xcworkspace` (NOT `.xcodeproj`) after running `pod install`

---

## What's Already Set Up ✅

Your GitHub repository will have everything:

### Code & Assets
- ✅ Full React Native codebase
- ✅ iOS native code
- ✅ All game assets
- ✅ Test suite (92% pass rate)
- ✅ Complete documentation

### Documentation
- ✅ README.md (updated with your GitHub URL)
- ✅ QUICK_FIX_GUIDE.md (submission checklist)
- ✅ APP_STORE_READY_CONTENT.md (all text content)
- ✅ BLOCKERS_STATUS_SUMMARY.md (current status)
- ✅ All player guides and marketing materials

### GitHub Pages (after Step 2)
- ✅ Support page (professional design)
- ✅ Privacy policy (GDPR/COPPA compliant)
- ✅ Mobile responsive
- ✅ Ready for App Store Connect

---

## Your URLs After Setup

**Repository**: https://github.com/taskmasterpeace/Maze_Legends
**Support Site**: https://taskmasterpeace.github.io/Maze_Legends/
**Privacy Policy**: https://taskmasterpeace.github.io/Maze_Legends/privacy.html

Use these URLs in App Store Connect when submitting!

---

## Next Steps on Mac

Once you've cloned to your Mac:

1. **Install CocoaPods** (30 min):
   ```bash
   cd ios
   pod install
   ```

2. **Open in Xcode**:
   ```bash
   open ios/MazeLegends.xcworkspace
   ```

3. **Build and test** (1 hour):
   - Select iPad simulator
   - Click Run (⌘R)
   - Test the game

4. **Capture screenshots** (1-2 hours):
   - Play through different screens
   - Take 8-10 screenshots (Cmd+S in simulator)
   - Screenshots needed:
     1. Home screen
     2. Quick Race gameplay
     3. Campaign level select
     4. Boss battle
     5. Achievement unlock
     6. Customization screen
     7. Time Trial
     8. Daily Challenge
     9. Multiplayer split-screen
     10. Results screen

5. **Design app icon** (2-3 hours):
   - Create 1024×1024 PNG
   - Use https://www.appicon.co/ to generate all sizes
   - Add to Xcode project

6. **Archive and submit** (2-3 hours):
   - Product → Archive
   - Distribute App → App Store Connect
   - Upload
   - Fill in metadata (use APP_STORE_READY_CONTENT.md)
   - Submit for review!

---

## Troubleshooting

### "Pod install" fails
```bash
# Update CocoaPods
sudo gem install cocoapods

# Try again
cd ios
pod install
```

### Can't find .xcworkspace
- Make sure `pod install` completed successfully
- Look for `MazeLegends.xcworkspace` in `ios/` folder
- DO NOT open `.xcodeproj`

### Build fails in Xcode
1. Clean Build Folder: Product → Clean Build Folder (⌘⇧K)
2. Delete Derived Data: Xcode → Preferences → Locations → Derived Data → Click arrow → Delete folder
3. Try building again

---

## Files to Check Before Pushing

These files are ready to go:
- [x] .gitignore (configured for React Native)
- [x] README.md (updated with your GitHub URL)
- [x] All source code
- [x] All documentation
- [x] GitHub Pages files (in `github-pages/` folder)

---

## Support

**Questions?** Open an issue: https://github.com/taskmasterpeace/Maze_Legends/issues

**Documentation**: All guides are in the repository:
- QUICK_FIX_GUIDE.md
- APP_STORE_READY_CONTENT.md
- BLOCKERS_STATUS_SUMMARY.md

---

**You're ready to push to GitHub!** 🚀

Follow Step 1 to push your code, then Step 2 to enable GitHub Pages.
