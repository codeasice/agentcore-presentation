# Test Quality Review: Full E2E Suite

**Quality Score**: 63/100 (C - Needs Improvement)
**Review Date**: 2026-02-20
**Review Scope**: Suite (13 files)
**Reviewer**: TEA Agent (Murat)

---

Note: This review audits existing tests; it does not generate tests.

## Executive Summary

**Overall Assessment**: Needs Improvement

**Recommendation**: Request Changes

### Key Strengths

- `gateway-tools.spec.mjs` is gold-standard quality: deterministic waits, GWT structure, strong assertions
- `scene-navigation.spec.mjs` uses `waitForFunction()` throughout with no hard waits
- Good test isolation: each test resets state via `beforeEach`, no shared mutable state
- Priority tagging exists on critical paths ([P0] tests in gateway and navigation)

### Key Weaknesses

- 2 files hardcode `localhost:3002` (wrong port) and will fail in CI
- `waitForActiveSceneKey()` helper is copy-pasted across 8+ files (DRY violation)
- 10 of 13 files use `page.waitForTimeout()` hard waits extensively
- `automaton-diagrams` and `component-display` tests have almost no assertions (screenshot-only)
- No shared fixture architecture or test infrastructure

### Summary

The suite has a clear quality divide. The `gateway-tools` and `scene-navigation` specs demonstrate production-quality patterns (deterministic waits, explicit assertions, GWT structure). However, the Agent Primer and animation specs rely heavily on hard waits, screenshot-only verification, and duplicated setup code. Two files will outright fail in CI due to a hardcoded wrong port. The systemic lack of shared helpers/fixtures creates a maintenance burden that will compound as the suite grows.

---

## Quality Criteria Assessment

| Criterion                            | Status  | Violations | Notes                                                    |
| ------------------------------------ | ------- | ---------- | -------------------------------------------------------- |
| BDD Format (Given-When-Then)         | ⚠️ WARN | 11 files   | Only gateway-tools and scene-navigation use GWT          |
| Test IDs                             | ⚠️ WARN | mixed      | 3 formats: `[P0]`, `P0:`, `[AC1]` - inconsistent        |
| Priority Markers (P0/P1/P2/P3)      | ⚠️ WARN | ~50%       | Half the tests lack priority classification              |
| Hard Waits (sleep, waitForTimeout)   | ❌ FAIL | 10 files   | Pervasive, including 16s and 20s waits                   |
| Determinism (no conditionals)        | ⚠️ WARN | 3 files    | try/catch navigation, conditional fallbacks               |
| Isolation (cleanup, no shared state) | ✅ PASS | 0          | Good: each test resets via beforeEach                    |
| Fixture Patterns                     | ❌ FAIL | 13 files   | No fixtures, helper duplicated 8+ times                  |
| Data Factories                       | N/A     | -          | Game testing context, not applicable                     |
| Network-First Pattern                | N/A     | -          | Game engine, not API-heavy                               |
| Explicit Assertions                  | ⚠️ WARN | 2 files    | automaton-diagrams and component-display are screenshot-only |
| Test Length (≤300 lines)             | ⚠️ WARN | 3 files    | component-sprites (404), theatrical-animations (352), navigation-standard (344) |
| Test Duration (≤1.5 min)            | ⚠️ WARN | 2 files    | 16s waits in theatrical, 6min timeout in navigation      |
| Flakiness Patterns                   | ❌ FAIL | 3 vectors  | Wrong ports, hard waits, conditional fallbacks            |

**Total Violations**: 2 Critical, 4 High, 5 Medium, 2 Low

---

## Quality Score Breakdown

```
Starting Score:          100
Critical Violations:     -2 × 10 = -20
High Violations:         -4 × 5 = -20
Medium Violations:       -5 × 2 = -10
Low Violations:          -2 × 1 = -2

Bonus Points:
  Excellent BDD:         +0 (not suite-wide)
  Comprehensive Fixtures: +0
  Data Factories:        N/A
  Network-First:         N/A
  Perfect Isolation:     +5
  All Test IDs:          +0
  Gold-standard specs:   +10 (gateway-tools, scene-navigation)
                         --------
Total Bonus:             +15

Final Score:             63/100
Grade:                   C (Needs Improvement)
```

