# Maze Legends - GitHub Pages

This folder contains the website files for Maze Legends support and privacy policy.

## Files

- **index.html** - Main support page with FAQ, troubleshooting, contact info
- **privacy.html** - Complete privacy policy
- **README.md** - This file

## How to Deploy to GitHub Pages

### Option 1: Using GitHub Web Interface (Easiest)

1. Go to https://github.com and create a new repository:
   - Name: `maze-legends-support` (or similar)
   - Description: "Support website for Maze Legends iOS game"
   - Public repository
   - Click "Create repository"

2. Upload files:
   - Click "uploading an existing file"
   - Drag `index.html` and `privacy.html` into the upload area
   - Click "Commit changes"

3. Enable GitHub Pages:
   - Go to repository Settings → Pages
   - Source: "Deploy from a branch"
   - Branch: `main` (or `master`)
   - Folder: `/ (root)`
   - Click "Save"

4. Wait 1-2 minutes, then visit:
   - Support: `https://[YOUR_USERNAME].github.io/maze-legends-support/`
   - Privacy: `https://[YOUR_USERNAME].github.io/maze-legends-support/privacy.html`

5. Use these URLs in App Store Connect:
   - Support URL: `https://[YOUR_USERNAME].github.io/maze-legends-support/`
   - Privacy Policy URL: `https://[YOUR_USERNAME].github.io/maze-legends-support/privacy.html`

### Option 2: Using Git Command Line

```bash
# Navigate to this folder
cd github-pages

# Initialize git repository
git init

# Add files
git add index.html privacy.html README.md

# Commit
git commit -m "Initial commit: Maze Legends support site"

# Add remote (replace YOUR_USERNAME and YOUR_REPO)
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git

# Push
git branch -M main
git push -u origin main
```

Then enable GitHub Pages in repository settings as described in Option 1, step 3.

## Customization

Before deploying, update these placeholders:

### In index.html:
- Line 134: Change `support@mazelegends.com` to your actual support email

### In privacy.html:
- Line 215: Change `support@mazelegends.com` to your actual support email

## URLs to Use in App Store Connect

After deployment, use these URLs:

- **Marketing URL (optional)**: `https://[YOUR_USERNAME].github.io/maze-legends-support/`
- **Support URL**: `https://[YOUR_USERNAME].github.io/maze-legends-support/`
- **Privacy Policy URL**: `https://[YOUR_USERNAME].github.io/maze-legends-support/privacy.html`

## Features

### index.html (Support Page)
- Beautiful gradient design
- Comprehensive FAQ (8 questions)
- Quick start guide
- Educational benefits section
- ADHD accessibility info
- Troubleshooting tips
- Contact information
- Mobile responsive

### privacy.html (Privacy Policy)
- Complete GDPR/CCPA compliant policy
- Emphasizes zero data collection
- Children's privacy section (COPPA)
- Clear, readable design
- Mobile responsive

## Testing Locally

To test before deploying:

1. Double-click `index.html` to open in browser
2. Click the "Privacy Policy" link to test `privacy.html`
3. Check all links work
4. Test on mobile (use browser's responsive design mode)

## Need Help?

- GitHub Pages documentation: https://pages.github.com/
- Markdown guide: https://guides.github.com/features/mastering-markdown/

---

**Note**: Remember to replace `support@mazelegends.com` with your actual email before deploying!
