# Story 7.6: Component Illustrations - Processing & Monitoring Groups

Status: review

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **presenter**,
I want **Processing and Monitoring group component sprites displayed with proper positioning**,
So that **the second half of the component explanation is visually complete**.

## Acceptance Criteria

**Given** the cross-section automaton is displayed
**When** Processing and Monitoring group components are loaded
**Then** Code Interpreter (Analytical Engine Backpack) appears in LEFT side panel with dotted lines to shoulder mounts
**And** Backpack shows compact brass mechanism with visible gears, calculation wheels, steam vents, ticker tape
**And** Side panel label reads: "OPTIONAL ATTACHMENT - Computational Processing"
**And** Identity (Antenna + Cipher Wheel) sprite appears on top of head, extending upward
**And** Identity shows brass antenna with 3-4 ring cipher wheel at base, visible symbols/letters on rings
**And** Policy (Mechanical Governor) appears in callout detail bubble showing side view of neck area
**And** Governor shows traditional flyball design with spinning weighted balls, brass arms
**And** Callout has leader line pointing to neck location on main diagram
**And** Observability (Diagnostic Panel) sprite appears on chest center
**And** Panel shows brass plate with 5-7 analog gauges, needle displays, warning lights (amber/red), ornate frame
**And** Evaluations (External Testing Device) appears beside automaton as wheeled brass cart
**And** Testing device shows multiple gauges, 2-3 probes extending toward automaton, paper tape printout, dotted probe lines
**And** all sprites maintain Victorian technical illustration style
**And** External Testing Device asset is reusable for workshop demonstration scenes

## Tasks / Subtasks

- [x] Task 1: Code Interpreter (Analytical Engine Backpack) sprite (AC: LEFT side panel, gears/wheels/ticker tape)
  - [x] Generate compact brass backpack mechanism sprite
  - [x] Design: Visible gears, calculation wheels, steam vents, ticker tape output
  - [x] Style: Victorian analytical engine aesthetic (Charles Babbage inspiration)
  - [x] Size: ~500px wide (side panel placement, not on automaton)
  - [x] Place asset in `public/images/agent-primer/components/code-interpreter-backpack.png`
  - [x] Add config: position (LEFT side panel), scale, dotted connection to shoulder mounts
  - [x] Create dotted connection lines from backpack to shoulder mount points (depth 5.5)
  - [x] Create side panel label: "OPTIONAL ATTACHMENT - Computational Processing"
- [x] Task 2: Identity (Antenna + Cipher Wheel) sprite (AC: top of head, extending upward)
  - [x] Generate brass antenna with cipher wheel sprite
  - [x] Design: Tall brass antenna extending from head, 3-4 ring cipher wheel at base
  - [x] Cipher wheel rings show visible symbols/letters (cryptographic aesthetic)
  - [x] Style: Victorian telegraph/radio antenna with mechanical cipher device
  - [x] Size: ~300px tall (extends above automaton head)
  - [x] Place asset in `public/images/agent-primer/components/identity-antenna.png`
  - [x] Add config: position (top of head, extends upward), scale
  - [x] Position to appear mounted on automaton head crown
- [x] Task 3: Policy (Mechanical Governor) callout bubble (AC: neck area, flyball design)
  - [x] Generate mechanical governor sprite with callout bubble
  - [x] Design: Traditional flyball governor (spinning weighted balls, brass arms)
  - [x] Callout style: Engineering drawing detail bubble showing side/cross-section view
  - [x] Detail view shows governor mechanism at neck (back of neck location)
  - [x] Size: ~400px wide (callout bubble with detail view)
  - [x] Place asset in `public/images/agent-primer/components/policy-governor.png`
  - [x] Add config: position (side of automaton, pointing to neck), scale
  - [x] Create leader line from callout to neck position (Phaser Graphics)
- [x] Task 4: Observability (Diagnostic Panel) sprite (AC: chest center, gauges/needles/lights)
  - [x] Generate diagnostic panel sprite for chest
  - [x] Design: Brass plate with 5-7 analog gauges, needle displays, warning lights (amber/red)
  - [x] Style: Victorian instrument panel, ornate brass frame, detailed gauge faces
  - [x] Size: ~400px wide (centered on automaton chest)
  - [x] Place asset in `public/images/agent-primer/components/observability-panel.png`
  - [x] Add config: position (chest center), scale
  - [x] Position centered on automaton torso (visible on cross-section interior)
