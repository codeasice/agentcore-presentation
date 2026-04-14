# Epic 9: Introduction Scene Implementation

**Epic Goal:** Create a cinematic, memorable introduction scene that establishes presenter credibility and sets the tone for the AgentCore demo presentation.

**Source:** Brainstorming session 2026-01-26-203526 - Introduction Scene Design

**Core Design Principles:**
- Movie-quality through clever execution (timing, choreography) not expensive graphics
- Dual-channel credibility (visual + spoken content)
- Manual click control (reduces presenter anxiety)
- Golden-hour steampunk aesthetic (warm, inviting, technical)
- Zany delivery positioning (memorable, personality-driven)

---

## Story 9-1: Introduction Scene Config & Structure

**Priority:** 0 (Must have for presentation)

**Story:**
As a presenter, I need the introduction scene to support a two-part structure with manual click transitions, so I can establish credibility and introduce the presentation promise at my own pace.

**Context:**
- Current about.json has single static content display
- Need Part 1 (About Me) and Part 2 (Tonight's Promise) with click-triggered transition
- Manual control reduces presenter anxiety and allows natural pacing

**Acceptance Criteria:**
- [ ] Introduction scene has Part 1 configuration (About Me)
  - Video/GIF placeholder of presenter
  - 3 sign placeholders (can be simple colored rectangles)
  - Click handler to advance to Part 2
- [ ] Introduction scene has Part 2 configuration (Tonight's Promise)
  - Existing "Tonight's Promise" text content displays
  - Automaton placeholder appears (simple sprite)
  - Click handler advances to Agent Primer Scene
- [ ] Can click through full flow: Airship loop → Intro Part 1 → Part 2 → Agent Primer
- [ ] Transitions are smooth (fade in/out or other appropriate effect)
- [ ] Scene state persists correctly (doesn't restart when navigating back)

**Technical Notes:**
- Update `config/scenes/about.json` with multi-part structure
- May need to create custom scene class extending ConfigurableScene
- Consider using scene data or phases to handle Part 1 vs Part 2 states
- Preserve existing "Tonight's Promise" content from current config

**Dependencies:** None

**Estimated Effort:** 4-6 hours

---

## Story 9-2: Sequential Sign Animation

**Priority:** 1 (Core cinematic element)

**Story:**
As a presenter, I need the credential signs to fold down sequentially with satisfying timing and sound effects, so the introduction feels cinematic rather than like a static slide.

**Context:**
- Part 1 shows 3 wooden signs with credentials
- Signs should appear sequentially (not all at once) with small delays between each
- "Thunk" sound effect on each sign creates satisfying punctuation
- Sequential choreography is key to "movie quality" feeling

**Sign Content:**
1. "CHIEF ARCHITECT, SOVRA / LEAD AI STRATEGY & data initiatives"
2. "FORMER CTO/VP - startups & federal space"
3. "COFOUNDER - KnoxDevs"

**Acceptance Criteria:**
- [ ] Sign 1 folds down/appears first
- [ ] After 0.5-1 second delay, Sign 2 folds down below Sign 1
- [ ] After another 0.5-1 second delay, Sign 3 folds down below Sign 2
- [ ] Each sign plays "thunk" sound effect when it appears
- [ ] Animation feels natural (not too fast, not too slow)
- [ ] Signs remain visible throughout Part 1
- [ ] Signs fall/fade away when transitioning to Part 2
- [ ] Can adjust timing easily via config if needed

**Technical Notes:**
- Implement fold-down animation (rotation + position tween)
- Use Phaser timeline or delayed tweens for sequential execution
- Temporary thunk sound effect acceptable (will be replaced in Story 9-5)
- Consider making animation speed configurable for easy iteration

**Dependencies:**
- Story 9-1 (needs Part 1 structure in place)

**Estimated Effort:** 3-4 hours

---

## Story 9-3: Automaton Rising Animation

**Priority:** 1 (Key cinematic moment)

**Story:**
As a presenter, I need the automaton to rise dramatically from the airship basket when Part 2 begins, so there's a memorable reveal moment that introduces the co-pilot character.

**Context:**
- Automaton is hidden in basket during Part 1
- When clicking to Part 2, automaton rises up with steam hiss sound
- Sets up automaton as "co-pilot" for the rest of presentation
- This is a signature cinematic moment that makes the intro memorable

**Acceptance Criteria:**
- [ ] Automaton sprite is hidden/below viewport during Part 1
- [ ] When Part 2 transition triggers, automaton rises from basket position
- [ ] Steam hiss sound effect plays during rise animation
- [ ] Rise animation takes 1-2 seconds (feels dramatic but not too slow)
- [ ] Once risen, automaton settles into idle breathing animation
- [ ] Automaton positioned beside presenter video/GIF (not blocking content)
- [ ] Automaton remains visible throughout Part 2

**Technical Notes:**
- Implement vertical position tween (ease out for natural deceleration)
- Temporary steam hiss sound acceptable (will be replaced in Story 9-5)
- Idle breathing: subtle scale tween looping infinitely
- Position automaton carefully to not obstruct text or presenter

**Dependencies:**
- Story 9-1 (needs Part 2 structure in place)

**Estimated Effort:** 2-3 hours

---

## Story 9-4: High-Quality Visual Assets

**Priority:** 2 (Polish - implement after flow works)

**Story:**
As a presenter, I need high-quality visual assets that match the golden-hour steampunk aesthetic, so the introduction scene looks professional and thematically consistent with the rest of the presentation.

**Context:**
- Stories 9-1 through 9-3 use placeholder assets (colored rectangles, simple sprites)
- Once flow and timing are validated, replace with polished assets
- All assets must maintain warm golden-hour color palette and steampunk theme

**Assets Needed:**

**1. Freeze Frame Background:**
- Zoomed/cropped view of airship from intro animation
- Golden hour lighting (warm ambers, golds, copper tones)
- High enough resolution for presentation display

**2. Presenter Video/GIF:**
- 5-10 second looping animated GIF of Cody Lambert
- Warm color grading applied to match steampunk aesthetic
- Soft lighting (not harsh studio lights)
- Natural loop point (seamless repetition)

**3. Wooden Sign Graphics (3x):**
- Dark wood texture background
- Brass/gold text (clear, readable)
- Sign 1: "CHIEF ARCHITECT, SOVRA / LEAD AI STRATEGY & data initiatives"
- Sign 2: "FORMER CTO/VP - startups & federal space"
- Sign 3: "COFOUNDER - KnoxDevs"
- Consistent size and style across all three
- Consider adding subtle shadow/depth for 3D effect

**4. Automaton Sprite:**
- Bronze/copper coloring (warm metallics)
- Amber glowing elements (eyes, chest core, etc.)
- Sprite sheet for idle breathing animation
- Style consistent with workshop automaton used in main demo

**Acceptance Criteria:**
- [ ] Freeze frame background created and integrated
- [ ] Presenter GIF created with warm color grading
- [ ] All 3 wooden sign graphics created with brass/gold text
- [ ] Automaton sprite created/sourced with bronze/copper aesthetic
- [ ] All assets maintain golden-hour color consistency
- [ ] Text on signs is clearly readable at presentation scale
- [ ] Assets are optimized for web (appropriate file sizes)

**Technical Notes:**
- Use Photoshop/GIMP or similar for sign graphics
- GIF creation: After Effects, Photoshop, or online tools
- Consider AI image generation for wooden sign textures if needed
- Automaton sprite may need multiple frames for breathing animation

**Dependencies:**
- Stories 9-1, 9-2, 9-3 (need placeholders working first to understand sizing/positioning)

**Estimated Effort:** 8-12 hours (asset creation time-intensive)

---

## Story 9-5: Audio Polish

**Priority:** 2 (Polish - implement after flow works)

**Story:**
As a presenter, I need professional audio elements that enhance the cinematic feel without distracting from my voice, so the introduction scene sounds as good as it looks.

**Context:**
- Stories 9-2 and 9-3 use temporary sound effects
- Need final, high-quality audio assets with proper mixing
- Audio must be subdued (voice-first approach)

**Audio Assets Needed:**

**1. Background Music:**
- Soft, warm orchestral or ambient track
- ~60 seconds duration (covers full intro scene)
- Low volume (doesn't compete with presenter voice)
- Smooth loop point if scene extends beyond 60 seconds
- Mood: Warm, inviting, slightly adventurous

**2. Wooden "Thunk" Sound Effect:**
- Heavy wooden shutter or panel sound
- Crisp, satisfying, not dull
- Used 3x (one per sign fold-down)
- ~0.5-1 second duration

**3. Steam Hiss Sound Effect:**
- Theatrical steam release sound
- 2-3 seconds duration
- Not overwhelming (complement, not dominate)
- Used for automaton rising animation

**Acceptance Criteria:**
- [ ] Background music added and loops properly
- [ ] Music volume mixed appropriately (doesn't overpower voice)
- [ ] Final "thunk" sound effect replaces temporary version
- [ ] Final steam hiss sound effect replaces temporary version
- [ ] All sound effects have appropriate volume levels
- [ ] Audio enhances cinematic feel without being distracting
- [ ] Test with actual spoken content to verify balance

**Technical Notes:**
- Source from Freesound, Epidemic Sound, or similar libraries
- May need audio editing tool (Audacity, Adobe Audition) for mixing
- Consider fade-in/fade-out on background music for smooth transitions
- Volume levels: Music ~10-20%, Sound effects ~40-60%, Voice 100%

**Dependencies:**
- Stories 9-2, 9-3 (replacing temporary sounds used there)

**Estimated Effort:** 3-4 hours (sourcing + integration + mixing)

---

## Epic Success Criteria:

**When this epic is complete:**
- [ ] Introduction scene establishes presenter credibility in first 20 seconds
- [ ] Scene feels cinematic (not like a PowerPoint slide)
- [ ] Smooth manual transitions reduce presenter anxiety
- [ ] Visual consistency maintained (golden-hour steampunk aesthetic)
- [ ] Audio enhances without distracting from presenter voice
- [ ] Automaton co-pilot introduced memorably
- [ ] Dual-channel credibility strategy working (visual + spoken content)
- [ ] Audience visibly engaged (memorable format)

---

## Design Reference:

Full design documentation: `_bmad-output/analysis/brainstorming-session-2026-01-26-203526.md`

**Key Design Principles:**
- **Legitimacy first:** Establishes credibility immediately
- **Movie quality through execution:** Timing and choreography over expensive graphics
- **Manual control:** Reduces presenter stress
- **Comfortable cool tech:** Sophisticated but approachable
- **Zany delivery:** Personality-driven, memorable

---

## Timeline Estimate:

- **Stories 9-1, 9-2, 9-3:** 1-2 days (config + placeholder flow)
- **Story 9-4:** 2-3 days (high-quality asset creation)
- **Story 9-5:** 1 day (audio sourcing and polish)

**Total: 1-2 weeks** for complete epic implementation
