# Contracts

## ContextWriter

Input:
- Failure metadata
- Files produced by `DOMCollector`

Output:
- `failure.json`
- `dom.html`
- `accessibility.json`
- `screenshot.png`

## AI Agent

Input:
- `ai/context/latest/failure.json`
- `ai/context/latest/dom.html`
- `ai/context/latest/accessibility.json`
- `ai/context/latest/screenshot.png`

Output:
- `ai/output/analysis.json`
- `ai/output/confidence.json`
- `ai/output/patch.diff`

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
