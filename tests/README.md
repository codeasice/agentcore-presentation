# Tests

This project uses **Playwright** for end-to-end (E2E) testing.

## Running E2E tests

```bash
# Run all E2E tests
npm run test:e2e

# Run only [P0] tests
npm run test:e2e:p0
```

## What’s covered

- `tests/e2e/scene-navigation.spec.mjs`: Navigates through every scene **forward and backward** by driving the app’s public runtime API:
  - `window.sceneManager.sceneOrder`
  - `window.sceneManager.nextScene()`
  - `window.sceneManager.previousScene()`

