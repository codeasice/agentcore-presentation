# Project Overview

## Project Information

**Name**: AgentCore Presentation
**Type**: Web Application (Phaser Game)
**Description**: Interactive steampunk-themed presentation for AgentCore conference talks
**Version**: 1.0.0
**Author**: Cody Lambert
**License**: MIT

## Executive Summary

AgentCore Presentation is a client-side web application built with Phaser 3, designed as an interactive presentation tool for conference talks. The application uses a scene-based architecture where presentation content is organized into discrete, configurable scenes.

**Key Characteristics**:
- Client-side only (no backend)
- Scene-based architecture
- Configuration-driven design
- Steampunk/Victorian theme
- Interactive presentation format

## Technology Stack Summary

| Category | Technology |
|---------|-----------|
| **Language** | JavaScript (ES6+) |
| **Game Engine** | Phaser 3.80.1 |
| **Build Tool** | Vite 5.0.0 |
| **Module System** | ES6 Modules |
| **Rendering** | Canvas (via Phaser) |

## Architecture Type

**Scene-Based Game Architecture**

- Component-based scene classes
- Manager pattern for orchestration
- Configuration-driven behavior
- Layered inheritance hierarchy

## Repository Structure

**Type**: Monolith (single cohesive codebase)

**Parts**: 1 part (main)

**Structure**:
- `src/` - Source code (scenes, managers, entry point)
- `config/scenes/` - Scene configuration JSON files
- `public/assets/` - Static assets (images, audio)
- `dist/` - Build output (generated)

## Quick Reference

### Entry Points
- **Main**: `index.html` → `src/main.js`
- **Smoke Test**: `smoke-test.html` → `src/smoke-test-main.js`

### Key Files
- `src/main.js` - Application entry point
- `src/scenes/BaseScene.js` - Base scene class
- `src/managers/SceneManager.js` - Scene management
- `src/managers/ConfigManager.js` - Configuration loading
- `vite.config.js` - Build configuration

### Scene Count
- **Total Scenes**: 14
- **Base Classes**: 3 (BaseScene, OpeningScene, ConfigurableScene)
- **Content Scenes**: 9
- **Utility Scenes**: 2 (StartScene, SmokeTestScene)

## Links to Detailed Documentation

### Core Documentation
- [Architecture](./architecture.md) - Complete system architecture
- [Source Tree Analysis](./source-tree-analysis.md) - Directory structure
- [Development Guide](./development-guide-main.md) - Development setup and workflow
- [Deployment Guide](./deployment-guide.md) - Deployment instructions

### Component Documentation
- [UI Component Inventory](./ui-component-inventory-main.md) - Scene and component catalog
- [API Contracts](./api-contracts-main.md) - API documentation (client-side only)
- [Data Models](./data-models-main.md) - Data structure documentation

### Existing Documentation
- [README.md](../README.md) - Project README with getting started guide

## Getting Started

### Prerequisites
- Node.js v16 or higher
- npm (comes with Node.js)

### Installation
```bash
npm install
```

### Development
```bash
npm run dev
```

Opens browser at `http://localhost:3000`

### Build
```bash
npm run build
```

Creates `dist/` directory with production build

## Project Status

**Status**: Active Development
**Last Updated**: 2026-01-11

**Current Features**:
- ✅ Scene-based presentation system
- ✅ JSON configuration for scenes
- ✅ Steampunk-themed intro scene
- ✅ Navigation menu
- ✅ Audio system
- ✅ Scene transitions

**Future Enhancements** (from analysis docs):
- AgentCore API integration
- Voice input/output
- Additional scenes
- Enhanced animations

## Related Analysis Documents

Located in `_bmad-output/analysis/`:
- Scene system design
- Intro scene design
- Technical research
- Presentation planning documents
