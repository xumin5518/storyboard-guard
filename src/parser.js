/*
 * Storyboard Guard: parser.
 * Turns raw storyboard pack text into the Pack model:
 * { segments: [{ index, heading, rawText, shots, promptText, promptBasis, dialogues }] }.
 * Pure functions only, no DOM access. Loads as a classic <script> (attaches to SG)
 * and as a CommonJS module for Node unit tests.
 */
(function (global) {
  'use strict';
  const SG = global.SG || (global.SG = {});

  // Anchored: a heading must start the line (after decoration is stripped), so a
  // "Segment 01" mention in the middle of a prose line does not start a segment.
  const HEADING_RES = [/^(?:Segment|SEG)\s*0*(\d+)\b/i, /^第\s*(\d+)\s*段/];
  // Leading markdown/list decoration allowed before a heading: whitespace, '#', '-', '*', '【', '['.
  const HEADING_DECOR_RE = /^[\s#\-*【\[]+/;
  const SHOT_START_RE = /^(?:Shot|镜头|镜)\s*0*(\d+)\b/i;
  const PROMPT_MARKER_RE = /(?:^|[\s:：])(Prompt|提示词|视频提示词)\s*[:：]/i;
  // Speaker is capped at 30 chars and may not contain a colon, so the first colon splits speaker from speech.
  const DIALOGUE_HEAD_RE = /^([^:：]{1,30}?)\s*[:：]\s*(.+)$/;
  const SHOT_REF_RE = /(?:Shot|镜头|镜)\s*0*(\d+)/i;
  const TIMECODE_RE = /(\d+):(\d{2})(?!\d)/;
  const SECONDS_RE = /(\d+(?:\.\d+)?)\s*s\b/;
  // A trailing (...) / [...] group at the end of bare speech, e.g. "hello (Shot 2, 3s)".
  const TRAILING_ANNOT_RE = /[（(\[【]([^（()）\[\]【】]*)[)）\]】]\s*$/;
  const BRACKET_GROUP_RE = /[（(\[【]([^（()）\[\]【】]*)[)）\]】]/g;
  const SPEAKER_BAD_START_RE = /^[。！？.!?，,、；;…]/;
  const SPEAKER_QUOTE_RE = /["“”「」]/;
  // 'OS' must be a standalone Latin token so names like "Chaos" or "Mosby" don't count.
  const OS_TOKEN_RE = /(?:^|[^a-z])os(?![a-z])/i;
  const OS_TRAILING_RE = /[\s\-–—_·・]*\bOS\.?\s*$/i;
  const OS_SUBSTRINGS = ['内心', '画外音', '心声', '默念', 'voice-over', 'voiceover', 'inner voice', 'v.o.'];
  const QUOTE_CLOSERS = {
    '"': ['"', '”'],
    '“': ['”', '"'],
    '「': ['」']
  };

  function normalise(text) {
    return text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  }

  function isHeading(line) {
    const s = line.trim().replace(HEADING_DECOR_RE, '');
    if (!s) return false;
    return HEADING_RES.some((re) => re.test(s));
  }

  function matchShotStart(line) {
    const s = line.trim().replace(/^[-*#\s]+/, '');
    const m = SHOT_START_RE.exec(s);
    if (!m) return null;
    const rest = s.slice(m[0].length).replace(/^[\s:：.、,，\-–—)）\]】|*]+/, '').trim();
    return { n: parseInt(m[1], 10), rest: rest };
  }

  function matchPromptMarker(line) {
    const s = line.trim().replace(/^[-*#>\s]+/, '');
    const m = PROMPT_MARKER_RE.exec(s);
    if (!m) return null;
    return s.slice(m.index + m[0].length).replace(/^\*+/, '').trim();
  }

  function hasOsMarker(s) {
    if (!s) return false;
    if (OS_TOKEN_RE.test(s)) return true;
    const lower = s.toLowerCase();
    return OS_SUBSTRINGS.some((marker) => lower.indexOf(marker) !== -1);
  }

  function isAnnotation(s) {
    return SHOT_REF_RE.test(s) || TIMECODE_RE.test(s) || SECONDS_RE.test(s) || hasOsMarker(s);
  }

  function splitSpeech(body) {
    const closers = QUOTE_CLOSERS[body.charAt(0)];
    if (closers) {
      let close = -1;
      closers.forEach((c) => {
        close = Math.max(close, body.lastIndexOf(c));
      });
      if (close > 0) {
        return { text: body.slice(1, close).trim(), trailing: body.slice(close + 1).trim() };
      }
    }
    const m = TRAILING_ANNOT_RE.exec(body);
    if (m && m.index > 0 && isAnnotation(m[1])) {
      return { text: body.slice(0, m.index).trim(), trailing: m[0].trim() };
    }
    return { text: body.trim(), trailing: '' };
  }

  function cleanSpeaker(raw) {
    let s = raw.replace(BRACKET_GROUP_RE, (group, inner) => (hasOsMarker(inner) ? '' : group));
    s = s.replace(OS_TRAILING_RE, '').trim();
    return s || raw.trim();
  }

  function extractOffset(s) {
    const tc = TIMECODE_RE.exec(s);
    if (tc) return parseInt(tc[1], 10) * 60 + parseInt(tc[2], 10);
    const sec = SECONDS_RE.exec(s);
    if (sec) return parseFloat(sec[1]);
    return null;
  }

  function parseDialogue(line) {
    const s = line.trim().replace(/^[-*\s]+/, '');
    if (!s) return null;
    const m = DIALOGUE_HEAD_RE.exec(s);
    if (!m) return null;

    const speakerRaw = m[1].replace(/^\*+|\*+$/g, '').trim();
    if (!speakerRaw) return null;
    if (SPEAKER_BAD_START_RE.test(speakerRaw)) return null;
    if (SPEAKER_QUOTE_RE.test(speakerRaw)) return null;
    // Pure digits before a colon are a timecode ("0:03 ..."), not a speaker.
    if (/^\d+$/.test(speakerRaw)) return null;

    const body = m[2].replace(/^\*+\s*/, '').trim();
    // "https://..." would otherwise read as speaker "https".
    if (!body || body.indexOf('//') === 0) return null;

    const speech = splitSpeech(body);
    if (!speech.text) return null;

    const remainder = speakerRaw + ' ' + speech.trailing;
    const shotMatch = SHOT_REF_RE.exec(remainder);
    const shotRef = shotMatch ? parseInt(shotMatch[1], 10) : null;
    const offsetSec = extractOffset(remainder.replace(SHOT_REF_RE, ' '));
    const mode = hasOsMarker(speakerRaw) || hasOsMarker(speech.trailing) ? 'os' : 'spoken';

    return {
      speaker: cleanSpeaker(speakerRaw),
      text: speech.text,
      mode: mode,
      shotRef: shotRef,
      offsetSec: offsetSec
    };
  }

  function splitSegments(text) {
    const groups = [];
    let current = null;
    text.split('\n').forEach((line) => {
      if (isHeading(line)) {
        current = { heading: line.trim(), lines: [line] };
        groups.push(current);
      } else if (current) {
        current.lines.push(line);
      }
    });
    return groups;
  }

  function buildSegment(group, i) {
    const shots = [];
    const dialogues = [];
    const promptParts = [];
    let foundPrompt = false;
    let state = null;
    let currentShot = null;

    function finishShot() {
      if (currentShot) {
        shots.push({ n: currentShot.n, text: currentShot.lines.join('\n').trim() });
        currentShot = null;
      }
    }

    for (let j = 1; j < group.lines.length; j++) {
      const line = group.lines[j];

      const shot = matchShotStart(line);
      if (shot) {
        finishShot();
        currentShot = { n: shot.n, lines: [shot.rest] };
        state = 'shot';
        continue;
      }

      const promptRest = matchPromptMarker(line);
      if (promptRest !== null) {
        finishShot();
        foundPrompt = true;
        promptParts.push(promptRest);
        state = 'prompt';
        continue;
      }

      const dialogue = parseDialogue(line);
      if (dialogue) {
        finishShot();
        dialogues.push(dialogue);
        state = null;
        continue;
      }

      if (state === 'shot') {
        currentShot.lines.push(line.trim());
      } else if (state === 'prompt') {
        promptParts.push(line.trim());
      }
    }
    finishShot();

    return {
      index: i + 1,
      heading: group.heading,
      rawText: group.lines.join('\n').replace(/\s+$/, ''),
      shots: shots,
      promptText: foundPrompt ? promptParts.join('\n').trim() : '',
      promptBasis: foundPrompt ? 'prompt' : 'segment',
      dialogues: dialogues
    };
  }

  function parsePack(text) {
    if (typeof text !== 'string') return { segments: [] };
    try {
      return { segments: splitSegments(normalise(text)).map(buildSegment) };
    } catch (e) {
      return { segments: [] };
    }
  }

  SG.parsePack = parsePack;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { parsePack };
  }
})(typeof window !== 'undefined' ? window : globalThis);