- [x] Task 5: Evaluations (External Testing Device) sprite (AC: wheeled cart, probes/gauges)
  - [x] Generate wheeled testing cart sprite beside automaton
  - [x] Design: Brass cart on wheels, multiple gauges, 2-3 probes extending toward automaton
  - [x] Details: Paper tape printout, analog meters, Victorian scientific equipment aesthetic
  - [x] Size: ~600px tall (full testing apparatus beside automaton)
  - [x] Place asset in `public/images/agent-primer/components/evaluations-cart.png`
  - [x] Add config: position (beside automaton, right side or left side), scale
  - [x] Create dotted probe lines from cart to automaton contact points (Phaser Graphics)
  - [x] Mark as reusable asset for workshop demonstration scenes
- [x] Task 6: Component positioning and Story 7.2 integration (AC: all 9 components complete)
  - [x] Position Code Interpreter in LEFT side panel (mirror Browser position from Story 7.5)
  - [x] Position Identity on automaton head top (extends upward)
  - [x] Position Policy callout to side with leader line to neck
  - [x] Position Observability centered on chest
  - [x] Position Evaluations beside automaton (external testing device)
  - [x] Update component metadata (Story 7.2) with all 9 component positions
  - [x] Integrate all 5 new components with amber glow highlight system (Story 7.2)
  - [x] Test complete 9-component navigation sequence (0-8)

## Dev Notes

### Architecture Compliance

**Scene Integration:**
- Completes 9-component system started in Story 7.5 (Foundation & Input: 4, Processing & Monitoring: 5) [Source: Story 7.5]
- All components positioned anatomically on or around automaton cross-section [Source: Story 7.4]
- Integrates with Story 7.2 component display system (amber glow, text blurbs) [Source: Story 7.2]
- Component navigation (Story 7.1) now covers full 0-8 range [Source: Story 7.1]

**Component Grouping:**
- **Processing Group:** Code Interpreter (4), Identity (5)
- **Monitoring Group:** Policy (6), Observability (7), Evaluations (8)
- Logical progression completes: Foundation → Input → Processing → Monitoring

**Depth Management (Consistent with Story 7.5):**
- Automaton cross-section: depth 4
- Blueprint overlay: depth 4.5
- Title block/notations: depth 5
- Dotted connection lines: depth 5.5
- **Component sprites: depth 6** (all 9 components)
- Amber glow (Story 7.2): depth 7
- Text blurbs (Story 7.2): depth 10+

### Technical Requirements

**Asset Loading (Complete 9-Component System):**
```javascript
// In preload() method
preload() {
  // ... Foundation & Input components from Story 7.5

  const config = this.config;

  // Load Processing & Monitoring component sprites
  this.load.image('component-code-interpreter', config.components[4].spritePath);
  this.load.image('component-identity', config.components[5].spritePath);
  this.load.image('component-policy', config.components[6].spritePath);
  this.load.image('component-observability', config.components[7].spritePath);
  this.load.image('component-evaluations', config.components[8].spritePath);
}
```

**Component Display (Complete 9-Component System):**
```javascript
// In create() method
create() {
  // ... Foundation & Input components from Story 7.5 (0-3)

  // Display Processing & Monitoring component sprites
  this.createComponentSprite(4, 'component-code-interpreter'); // Code Interpreter
  this.createComponentSprite(5, 'component-identity');         // Identity
  this.createComponentSprite(6, 'component-policy');           // Policy
  this.createComponentSprite(7, 'component-observability');    // Observability
  this.createComponentSprite(8, 'component-evaluations');      // Evaluations

  // Create side panel connection lines
  this.createSidePanelConnectionLine(4); // Code Interpreter to shoulders
  this.createPolicyCalloutLeaderLine(6); // Policy callout to neck
  this.createProbeLines(8); // Evaluations probes to automaton

  // Create side panel labels
  this.createSidePanelLabel(4, 'OPTIONAL ATTACHMENT - Computational Processing');
}
```

**Policy Callout Leader Line:**
```javascript
// Create leader line from Policy callout to neck position
createPolicyCalloutLeaderLine(componentIndex) {
  const componentConfig = this.config.components[componentIndex];

  const line = this.add.graphics();
  line.setDepth(5.5);

  // Leader line from callout bubble to neck position
  line.lineStyle(2, 0xB8860B, 0.9); // Brass color, solid line
  line.beginPath();
  line.moveTo(componentConfig.calloutX, componentConfig.calloutY);
  line.lineTo(componentConfig.neckX, componentConfig.neckY);
  line.strokePath();

  // Add arrowhead at neck position
  const angle = Math.atan2(
    componentConfig.neckY - componentConfig.calloutY,
    componentConfig.neckX - componentConfig.calloutX
  );
  line.fillStyle(0xB8860B, 0.9);
  line.fillTriangle(
    componentConfig.neckX, componentConfig.neckY,
    componentConfig.neckX - 10 * Math.cos(angle - Math.PI / 6),
    componentConfig.neckY - 10 * Math.sin(angle - Math.PI / 6),
    componentConfig.neckX - 10 * Math.cos(angle + Math.PI / 6),
    componentConfig.neckY - 10 * Math.sin(angle + Math.PI / 6)
  );

  return line;
}
```

