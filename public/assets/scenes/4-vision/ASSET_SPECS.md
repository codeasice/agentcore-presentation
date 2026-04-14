# Vision Scene Asset Specifications

**Created:** 2026-02-08
**Story:** 10-2-vision-scene-asset-creation
**Total Assets:** 13 files

## Asset Inventory

### Utopian Theme Images (6)
- `vision-utopia-01.png` - Theme 1: Total Connectivity (glowing network, harmonious)
- `vision-utopia-02.png` - Theme 2: Always-On Autonomy (calm control room, city at night)
- `vision-utopia-03.png` - Theme 3: Agent Swarms (coordinated flock/bees, elegant patterns)
- `vision-utopia-04.png` - Theme 4: Work Abstraction (humans at whiteboards, systems below)
- `vision-utopia-05.png` - Theme 5: Invisible Interfaces (natural interaction, subtle cues)
- `vision-utopia-06.png` - Theme 6: Abundance (overflowing light/energy/productivity)

### Dystopian Theme Images (6)
- `vision-dystopia-01.png` - Theme 1: Total Connectivity (tangled web, red warnings, chaos)
- `vision-dystopia-02.png` - Theme 2: Always-On Autonomy (empty room, flickering systems)
- `vision-dystopia-03.png` - Theme 3: Agent Swarms (swarm breakdown, collisions, confusion)
- `vision-dystopia-04.png` - Theme 4: Work Abstraction (humans as approval buttons, behind glass)
- `vision-dystopia-05.png` - Theme 5: Invisible Interfaces (unseen actors, mysterious control)
- `vision-dystopia-06.png` - Theme 6: Abundance Split (productivity vs scarcity divide)

### Device Frame (1)
- `vision-viewfinder-device.png` - Steampunk viewfinder with circular window, title display panel (top), paper printer (bottom)

## Technical Specifications

### Image Assets
- **Format:** PNG
- **Resolution:** 800x800 pixels (optimized from 2048x2048 for web delivery)
- **File Size:** ~1.3-1.8MB per image (~19MB total for all 13 assets)
- **Composition:** Centered for circular mask display
- **Color Palette:**
  - Utopian: Warm golds, blues, optimistic tones
  - Dystopian: Deep reds, dark blues, ominous tones
- **Style:** Professional digital illustration, steampunk aesthetic elements, conference presentation quality
- **Optimization:** Resized for 500px diameter viewing window (adequate quality at reduced file size)

### Viewfinder Device
- **Format:** PNG with transparency
- **Components:**
  - Circular viewing window (center) - for disk image display
  - Title display panel (top plaque: "MECHANICAL OPTICAL EXPLORER - ANNO 1888")
  - Paper printer (bottom) - wood panel with brass plate and paper output
  - Decorative gears (sides) - Victorian/steampunk aesthetic
- **Materials:** Brass, aged copper, wood construction
- **View:** Straight-on, centered

## Phaser Integration Notes

### Device Frame Layer Structure
1. **Base Layer:** Device frame sprite (static)
2. **Viewing Window Mask:** Circular mask area for disk images (center circle)
3. **Title Display Area:** Text overlay positioned on top plaque
4. **Paper Printer Area:** Text/sprite animation area at bottom

### Suggested Coordinates (1920x1080 canvas)
Based on device proportions:
- **Viewing Window Center:** Approximately (960, 400)
- **Viewing Window Radius:** ~250px
- **Title Display:** Top plaque area (centered, y: ~150)
- **Paper Printer Output:** Bottom area (centered, y: ~750)

*Note: Exact coordinates should be determined during Story 10-3 implementation by measuring actual asset dimensions*

### Disk Image Display Strategy
- Images display within circular viewing window mask
- Option 1: Fade in/out (simpler)
- Option 2: Rotate into position (more mechanical feel)
- Images should be scaled/positioned to fill circular window

### Paper Printer Animation
- **Print Out:** New paper slides down from printer opening (line-by-line reveal possible)
- **Fall Away:** Current printout slides/falls off bottom during theme transition
- **Timing:** ~1-2 seconds for smooth animation

## Theme Content Reference

### Blurbs (from Story 10-1)

**Theme 1: Total Connectivity**
- Utopian: "Agents seamlessly coordinate across systems, tools, and data to eliminate friction and manual work."
- Dystopian: "One compromised agent gains access everywhere."

**Theme 2: Always-On Autonomy**
- Utopian: "Agents continuously monitor, act, and optimize without waiting for human prompts."
- Dystopian: "Runaway actions occur silently, at machine speed."