---

## Critical Issues (Must Fix)

### 1. Hardcoded Wrong Port - Tests Will Fail in CI

**Severity**: P0 (Critical)
**Location**: `agent-primer-automaton-diagrams.spec.mjs:12`, `agent-primer-component-display.spec.mjs:11`
**Criterion**: Flakiness Patterns
**Knowledge Base**: playwright-config.md

**Issue Description**:
Two test files hardcode `http://localhost:3002` in their `beforeEach`. The Playwright config sets `baseURL: 'http://127.0.0.1:3000'` and the webServer starts on port 3000. These tests will fail in CI and may fail locally unless a dev server happens to be running on port 3002.

**Current Code**:

```javascript
// ❌ Bad - hardcoded wrong port
await page.goto('http://localhost:3002');
```

**Recommended Fix**:

```javascript
// ✅ Good - use baseURL from playwright.config.mjs
await page.goto('/');
```

**Why This Matters**: These 2 files (23 tests) are dead on arrival in CI. This is the single highest-impact fix.

---

### 2. Screenshot-Only Tests With No Behavioral Assertions

**Severity**: P0 (Critical)
**Location**: `agent-primer-automaton-diagrams.spec.mjs` (11 tests), `agent-primer-component-display.spec.mjs` (8 tests)
**Criterion**: Explicit Assertions
**Knowledge Base**: test-quality.md

**Issue Description**:
19 tests across these two files rely primarily on `page.screenshot()` and `console.log()` for verification instead of explicit assertions. Screenshots prove the page rendered but don't verify any behavior. These tests will always pass regardless of whether the feature works.

**Current Code**:

```javascript
// ❌ Bad - screenshot and log, no assertion
test('should display blueprint overlay', async ({ page }) => {
    await page.waitForTimeout(1000);
    await page.screenshot({ path: '.playwright-mcp/automaton-blueprint-overlay.png' });
    console.log('Blueprint overlay with aged parchment aesthetic displayed');
});
```

**Recommended Fix**:

```javascript
// ✅ Good - verify behavior via game state
test('should display blueprint overlay', async ({ page }) => {
    const overlayVisible = await page.evaluate(() => {
        const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
        return scene?.blueprintOverlay?.visible && scene?.blueprintOverlay?.alpha > 0;
    });
    expect(overlayVisible).toBe(true);
});
```

**Why This Matters**: 19 tests that always pass provide zero signal. They consume CI time without catching regressions.

---

## Recommendations (Should Fix)

### 1. Extract Shared Helper to Fixture File

**Severity**: P1 (High)
**Location**: 8+ files duplicate `waitForActiveSceneKey()`
**Criterion**: Fixture Patterns
**Knowledge Base**: fixture-architecture.md

**Issue Description**:
`waitForActiveSceneKey()` is copy-pasted (with slight variations) into at least 8 test files. Some versions use `window.sceneManager`, others use `window.game`, and one (`workshop-assets`) implements its own polling loop with `while/waitForTimeout(100)`.

**Recommended Fix**:

Create `tests/support/helpers/scene-helpers.mjs`:

```javascript
export async function waitForActiveSceneKey(page, expectedKey, timeout = 20_000) {
    await page.waitForFunction(
        (key) => {
            const sm = window.sceneManager;
            if (!sm || typeof sm.getCurrentScene !== 'function') return false;
            return sm.getCurrentScene?.()?.scene?.key === key;
        },
        expectedKey,
        { timeout }
    );
}

export async function getActiveSceneKey(page) {
    return page.evaluate(
        () => window.sceneManager?.getCurrentScene?.()?.scene?.key ?? null
    );
}

export async function waitForSceneManager(page, timeout = 30_000) {
    await page.waitForFunction(() => {
        return (
            window.sceneManager &&
            Array.isArray(window.sceneManager.sceneOrder) &&
            typeof window.sceneManager.goToScene === 'function'
        );
    }, null, { timeout });
}

export async function enterPresentation(page) {
    await waitForActiveSceneKey(page, 'StartScene', 30_000);
    await page.keyboard.press('Space');
    await waitForActiveSceneKey(page, 'OpeningScene', 30_000);
}
```

