# AI Agent Contract

This folder contains the offline AI reasoning agent for self-healing automation.

## Responsibilities

- Read the captured context files in `ai/context/`.
- Reason about the UI change and the failed locator.
- Produce structured suggestions in `ai/output/`.
- Never run Playwright or any browser automation.

## Input

The agent should consume these files:

- `ai/context/latest/failure.json`
- `ai/context/latest/dom.html`
- `ai/context/latest/accessibility.json`
- `ai/context/latest/screenshot.png`

## Output

The agent must write:

- `ai/output/analysis.json`
- `ai/output/patch.diff`
- `ai/output/confidence.json`

All JSON outputs must include a top-level `version` field.

## analysis.json schema

```json
{
  "version": "1.0",
  "status": "SUCCESS",
  "candidate": {
    "role": "button",
    "name": "Submit"
  },
  "confidence": 0.94,
  "reason": [
    "Same role",
    "Same location",
    "Only label changed"
  ],
  "patch": {
    "old": "Save",
    "new": "Submit"
  }
}
```

## confidence.json schema

```json
{
  "version": "1.0",
  "confidence": 0.94,
  "approved": true
}
```

## Contract

- The automation framework writes context only.
- The AI reads the context only.
- There is no circular dependency.
- The automation framework may later consume the agent output, but the agent never executes tests.
