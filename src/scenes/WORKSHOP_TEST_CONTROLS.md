# WorkshopScene Test Controls

## Quick Reference

### Keyboard Shortcuts

| Key | Action |
|-----|--------|
| **T** | Show Teaching Moment (Runtime example) |
| **G** | Toggle Status Gauges visibility |
| **1** | Activate Runtime component |
| **2** | Activate Identity component |
| **3** | Activate Gateway component |
| **4** | Activate Guardrails component |
| **0** | Deactivate all components |

### Voice/Typed Commands

Try these commands in the CommandInput:

- **"runtime"** - Shows Runtime teaching moment and activates Runtime gauge
- **"identity"** - Shows Identity teaching moment and activates Identity gauge
- **"gateway"** - Shows Gateway teaching moment and activates Gateway gauge
- **"guardrails"** or **"guard rail"** - Shows Guardrails teaching moment and activates Guardrails gauge
- **"show gauge"** - Toggles status gauges visibility
- **"hide gauge"** - Toggles status gauges visibility

## Component Testing

### Status Gauges
- **Location**: Top right, stacked vertically
- **Default State**: Visible, inactive (0%)
- **Activation**: Press 1-4 keys or use voice commands
- **Toggle**: Press G to show/hide all gauges

### Teaching Moments
- **Trigger**: Press T, or use voice commands with component names
- **Auto-dismiss**: 10 seconds (configurable)
- **Content**: Shows component explanation with code snippets

### Command Display
- **Location**: Top left
- **Shows**: Current command and status (received, processing, executed, error)

### Processing Indicator
- **Location**: Top right (above gauges)
- **Shows**: Rotating animation during command processing

## Testing Workflow

1. **Start**: Navigate to WorkshopScene
2. **Welcome**: Teaching moment appears after 1 second
3. **Test Commands**: Type or speak commands like "runtime", "identity", etc.
4. **Test Gauges**: Press 1-4 to activate components, 0 to deactivate
5. **Test Teaching Moments**: Press T to show teaching moment
6. **Toggle Gauges**: Press G to show/hide status gauges

## Console Logging

All test actions are logged to the browser console with:
- Component activation/deactivation
- Gauge visibility changes
- Command processing

Check the console for detailed feedback on component interactions.
