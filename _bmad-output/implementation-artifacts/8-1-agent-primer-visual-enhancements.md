# Story 8.1: Agent Primer Scene Visual Enhancements

Status: backlog

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **presenter**,
I want **the Agent Primer scene to have polished, professional-quality animations and visuals**,
So that **the theatrical entrance and component demonstrations create maximum visual impact and reinforce the quality of AgentCore**.

## Acceptance Criteria

**Given** the Agent Primer entrance animation plays
**When** the projector screen descends
**Then** the screen has a fixed top housing that remains stationary
**And** the screen appears to pull out from the housing mechanically
**And** the movement feels realistic and professional

**Given** the saw blade cutting animation plays
**When** the saw blade moves down through the automaton
**Then** the saw blade has a mechanical arm attachment
**And** spark effects appear at the cutting point
**And** the sparks animate realistically with particle effects
**And** the mechanical arm follows the blade movement smoothly

**Given** components are displayed during navigation
**When** components are highlighted and scaled
**Then** component scaling is optimized for visual clarity
**And** component highlighting is smooth and professional
**And** all components are properly sized relative to the automaton
**And** no visual clipping or overlap issues occur

**Given** the automaton diagrams are displayed
**When** viewed on screen during the presentation
**Then** the automaton intact image has clean edges with no artifacts
**And** the automaton cross-section image has clean edges with no artifacts
**And** all image edges blend smoothly with the background

**Given** the Observability component is displayed
**When** navigating to the Observability component
**Then** the Observability component image is high-resolution and crisp
**And** all text and details in the image are clearly readable
**And** the image quality matches other components

## Tasks / Subtasks

### Enhancement Group 1: Projector Screen Mechanics

- [ ] Task 1: Design projector screen housing visual
  - [ ] Create or modify projection screen asset to include fixed top housing
  - [ ] Ensure housing remains at fixed Y position during animation
  - [ ] Design housing to clearly show screen pulling out from inside

- [ ] Task 2: Implement pullout screen animation
  - [ ] Modify `animateScreenDescent()` to only move the screen portion
  - [ ] Keep housing element stationary at top of screen
  - [ ] Add easing to create mechanical pullout feel
  - [ ] Update config timing if needed for realistic speed

- [ ] Task 3: Test and refine screen mechanics
  - [ ] Verify housing stays fixed during animation
  - [ ] Verify screen pulls out smoothly
  - [ ] Verify visual alignment between housing and screen
  - [ ] Verify no visual artifacts or gaps

### Enhancement Group 2: Saw Blade Mechanical Arm & Sparks

- [ ] Task 4: Design and create mechanical arm asset
  - [ ] Create mechanical arm sprite/image
  - [ ] Position arm to connect saw blade to top of screen
  - [ ] Ensure arm scales/rotates appropriately with blade position

- [ ] Task 5: Implement arm animation
  - [ ] Add arm sprite to scene in `createEntranceElements()`
  - [ ] Synchronize arm movement with saw blade in `animateSawBladeCut()`
  - [ ] Ensure arm appears connected to blade throughout animation
  - [ ] Set appropriate depth/z-index for arm visibility

- [ ] Task 6: Design spark particle effect
  - [ ] Research Phaser particle emitter system
  - [ ] Design spark particle appearance (color, size, shape)
  - [ ] Define spark emission pattern (rate, spread, lifetime)
  - [ ] Define spark physics (velocity, gravity, fade)

- [ ] Task 7: Implement spark particle system
  - [ ] Create particle emitter in `animateSawBladeCut()`
  - [ ] Position emitter at cutting point on automaton
  - [ ] Synchronize emitter movement with blade position
  - [ ] Start emitter when blade contacts automaton
  - [ ] Stop emitter when cut is complete

- [ ] Task 8: Test and refine mechanical arm and sparks
  - [ ] Verify arm moves smoothly with blade
  - [ ] Verify arm looks mechanically connected
  - [ ] Verify sparks appear at correct position
  - [ ] Verify spark effect looks realistic
  - [ ] Adjust timing, colors, and physics as needed

### Enhancement Group 3: Component Scaling & Highlighting

- [ ] Task 9: Audit current component display
  - [ ] Document current scale values for all 9 components
  - [ ] Document current highlight glow settings
  - [ ] Identify visual issues (clipping, overlap, poor sizing)
  - [ ] Take screenshots for before/after comparison

