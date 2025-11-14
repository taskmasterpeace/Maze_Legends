# Phase 5: Integration Testing - Action Items

**Priority**: Critical bugs must be fixed before Phase 6
**Timeline**: 3-5 days for fixes, 2 days for Party Mode testing (if proceeding)

---

## Priority 0: CRITICAL FIXES (Must Fix Before Phase 6)

### Bug CM-002: Boss Special Conditions Throwing Errors
**File**: C:\git\maze\MazeLegends\src\game\campaign\Campaign.ts (line 173)
**Issue**: Boss levels with `noCreatureHitsRequired` flag throw error if condition not met
**Impact**: Game crashes on boss levels with special conditions
**Fix**:
```typescript
// Current code throws error:
if (level.noCreatureHitsRequired && !specialConditionsMet.noCreatureHits) {
  throw new Error('No creature hits required for this level');
}

// Recommended fix:
if (level.noCreatureHitsRequired && !specialConditionsMet?.noCreatureHits) {
  return {
    completed: false,
    error: 'Must complete without hitting creatures',
    // ... other fields
  };
}
```
**Estimated Time**: 2 hours
**Assignee**: Backend/Campaign Developer

---

### Bug AM-001: Gate Entity Initialization Crashes
**File**: C:\git\maze\MazeLegends\src\game\entities\Gate.ts (line 102)
**Issue**: Gate data is undefined on initialization
**Impact**: Adventure mode crashes on startup
**Fix**:
```typescript
// Current code:
get id(): string {
  return this.data.id; // this.data is undefined
}

// Recommended fix:
get id(): string {
  return this.data?.id ?? 'unknown-gate';
}
```
**Estimated Time**: 3 hours (investigate root cause)
**Assignee**: Adventure Mode Developer

---

### Bug AM-002: KeyGateManager Crashes on Startup
**File**: C:\git\maze\MazeLegends\src\game\systems\KeyGateManager.ts (line 54)
**Issue**: Gates array contains undefined entries
**Impact**: Adventure mode unplayable
**Fix**:
```typescript
// Add defensive check:
gates.forEach(gate => {
  if (gate && gate.id) {
    // Process gate
  }
});
```
**Estimated Time**: 2 hours
**Assignee**: Adventure Mode Developer

---

## Priority 1: HIGH PRIORITY (Fix During Phase 6 Alpha)

### Bug TT-001: Ghost Frame Recording Fails
**File**: C:\git\maze\MazeLegends\src\game\timeTrial\GhostRecorder.ts
**Issue**: Frame recording returns 0 frames in tests
**Impact**: Ghost racing may not work properly
**Fix**: Investigate sampling rate and ensure frames are captured
**Estimated Time**: 4 hours
**Assignee**: Time Trial Developer

---

### Bug TT-002: Ghost Stop Returns Undefined
**File**: C:\git\maze\MazeLegends\src\game\timeTrial\GhostRecorder.ts
**Issue**: stopRecording() returns undefined in some cases
**Impact**: Ghost data not saved
**Fix**: Ensure recording object is always returned
**Estimated Time**: 2 hours
**Assignee**: Time Trial Developer

---

### Bug CM-001: Level Unlocking Validation Bypassed
**File**: C:\git\maze\MazeLegends\src\game\campaign\Campaign.ts
**Issue**: Locked levels can be completed in test environment
**Impact**: Players might access locked content
**Fix**: Add stronger validation in completeLevel()
**Estimated Time**: 3 hours
**Assignee**: Campaign Developer

---

### Bug CM-003: Previous Stars Not Tracked Correctly
**File**: C:\git\maze\MazeLegends\src\game\campaign\Campaign.ts
**Issue**: previousStars shows 1 instead of expected 2
**Impact**: UI displays wrong improvement
**Fix**: Check star tracking logic
**Estimated Time**: 2 hours
**Assignee**: Campaign Developer

---

## Priority 2: MEDIUM PRIORITY (Monitor in Beta)

### XP System Formula Adjustments
**Files**: C:\git\maze\MazeLegends\src\game\progression\XPSystem.ts
**Issues**:
- XP-001: Level formula off by 100-150 XP
- XP-002: Total XP for level 10 exceeds expected
- XP-003: XP requirements test failures
- XP-004: Daily bonus doesn't match expected

**Impact**: Progression pacing may be too fast or slow
**Fix**: Review and tune XP formulas
**Estimated Time**: 4 hours
**Assignee**: Progression Designer

---

### Campaign Statistics & Progress Tracking
**Files**: C:\git\maze\MazeLegends\src\game\campaign\Campaign.ts
**Issues**:
- CM-004: Statistics not resetting properly
- CM-005: World completion % calculation off
- CM-006: Personal bests tracking extra levels
- CM-007: Progress reset not clearing all state

**Impact**: UI displays incorrect stats
**Fix**: Review statistics calculation logic
**Estimated Time**: 4 hours
**Assignee**: Campaign Developer

---

### Daily Challenge Tracking
**Files**: C:\git\maze\MazeLegends\src\game\timeTrial\DailyMaze.ts
**Issues**:
- DC-001: Attempt counter incorrect
- DC-002: Statistics totalCompletions shows 0

**Impact**: Daily challenge stats wrong
**Fix**: Review completion tracking
**Estimated Time**: 2 hours
**Assignee**: Time Trial Developer

---

## Testing Tasks

### Device Testing: Split-Screen Mode (1 day)
**What to Test**:
- [ ] Camera split renders correctly on iPad
- [ ] Player 1 controls work (bottom half)
- [ ] Player 2 controls work (top half)
- [ ] Win detection triggers properly
- [ ] Performance maintains 60 FPS
- [ ] UI elements don't overlap

**Device Required**: iPad (any generation)
**Estimated Time**: 4 hours
**Assignee**: QA Tester