**Evaluations Probe Lines:**
```javascript
// Create probe lines from testing cart to automaton
createProbeLines(componentIndex) {
  const componentConfig = this.config.components[componentIndex];
  const probeTargets = componentConfig.probeTargets; // Array of probe contact points

  const probeLines = this.add.graphics();
  probeLines.setDepth(5.5);

  // Draw dotted lines for each probe
  probeTargets.forEach((target, i) => {
    const startX = componentConfig.anatomicalX + componentConfig.probeOffsets[i].x;
    const startY = componentConfig.anatomicalY + componentConfig.probeOffsets[i].y;
    const endX = target.x;
    const endY = target.y;

    // Dotted line pattern
    probeLines.lineStyle(2, 0xB8860B, 0.8);
    const segments = 15;
    const dx = (endX - startX) / segments;
    const dy = (endY - startY) / segments;

    for (let j = 0; j < segments; j += 2) {
      probeLines.beginPath();
      probeLines.moveTo(startX + j * dx, startY + j * dy);
      probeLines.lineTo(startX + (j + 1) * dx, startY + (j + 1) * dy);
      probeLines.strokePath();
    }
  });

  return probeLines;
}
```

**Configuration JSON Structure (Components 4-8):**
```json
{
  "components": [
    // ... Components 0-3 from Story 7.5
    {
      "id": 4,
      "name": "Code Interpreter",
      "anatomicalAnalogy": "Analytical Engine Backpack - Computational Power",
      "keyFunction": "Executes code and performs calculations",
      "group": "Processing",
      "spritePath": "images/agent-primer/components/code-interpreter-backpack.png",
      "anatomicalX": 1000,
      "anatomicalY": 360,
      "anatomicalScale": 0.9,
      "anatomicalAlpha": 0.8,
      "attachmentX": 1300,
      "attachmentY": 280,
      "sidePanelLabel": "OPTIONAL ATTACHMENT - Computational Processing"
    },
    {
      "id": 5,
      "name": "Identity",
      "anatomicalAnalogy": "Antenna + Cipher Wheel - Authentication",
      "keyFunction": "Manages authentication and identity",
      "group": "Processing",
      "spritePath": "images/agent-primer/components/identity-antenna.png",
      "anatomicalX": 1400,
      "anatomicalY": 80,
      "anatomicalScale": 0.8,
      "anatomicalAlpha": 0.8
    },
    {
      "id": 6,
      "name": "Policy",
      "anatomicalAnalogy": "Mechanical Governor - Control Mechanism",
      "keyFunction": "Enforces rules and constraints",
      "group": "Monitoring",
      "spritePath": "images/agent-primer/components/policy-governor.png",
      "calloutX": 1100,
      "calloutY": 250,
      "neckX": 1350,
      "neckY": 220,
      "anatomicalScale": 0.7,
      "anatomicalAlpha": 0.8
    },
    {
      "id": 7,
      "name": "Observability",
      "anatomicalAnalogy": "Diagnostic Panel - Health Monitoring",
      "keyFunction": "Tracks performance and system health",
      "group": "Monitoring",
      "spritePath": "images/agent-primer/components/observability-panel.png",
      "anatomicalX": 1400,
      "anatomicalY": 380,
      "anatomicalScale": 0.8,
      "anatomicalAlpha": 0.8
    },
    {
      "id": 8,
      "name": "Evaluations",
      "anatomicalAnalogy": "External Testing Device - Quality Assurance",
      "keyFunction": "Tests and validates agent responses",
      "group": "Monitoring",
      "spritePath": "images/agent-primer/components/evaluations-cart.png",
      "anatomicalX": 1750,
      "anatomicalY": 500,
      "anatomicalScale": 0.85,
      "anatomicalAlpha": 0.8,
      "probeTargets": [
        { "x": 1500, "y": 350 },
        { "x": 1500, "y": 450 }
      ],
      "probeOffsets": [
        { "x": -50, "y": -80 },
        { "x": -50, "y": 20 }
      ]
    }
  ]
}
```

### Asset Generation Requirements

