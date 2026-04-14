# Story 1.7: Layered Backgrounds & Parallax System

Status: planned

Priority: Post-MVP Polish

Estimated Effort: 40-60 hours

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **presenter**,
I want **the intro scene to have layered background elements with parallax effects**,
So that **the visual presentation creates depth and a professional first impression as attendees enter the conference room**.

## Acceptance Criteria

**Given** the intro scene is displayed
**When** the scene loads
**Then** the background is rendered as multiple depth layers
**And** clouds move with parallax effect
**And** smoke appears behind midground buildings
**And** pedestrians and vehicles appear behind foreground buildings
**And** all animations maintain >30 FPS performance (NFR5, NFR7)

**Given** layered background assets are updated
**When** the presenter replaces background layer images
**Then** the scene renders with the new layers without code changes
**And** depth ordering is maintained correctly

## Tasks / Subtasks

- [ ] Task 1: Asset preparation and organization
  - [ ] Split city-background.jpg into separate layer images:
    - [ ] Background layer: sky, distant elements
    - [ ] Midground layer: main buildings
    - [ ] Foreground layer: near buildings, architectural elements
  - [ ] Organize layers in `assets/intro/layers/` directory
  - [ ] Document layer naming convention and depth values
  - [ ] Create placeholder layers for testing if final assets not ready

- [ ] Task 2: Layered background configuration schema
  - [ ] Extend opening.json to support background layers array
  - [ ] Define layer configuration structure:
    - [ ] Image path
    - [ ] Depth value
    - [ ] Parallax speed (optional, for clouds)
    - [ ] Position and scale
  - [ ] Add validation for layer configuration
  - [ ] Update schema documentation

- [ ] Task 3: LayeredBackgroundManager implementation
  - [ ] Create LayeredBackgroundManager class (or extend OpeningScene)
  - [ ] Implement layer loading from configuration
  - [ ] Implement depth ordering system
  - [ ] Add error handling for missing layers
  - [ ] Add fallback to single background if layers not available

- [ ] Task 4: Parallax system for clouds
  - [ ] Implement ParallaxController for cloud layer
  - [ ] Configure parallax speed relative to camera/balloon movement
  - [ ] OR implement idle drift animation if no camera movement
  - [ ] Ensure smooth animation at >30 FPS
  - [ ] Make parallax configurable per layer

- [ ] Task 5: Depth reorganization for animated elements
  - [ ] Update smoke particle depth configuration (behind midground buildings)
  - [ ] Update pedestrian depth configuration (behind foreground buildings)
  - [ ] Update vehicle depth configuration (behind foreground buildings)
  - [ ] Update cloud depth configuration (background layer with parallax)
  - [ ] Update robot depth configuration as needed
  - [ ] Test depth ordering with all animated elements

- [ ] Task 6: Performance validation
  - [ ] Profile scene with layered backgrounds
  - [ ] Verify >30 FPS maintained with all layers and animations
  - [ ] Optimize layer loading and rendering if needed
  - [ ] Test on target presentation hardware
  - [ ] Document performance characteristics

- [ ] Task 7: Configuration and testing
  - [ ] Update opening.json with layer configuration
  - [ ] Test layer rendering with different background images
  - [ ] Test depth ordering of all elements
  - [ ] Test parallax cloud movement
  - [ ] Document configuration options for future scenes

## Dev Notes

### Architecture Compliance

**Scene System Integration:**
- Implementation extends OpeningScene capabilities [Source: src/scenes/OpeningScene.js]
- Configuration-driven design maintained [Source: Architecture]
- Follows existing depth management patterns [Source: opening.json depth values]

**Scope Constraints:**
- Hard-coded for OpeningScene initially (not generic system)
- Can be refactored to generic LayeredScene system later if needed
- Assets maintained by presenter, may require revisions over time

### Background Layer Configuration Schema

Proposed structure for opening.json:

```json
"background": {
  "layers": [
    {
      "id": "sky",
      "image": "assets/intro/layers/sky-background.png",
      "textureKey": "city-bg-sky",
      "depth": 0,
      "parallax": 0.2
    },
    {
      "id": "buildings-mid",
      "image": "assets/intro/layers/buildings-midground.png",
      "textureKey": "city-bg-mid",
      "depth": 3,
      "parallax": 0.5
    },
    {
      "id": "buildings-fore",
      "image": "assets/intro/layers/buildings-foreground.png",
      "textureKey": "city-bg-fore",
      "depth": 8,
      "parallax": 1.0
    }
  ],
  "color": "#000000",
  "music": { ... },
  "ambient": { ... }
}
```