- [ ] Task 10: Adjust component scaling
  - [ ] Update component scale values in config or code
  - [ ] Ensure all components fit within automaton bounds
  - [ ] Ensure components are clearly visible and readable
  - [ ] Test at different screen resolutions

- [ ] Task 11: Refine component highlighting
  - [ ] Adjust glow intensity, color, and size
  - [ ] Ensure highlight is visible but not overwhelming
  - [ ] Verify smooth highlight transitions (on/off)
  - [ ] Test highlighting on all 9 components

- [ ] Task 12: Test component display at scale
  - [ ] Navigate through all 9 components
  - [ ] Verify each component looks professional
  - [ ] Verify no overlap or clipping issues
  - [ ] Verify highlighting works correctly for each

### Enhancement Group 4: Automaton Image Quality

- [ ] Task 13: Clean up automaton intact image
  - [ ] Open automaton intact image in image editor
  - [ ] Remove edge artifacts and jagged edges
  - [ ] Ensure smooth alpha channel around edges
  - [ ] Export at high quality (PNG with transparency)

- [ ] Task 14: Clean up automaton cross-section image
  - [ ] Open automaton cross-section image in image editor
  - [ ] Remove edge artifacts and jagged edges
  - [ ] Ensure smooth alpha channel around edges
  - [ ] Ensure internal component cutouts are clean
  - [ ] Export at high quality (PNG with transparency)

- [ ] Task 15: Test automaton image quality
  - [ ] Replace old images with cleaned versions
  - [ ] Test entrance animation with new images
  - [ ] Verify edges look clean during fade-in/out
  - [ ] Verify no visible artifacts during animation

### Enhancement Group 5: Observability Component Resolution

- [ ] Task 16: Upgrade Observability component image
  - [ ] Source or create higher-resolution Observability image
  - [ ] Ensure minimum 2x resolution of display size
  - [ ] Ensure image maintains visual style consistency
  - [ ] Export at high quality (PNG with transparency if needed)

- [ ] Task 17: Test Observability component quality
  - [ ] Replace old Observability image with new version
  - [ ] Navigate to Observability component in scene
  - [ ] Verify image is crisp and readable
  - [ ] Verify no pixelation or blur
  - [ ] Verify scaling and positioning still correct

## Technical Notes

### Phaser Particle System
- Use `this.add.particles()` to create particle emitter
- Define particle texture (can be simple geometric shape)
- Configure emitter properties: speed, angle, lifespan, scale, alpha
- Update emitter position during animation to follow blade
- Stop emitter with `emitter.stop()` when animation completes

### Mechanical Arm Animation
- Arm can be a simple sprite that follows blade Y position
- Use `setOrigin()` to anchor arm at top (attachment point)
- May need to adjust arm scale/rotation as blade moves
- Synchronize arm tween with blade tween for smooth movement

### Screen Housing
- Housing can be part of screen sprite or separate sprite
- If separate: create housing sprite, position at top, don't animate
- If part of sprite: use sprite crop/mask to reveal only screen portion during animation
- Consider using `setMask()` or `setCrop()` for clean reveal effect

### Asset Quality
- All PNG assets should have clean alpha channels
- Recommended resolution: 2x display size for crisp rendering
- Use image editing software (Photoshop, GIMP, Figma) for cleanup
- Test assets at actual display size during development

### Config Updates
- May need to add new timing values for arm/sparks
- May need to add particle config section for spark effects
- May need to adjust existing animation timings for polish
- Keep all timing values in config for easy adjustment

## Dependencies

- Depends on Story 7.7 (Theatrical Animation Sequences) being complete
- Depends on Story 7.2 (Component Display System) being complete
- Depends on Story 7.4 (Automaton Base Diagrams) being complete

## Definition of Done

- [ ] Projector screen has fixed housing and pullout effect
- [ ] Saw blade has mechanical arm that follows blade movement
- [ ] Spark particle effects appear during cutting animation
- [ ] All component scaling and highlighting is optimized
- [ ] Automaton images have clean edges with no artifacts
- [ ] Observability component image is high-resolution and crisp
- [ ] All visual enhancements tested in full entrance animation sequence
- [ ] No new visual bugs or regressions introduced
- [ ] Code follows existing patterns and is well-commented
- [ ] Configuration changes are documented
- [ ] Before/after comparison shows clear quality improvement

## Dev Agent Record

### Implementation Summary

*To be completed by dev agent during implementation*

### Completion Notes List

*To be completed by dev agent during implementation*

### File List

*To be completed by dev agent during implementation*

## Change Log

- 2026-02-03: Story created with detailed enhancement requirements
