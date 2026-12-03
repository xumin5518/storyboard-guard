# Storyboard Guard

**A pre-flight checker for AI comic-drama storyboard packs — built with
Kiro for the [Kiroween 2026](https://kiroween.devpost.com) hackathon,
Frankenstein category.**

Three tools from a real production workflow, stitched into one living
app:

| Part | What it was before | What it is now |
|---|---|---|
| Script parser | Episode scripts re-read by hand for every review | Automatic segment / shot / dialogue parsing |
| Prompt-template rule library | A checklist document consulted manually | A transparent keyword rule engine |
| Pre-flight checklist | Walked through item by item before generating video | One-click report with Markdown export |

## Why it exists

While producing a 154-episode AI comic-drama series, every episode pack
went through review — and the same five defects showed up again and
again:

1. A segment's video prompt missing the segment's official dialogue
2. Spoken dialogue and inner-voice (OS) lines not distinguished
3. Motion language hiding in "still" storyboard descriptions
4. Props that render readable text (contracts, book pages, talismans,
   shop signs) not marked wordless
5. Dialogue lines assigned to shots where the speaker isn't on screen

Storyboard Guard catches all five in seconds, **before** any video
credits are spent.

## Features

- Paste a pack or upload a `.txt` / `.md` file — everything runs
  **locally in your browser**, nothing is uploaded anywhere
- Bilingual parsing and rules (English + Chinese packs)
- Per-segment pass / warn / fail findings that quote the exact text judged
- Built-in sample pack containing one deliberate example of each defect
- One-click Markdown report export
- A Rules view showing every keyword list the engine uses

## Run it

Open `index.html` in a browser, or use the live GitHub Pages version
(link to be added after the hackathon submission is published).
Click **Load sample pack → Run check** to see all five defect classes
caught in one pass. On the live version, `?demo=report` does this
automatically, and `?view=rules` opens the rule library.

## How it was built with Kiro

This repository was developed spec-first with Kiro:

- `.kiro/specs/storyboard-guard/` — `requirements.md` (user stories with
  EARS acceptance criteria), `design.md`, and the executable
  `tasks.md` the agent worked through
- `.kiro/steering/` — `product.md`, `tech.md`, `structure.md` keeping
  every generated file on-convention

## License

MIT — see `LICENSE`.