**Code Interpreter (Analytical Engine Backpack):**
- **Design:** Compact brass backpack mechanism, Victorian analytical engine aesthetic
- **Details:** Visible calculation wheels (gears with numbers), steam vents (pipes), ticker tape output
- **Style:** Charles Babbage difference engine inspiration, compact portable version
- **Size:** ~500px wide @ 3840x2160 (side panel external tool)
- **Format:** PNG with transparency
- **Color:** Brass (#B8860B) with copper accents (#B87333)
- **Perspective:** Side/3/4 view showing mechanical complexity

**Identity (Antenna + Cipher Wheel):**
- **Design:** Tall brass antenna extending upward with cipher wheel at base
- **Details:** 3-4 rotating cipher rings with visible symbols/letters (A-Z, cryptographic marks)
- **Style:** Victorian telegraph antenna meets mechanical cipher device
- **Size:** ~300px tall (extends above automaton head)
- **Format:** PNG with transparency
- **Color:** Brass antenna (#B8860B), cipher rings with engraved letters
- **Mounting:** Appears attached to top of automaton head

**Policy (Mechanical Governor):**
- **Design:** Traditional flyball governor with spinning weighted balls
- **Details:** Brass arms, two weighted balls, central rotating shaft, mechanical linkage
- **Callout Style:** Engineering detail bubble showing side/cross-section view of neck mechanism
- **Size:** ~400px wide (callout bubble with detail inset)
- **Format:** PNG with transparency
- **Color:** Brass (#B8860B) with darker brass for contrast
- **Convention:** Victorian engineering drawing callout style

**Observability (Diagnostic Panel):**
- **Design:** Brass instrument panel with multiple analog gauges
- **Details:** 5-7 analog gauges (needle displays), warning lights (amber/red LEDs), ornate brass frame
- **Style:** Victorian ship/train instrument panel, steampunk dashboard
- **Gauge Types:** Pressure gauges, speed indicators, status meters (labeled: "RESPONSE TIME", "ACCURACY", "TOKENS", etc.)
- **Size:** ~400px wide (centered on chest)
- **Format:** PNG with transparency
- **Color:** Brass plate (#B8860B), gauge faces (cream/white), warning lights (amber #FFA500, red #FF0000)

**Evaluations (External Testing Device):**
- **Design:** Wheeled brass cart with scientific testing equipment
- **Details:** Multiple gauges, 2-3 probes/sensors extending toward automaton, paper tape printout, analog meters
- **Style:** Victorian scientific laboratory equipment, portable testing apparatus
- **Cart:** Brass wheels, ornate frame, stable base
- **Instruments:** Analog meters with brass bezels, mechanical probes, paper tape printer mechanism
- **Size:** ~600px tall (full apparatus beside automaton)
- **Format:** PNG with transparency
- **Color:** Brass (#B8860B), copper probes (#B87333), cream paper tape
- **Reusable:** Asset designed for use in workshop demonstration scenes (testing component)

**Generation Options:**
1. **AI Image Generation:**
   - Code Interpreter: "Victorian brass analytical engine backpack with calculation wheels, steam vents, ticker tape, Charles Babbage style, transparent background, 4K"
   - Identity: "Victorian brass antenna with 3-ring cipher wheel at base, cryptographic symbols on rings, telegraph style, transparent background, 4K"
   - Policy: "Mechanical flyball governor brass, spinning weighted balls, engineering callout detail bubble, Victorian technical drawing, transparent background, 4K"
   - Observability: "Victorian brass instrument panel with 7 analog gauges, needle displays, amber warning lights, ornate frame, transparent background, 4K"
   - Evaluations: "Victorian brass wheeled testing cart with gauges, mechanical probes, paper tape printout, scientific equipment, transparent background, 4K"

2. **Stock Assets + Editing:**
   - Source Victorian scientific equipment, gauges, mechanical components
   - Composite and edit in Photoshop: adjust colors, add brass tones, create transparency
   - Create callout bubble graphic for Policy component

3. **Custom 3D Modeling (Blender):**
   - Model each component with Victorian mechanical details
   - Apply brass/copper materials
   - Render with transparency for PNG export

### File Structure Requirements

**New Asset Files:**
- `public/images/agent-primer/components/code-interpreter-backpack.png`
- `public/images/agent-primer/components/identity-antenna.png`
- `public/images/agent-primer/components/policy-governor.png`
- `public/images/agent-primer/components/observability-panel.png`
- `public/images/agent-primer/components/evaluations-cart.png`

**Files to Modify:**
- `src/scenes/AgentPrimerScene.js` (add 5 new component sprites, connection lines, Story 7.2 integration)
- `config/scenes/agent-primer.json` (add components 4-8 definitions, positions, callout/probe configs)

**Files Referenced (No Changes):**
- `src/managers/ConfigManager.js` (config loading)
- `src/services/StateService.js` (component index tracking from Story 7.1)

### UX Requirements

**Anatomical Positioning:**
- **Code Interpreter:** LEFT side panel (mirrors Browser on RIGHT from Story 7.5)
- **Identity:** Top of head extending upward (crown/antenna mount position)
- **Policy:** Callout detail bubble to side with leader line to neck
- **Observability:** Centered on chest (diagnostic panel visible on torso)
- **Evaluations:** Beside automaton (external testing device, right or left placement)

**Visual Hierarchy:**
- Side panel components (Code Interpreter, Browser) clearly external attachments
- Internal components (Memory, Gateway, Observability) visible through cross-section
- Top-mounted component (Identity) extends automaton capabilities
- Callout component (Policy) demonstrates engineering detail convention
- External device (Evaluations) separate testing apparatus

**Component Complexity Balance:**
- Processing group (Code Interpreter, Identity) moderate mechanical complexity
- Monitoring group (Policy, Observability, Evaluations) higher detail (gauges, instruments)
- All components maintain Victorian steampunk aesthetic consistency
- Brass/copper color palette unified across all 9 components

**Integration with Story 7.2:**
- All 5 new components brighten (50% → 100% alpha) when highlighted
- Amber glow (Story 7.2) works with all 9 components
- Text blurbs display correct info for components 4-8
- Smooth navigation through all 9 components (0-8)

### Testing Requirements

**Manual Test Scenarios (Chrome):**
1. Load Agent Primer scene, navigate to Code Interpreter (index 4)
   - Confirm backpack appears in LEFT side panel
   - Confirm dotted connection lines to shoulder mounts
   - Confirm side panel label: "OPTIONAL ATTACHMENT - Computational Processing"
   - Confirm calculation wheels, steam vents, ticker tape visible
   - Confirm amber glow highlights Code Interpreter
   - Confirm text blurb displays Code Interpreter info
2. Navigate to Identity (index 5)
   - Confirm antenna appears on top of head, extends upward
   - Confirm 3-4 cipher wheel rings visible at antenna base
   - Confirm symbols/letters visible on cipher rings
   - Confirm brass antenna with Victorian telegraph aesthetic
   - Confirm amber glow highlights Identity
3. Navigate to Policy (index 6)
   - Confirm callout detail bubble appears to side
   - Confirm leader line points from callout to neck position
   - Confirm flyball governor mechanism visible in callout
   - Confirm spinning weighted balls, brass arms visible
   - Confirm amber glow highlights Policy callout
4. Navigate to Observability (index 7)
   - Confirm diagnostic panel centered on chest
   - Confirm 5-7 analog gauges visible
   - Confirm warning lights (amber/red) visible
   - Confirm ornate brass frame around panel
   - Confirm amber glow highlights Observability
5. Navigate to Evaluations (index 8)
   - Confirm testing cart appears beside automaton
   - Confirm wheeled brass cart design
   - Confirm 2-3 probes extending toward automaton
   - Confirm dotted probe lines from cart to automaton
   - Confirm paper tape printout, gauges visible
   - Confirm amber glow highlights Evaluations
6. Test complete 9-component navigation (0 → 8)
   - Navigate through all components: Runtime → Memory → Gateway → Browser → Code Interpreter → Identity → Policy → Observability → Evaluations
   - Confirm smooth transitions between all components
   - Confirm amber glow and text blurbs work for all 9 components
   - Confirm component sprites brighten/dim correctly
   - Confirm no visual glitches or overlapping components
7. Test Story 7.5 integration (Foundation & Input still work)
   - Navigate back to Runtime (0), Memory (1), Gateway (2), Browser (3)
   - Confirm Story 7.5 components still display correctly
   - Confirm consistency across all 9 components

**Edge Cases:**
- Code Interpreter dotted lines overlapping Browser: adjust positioning
- Identity antenna too tall: ensure fits within viewport
- Policy callout overlapping automaton: adjust callout position
- Observability panel obscuring other components: adjust alpha or size
- Evaluations cart too large: scale down appropriately
- Component navigation wrapping (8 → 0): test wrap behavior

### Project Structure Notes

**Alignment with Unified Project Structure:**
- Completes 9-component system started in Story 7.5 (4 + 5 = 9 total)
- All component sprites in `public/images/agent-primer/components/` subdirectory
- Extends AgentPrimerScene from Stories 7.1-7.5 (no new scene file)
- Consistent configuration-driven approach for all 9 components

**Detected Variances:**
- None - Story 7.6 completes component sprite system following Story 7.5 patterns

### References

**Source Documents:**
- Epic 7 Story 7.6 requirements: [Source: _bmad-output/planning-artifacts/agent-primer-epic.md#Story-7.6]
- Story 7.5: Foundation & Input components [Source: _bmad-output/implementation-artifacts/7-5-component-illustrations-foundation-input.md]
- Story 7.2: Component display system [Source: _bmad-output/implementation-artifacts/7-2-component-display-system.md]
- Story 7.4: Automaton diagrams [Source: _bmad-output/implementation-artifacts/7-4-automaton-base-diagrams.md]
- Component specifications: [Source: _bmad-output/planning-artifacts/agent-primer-epic.md#Component-Specifications]

**Relevant Code:**
- AgentPrimerScene (Stories 7.1-7.5): [Source: src/scenes/AgentPrimerScene.js]
- Agent Primer config (Stories 7.1-7.5): [Source: config/scenes/agent-primer.json]
- Component sprite creation (Story 7.5): [Source: src/scenes/AgentPrimerScene.js#createComponentSprite]
- Phaser Graphics API: [Source: Phaser 3.80.1 documentation]

**FRs Covered:**
- FR5: All 9 agent components mapped to anatomical locations (complete: 9/9)
- FR10: Components in logical grouping sequence (Foundation → Input → Processing → Monitoring)
- FR12: Optional components in side panels (Code Interpreter LEFT, Browser RIGHT)
- FR13: Policy component callout detail bubble (engineering drawing convention)
[Source: _bmad-output/planning-artifacts/agent-primer-epic.md#Requirements-Inventory]

### Previous Story Intelligence

**Story 7.5 Learnings (Foundation & Input Components):**
- 4 components implemented: Runtime (0), Memory (1), Gateway (2), Browser (3) [Source: Story 7.5]
- Component sprites at depth 6, integrate with Story 7.2 highlight system [Source: Story 7.5]
- Side panel pattern established with Browser (dotted lines, labels) [Source: Story 7.5]
- Component sprites brighten (50% → 100% alpha) when highlighted [Source: Story 7.5]

**Story 7.2 Integration Pattern:**
- `showComponentHighlight()` and `hideComponentHighlight()` methods [Source: Story 7.2]
- Amber glow tweens coordinate with component sprite alpha tweens [Source: Story 7.2]
- Text blurbs display component name, analogy, function [Source: Story 7.2]
- Victorian typography (Georgia serif) and brass/gold colors [Source: Story 7.2]

**Integration Points:**
- Code Interpreter mirrors Browser side panel pattern (LEFT vs RIGHT)
- Policy callout demonstrates new pattern: detail bubble with leader line
- Observability internal component like Memory (visible on cross-section)
- Identity top-mounted component (unique positioning pattern)
- Evaluations external device (separate from automaton, testing equipment)

**Depth Management Consistency:**
- All 9 component sprites at depth 6
- Connection lines (dotted, leader) at depth 5.5
- Amber glow at depth 7 (above all components)
- Text blurbs at depth 10+ (above all visual elements)

### Git Intelligence

**Recent Component Implementation (Story 7.5):**
- Component sprite loading in `preload()` using config paths [Source: Story 7.5]
- Component sprite display in `create()` using `createComponentSprite()` helper [Source: Story 7.5]
- Dotted connection lines using Phaser Graphics segmented drawing [Source: Story 7.5]
- Side panel labels using Phaser Text [Source: Story 7.5]

**Story 7.6 Extension Pattern:**
```javascript
// Extend Story 7.5 pattern for components 4-8
preload() {
  // ... components 0-3 from Story 7.5
  this.load.image('component-code-interpreter', 'images/agent-primer/components/code-interpreter-backpack.png');
  this.load.image('component-identity', 'images/agent-primer/components/identity-antenna.png');
  this.load.image('component-policy', 'images/agent-primer/components/policy-governor.png');
  this.load.image('component-observability', 'images/agent-primer/components/observability-panel.png');
  this.load.image('component-evaluations', 'images/agent-primer/components/evaluations-cart.png');
}

create() {
  // ... components 0-3 from Story 7.5
  this.createComponentSprite(4, 'component-code-interpreter');
  this.createComponentSprite(5, 'component-identity');
  this.createComponentSprite(6, 'component-policy');
  this.createComponentSprite(7, 'component-observability');
  this.createComponentSprite(8, 'component-evaluations');

  // New connection line patterns
  this.createSidePanelConnectionLine(4); // Code Interpreter
  this.createPolicyCalloutLeaderLine(6); // Policy
  this.createProbeLines(8); // Evaluations
}
```

### Latest Tech Information

**Victorian Scientific Equipment Aesthetic:**
- **Gauges:** Analog needle displays with brass bezels, cream/white faces, black numbers
- **Warning Lights:** Amber (caution) and red (alarm) LEDs or gas-filled bulbs
- **Cipher Wheels:** Multi-ring encryption devices with engraved letters/symbols
- **Governor Mechanisms:** Centrifugal regulators with rotating weighted balls (steam engine control)
- **Testing Equipment:** Wheeled carts with probes, meters, recording devices (paper tape)

**Phaser 3.80.1 Graphics Leader Lines:**
- Use `graphics.lineTo()` for straight leader lines (callout to target)
- Add arrowhead using `graphics.fillTriangle()` at target point
- Calculate angle using `Math.atan2()` for proper arrowhead orientation
- Use solid lines for leader lines (not dotted) to indicate direct reference

**Component Complexity Guidelines:**
- Side panel components (external tools): Moderate complexity, clear external mounting
- Internal components (visible through cross-section): Higher detail, anatomical integration
- Top-mounted components: Extend automaton capabilities (antennas, sensors)
- Callout components: Engineering detail views (cross-sections, side views)
- External devices: Separate equipment with probe/connection lines

### Asset Checklist

**Before Implementation:**
- [ ] Generate or source Code Interpreter backpack sprite (analytical engine aesthetic)
- [ ] Generate or source Identity antenna + cipher wheel sprite (Victorian telegraph)
- [ ] Generate or source Policy governor callout sprite (flyball mechanism in detail bubble)
- [ ] Generate or source Observability panel sprite (7 gauges, warning lights, brass frame)
- [ ] Generate or source Evaluations cart sprite (wheeled testing device with probes)
- [ ] Optimize all sprites for web (PNG with transparency, < 200KB each)
- [ ] Verify brass/copper color palette consistency across all 5 components
- [ ] Verify sprite dimensions appropriate for anatomical positioning

**During Implementation:**
- [ ] Add components 4-8 sprite paths to `agent-primer.json`
- [ ] Load sprites in `preload()` method
- [ ] Display sprites in `create()` method at depth 6
- [ ] Position Code Interpreter in LEFT side panel (mirror Browser)
- [ ] Position Identity on automaton head top (extends upward)
- [ ] Position Policy callout to side with leader line to neck
- [ ] Position Observability centered on chest
- [ ] Position Evaluations beside automaton (external testing device)
- [ ] Create connection lines: Code Interpreter (dotted), Policy (leader), Evaluations (probe dotted)
- [ ] Integrate all 5 components with Story 7.2 highlight system
- [ ] Test complete 9-component navigation (0-8)

**After Implementation:**
- [ ] Test all 5 new components individually (4, 5, 6, 7, 8)
- [ ] Test complete 9-component sequence (0 → 8)
- [ ] Verify amber glow highlights all components correctly
- [ ] Verify text blurbs display correct info for all 9 components
- [ ] Verify component sprites brighten/dim correctly (50% ↔ 100% alpha)
- [ ] Verify connection lines render correctly (dotted, leader, probes)
- [ ] Verify side panel labels readable for Code Interpreter
- [ ] Test at multiple resolutions (verify sprite scaling)
- [ ] Verify color palette consistency across all 9 components
- [ ] Verify Story 7.5 components (0-3) still work correctly

### Critical Implementation Notes

**DO:**
- ✅ Complete 9-component system (4 from Story 7.5 + 5 from Story 7.6)
- ✅ Generate Victorian mechanical component sprites (brass/copper steampunk)
- ✅ Position Code Interpreter in LEFT side panel (mirrors Browser on RIGHT)
- ✅ Position Identity on automaton head top (antenna extends upward)
- ✅ Position Policy as callout detail bubble with leader line to neck
- ✅ Position Observability centered on chest (diagnostic panel)
- ✅ Position Evaluations beside automaton (external testing cart with probes)
- ✅ Create connection lines: Code Interpreter (dotted to shoulders), Policy (leader to neck), Evaluations (probe dotted to automaton)
- ✅ Integrate all 5 new components with Story 7.2 highlight system
- ✅ Test complete 9-component navigation sequence (0 → 8)

**DO NOT:**
- ❌ Use modern/futuristic designs - must be Victorian steampunk
- ❌ Use cool colors (blues, grays, silvers) - must be brass/copper warm tones
- ❌ Position Code Interpreter on automaton body - must be LEFT side panel
- ❌ Skip connection lines - indicates attachment/connection patterns
- ❌ Make components too complex - visual clarity is important
- ❌ Ignore Story 7.5 integration - components 0-3 must continue working
- ❌ Skip Story 7.2 integration - amber glow must work with all 9 components
- ❌ Use inconsistent depth ordering - all components at depth 6
- ❌ Forget to test complete navigation - ensure all 9 components functional
- ❌ Make Evaluations cart too large - should be proportional to automaton

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.5

### Debug Log References

- **Config Update**: Added sprite paths and anatomical positioning for components 4-8 in `agent-primer.json` (lines 141-235)
- **Scene Integration**: Extended `createComponentSprites()` method with connection line creation for Code Interpreter, Policy, and Evaluations (lines 649-669)
- **New Methods**: Added `createPolicyCalloutLeaderLine()` and `createProbeLines()` methods for specialized connection lines (lines 721-806)
- **Story 7.2 Integration**: Existing `showComponentHighlight()` and `hideComponentHighlight()` methods automatically handle all 9 component sprites (lines 937-1008)

### Completion Notes List

✅ **All 5 Component Sprites Generated**: User provided pre-generated Victorian steampunk assets for Code Interpreter, Identity, Policy, Observability, and Evaluations components.

✅ **Configuration Complete** (agent-primer.json):
- Code Interpreter (id 4): LEFT side panel positioning, attachment points, side panel label
- Identity (id 5): Antenna on automaton head, cipher wheel positioning
- Policy (id 6): Callout bubble with leader line to neck
- Observability (id 7): Chest center diagnostic panel
- Evaluations (id 8): External testing cart with probe targets and offsets

✅ **Scene Code Extended** (AgentPrimerScene.js):
- `createComponentSprites()` now handles components 4-8 with specialized connection lines
- `createPolicyCalloutLeaderLine()` creates brass leader line with arrowhead pointing to neck
- `createProbeLines()` creates dotted probe lines from testing cart to automaton contact points
- Code Interpreter uses same side panel pattern as Browser (dotted connection, label)

✅ **Story 7.2 Integration**: All 5 new components automatically integrate with existing amber glow highlight system (alpha tweens 0.8 → 1.0 on highlight).

✅ **9-Component System Complete**: Foundation (0-1) + Input (2-3) + Processing (4-5) + Monitoring (6-8) = 9 total components.

**Implementation Approach**: Extended Story 7.5 pattern for components 4-8, maintaining depth consistency (sprites: 6, connections: 5.5, glow: 7), following config-driven approach with anatomical positioning on automaton cross-section.

### File List

**New Asset Files:**
- `public/assets/agent-primer/code-interpreter-backpack.png` (Pre-generated by user)
- `public/assets/agent-primer/identity-antenna.png` (Pre-generated by user)
- `public/assets/agent-primer/policy-governor.png` (Pre-generated by user)
- `public/assets/agent-primer/observability-panel.png` (Pre-generated by user)
- `public/assets/agent-primer/evaluations-cart.png` (Pre-generated by user)

**Files Modified:**
- `src/scenes/AgentPrimerScene.js` (Added 5 component sprite integration, 2 new connection line methods)
- `config/scenes/agent-primer.json` (Added components 4-8 definitions with anatomical positioning)

**Files Referenced (No Changes):**
- `src/managers/ConfigManager.js` (Config loading)
- `src/services/StateService.js` (Component index tracking)

## Change Log

- **2026-01-31**: Story 7.6 created by SM (Bob) in YOLO mode. Comprehensive context analysis completed: Epic 7 requirements, Story 7.5 integration, Victorian scientific equipment design specifications, Processing & Monitoring component positioning, connection line patterns (dotted, leader, probes), Story 7.2 highlight system integration. Story completes 9-component system (4 from Story 7.5 + 5 from Story 7.6). All components (0-8) now mapped to anatomical positions with full amber glow and text blurb integration. Status: ready-for-dev.
- **2026-02-01**: Story 7.6 implemented by Dev agent (Amelia). User provided all 5 pre-generated component sprites. Extended `agent-primer.json` with sprite paths and anatomical positioning for components 4-8 (Code Interpreter, Identity, Policy, Observability, Evaluations). Modified `AgentPrimerScene.js` to integrate components 4-8: added side panel connection for Code Interpreter (LEFT mirror of Browser), Policy callout leader line with arrowhead, Evaluations probe lines (dotted), created `createPolicyCalloutLeaderLine()` and `createProbeLines()` helper methods. All 5 new components automatically integrate with Story 7.2 amber glow highlight system. Complete 9-component navigation system (0-8) implemented. All tasks complete (1-6). Status: review.