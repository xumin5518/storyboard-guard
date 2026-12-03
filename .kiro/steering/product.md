# Product — Storyboard Guard

Storyboard Guard is a pre-flight checker for AI comic-drama storyboard
production packs. Its users are solo creators and small teams who generate
short-drama episodes segment by segment with AI image/video tools.

The product exists because a 154-episode review found the same five
defects in almost every pack: missing dialogue in prompts, spoken/OS mode
confusion, motion language in still descriptions, readable-text props not
marked wordless, and dialogue lines misaligned with shot order. Catching
them after generation wastes credits and time; Storyboard Guard catches
them before generation, in seconds, entirely in the browser.

Product principles:

- **Local only.** Unpublished production material never leaves the
  user's machine. No accounts, no uploads, no analytics.
- **Transparent rules.** Every check is a visible keyword list, not a
  black box. Every finding quotes the text it judged.
- **Small and finished beats large and clever.** The five known defect
  classes, done well, are the whole product for this hackathon.
- **Bilingual by default.** Real production packs mix English prompts
  with Chinese dialogue and notes; parsing and rules cover both.

Target user for the demo: a creator about to submit a segment for video
generation, who pastes the pack, reads six segment verdicts, fixes the
red flags, and exports a Markdown report for their records.
