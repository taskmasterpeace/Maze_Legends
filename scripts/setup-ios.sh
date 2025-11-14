#!/bin/bash

# MazeLegends iOS Setup Script
# This script automates the iOS development environment setup

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}MazeLegends iOS Setup Script${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

# Check if running on macOS
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo -e "${RED}Error: This script must be run on macOS${NC}"
    exit 1
fi

# Navigate to iOS directory
IOS_DIR="$(cd "$(dirname "$0")/../ios" && pwd)"
cd "$IOS_DIR"

echo -e "${YELLOW}Current directory: $IOS_DIR${NC}"
echo ""

# Check if CocoaPods is installed
if ! command -v pod &> /dev/null; then
    echo -e "${RED}Error: CocoaPods is not installed${NC}"
    echo -e "${YELLOW}Please install CocoaPods first:${NC}"
    echo -e "  sudo gem install cocoapods"
    exit 1
fi

echo -e "${GREEN}Step 1: Installing CocoaPods dependencies...${NC}"
pod install

if [ $? -eq 0 ]; then
    echo -e "${GREEN}CocoaPods installation completed successfully!${NC}"
else
    echo -e "${RED}CocoaPods installation failed${NC}"
    exit 1
fi

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Setup Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "${YELLOW}Next Steps:${NC}"
echo -e "1. Open Xcode workspace:"
echo -e "   open ios/MazeLegends.xcworkspace"
echo ""
echo -e "2. In Xcode, configure the following:"
echo -e "   - Select MazeLegends project in navigator"
echo -e "   - Go to 'Signing & Capabilities' tab"
echo -e "   - Select your development team"
echo -e "   - Update bundle identifier if needed"
echo ""
echo -e "3. Verify iPad-only deployment:"
echo -e "   - General tab > Deployment Info"
echo -e "   - Ensure only 'iPad' is checked"
echo -e "   - Supported orientations: Landscape Left & Right"
echo ""
echo -e "4. Build and run on iPad simulator or device"
echo ""
echo -e "${GREEN}Helpful Commands:${NC}"
echo -e "  npm run ios:setup  - Run this setup script"
echo -e "  npm run ios:open   - Open Xcode workspace"
echo -e "  npm run ios        - Build and run on simulator"
echo ""
