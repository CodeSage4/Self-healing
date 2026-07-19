# Architecture

This project is intentionally split into two independent subsystems:

- `framework/`
  - Simulates the existing automation framework.
  - Runs Playwright/Cucumber actions.
  - Detects failures and collects evidence.
  - Writes context files for the AI layer.

- `ai/`
  - Simulates the AI reasoning layer.
  - Reads context files only.
  - Produces structured JSON output.
  - Never runs browser automation.

The contract between these two systems is strict:

- `framework/` writes to `ai/context/latest/` (and optionally `ai/context/history/`).
- `ai/` reads from `ai/context/latest/` and writes to `ai/output/`.
- `framework/` may later consume AI output, but the AI layer never executes tests.