**Benefits**: Single source of truth, consistent behavior, 100+ lines removed from test files.

---

### 2. Replace Hard Waits With Deterministic Waits

**Severity**: P1 (High)
**Location**: 10 of 13 files
**Criterion**: Hard Waits
**Knowledge Base**: test-quality.md, timing-debugging.md

**Issue Description**:
`page.waitForTimeout()` is used 80+ times across the suite. Some waits are for game animations where events aren't exposed (somewhat justified), but many could be replaced with `waitForFunction()` polling on game state.

**Worst offenders**:
- `theatrical-animations`: `waitForTimeout(16000)` x5 tests
- `navigation-standard`: `waitForTimeout(20000)`, `waitForTimeout(12000)`
- `guardrails`: 10+ hard waits ranging 500ms-4500ms

**Recommended Pattern** (already used in gateway-tools):

```javascript
// ❌ Bad - arbitrary 16s wait
await page.waitForTimeout(16000);

// ✅ Good - wait for actual state change
await page.waitForFunction(() => {
    const scene = window.game?.scene?.keys?.AgentPrimerScene;
    return scene?.isEntranceAnimationPlaying === false;
}, null, { timeout: 30_000 });
```

**Priority**: Start with the longest waits (16s, 20s) which cause the most CI slowness. Short animation waits (500ms-1200ms) are lower priority.

---

### 3. Standardize Priority Markers

**Severity**: P2 (Medium)
**Location**: Suite-wide
**Criterion**: Priority Markers / Test IDs
**Knowledge Base**: test-priorities-matrix.md

**Issue Description**:
Three different formats are used:
- `[P0]` in test name (gateway-tools, scene-navigation)
- `P0:` prefix in test name (component-sprites, sprites-simple)
- `[AC1]` acceptance criteria (about-animation)
- No marker at all (~50% of tests)

**Recommended Fix**: Standardize on `[P0]` format (already used by the highest-quality tests and matched by the `test:e2e:p0` grep command).

---

### 4. Reduce Long Test Files

**Severity**: P2 (Medium)
**Location**: `component-sprites` (404 lines), `theatrical-animations` (352), `navigation-standard` (344)
**Criterion**: Test Length
**Knowledge Base**: test-quality.md

**Recommended Fix**: Split `component-sprites` into two files (Foundation sprites vs. navigation/interaction). Split `navigation-standard` into three files (one per navigation method) - it's already organized with describe blocks that map to files.

---

## Best Practices Found

### 1. Deterministic Scene Waiting (gateway-tools.spec.mjs)

**Location**: `gateway-tools.spec.mjs:10-21`
**Pattern**: Deterministic polling
**Knowledge Base**: test-quality.md

**Why This Is Good**: Uses `waitForFunction()` to poll actual game state instead of arbitrary timeouts. The test only proceeds when the game is truly ready. Zero hard waits in the entire file.

**Use as Reference**: Every other test file should follow this pattern.

### 2. Strong State-Based Assertions (gateway-tools.spec.mjs)

**Location**: `gateway-tools.spec.mjs:53-76`
**Pattern**: Multi-layer verification

**Why This Is Good**: Verifies behavior at three levels: StateService (data), DOM (UI), and game state. This catches bugs at any layer.

### 3. Acceptance Criteria Mapping (about-animation.spec.mjs)

**Location**: `about-animation.spec.mjs:51-208`
**Pattern**: AC-based test organization

**Why This Is Good**: Each test maps to a specific acceptance criterion (`[AC1]` through `[AC6]`), providing traceability from requirements to tests.

---

## File-by-File Summary

