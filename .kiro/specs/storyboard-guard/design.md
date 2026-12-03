# Design Document — Storyboard Guard

## Overview

Storyboard Guard is a zero-backend, single-page web application. All
parsing and checking runs client-side in vanilla JavaScript, so a
producer's unpublished production packs never leave their machine. The
app is deliberately small: one HTML page, one stylesheet, and four JS
modules (parser, rules data, checks, UI/report). It can be hosted as a
static site (GitHub Pages) or opened directly from disk.

The "Frankenstein" concept maps directly onto the architecture — three
previously separate tools stitched into one body:

| Stitched part | Origin in the old workflow | Module in this app |
|---|---|---|
| Script parser | Episode scripts kept as separate text files, re-read by hand for every review | `parser.js` |
| Prompt-template rule library | A written template/checklist document consulted manually before each submission | `rules.js` (data) + `checks.js` (engine) |
| Pre-flight checklist | A submission checklist walked through item by item before generating video | Report view + Markdown export in `app.js` |

## Architecture

```
┌────────────┐ text ┌──────────┐ Pack model ┌──────────┐
│ Intake UI │ ────────► │ parser.js│ ───────────► │ checks.js│
│ (app.js) │ └──────────┘ └────┬─────┘
└─────▲──────┘ │ Finding[]
│ Report ▼
│ ┌────────────┐
└──────────────────────────────────────────│ Report │
│ renderer + │
rules.js (data only) ──► │ MD export │
read by checks.js └────────────┘
```

- **Intake UI** (`index.html` + `app.js`): paste area, file input
(`.txt`/`.md`, read via `FileReader`), "Load sample pack" button,
results view, Rules view, export button.
- **Parser** (`parser.js`): pure function `parsePack(text) -> Pack`.
No DOM access, fully unit-testable.
- **Rules data** (`rules.js`): plain exported object literals —
`MOTION_WORDS`, `TEXT_PROPS`, `WORDLESS_MARKERS`, `OS_MARKERS`.
Editing rules never touches logic (Requirement 9).
- **Checks engine** (`checks.js`): pure function
`runChecks(pack, rules) -> Finding[]`, one function per requirement
(3–7). No DOM access.
- **Report** (in `app.js`): renders findings grouped by segment, renders
summary counts, and serialises the same model to Markdown for export.

## Data Models

```js
// Pack
{
segments: [Segment]
}

// Segment
{
index: Number, // position in pack, 1-based
heading: String, // original heading text
rawText: String, // full segment text
shots: [{ n: Number, text: String}],
promptText: String, // concatenated video-prompt lines of the segment
dialogues: [{
speaker: String,
text: String,
mode: 'spoken' | 'os',
shotRef: Number | null,
offsetSec: Number | null
}]
}

// Finding
{
segmentIndex: Number,
check: 'coverage' | 'mode' | 'static' | 'textguard' | 'alignment',
level: 'pass' | 'warn' | 'fail',
message: String // human-readable, names the line/prop/shot
}
```

## Parsing Strategy

- Segment headings: regex
`/(?:^|\n)\s*(?:Segment|SEG)\s*0*(\d+)|第\s*(\d+)\s*段/gi` — tolerant of
English and Chinese pack conventions.
- Shots: lines beginning with shot markers (`Shot 3`, `镜3`, `镜头3`).
- Dialogue: lines matching `Speaker: "text"`, `Speaker："text"`, or
`text`; OS classification by presence of OS markers
(`OS`, `内心`, `voice-over`, `画外音`) on the line.
- Prompt text: lines following a prompt marker (`Prompt:`, `提示词：`,
`视频提示词：`) plus, as a fallback, the segment's full text for
coverage comparison (coverage compares against prompt text when a
prompt block exists, otherwise against the segment text and the finding
says which basis was used).

Parsing is heuristic by design; every finding quotes the exact source
text it judged, so a false positive is visible at a glance and never
silent.

## Error Handling

- No segment headings found → blocking error message naming the expected
heading formats; no report is produced (Requirement 1.4).
- Empty/short input (< 200 chars) → inline hint, check button disabled.
- File with unsupported extension → error toast, file ignored.
- All check functions are total: malformed segments yield findings or
are skipped with an informational note, never an exception that kills
the report.

## Testing Strategy

- **Unit tests** (plain Node, `node:test`, no dependencies): parser
fixtures for English and Chinese headings; one fixture per defect class
asserting the expected finding level; regression fixture = the built-in
sample pack, asserting all five defect classes are detected
(Requirement 8.3).
- **Manual acceptance pass**: run the sample pack in the browser, verify
summary counts, export the Markdown report and diff its content against
the on-screen report (Requirement 8.2).
- **Privacy check**: open the app with networking disabled; the full
workflow must still function (Requirement 1.5).

## Deployment

Static files only. Publish the repository root via GitHub Pages
(Settings → Pages → main branch). No build step, no environment
variables, no analytics.
