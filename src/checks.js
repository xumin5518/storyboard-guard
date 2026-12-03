(function (global) {
  'use strict';

  // Checks engine: takes the parsed Pack model plus a Rules object and
  // produces an ordered list of findings. Pure functions only, no DOM access,
  // and malformed input degrades to empty values instead of throwing.

  const SG = global.SG || (global.SG = {});

  const PUNCT_RE = /[\s"“”「」『』'‘’,，。！？、；：·…—\-()（）[\]]/g;

  function str(v) {
    if (typeof v === 'string') return v;
    if (v === null || v === undefined) return '';
    try {
      return String(v);
    } catch (e) {
      return '';
    }
  }

  function arr(v) {
    return Array.isArray(v) ? v : [];
  }

  function isObj(v) {
    return v !== null && typeof v === 'object';
  }

  function normalise(s) {
    return str(s).toLowerCase().replace(PUNCT_RE, '');
  }

  function contains(haystack, needle) {
    const n = normalise(needle);
    if (n === '') return false;
    return normalise(haystack).includes(n);
  }

  function containsRaw(haystack, needle) {
    const n = str(needle).toLowerCase();
    if (n === '') return false;
    return str(haystack).toLowerCase().includes(n);
  }

  function containsAnyRaw(haystack, needles) {
    return arr(needles).some(function (n) {
      return containsRaw(haystack, n);
    });
  }

  function truncate(s, max) {
    const t = str(s);
    return t.length > max ? t.slice(0, max) + '…' : t;
  }

  function finding(segmentIndex, check, level, message) {
    return { segmentIndex: segmentIndex, check: check, level: level, message: message };
  }

  function getDialogues(segment) {
    return arr(segment.dialogues).filter(isObj);
  }

  function getShots(segment) {
    return arr(segment.shots).filter(isObj);
  }

  function basisText(segment) {
    return segment.promptBasis === 'prompt' ? str(segment.promptText) : str(segment.rawText);
  }

  function basisLabel(segment) {
    return segment.promptBasis === 'prompt' ? 'video prompt' : 'segment text (no prompt block found)';
  }

  function describeLine(d) {
    return str(d.speaker) + ': "' + str(d.text) + '"';
  }

  function findWindow(text, dialogueText) {
    const lines = text.split('\n');
    for (let i = 0; i < lines.length; i++) {
      if (contains(lines[i], dialogueText)) return lines[i];
    }
    // The match spans lines once normalised, so fall back to the whole basis.
    return text;
  }

  function checkCoverage(segment, idx) {
    const dialogues = getDialogues(segment);
    if (dialogues.length === 0) {
      return [finding(idx, 'coverage', 'pass',
        'No dialogue lines in this segment — dialogue checks pass (informational).')];
    }
    const text = basisText(segment);
    const label = basisLabel(segment);
    const out = [];
    dialogues.forEach(function (d) {
      if (!contains(text, d.text)) {
        out.push(finding(idx, 'coverage', 'fail',
          'Dialogue missing from the ' + label + ': ' + describeLine(d)));
      }
    });
    if (out.length === 0) {
      out.push(finding(idx, 'coverage', 'pass',
        'All ' + dialogues.length + ' dialogue line(s) appear in the ' + label + '.'));
    }
    return out;
  }

  function checkMode(segment, idx, rules) {
    const dialogues = getDialogues(segment);
    if (dialogues.length === 0) return [];
    const text = basisText(segment);
    const markers = arr(rules.OS_MARKERS);
    const out = [];
    let presentCount = 0;
    dialogues.forEach(function (d) {
      if (!contains(text, d.text)) return;
      presentCount++;
      const window = findWindow(text, d.text);
      const hasMarker = containsAnyRaw(window, markers);
      if (d.mode === 'os' && !hasMarker) {
        out.push(finding(idx, 'mode', 'fail',
          'OS line has no OS / closed-mouth marker in the prompt: ' + describeLine(d)));
      } else if (d.mode === 'spoken' && hasMarker) {
        out.push(finding(idx, 'mode', 'warn',
          'Spoken line appears to be labelled as OS: ' + describeLine(d)));
      }
    });
    if (presentCount > 0 && out.length === 0) {
      out.push(finding(idx, 'mode', 'pass',
        'Spoken / OS labelling looks correct for all present dialogue lines.'));
    }
    return out;
  }

  function checkStatic(segment, idx, rules) {
    const shots = getShots(segment);
    if (shots.length === 0) {
      return [finding(idx, 'static', 'pass', 'No shot descriptions to check for motion language.')];
    }
    const words = arr(rules.MOTION_WORDS);
    const out = [];
    shots.forEach(function (shot) {
      const text = str(shot.text);
      words.forEach(function (word) {
        if (containsRaw(text, word)) {
          out.push(finding(idx, 'static', 'warn',
            'Motion language in still description (Shot ' + str(shot.n) + '): "' + str(word) +
            '" in "' + truncate(text, 80) + '"'));
        }
      });
    });
    if (out.length === 0) {
      out.push(finding(idx, 'static', 'pass',
        'All ' + shots.length + ' shot description(s) are static.'));
    }
    return out;
  }

  function checkTextGuard(segment, idx, rules) {
    const prompt = str(segment.promptText);
    const head = prompt !== '' ? prompt : str(segment.rawText);
    const shotTexts = getShots(segment).map(function (s) { return str(s.text); }).join('\n');
    const searchText = head + '\n' + shotTexts;
    const markerPresent = containsAnyRaw(segment.rawText, rules.WORDLESS_MARKERS);
    const seen = new Set();
    const out = [];
    arr(rules.TEXT_PROPS).forEach(function (prop) {
      const p = str(prop);
      const key = p.toLowerCase();
      if (key === '' || seen.has(key)) return;
      if (!containsRaw(searchText, p)) return;
      seen.add(key);
      if (markerPresent) {
        out.push(finding(idx, 'textguard', 'pass',
          'Readable-text prop "' + p + '" is marked wordless.'));
      } else {
        out.push(finding(idx, 'textguard', 'fail',
          'Readable-text prop "' + p + '" is not marked wordless (add e.g. "no readable text" / 无字）.'));
      }
    });
    if (out.length === 0) {
      out.push(finding(idx, 'textguard', 'pass', 'No readable-text props found.'));
    }
    return out;
  }

  function checkAlignment(segment, idx) {
    const shotNumbers = new Set(getShots(segment).map(function (s) { return s.n; }));
    const dialogues = getDialogues(segment);
    const out = [];
    let refCount = 0;
    dialogues.forEach(function (d) {
      if (d.shotRef === null || d.shotRef === undefined) return;
      refCount++;
      if (!shotNumbers.has(d.shotRef)) {
        out.push(finding(idx, 'alignment', 'fail',
          'Dialogue references Shot ' + str(d.shotRef) +
          ', which does not exist in this segment: ' + describeLine(d)));
      }
    });
    const timed = dialogues.filter(function (d) {
      return typeof d.offsetSec === 'number' && !isNaN(d.offsetSec);
    });
    for (let i = 1; i < timed.length; i++) {
      const a = timed[i - 1];
      const b = timed[i];
      if (b.offsetSec < a.offsetSec) {
        out.push(finding(idx, 'alignment', 'warn',
          'Dialogue timing offsets go backwards: "' + str(a.text) + '" at ' + a.offsetSec +
          's is followed by "' + str(b.text) + '" at ' + b.offsetSec + 's.'));
      }
    }
    if (out.length === 0) {
      const message = refCount === 0 && timed.length === 0
        ? 'No shot references or timing offsets to verify.'
        : 'Dialogue shot references and timing offsets are consistent.';
      out.push(finding(idx, 'alignment', 'pass', message));
    }
    return out;
  }

  function runChecks(pack, rules) {
    if (!isObj(pack) || !Array.isArray(pack.segments)) return [];
    const r = isObj(rules) ? rules : {};
    const out = [];
    pack.segments.forEach(function (segment, i) {
      if (!isObj(segment)) return;
      const idx = typeof segment.index === 'number' ? segment.index : i;
      try {
        out.push.apply(out, checkCoverage(segment, idx));
        out.push.apply(out, checkMode(segment, idx, r));
        out.push.apply(out, checkStatic(segment, idx, r));
        out.push.apply(out, checkTextGuard(segment, idx, r));
        out.push.apply(out, checkAlignment(segment, idx));
      } catch (e) {
        // Defensive: one malformed segment must not take down the whole report.
      }
    });
    return out;
  }

  SG.runChecks = runChecks;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { runChecks };
  }
})(typeof window !== 'undefined' ? window : globalThis);