| File                                    | Lines | Score | Hard Waits | Assertions | Priority Tags |
| --------------------------------------- | ----- | ----- | ---------- | ---------- | ------------- |
| gateway-tools.spec.mjs                  | 182   | A+    | 0          | Strong     | [P0] ×3       |
| scene-navigation.spec.mjs              | 79    | A     | 0          | Strong     | [P0] ×1       |
| url-parameter-navigation.spec.mjs      | 127   | A-    | 1          | Good       | [P0] ×1       |
| about-animation.spec.mjs               | 209   | B     | 6          | Good       | [P1], [AC×6]  |
| guardrails.spec.mjs                    | 267   | B-    | 10+        | Good       | [P0]×3, [P1]  |
| workshop-assets.spec.mjs               | 176   | B-    | 8          | Good       | None          |
| navigation-standard.spec.mjs           | 344   | C+    | 12+        | Moderate   | None          |
| vision-scene.spec.mjs                  | 181   | C     | 10+        | Moderate   | [P0] ×1       |
| agent-primer-sprites-simple.spec.mjs   | 73    | C     | 2          | Moderate   | P0: ×3        |
| agent-primer-component-sprites.spec.mjs | 404   | C-    | 15+        | Good       | P0-P2 ×13     |
| agent-primer-theatrical-animations.spec.mjs | 352 | D  | 16s waits  | Moderate   | None          |
| agent-primer-component-display.spec.mjs | 169   | D    | 8          | Weak       | None          |
| agent-primer-automaton-diagrams.spec.mjs | 177  | F    | 12+        | Absent     | None          |

---

## Knowledge Base References

This review consulted the following knowledge base fragments:

- **test-quality.md** - Definition of Done for tests (no hard waits, <300 lines, <1.5 min, self-cleaning)
- **selector-resilience.md** - data-testid > ARIA > text > CSS hierarchy
- **test-healing-patterns.md** - Common failure patterns and fixes
- **playwright-config.md** - baseURL usage, timeout standards, artifact output
- **fixture-architecture.md** - Pure function → Fixture → mergeTests composition
- **ci-burn-in.md** - CI pipeline patterns, shard orchestration
- **test-priorities-matrix.md** - P0-P3 classification framework

See [tea-index.csv](../_bmad/bmm/testarch/tea-index.csv) for complete knowledge base.

---

## Next Steps

### Immediate Actions (Before CI Goes Live)

1. **Fix hardcoded ports** - Change `localhost:3002` → `/` in 2 files
   - Priority: P0
   - Estimated Effort: 5 minutes

2. **Add assertions to automaton-diagrams and component-display** - Replace screenshot-only tests with game state assertions
   - Priority: P0
   - Estimated Effort: 1-2 hours

### Follow-up Actions (Next Sprint)

1. **Extract shared helpers** - Create `tests/support/helpers/scene-helpers.mjs`
   - Priority: P1
   - Target: Next sprint

2. **Replace hard waits in theatrical-animations** - Use `waitForFunction()` on `isEntranceAnimationPlaying`
   - Priority: P1
   - Target: Next sprint

3. **Standardize priority markers** - Adopt `[P0]` format suite-wide
   - Priority: P2
   - Target: Backlog

4. **Split long test files** - component-sprites, navigation-standard
   - Priority: P2
   - Target: Backlog

---

## Decision

**Recommendation**: Request Changes

**Rationale**:
The suite scores 63/100 with 2 critical issues that will cause CI failures (wrong port) or provide false confidence (screenshot-only tests). The `gateway-tools` and `scene-navigation` specs prove the team knows how to write excellent tests -- the patterns just haven't been applied consistently. Fix the 2 critical issues (5 minutes + 1-2 hours), then the suite is CI-ready. The remaining improvements (shared helpers, hard wait reduction, priority standardization) can be addressed incrementally.

---

## Review Metadata

**Generated By**: BMad TEA Agent (Test Architect)
**Workflow**: testarch-test-review v4.0
**Review ID**: test-review-full-suite-20260220
**Timestamp**: 2026-02-20
**Version**: 1.0
