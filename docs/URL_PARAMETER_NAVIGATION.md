# URL Parameter Navigation

## Quick Scene Navigation for Testing

You can navigate directly to any scene by adding a `?scene=` parameter to the URL.

You can also access the Scene Picker page with `?page=scenepicker` (legacy `?page=navigator` also works).

### Usage

**Direct scene navigation:**
```
http://localhost:3000/?scene=vision
http://localhost:3000/?scene=WorkshopScene
http://localhost:3000/?scene=agent-primer
```

**Scene Picker page:**
```
http://localhost:3000/?page=scenepicker
```

### Scene Picker Page

The Scene Picker is a development/testing utility that provides:
- List of all scenes with click-to-navigate
- Current scene highlighting
- Scene count and position
- Quick access via settings menu in any scene

**Access methods:**
1. URL: `?page=scenepicker`
2. Settings menu: Click settings icon → Click "OPEN" next to Scene Picker
3. Direct scene: `?scene=ScenePicker`

### Available Scenes

Use these exact scene keys (case-sensitive):

- `OpeningScene` - Opening scene with balloon
- `AboutScene` - About Me / Tonight's Promise
- `AgentPrimerScene` - Educational workshop with automaton diagrams
- `vision` - Utopian/dystopian vision scene with viewfinder
- `OpenerScene` - (if configured)
- `ProblemScene` - Problem statement scene
- `AgentCoreOverviewScene` - AgentCore overview
- `WorkshopScene` - Interactive workshop with voice/text commands
- `WorldScene` - (if configured)
- `ConclusionScene` - Closing scene

### Examples

**Test the vision scene directly:**
```
http://localhost:3000/?scene=vision
```

**Jump to workshop for command testing:**
```
http://localhost:3000/?scene=WorkshopScene
```

**Go to agent primer educational content:**
```
http://localhost:3000/?scene=AgentPrimerScene
```

### Error Handling

If you specify an invalid scene name, StartScene will display:
- An error message showing the invalid scene name
- A list of all valid scene names

### Implementation Details

- URL parameter is checked in `StartScene.create()`
- Uses `SceneManager.goToScene()` for navigation
- Small 500ms delay ensures SceneManager is initialized
- Invalid scenes show error message instead of crashing
- Start button is hidden when navigating directly to a scene

### For E2E Testing

This feature is particularly useful for:
- Testing specific scenes in isolation
- Skipping long intro sequences during development
- Debugging scene-specific issues
- Running focused E2E tests on individual scenes

### Note

Scene keys are case-sensitive and must match exactly as defined in `SceneManager.sceneOrder`.
