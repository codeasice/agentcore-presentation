# AI-Generated Image Requirements

This document specifies the AI-generated images needed for the overlay UI components with steampunk hardware interface aesthetic.

## Image Specifications

### General Requirements
- **Format**: PNG with transparency support
- **Resolution**: 2x resolution for retina displays (e.g., 800x600 base = 1600x1200 @2x)
- **Style**: Steampunk hardware interface aesthetic
- **Color Palette**: Brass (#B8860B), Copper (#B87333), Gold (#FFD700), Dark backgrounds
- **Quality**: High quality, suitable for projector/large screen display

## Required Images

### 1. Hardware Panel Backgrounds

**Purpose**: Background images for UI components (CommandDisplay, CommandInput, TeachingMoment, etc.)

**Specifications**:
- **Size**: 600x400px base (1200x800px @2x)
- **Style**: Brass/copper hardware panel with:
  - Riveted edges
  - Mechanical details
  - Subtle gear/steam motifs
  - Victorian-era hardware styling
  - Panel depth and shadows
- **Variants Needed**:
  - Standard panel (for most components: CommandDisplay, CommandInput)
  - Large panel (for TeachingMoment modals - larger scale)
  - Small panel (for ProcessingIndicator - smaller scale, same 3:2 aspect ratio)

**Note**: All three variants use the same 600x400px (3:2) image size. They differ only in how they're scaled in CSS:
- Standard: Used at natural size or slightly scaled
- Large: Scaled up for larger modals
- Small: Scaled down for compact indicators (but maintains 3:2 aspect ratio)

**AI Prompt Examples**:
```
"Steampunk brass hardware control panel, Victorian era, riveted edges, mechanical details, subtle gear patterns, dark workshop background, high detail, professional illustration style"
```

**File Naming**:
- `hardware-panel-standard.png`
- `hardware-panel-large.png`
- `hardware-panel-small.png`

### 2. CRT Monitor Backgrounds

**Purpose**: Background images for CodeSnippet components

**Specifications**:
- **Size**: 800x600px base (1600x1200px @2x)
- **Style**: Retro CRT monitor with:
  - Dark screen area (for code display)
  - Brass/copper frame
  - Hardware details (buttons, dials)
  - Authentic retro-tech aesthetic
  - Screen bezel and frame
- **Variants Needed**:
  - Standard CRT (for full code snippets)
  - Small CRT (for inline code)

**AI Prompt Examples**:
```
"Flat rectangular CRT monitor frame, straight-on front view, no perspective, brass and copper border frame, dark screen area in center, minimal frame details, simple clean design, Victorian era steampunk aesthetic, transparent background, texture only, professional illustration, 4K resolution, PNG format with transparency"
```

**Key Requirements**:
- **Flat, straight-on view** - No perspective, no angles
- **Simple frame** - Just the border/frame, minimal details
- **Dark screen area** - Empty dark area in center for code text
- **Transparent background** - No background scene
- **Clean design** - Not busy with buttons/dials, just the frame

**File Naming**:
- `crt-monitor-standard.png`
- `crt-monitor-small.png`

### 3. Gauge/Dial Backgrounds

**Purpose**: Background images for StatusGauge components

**Specifications**:
- **Size**: 200x200px base (400x400px @2x) for circular gauges
- **Style**: Steampunk gauge/dial with:
  - Circular dial face
  - Brass/copper frame
  - Gauge markings/numbers
  - Mechanical details
  - Needle pivot point visible
  - Physical, realistic hardware appearance
- **Variants Needed**:
  - Circular gauge (for Runtime, Identity, Gateway, Guardrails)
  - Linear gauge background (optional, for linear variant)

**AI Prompt Examples**:
```
"Flat circular gauge dial face, straight-on front view, no perspective, brass circular frame, simple gauge markings around edge, center pivot point visible, minimal details, clean simple design, Victorian era steampunk aesthetic, transparent background, texture only no needle, professional illustration, 4K resolution, PNG format with transparency"
```

**Key Requirements**:
- **Flat, straight-on view** - No perspective, no angles
- **Simple dial face** - Just the circular frame and markings
- **No needle** - Just the dial background, needle is added by component
- **Transparent background** - No background scene
- **Minimal markings** - Simple gauge markings, not cluttered

**File Naming**:
- `gauge-circular-runtime.png`
- `gauge-circular-identity.png`
- `gauge-circular-gateway.png`
- `gauge-circular-guardrails.png`
- `gauge-linear.png` (optional)

## Image Generation Guide

### Using AI Image Generators

**Recommended Tools**:
- DALL-E 3 (via ChatGPT Plus or API)
- Midjourney
- Stable Diffusion
- Adobe Firefly

**Prompt Template** (Updated for flat, simple textures):
```
Flat [object type], straight-on front view, no perspective or angle, clean simple design,
[Specific details], minimal details, Victorian era steampunk aesthetic, transparent background,
texture only, professional illustration, 4K resolution, PNG format with transparency
```

**Critical Requirements for All Images**:
- ✅ **Flat, straight-on view** - No perspective, no 3D angles, no depth
- ✅ **Simple, clean design** - Just texture/panel, not busy with controls
- ✅ **Transparent background** - No background scenes or environments
- ✅ **Minimal details** - Subtle texture only, no functional elements
- ✅ **Consistent style** - All images should match in style and angle

**Example Prompts**:

1. **Hardware Panel**:
```
Flat rectangular brass metal panel texture, straight-on front view, no perspective or angle,
clean simple surface, subtle riveted edges, minimal details, Victorian era steampunk aesthetic,
brass and copper tones, transparent background, texture only no functional elements,
professional illustration, 4K resolution, PNG format with transparency
```

2. **CRT Monitor**:
```
Flat rectangular CRT monitor frame, straight-on front view, no perspective, brass and copper
border frame, dark screen area in center, minimal frame details, simple clean design,
Victorian era steampunk aesthetic, transparent background, texture only, professional
illustration, 4K resolution, PNG format with transparency
```

3. **Gauge/Dial**:
```
Flat circular gauge dial face, straight-on front view, no perspective, brass circular frame,
simple gauge markings around edge, center pivot point visible, minimal details, clean simple
design, Victorian era steampunk aesthetic, transparent background, texture only no needle,
professional illustration, 4K resolution, PNG format with transparency
```

### Image Processing

After generation:
1. **Resize**: Create @2x versions for retina displays
2. **Optimize**: Compress PNG files (use tools like TinyPNG, ImageOptim)
3. **Test**: Verify images look good at projector resolution
4. **Naming**: Use consistent naming convention

## File Structure

```
public/assets/ui/
├── hardware-panel-standard.png
├── hardware-panel-standard@2x.png
├── hardware-panel-large.png
├── hardware-panel-large@2x.png
├── hardware-panel-small.png
├── hardware-panel-small@2x.png
├── crt-monitor-standard.png
├── crt-monitor-standard@2x.png
├── crt-monitor-small.png
├── crt-monitor-small@2x.png
├── gauge-circular-runtime.png
├── gauge-circular-runtime@2x.png
├── gauge-circular-identity.png
├── gauge-circular-identity@2x.png
├── gauge-circular-gateway.png
├── gauge-circular-gateway@2x.png
├── gauge-circular-guardrails.png
└── gauge-circular-guardrails@2x.png
```

## Component Integration

Components are designed to handle missing images gracefully:
- If image not found, components use CSS fallback colors
- Images are optional - components work without them
- Images enhance the aesthetic but aren't required for functionality

## Testing Checklist

- [ ] All images generated and optimized
- [ ] Images display correctly in components
- [ ] @2x versions work on retina displays
- [ ] Images look good at projector resolution (1920x1080, 4K)
- [ ] Images maintain steampunk aesthetic consistency
- [ ] File sizes are reasonable (<500KB per image)
- [ ] Components handle missing images gracefully

## Next Steps

1. Generate images using AI image generator
2. Process and optimize images
3. Place images in `public/assets/ui/` directory
4. Update component configurations to use images
5. Test components with images in browser
