# Scene Changes Summary

**Date:** 2026-01-26
**Author:** Master Cody

---

## Changes Made

### 1. Scene Order Updated in SceneManager

**File Modified:** `src/managers/SceneManager.js`

**Old Order:**
```javascript
'OpeningScene',
'OpenerScene',          // Dream was BEFORE personal intro
'AboutScene',
'AgentPrimerScene',
'UtopiaScene',          // Separate scene
'ProblemScene',
'AgentCoreOverviewScene',
'WorkshopScene',
'WorldScene',
'ConclusionScene'
```

**New Order:**
```javascript
'OpeningScene',
'AboutScene',    // Personal intro comes FIRST ✓
'AgentPrimerScene',
'OpenerScene',          // Vision comes AFTER you establish context ✓
'ProblemScene',         // UtopiaScene merged into OpenerScene
'AgentCoreOverviewScene',
'WorkshopScene',
'WorldScene',
'ConclusionScene'
```

**Result:** 9 scenes total (down from 10)

---

### 2. OpenerScene Updated (Merged with UtopiaScene)

**File Modified:** `config/scenes/opener.json`

**Changes:**
- **Title:** Changed from "Opener Scene" to "The Vision"
- **Duration:** Increased from 120 to 300 seconds (2 min → 5 min)
- **Background:** Changed to `steampunk-friendly_robot.png` (utopia image)
- **Content:** Merged content from both scenes:
  - The dream (aspirational vision)
  - What has to be true for this to be real (requirements)
  - Setup question leading to Problem scene
- **Transition:** Now goes directly to ProblemScene (skips removed UtopiaScene)

**New Content:**
```
The future we're aiming for (4–5 min)

- Agents quietly handle work humans hate
- Tools plug into the world and "just work"
- Outcomes are helpful, safe, and reliable

But: what has to be true for this to be real?

- Agents must be trusted helpers (not impulses)
- They act with permission, not autonomy
- They explain what they're doing (and why)
- Humans stay in control

So what happens when we don't have that foundation?
```

---

### 3. Scene Transitions Updated

**Files Modified:**

#### `config/scenes/opening.json`
- **Transition updated:** `nextScene` changed from `"OpenerScene"` to `"AboutScene"`
- OpeningScene now properly flows to personal introduction

#### `config/scenes/agent-primer.json`
- **Transition updated:** `nextScene` changed from `"UtopiaScene"` to `"OpenerScene"`
- AgentPrimerScene now flows to the merged vision scene

#### `config/scenes/opener.json`
- **Transition updated:** `nextScene` changed from `"AboutScene"` to `"ProblemScene"`
- OpenerScene now flows directly to ProblemScene

---

### 4. Documentation Created

**New File:** `_bmad-output/analysis/scene-flow-map.md`

**Contents:**
- Comprehensive scene-by-scene breakdown
- Purpose, content, and duration for each scene
- Visual elements and technical requirements
- Narrative function and emotional arc
- Timing breakdown table
- Success metrics
- Future enhancement notes
- Related documentation links

---

## Narrative Improvements

### Better Flow
**Old:** Intro → Dream → Personal Intro → Education → More Dream → Problem
**New:** Intro → Personal Intro → Education → Vision → Problem

### Why This Works Better:

1. **You establish credibility FIRST** before making promises
2. **Education comes before vision** - audience understands agents before seeing the ideal
3. **Single vision scene** is tighter and more impactful (no redundancy)
4. **Clearer setup question** - "What has to be true?" flows naturally into "What happens without it?"

---

## Updated Timing

| Scene | Old Time | New Time | Change |
|-------|----------|----------|--------|
| OpenerScene | 2-3 min | 4-5 min | Merged content |
| UtopiaScene | 2-3 min | REMOVED | Merged into Opener |
| **Total Act 1** | 17-23 min | 17-23 min | Same total |

---

## Files That May Need Updates

### Scene Implementation Files (Check these)
- `src/scenes/UtopiaScene.js` - May still exist but is no longer referenced
- `src/scenes/OpenerScene.js` - Should handle new merged content
- `src/scenes/AboutScene.js` - Confirm it's ready to be scene #2

### Config Files
All scene config transitions have been updated. No further changes needed.

### Documentation Files
- Scene flow map created: `_bmad-output/analysis/scene-flow-map.md`
- May want to update other planning docs to reference new scene order

---

## Testing Checklist

- [ ] Test scene transitions in order
- [ ] Verify OpeningScene → AboutScene transition works
- [ ] Verify AgentPrimerScene → OpenerScene transition works
- [ ] Verify OpenerScene → ProblemScene transition works
- [ ] Check that OpenerScene displays merged content correctly
- [ ] Confirm UtopiaScene is not accidentally triggered
- [ ] Test full presentation flow from start to finish
- [ ] Verify timing matches updated durations

---

## Next Steps

1. **Test the new scene order** - Run through the presentation
2. **Review OpenerScene content** - Make sure the merged text flows well
3. **Update any references** - Check if other docs reference "UtopiaScene"
4. **Consider visual updates** - OpenerScene now uses utopia background, confirm it fits
5. **Delete unused files** - Remove `config/scenes/utopia.json` and `src/scenes/UtopiaScene.js` if no longer needed

---

## Rationale Summary

**Question 1: Should the dream come before personal intro?**
**Answer: NO** - Personal introduction establishes credibility and context first

**Question 2: What's the difference between Dream and Utopia?**
**Answer:** They were redundant. Merged them into one stronger "Vision" scene that:
- Paints the aspirational picture
- Defines specific requirements
- Sets up the Problem scene with a clear question

**Result:** Tighter narrative, better emotional flow, clearer story structure.
