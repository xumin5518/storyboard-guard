# Requirements Document — Storyboard Guard

## Introduction

Storyboard Guard is a browser-based pre-flight checker for AI comic-drama
(short-drama) storyboard production packs. A production pack is a text
document that describes, for each episode, a series of segments (usually
6 segments × 10 seconds). Each segment contains shot descriptions, video
generation prompts, and official dialogue lines.

Experience from reviewing 154 episode packs (924 segments) showed the same
five defects repeating across almost every episode. These defects are only
caught today by a full manual/AI review pass. Storyboard Guard stitches
together three tools that previously lived apart — a **script parser**, a
**prompt-template rule library**, and a **pre-flight checklist** — into one
app that catches those five defects in seconds, before any video is
generated. This is the Frankenstein stitching at the heart of the project:
three separate workflow organs, one living tool.

The five known defect classes (the rule library's reason to exist):

1. A segment's video prompt does not carry the segment's official dialogue.
2. Spoken dialogue (character opens mouth) and OS (inner voice, mouth
   closed) are not distinguished in the prompt.
3. A storyboard "still" description contains non-static (motion) content.
4. Props that would render readable text (contracts, book pages, talisman
   papers, shop signs) are not marked as wordless / text-free.
5. A dialogue line's timing window does not match the shot order it is
   assigned to.

## Glossary

- **Pack**: one episode's production document (plain text or Markdown).
- **Segment**: one numbered block of a pack (e.g. "Segment 03"), containing
  shots, one or more video prompts, and zero or more dialogue lines.
- **Shot**: one numbered camera shot inside a segment.
- **Dialogue line**: an official line of speech or inner voice (OS)
  belonging to a segment, with a named speaker.
- **Finding**: one rule result for one segment: `pass`, `warn`, or `fail`,
  with a human-readable reason.
- **Report**: the full set of findings for a pack, plus a summary.

## Requirements

### Requirement 1: Pack intake

**User story:** As a producer, I want to load a production pack by pasting
text or uploading a .txt/.md file, so that I can check it without
reformatting my documents by hand.

#### Acceptance Criteria

1. WHEN the user pastes text of at least 200 characters into the intake
   area and starts a check, THE SYSTEM SHALL parse the pasted text as a pack.
2. WHEN the user uploads a `.txt` or `.md` file, THE SYSTEM SHALL read the
   file locally in the browser and parse its contents as a pack.
3. WHEN the user clicks "Load sample pack", THE SYSTEM SHALL load the
   built-in sample pack, which contains at least one deliberate example of
   each of the five defect classes.
4. IF the parsed text contains no recognisable segment headings, THEN THE
   SYSTEM SHALL show an error explaining the expected segment heading
   format and SHALL NOT produce a report.
5. THE SYSTEM SHALL perform all parsing and checking locally in the
   browser; no pack content SHALL be sent to any server.

### Requirement 2: Segment and dialogue parsing

**User story:** As a producer, I want the app to split my pack into
segments, shots, prompts and dialogue lines automatically, so that the
checks run against the same structure I wrote.

#### Acceptance Criteria

1. WHEN a pack is parsed, THE SYSTEM SHALL identify segments by headings
   matching `Segment <number>`, `SEG <number>`, or `第<number>段`, in the
   order they appear.
2. WHEN a segment is parsed, THE SYSTEM SHALL extract its shot blocks,
   its video prompt text, and its dialogue lines (lines carrying a speaker
   name and quoted or colon-separated speech).
3. WHEN a dialogue line is marked as inner voice (OS / 内心 / voice-over),
   THE SYSTEM SHALL classify it as OS; otherwise THE SYSTEM SHALL
   classify it as spoken dialogue.
4. IF a segment contains no dialogue lines, THEN THE SYSTEM SHALL record
   the segment as dialogue-free and dialogue checks SHALL pass for it
   with an informational note.

### Requirement 3: Dialogue coverage check (Defect 1)

**User story:** As a producer, I want every segment checked for whether
its video prompt actually carries its official dialogue, so that no line
is silently lost at generation time.

#### Acceptance Criteria

1. WHEN a segment has dialogue lines, THE SYSTEM SHALL compare each
   line's text against the segment's video prompt text.
2. IF a dialogue line's text does not appear in the segment's video
   prompt, THEN THE SYSTEM SHALL emit a `fail` finding naming the missing
   line and its speaker.
3. IF all dialogue lines appear in the prompt, THEN THE SYSTEM SHALL emit
   a `pass` finding for dialogue coverage.

### Requirement 4: Dialogue mode check (Defect 2)

**User story:** As a producer, I want spoken lines and OS lines checked
for correct mode labelling in the prompt, so that characters do not move
their mouths during inner-voice lines.

#### Acceptance Criteria

1. WHEN a dialogue line is classified as OS, THE SYSTEM SHALL require the
   segment prompt to carry an OS / closed-mouth marker near that line.
2. IF an OS line appears in the prompt without an OS marker, THEN THE
   SYSTEM SHALL emit a `fail` finding for that line.
3. IF a spoken line is labelled with an OS marker, THEN THE SYSTEM SHALL
   emit a `warn` finding for that line.

### Requirement 5: Static frame check (Defect 3)

**User story:** As a producer, I want storyboard still descriptions
checked for motion language, so that first-frame images are truly static.

#### Acceptance Criteria

1. WHEN checking a segment, THE SYSTEM SHALL scan its shot descriptions
   against the motion-word list (e.g. "runs towards", "turns and walks",
   奔跑, 转身走, 冲向) defined in the rule library.
2. IF a shot description contains a motion word, THEN THE SYSTEM SHALL
   emit a `warn` finding quoting the shot and the matched word.
3. THE SYSTEM SHALL allow the user to view the current motion-word list.

### Requirement 6: Readable-text guard (Defect 4)

**User story:** As a producer, I want props that would render readable
text flagged unless they are marked wordless, so that generated video
contains no garbled fake writing.

#### Acceptance Criteria

1. WHEN checking a segment, THE SYSTEM SHALL scan prompts and shot
   descriptions against the readable-text prop list (contract, letter,
   book page, talisman, shop sign, 契纸, 书页, 符纸, 店招, 牌匾).
2. IF a listed prop appears without a wordless marker (e.g. "no readable
   text", "wordless", 无字, 不出现文字) in the same segment, THEN THE
   SYSTEM SHALL emit a `fail` finding naming the prop.
3. IF a listed prop appears together with a wordless marker, THEN THE
   SYSTEM SHALL emit a `pass` finding for that prop.

### Requirement 7: Dialogue–shot alignment check (Defect 5)

**User story:** As a producer, I want each dialogue line's stated timing
or shot assignment checked against the segment's shot order, so that
lines are spoken in the shot where the speaker is on screen.

#### Acceptance Criteria

1. WHEN a dialogue line carries a shot reference, THE SYSTEM SHALL verify
   that the referenced shot exists in the same segment.
2. IF a dialogue line references a shot that does not exist in its
   segment, THEN THE SYSTEM SHALL emit a `fail` finding.
3. IF dialogue lines in a segment carry start-time offsets, THEN THE
   SYSTEM SHALL verify the offsets are non-decreasing in line order, and
   IF an offset decreases, THE SYSTEM SHALL emit a `warn` finding.

### Requirement 8: Report and export

**User story:** As a producer, I want a clear per-segment report I can
export as Markdown, so that I can fix findings in my pack and share the
report with a reviewer.

#### Acceptance Criteria

1. WHEN a check completes, THE SYSTEM SHALL display a summary showing
   counts of pass / warn / fail findings and a per-segment list of
   findings with reasons.
2. WHEN the user clicks "Export report", THE SYSTEM SHALL download the
   report as a Markdown file whose content matches the on-screen report.
3. THE SYSTEM SHALL display the findings for the built-in sample pack
   such that each of the five defect classes appears at least once.

### Requirement 9: Rule library transparency

**User story:** As a producer, I want to see the exact keyword lists the
checks use, so that I can trust the results and suggest additions.

#### Acceptance Criteria

1. THE SYSTEM SHALL include a "Rules" view listing the motion-word list,
   the readable-text prop list, and the accepted wordless markers.
2. THE SYSTEM SHALL define all keyword lists in a single data module so
   they can be edited without touching check logic.
