# Workflow

## High-level flow

1. Framework executes automation.
2. Locator fails.
3. `AIHealer` orchestrates context capture.
4. `DOMCollector` captures HTML, accessibility tree, and screenshot.
5. `ContextWriter` serializes the evidence into `ai/context/latest/`.
6. The AI agent reads the context and writes structured output to `ai/output/`.
7. `RetryManager` can optionally retry using the suggested locator.
8. If retry succeeds, the framework may generate a patch.

## File flow

- `framework/` → writes
  - `ai/context/latest/failure.json`
  - `ai/context/latest/dom.html`
  - `ai/context/latest/accessibility.json`
  - `ai/context/latest/screenshot.png`

- `ai/` → writes
  - `ai/output/analysis.json`
  - `ai/output/confidence.json`
  - `ai/output/patch.diff`
