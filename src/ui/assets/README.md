# Overlay UI Assets

This directory contains AI-generated images for overlay UI components.

## Quick Start

1. **Generate Images**: Use AI image generators (DALL-E, Midjourney, etc.) with prompts from `IMAGE_REQUIREMENTS.md`
2. **Process Images**: Optimize and create @2x versions for retina displays
3. **Place Images**: Put images in `public/assets/ui/` directory
4. **Test**: Components will automatically detect and use images

## Image Configuration

Components use `image-config.js` to automatically load images:
- Retina detection (uses @2x versions on high-DPI displays)
- Graceful fallback (components work without images)
- Centralized configuration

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

Components automatically use images when available:
- **CommandDisplay**: Uses `hardware-panel-standard.png` (600x400px, 3:2 ratio)
- **CommandInput**: Uses `hardware-panel-standard.png` (600x400px, 3:2 ratio)
- **TeachingMoment**: Uses `hardware-panel-large.png` (600x400px, 3:2 ratio, scaled larger)
- **ProcessingIndicator**: Uses `hardware-panel-small.png` (600x400px, 3:2 ratio, scaled to 120x80px or 180x120px)
- **CodeSnippet**: Uses `crt-monitor-standard.png` or `crt-monitor-small.png` (800x600px, 4:3 ratio)
- **StatusGauge**: Uses component-specific gauge images (200x200px, 1:1 ratio)

## Testing

Components work without images (CSS fallback), but images enhance the aesthetic:
- Test with images: Full steampunk hardware interface aesthetic
- Test without images: CSS colors and styling still work

## Next Steps

1. Generate images using AI image generator
2. Optimize images (compress, resize)
3. Place in `public/assets/ui/` directory
4. Test components in browser
5. Verify images look good at projector resolution
