#!/bin/bash
#
# Single-Player Integration Test Script
#
# Runs all single-player related tests in sequence to verify
# the complete integration is working correctly.
#

set -e  # Exit on first error

echo "========================================="
echo "  Maze Legends Single-Player Tests"
echo "========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Test counter
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0

# Function to run a test suite
run_test() {
    local test_name=$1
    local test_file=$2

    TOTAL_TESTS=$((TOTAL_TESTS + 1))

    echo -e "${BLUE}[TEST $TOTAL_TESTS]${NC} Running $test_name..."

    if npm test -- $test_file --silent; then
        echo -e "${GREEN}✓ PASSED${NC} $test_name"
        PASSED_TESTS=$((PASSED_TESTS + 1))
    else
        echo -e "${RED}✗ FAILED${NC} $test_name"
        FAILED_TESTS=$((FAILED_TESTS + 1))
    fi

    echo ""
}

# Start testing
echo "Running Single-Player Integration Tests..."
echo ""

# Core game engine tests
run_test "Game Engine (Single-Player)" "src/game/__tests__/GameEngine.singleplayer.test.ts"

# AI system tests
run_test "AI Controller" "src/game/ai/__tests__/AIController.test.ts"
run_test "Adaptive AI" "src/game/ai/__tests__/AdaptiveAI.test.ts"

# Campaign system tests
run_test "Campaign System" "src/game/campaign/__tests__/Campaign.test.ts"

# Time trial system tests
run_test "Time Trial System" "src/game/timeTrial/__tests__/TimeTrial.test.ts"

# Progression system tests
run_test "XP System" "src/game/progression/__tests__/XPSystem.test.ts"
run_test "Level System" "src/game/progression/__tests__/LevelSystem.test.ts"
run_test "Unlockables" "src/game/progression/__tests__/Unlockables.test.ts"

# End-to-end tests
run_test "E2E Single-Player Integration" "src/__tests__/E2E.singleplayer.test.ts"

# Print summary
echo "========================================="
echo "  Test Summary"
echo "========================================="
echo ""
echo -e "Total Tests:  $TOTAL_TESTS"
echo -e "${GREEN}Passed:       $PASSED_TESTS${NC}"
echo -e "${RED}Failed:       $FAILED_TESTS${NC}"
echo ""

if [ $FAILED_TESTS -eq 0 ]; then
    echo -e "${GREEN}All tests passed! ✓${NC}"
    echo ""
    echo "Single-player integration is ready for deployment."
    exit 0
else
    echo -e "${RED}Some tests failed! ✗${NC}"
    echo ""
    echo "Please fix failing tests before deployment."
    exit 1
fi
