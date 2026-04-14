# UX Design Integration

### UX Design Context

**UX Design Specification:** The complete UX design specification is available at `_bmad-output/planning-artifacts/ux-design-specification.md`, completed on 2026-01-12. This section integrates UX design decisions into the architectural context.

**Key UX Design Decisions:**

1. **Steampunk Hardware Interface Aesthetic**: All overlay UI components styled as brass/copper hardware panels with AI-generated background images
2. **Minimal/CSS-only Design System**: Custom CSS components with design tokens (colors, typography, spacing)
3. **7 Custom Overlay Components**: OverlayManager, CommandDisplay, CommandInput, ProcessingIndicator, TeachingMoment, CodeSnippet, StatusGauge
4. **Desktop-First Responsive Strategy**: Optimized for projector/large screen presentation (1920x1080, 4K)
5. **WCAG AA Accessibility**: Level AA compliance with AAA-level color contrast for projector viewing
6. **Command-Response-Demonstration Loop**: Core interaction pattern defining the user experience

### UX-Driven Architectural Decisions

**Overlay UI System Architecture (Updated with UX Context):**

**Component Architecture:**
- **OverlayManager**: Foundation component managing positioning, z-index, and lifecycle of all overlay UI components
- **CommandDisplay**: Displays AgentCore commands with status (received, processing, executed, error)
- **CommandInput**: Voice/typed command input with seamless switching between methods
- **ProcessingIndicator**: Rotating circular indicator (Direction 3 style) appearing automatically when processing >2 seconds
- **TeachingMoment**: Modal-style overlays with explanatory content and code snippets on CRT backgrounds
- **CodeSnippet**: Code display components with AI-generated CRT monitor backgrounds
- **StatusGauge**: Gauge-style indicators for component status (Runtime, Identity, Gateway, Guardrails) overlaid on AI-generated gauge images

**Visual Design Integration:**
- **Design Tokens**: Color palette (Brass #B8860B, Gold #FFD700, Copper #B87333), typography system (Victorian-inspired fonts, 16-18px body, 24-32px headings), spacing system (8px base unit)
- **AI-Generated Images**: Background images for hardware panels, CRT monitors, and gauges (applied via CSS background-image)
- **Steampunk Aesthetic**: All components follow hardware interface styling with riveted borders, mechanical details, Victorian elegance

**Responsive Design Architecture:**
- **Desktop-First Approach**: Primary optimization for projector displays (1920x1080, 4K)
- **Phaser Canvas Scaling**: Maintains 16:9 aspect ratio at all screen sizes using Phaser's responsive scaling
- **Overlay UI Scaling**: Components scale proportionally with viewport, positioned flexibly over game canvas
- **Breakpoints**: Desktop (1024px+), Large Desktop/Projector (1920px+), Tablet (768px-1023px), Mobile (320px-767px)

**Accessibility Architecture:**
- **Semantic HTML**: All overlay components use semantic HTML5 elements with proper ARIA roles
- **Keyboard Navigation**: Full keyboard access (Tab, Enter, Space, ESC) with focus management
- **Screen Reader Support**: ARIA labels, live regions for dynamic content, proper announcements
- **Focus Management**: Focus traps in modals, focus return on close, clear focus indicators (gold outline, 2px)
- **Touch Targets**: All interactive elements minimum 44x44px for WCAG AA compliance

**Performance Architecture (UX-Driven):**
- **Processing Indicator Timing**: Appears automatically when processing >2 seconds (NFR1 compliance)
- **Pre-computed Response Fallback**: Triggers if processing exceeds threshold (maintains UX flow)
- **Smooth Animations**: 300ms fade-in for modals, 2s rotation cycle for processing indicators
- **Image Optimization**: AI-generated backgrounds optimized for web (compression, lazy loading)

### UX Component Implementation Strategy

**Phase 1 - Core Components (MVP - Weeks 5-6):**
1. **OverlayManager** - Foundation for all overlay UI (must be built first)
2. **CommandDisplay** - Critical for command-response-demo loop
3. **CommandInput** - Core interaction functionality
4. **ProcessingIndicator** - Feedback during processing delays

**Phase 2 - Supporting Components (Weeks 5-6):**
5. **TeachingMoment** - Enhances audience learning journey
6. **CodeSnippet** - Supports teaching moments and code display

**Phase 3 - Enhancement Components (Weeks 7-8):**
7. **StatusGauge** - Visual polish and component state feedback

**Component Dependencies:**
- OverlayManager → All other components (foundation)
- ProcessingIndicator → CommandDisplay (shows during processing)
- TeachingMoment → CodeSnippet (code snippets within teaching moments)
- StatusGauge → Independent (can be added later)

### UX Pattern Integration

**Consistency Patterns:**
- **Button Hierarchy**: Primary (brass hardware panels), Secondary (copper panels), Tertiary (minimal styling)
- **Feedback Patterns**: Success (gold), Error (dark red with brass styling), Processing (rotating circle), Info (copper light)
- **Modal Patterns**: Centered overlays with backdrop, focus traps, ESC to close, smooth animations
- **Loading States**: Rotating circular indicators with "Processing" labels, automatic appearance/disappearance

**Integration with Phaser Game World:**
- **Z-Index Management**: Overlay UI appears above Phaser canvas (managed by OverlayManager)
- **Event Coordination**: Phaser events trigger overlay UI updates (component activations, demonstrations)
- **Visual Separation**: Clear visual distinction between game canvas and overlay UI
- **Non-Interference**: Overlay UI positioned to not obscure game world visuals

### UX-Driven Technical Requirements

**CSS Architecture:**
- **Custom CSS Components**: Each component is a self-contained CSS class + JavaScript module
- **Design Token Variables**: CSS custom properties for colors, typography, spacing
- **Background Images**: AI-generated images applied via CSS background-image
- **Hardware Panel Styling**: Consistent styling patterns across all components

**JavaScript Architecture:**
- **Component Modules**: Vanilla JavaScript modules (no framework dependencies)
- **Event-Driven Communication**: Phaser events coordinate component updates
- **State Management**: StateService manages component state
- **Lifecycle Management**: OverlayManager handles component create, update, destroy

**Accessibility Implementation:**
- **ARIA Implementation**: Proper ARIA labels, roles, live regions
- **Keyboard Handlers**: Event listeners for keyboard navigation
- **Focus Management**: Focus trap logic for modals, focus return handlers
- **Screen Reader Support**: ARIA announcements for dynamic content

### UX-Architecture Alignment

**Design System → Architecture:**
- Minimal/CSS-only approach aligns with vanilla JavaScript architecture (no framework dependencies)
- Custom components align with modular component architecture
- Design tokens align with CSS custom properties implementation

**Component Strategy → Architecture:**
- 7 custom components align with Overlay UI System architecture
- Component dependencies align with implementation sequence
- Phase-based implementation aligns with development roadmap

**Responsive Strategy → Architecture:**
- Desktop-first approach aligns with Chrome-focused, projector presentation context
- Phaser canvas scaling aligns with Phaser 3.80.1 responsive features
- Overlay UI scaling aligns with flexible positioning architecture

**Accessibility Strategy → Architecture:**
- WCAG AA compliance aligns with semantic HTML and ARIA implementation
- Keyboard navigation aligns with event-driven architecture
- Screen reader support aligns with ARIA live regions and announcements

This UX design integration ensures that architectural decisions support the user experience goals, visual design requirements, and accessibility standards defined in the UX specification.