---

### Manual Testing: Party Mode (2 days) - OPTIONAL
**Only if launching with Party Mode in Phase 6**

**Day 1: Basic Functionality**
- [ ] Room creation on iPad
- [ ] Client join from iPhone/iPad
- [ ] 2-player race works
- [ ] 4-player race works
- [ ] 6-player race works
- [ ] Network sync verified

**Day 2: Edge Cases**
- [ ] 8-player race works
- [ ] Host disconnect/migration
- [ ] Client disconnect/reconnection
- [ ] Network interruption handling
- [ ] Performance benchmarks met
- [ ] Audio positioning correct

**Devices Required**: 1 iPad + 7 iPhone/iPad devices
**Estimated Time**: 16 hours (2 full days)
**Assignee**: QA Team (2-3 testers)

---

## Test Infrastructure Improvements (Optional)

### Fix Test Isolation Issues
**Issue**: Tests share state due to singleton pattern
**Impact**: Test failures that don't reflect real bugs
**Fix**:
- Add reset functions to all managers
- Call reset in beforeEach()
- Use proper mocking for AsyncStorage

**Estimated Time**: 8 hours
**Assignee**: Test Engineer

---

### Add E2E Testing Framework
**Issue**: Cannot test full user flows in Jest
**Impact**: Limited confidence in integration
**Fix**: Add Detox or Appium for E2E tests
**Estimated Time**: 2-3 days
**Assignee**: Test Engineer

---

## Decision Required: Party Mode Strategy

### Option A: Ship 5 Modes (Recommended)
**Timeline**: Fix critical bugs (3 days) → Phase 6 (Week of Nov 22)
**Modes**: Quick Race, Campaign, Time Trial, Daily Challenge, Split-Screen
**Risk**: Low (5%)
**Party Mode**: Phase 7 release after proper testing

### Option B: Ship 6 Modes
**Timeline**: Fix bugs (3 days) + Party Mode testing (2 days) → Phase 6 (Week of Nov 27)
**Modes**: All 6 including Party Mode
**Risk**: Medium-High (30%)
**Requires**: 2 full days of dedicated QA testing with 8 devices

---

## Deliverables Checklist

### Before Phase 6 Starts
- [ ] CM-002 fixed and tested
- [ ] AM-001 fixed and tested
- [ ] AM-002 fixed and tested
- [ ] TT-001 fixed and tested
- [ ] TT-002 fixed and tested
- [ ] Split-screen tested on iPad
- [ ] Party Mode decision made
- [ ] (If Option B) Party Mode fully tested
- [ ] All fixes merged to main branch
- [ ] Build deployed for Phase 6 testing

### Documentation
- [ ] Update CHANGELOG.md with fixes
- [ ] Update known issues list
- [ ] Document any workarounds
- [ ] Prepare Phase 6 test plan

---

## Resource Allocation

### Development Team
- **Campaign Developer**: 1 person, 2 days
  - Fix CM-001, CM-002, CM-003, CM-004, CM-005, CM-006, CM-007

- **Adventure Mode Developer**: 1 person, 1 day
  - Fix AM-001, AM-002

- **Time Trial Developer**: 1 person, 1 day
  - Fix TT-001, TT-002, DC-001, DC-002

- **Progression Designer**: 1 person, 0.5 days
  - Tune XP formulas (XP-001, XP-002, XP-003, XP-004)

### QA Team
- **Device Tester**: 1 person, 1 day
  - Split-screen validation

- **Party Mode QA** (Optional): 2-3 people, 2 days
  - Only if proceeding with Option B

---

## Timeline

### Week 1 (Nov 14-18): Critical Fixes
**Day 1-2**: Fix critical bugs (CM-002, AM-001, AM-002)
**Day 3**: Fix high priority bugs (TT-001, TT-002, CM-001)
**Day 4**: Device test split-screen
**Day 5**: Regression testing, merge fixes

### Week 2 (Nov 21-25): Optional Party Mode Testing OR Phase 6 Start
**Option A** (Recommended):
- Start Phase 6 playtesting
- Monitor for issues
- Iterate based on feedback

**Option B** (Risky):
- Day 1-2: Party Mode testing marathon
- Day 3: Fix critical issues found
- Day 4-5: Retest and validate

### Week 3 (Nov 28-Dec 2): Phase 6 Playtesting
- Alpha testing in progress
- Bug fixes and iterations
- Prepare for beta

---

## Success Criteria

### Before Proceeding to Phase 6
- [ ] Zero critical bugs
- [ ] All Priority 0 fixes completed and tested
- [ ] Split-screen validated on device
- [ ] Party Mode decision made and communicated
- [ ] Build stable and deployable
- [ ] Team confident in release

### After Fixes
- [ ] All game modes launch without crashes
- [ ] Progression system works correctly
- [ ] Save/load verified
- [ ] Performance targets met (60 FPS)
- [ ] No data corruption scenarios

---

## Communication

### Daily Standup Topics
- Bug fix progress
- Testing results
- Blockers
- Timeline adjustments

### Stakeholder Updates
- Send summary email every 2 days
- Include:
  - Bugs fixed
  - Testing progress
  - Party Mode decision status
  - Phase 6 readiness

---

## Contacts

**Questions about**:
- Campaign bugs → Campaign Developer
- Adventure Mode bugs → Adventure Mode Developer
- Time Trial bugs → Time Trial Developer
- XP System → Progression Designer
- Party Mode → Network Engineer
- Testing → QA Lead
- Timeline → Project Manager

---

**Created**: November 14, 2025
**Owner**: QA Testing Specialist
**Next Review**: November 18, 2025 (after fixes)
**Target Phase 6 Start**: November 22, 2025 (Option A) or November 27, 2025 (Option B)