### Depth Organization Strategy

Proposed depth values:
- **-1 to 0:** Sky and distant background
- **0.5:** Clouds with parallax
- **1-2:** Smoke particles (behind midground buildings)
- **3-5:** Midground buildings layer
- **6-7:** Pedestrians, vehicles, robots (street level, behind foreground)
- **8-9:** Foreground buildings layer
- **10+:** Balloon, UI elements, title

### Parallax Implementation Options

**Option A: Camera-based parallax**
- Tie parallax to camera movement
- Good if balloon movement drives camera
- More complex implementation

**Option B: Idle drift animation**
- Independent slow drift animation per layer
- Simpler to implement
- Good for static scene with atmosphere

**Recommendation:** Start with Option B (idle drift) for clouds, can upgrade to Option A if camera system added later.

### Performance Considerations

- Multiple large background images increase memory usage
- Layer loading should be async to prevent blocking
- Consider texture atlas or sprite packing for layers
- Profile with full scene (all animated elements + layers)
- Target: Maintain >30 FPS with all layers and animations

### Future Extensibility

If this pattern is needed for other scenes:
1. Refactor LayeredBackgroundManager to generic utility
2. Create BaseLayeredScene extending BaseScene
3. Move configuration schema to shared location
4. Document pattern in architecture for consistent use

### Asset Requirements

**Format:** PNG with transparency for layers (except sky/background)
**Resolution:** Match existing city-background.jpg dimensions
**Organization:** `assets/intro/layers/` directory
**Naming:** `[layer-purpose]-[depth-level].png` (e.g., `buildings-midground-3.png`)

**Presenter Responsibilities:**
- Create and maintain layer assets
- Update opening.json configuration when layers change
- Test visual appearance after asset updates

### Related Requirements

- FR31: Animated introduction scene is rendered
- FR37: Visual effects are smooth and polished
- NFR5: Animations run at >30 FPS
- NFR7: Scene rendering optimizations for smooth performance
- NFR6: Scene transitions complete within 1 second

### Dependencies

**Depends on:**
- Story 1.3: Presentation Scene Display (base scene system)

**Blocks:**
- None (post-MVP polish)

### Testing Strategy

**Visual Testing:**
- Verify layers render in correct depth order
- Verify smoke appears behind buildings
- Verify pedestrians/vehicles behind foreground elements
- Verify clouds move with parallax effect
- Verify no visual artifacts or z-fighting

**Performance Testing:**
- Profile FPS with all layers and animations
- Test on presentation hardware
- Verify no stuttering during animations
- Verify scene load time acceptable

**Configuration Testing:**
- Test with missing layers (fallback behavior)
- Test with different layer images
- Test with varying parallax speeds
- Test depth value modifications

## Implementation Notes

### Technical Approach

1. **Layer Loading:**
   - Load all layer images in scene preload
   - Store texture references in scene
   - Create image sprites for each layer in create()

2. **Depth Management:**
   - Use Phaser depth system (setDepth())
   - Configure depths from opening.json
   - Ensure animated elements use correct depth values

3. **Parallax Movement:**
   - Use Phaser tween system for smooth animation
   - Apply different movement speeds per layer
   - Loop movements seamlessly

4. **Error Handling:**
   - Detect missing layer images
   - Fall back to single background if layers fail
   - Log warnings for configuration issues

### Code Locations

**Files to modify:**
- `src/scenes/OpeningScene.js` - Add layer rendering logic
- `config/scenes/opening.json` - Update background configuration
- `assets/intro/layers/` - New directory for layer images

**Files to create:**
- `assets/intro/layers/README.md` - Asset documentation

### Validation Criteria

**Story is complete when:**
- [ ] Background renders as multiple depth layers
- [ ] Clouds have visible parallax movement
- [ ] Smoke appears behind midground buildings
- [ ] Pedestrians and vehicles appear behind foreground buildings
- [ ] Scene maintains >30 FPS with all layers and animations
- [ ] Configuration is documented
- [ ] Visual appearance is approved by presenter

## Notes

- **Post-MVP:** This story is scheduled for after core demo functionality is complete
- **Asset dependent:** Requires presenter to create/modify background layer images
- **Iterative:** Assets may require multiple revisions to achieve desired visual effect
- **Hard-coded:** Initial implementation is specific to OpeningScene, not generic system
- **First impression:** Primary value is visual impact as attendees enter presentation room

---

**Story Created:** 2026-01-16
**Epic:** Epic 1: Foundation & AgentCore Connection
**Related Stories:** 1.3 (Presentation Scene Display)
