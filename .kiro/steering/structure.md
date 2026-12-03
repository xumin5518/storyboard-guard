# Structure — Storyboard Guard

```
/
├── index.html            # single page: intake, report, rules views
├── styles.css
├── src/
│   ├── app.js            # DOM wiring, report rendering, MD export
│   ├── parser.js         # parsePack(text) -> Pack (pure)
│   ├── checks.js         # runChecks(pack, rules) -> Finding[] (pure)
│   ├── rules.js          # keyword lists only (data)
│   └── sample-pack.js    # built-in demo pack with all 5 defect classes
├── tests/
│   ├── parser.test.js
│   └── checks.test.js
├── .kiro/
│   ├── specs/storyboard-guard/   # requirements.md, design.md, tasks.md
│   └── steering/                 # product.md, tech.md, structure.md
├── LICENSE               # MIT
└── README.md
```

Rules of the structure:

- The `/.kiro` directory stays at the repository root and is never
  gitignored — it is the project's Kiro usage evidence.
- `src/rules.js` is the only file a non-programmer should ever need to
  edit; keep it free of logic.
- Sample and test fixtures must include both English-headed and
  Chinese-headed packs.
