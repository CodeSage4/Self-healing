# Decisions

## Separation of concerns

The framework and AI reasoning layers are intentionally separate.

- `framework/` is responsible for automation and evidence capture.
- `ai/` is responsible for reasoning and candidate suggestions.

## Versioned JSON contracts

All JSON payloads include a `version` field to support future format changes.

## Session history

The `latest/` folder is a convenience pointer.
Actual evidence is preserved in `ai/context/history/<session-id>/`.

## Demo suite

The demo folder is organized by version so each UI change is a deterministic regression case.
