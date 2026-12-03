# Implementation Plan — Storyboard Guard

All tasks are checkbox items for Kiro agent execution, in dependency
order. Requirements references point at requirements.md.

- [x] 1. Scaffold the static app shell
  - Create `index.html` (intake area, results view, Rules view),
    `styles.css`, and empty module files `src/parser.js`, `src/rules.js`,
    `src/checks.js`, `src/app.js`.
  - No build step, no external dependencies, no CDN links.
  - _Requirements: 1.5_

- [x] 2. Implement the rules data module (`src/rules.js`)
  - Export `MOTION_WORDS`, `TEXT_PROPS`, `WORDLESS_MARKERS`, `OS_MARKERS`
    with the English + Chinese keyword lists from the requirements.
  - Single data module, no logic.
  - _Requirements: 5.3, 9.2_

- [x] 3. Implement the parser (`src/parser.js`)
  - [x] 3.1 Segment splitting for `Segment n` / `SEG n` / `第n段` headings.
    - _Requirements: 2.1_
  - [x] 3.2 Shot, prompt-text and dialogue extraction; OS classification.
    - _Requirements: 2.2, 2.3, 2.4_
  - [x] 3.3 Unit tests with English and Chinese fixtures.
    - _Requirements: 2.1–2.4_

- [x] 4. Implement the checks engine (`src/checks.js`)
  - [x] 4.1 Dialogue coverage check.
    - _Requirements: 3.1–3.3_
  - [x] 4.2 Dialogue mode check (spoken vs OS markers).
    - _Requirements: 4.1–4.3_
  - [x] 4.3 Static frame check against `MOTION_WORDS`.
    - _Requirements: 5.1, 5.2_
  - [x] 4.4 Readable-text guard against `TEXT_PROPS` + `WORDLESS_MARKERS`.
    - _Requirements: 6.1–6.3_
  - [x] 4.5 Dialogue–shot alignment check (shot refs, offset ordering).
    - _Requirements: 7.1–7.3_
  - [x] 4.6 Unit tests: one fixture per defect class.
    - _Requirements: 3–7_

- [x] 5. Build the built-in sample pack
  - Write `src/sample-pack.js` exporting a 6-segment sample containing at
    least one deliberate example of each of the five defect classes, plus
    clean segments that pass everything.
  - _Requirements: 1.3, 8.3_

- [x] 6. Wire up the UI (`src/app.js`)
  - [x] 6.1 Paste intake + file upload (`.txt`/`.md` via FileReader) +
    "Load sample pack"; blocking error when no segment headings found.
    - _Requirements: 1.1, 1.2, 1.4_
  - [x] 6.2 Report view: summary counts + per-segment findings.
    - _Requirements: 8.1_
  - [x] 6.3 Markdown export matching the on-screen report.
    - _Requirements: 8.2_
  - [x] 6.4 Rules view rendering the lists from `rules.js`.
    - _Requirements: 9.1_

- [x] 7. Final verification
  - [x] 7.1 Run all unit tests (`node --test`) — all green.
  - [x] 7.2 Manual acceptance: sample pack in browser, verify all five
    defect classes surface; export and compare Markdown.
    - _Requirements: 8.2, 8.3_
  - [x] 7.3 Offline check: disable networking, repeat 7.2.
    - _Requirements: 1.5_
  - [ ] 7.4 Enable GitHub Pages on the repository and verify the live
    URL loads and the sample check runs.
