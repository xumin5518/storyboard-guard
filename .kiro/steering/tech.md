# Tech — Storyboard Guard

- **Stack:** vanilla HTML/CSS/JavaScript. No framework, no bundler, no
  npm dependencies, no CDN. The app must run from `file://` and from any
  static host (GitHub Pages).
- **Modules:** ES modules under `src/` — `parser.js` and `checks.js` are
  pure functions with no DOM access; `rules.js` is data only; `app.js`
  owns all DOM and file I/O.
- **Tests:** Node's built-in test runner (`node --test`), fixtures as
  template strings in the test files. No test dependencies.
- **Data handling:** pack text is processed in memory only. Nothing is
  persisted (no localStorage of pack content), nothing is transmitted.
- **Style:** two-space indentation, `const` by default, function
  declarations for top-level module APIs, comments only where a regex or
  heuristic needs a reason. UI text in English; rule keywords bilingual
  (English + Chinese) by design.
- **Compatibility:** evergreen browsers; `FileReader` and Blob download
  are the only non-baseline APIs used.
