# AI-Powered Self-Healing Framework for Playwright (PoC)

## Overview

This project is a Proof of Concept (PoC) for an AI-assisted self-healing automation framework built on **Playwright**, **Cucumber**, and **JavaScript**.

The objective is to automatically recover from UI changes that break existing automation scripts by identifying the most likely replacement element, retrying the action, and generating a suggested code update for the automation repository.

---

## Problem Statement

UI changes such as renamed buttons, modified labels, or updated element attributes frequently cause automation failures.

Example:

**Before**

```html
<button>Save</button>
```

Automation

```javascript
await page.getByRole('button', { name: 'Save' }).click();
```

**After**

```html
<button>Submit</button>
```

The locator fails even though the business functionality remains unchanged.

This framework attempts to identify that **"Submit"** is the new equivalent of **"Save"** and recover automatically.

---

## Objectives

* Detect Playwright locator failures.
* Capture the current UI state.
* Analyze the page using an LLM.
* Identify the most likely replacement element.
* Retry the failed action using the suggested locator.
* Generate a patch for the automation code when confidence is sufficiently high.

---

## High-Level Workflow

```text
Playwright Test
        │
        ▼
 Locator Fails
        │
        ▼
 Capture Context
(DOM, Accessibility Tree,
 Screenshot, Locator)
        │
        ▼
    LLM Analysis
        │
        ▼
 Candidate + Confidence
        │
        ▼
Retry with New Locator
        │
   ┌────┴────┐
   │         │
Success    Failure
   │         │
   ▼         ▼
Generate    Report
 Patch      Error
```

---

## Project Structure

```text
project/
│
├── features/
├── step_definitions/
├── pages/
│
├── utils/
│   ├── AIHealer.js
│   ├── domCapture.js
│   ├── llm.js
│   ├── retryLocator.js
│   └── patchGenerator.js
│
├── healed/
│   ├── dom.html
│   ├── accessibility.json
│   ├── screenshot.png
│   ├── response.json
│   └── patch.diff
│
├── package.json
└── README.md
```

---

## Captured Context

When a locator fails, the framework collects:

* Failed locator
* Current URL
* HTML DOM
* Accessibility tree
* Screenshot
* Stack trace
* Timestamp

Example:

```json
{
  "expected": {
    "role": "button",
    "name": "Save"
  },
  "url": "/checkout",
  "dom": "...",
  "accessibilityTree": "...",
  "screenshot": "healed/screenshot.png"
}
```

---

## LLM Responsibilities

The LLM receives the captured context and determines:

* The most likely replacement element.
* Confidence score.
* Reasoning behind the selection.
* Suggested Playwright locator.

Example response:

```json
{
  "candidate": "Submit",
  "locator": {
    "role": "button",
    "name": "Submit"
  },
  "confidence": 0.94,
  "reason": [
    "Same role",
    "Same form",
    "Similar action",
    "Only visible label changed"
  ]
}
```

---

## Confidence Levels

| Confidence | Action                                         |
| ---------- | ---------------------------------------------- |
| ≥ 95%      | Auto-heal and generate patch                   |
| 80–94%     | Suggest patch for review                       |
| < 80%      | Fail the test and require manual investigation |

---

## Healing Process

1. Execute Playwright action.
2. Locator fails.
3. Capture runtime context.
4. Send context to the LLM.
5. Receive replacement locator.
6. Retry the action.
7. If successful, generate a patch for the automation code.
8. If unsuccessful, report the failure.

---

## Future Enhancements

* Automatic patch application.
* Repository-wide impact analysis.
* Semantic locator comparison.
* Historical healing memory.
* Multi-element ranking.
* Visual similarity analysis.
* Embedding-based element matching.
* Pull request generation for healed scripts.

---

## Current Scope (PoC)

The initial implementation focuses on:

* Button locator failures.
* Role-based Playwright locators.
* Runtime DOM capture.
* Accessibility tree analysis.
* LLM-assisted candidate identification.
* Confidence scoring.
* Retry using the suggested locator.
* Patch generation for automation scripts.

---

## Tech Stack

* JavaScript (Node.js)
* Playwright
* Cucumber
* OpenAI API (or compatible LLM)
* File System (Node.js)
* Git (for patch generation)

---

## Example Scenario

**Original UI**

```html
<button>Save</button>
```

Automation

```javascript
await page.getByRole('button', { name: 'Save' }).click();
```

**Updated UI**

```html
<button>Submit</button>
```

Framework output

```json
{
  "candidate": "Submit",
  "confidence": 0.94
}
```

Retry

```javascript
await page.getByRole('button', { name: 'Submit' }).click();
```

Suggested patch

```diff
- await page.getByRole('button', { name: 'Save' }).click();

+ await page.getByRole('button', { name: 'Submit' }).click();
```

---

## Status

🚧 Proof of Concept under development.