**Theme 3: Agent Swarms**
- Utopian: "Specialized agents collaborate to solve complex problems beyond any single model."
- Dystopian: "Cascading failures with no clear root cause."

**Theme 4: Work Abstraction**
- Utopian: "Humans shift from executing tasks to expressing intent, judgment, and values."
- Dystopian: "Humans become passive validators instead of decision-makers."

**Theme 5: Invisible Interfaces**
- Utopian: "No apps. No dashboards. Agents respond dynamically in context."
- Dystopian: "Critical decisions occur without visibility or explanation."

**Theme 6: Abundance**
- Utopian: "Intelligence becomes cheap, scalable, and broadly accessible."
- Dystopian: "Intelligence becomes gated by access, cost, or control."

### Talk Tracks (from Story 10-1)

**Theme 1:**
- Utopian: "Everything talks to everything — safely, intentionally, and instantly."
- Dystopian: "The blast radius is no longer a system — it's the enterprise."

**Theme 2:**
- Utopian: "No tickets. No pings. Problems handled before humans even notice."
- Dystopian: "If no one is watching, failure doesn't announce itself."

**Theme 3:**
- Utopian: "This isn't one super-agent — it's many small minds working together."
- Dystopian: "When everything depends on everything, small errors amplify fast."

**Theme 4:**
- Utopian: "People decide what matters. Agents figure out how."
- Dystopian: "This isn't job loss — it's loss of agency."

**Theme 5:**
- Utopian: "The best interface is the one you don't notice."
- Dystopian: "If you can't see it, you can't trust it."

**Theme 6:**
- Utopian: "This is the promise: more output, less scarcity, for everyone."
- Dystopian: "Abundance exists — just not for everyone."

## Asset Quality Notes

### Style Consistency
- All utopian images share warm, optimistic color palette
- All dystopian images share ominous red/dark blue palette
- Clear visual contrast between utopian/dystopian pairs
- Steampunk aesthetic elements present throughout
- Professional conference presentation quality maintained

### Composition
- All theme images centered for circular mask compatibility
- Device frame provides clear areas for image display and text overlays
- Paper printer area suitable for multiline text animation

## Usage in Phaser

### Asset Preloading (VisionScene - now config-driven)
```javascript
// Theme data and images are now loaded from config/scenes/vision.json
// The scene automatically loads images based on config.themes content
// Images are dynamically loaded in create() after config is available

// Manual preloading example (if needed):
const themes = this.sceneConfig.themes;
themes.utopia.forEach(theme => {
    this.load.image(theme.image, `assets/scenes/vision/${theme.image}.png`);
});
themes.dystopia.forEach(theme => {
    this.load.image(theme.image, `assets/scenes/vision/${theme.image}.png`);
});
this.load.image('vision-viewfinder', 'assets/scenes/vision/vision-viewfinder-device.png');
```

### Display Example
```javascript
// Add device frame
const device = this.add.image(960, 540, 'vision-viewfinder');

// Create circular mask for viewing window
const maskShape = this.make.graphics();
maskShape.fillCircle(960, 400, 250); // Adjust based on actual device measurements
const mask = maskShape.createGeometryMask();

// Add disk image with mask
const diskImage = this.add.image(960, 400, 'vision-utopia-01');
diskImage.setMask(mask);
```

## File Size & Performance

All assets are AI-generated PNG files, optimized for web delivery:
- **Resolution:** 800x800 pixels (reduced from original 2048x2048)
- **Size per image:** 1.3-1.8MB
- **Total asset size:** ~19MB (down from ~85MB original)
- **Viewing window:** 500px diameter (images scaled down appropriately)
- **Load time:** Significantly improved with optimized sizes
- **Quality:** High quality maintained for presentation use
- **Note:** Images were resized to eliminate HTTP 206 (Partial Content) errors with Vite dev server

### Configuration-Driven Content

Theme data (names, images, blurbs) is now managed in `config/scenes/vision.json`:
- All theme content editable without code changes
- Image keys reference files in this directory
- Easy to add/remove/reorder themes
- Consistent with project's configuration-driven architecture

## Next Steps (Story 10-3)

1. Create VisionScene.js (extends ConfigurableScene)
2. Implement disk rotation/transition logic
3. Add mechanical title display with theme names
4. Implement paper printer animation with blurbs
5. Add click-to-advance interaction
6. Test asset display quality at presentation resolution
7. Polish transitions and timing

## Related Files

- Content design: `_bmad-output/implementation-artifacts/10-1-vision-scene-content-design.md`
- Implementation story: `_bmad-output/implementation-artifacts/10-3-vision-scene-implementation.md` (upcoming)
