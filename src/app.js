/*
 * app.js — Storyboard Guard UI layer.
 * Owns all DOM access and file I/O. Parsing and checking live in
 * parser.js / checks.js and are reached through the global SG namespace.
 * Pack text is untrusted: it is only ever written with textContent.
 */
(function () {
  'use strict';

  const MIN_CHARS = 200;
  const LEVELS = ['pass', 'warn', 'fail'];

  const RULE_BLOCKS = [
    {
      key: 'MOTION_WORDS',
      title: 'Motion words (still-frame check)',
      note: 'Shot descriptions containing any of these words are flagged as non-static.'
    },
    { key: 'TEXT_PROPS', title: 'Readable-text props', note: '' },
    { key: 'WORDLESS_MARKERS', title: 'Wordless markers', note: '' },
    { key: 'OS_MARKERS', title: 'OS / inner-voice markers', note: '' }
  ];

  let lastPack = null;
  let lastFindings = [];

  let els = null;

  function byId(id) {
    return document.getElementById(id);
  }

  function showError(msg) {
    els.errorBox.textContent = msg;
    els.errorBox.hidden = false;
  }

  function clearError() {
    els.errorBox.hidden = true;
    els.errorBox.textContent = '';
  }

  function hideResults() {
    els.results.hidden = true;
  }

  function showResults() {
    els.results.hidden = false;
  }

  function updateHint() {
    const n = els.packInput.value.length;
    els.charHint.textContent = n + ' characters (minimum ' + MIN_CHARS + ')';
    els.runBtn.disabled = n < MIN_CHARS;
  }

  function showTab(name) {
    const isCheck = name === 'check';
    els.viewCheck.hidden = !isCheck;
    els.viewRules.hidden = isCheck;
    els.tabCheck.classList.toggle('active', isCheck);
    els.tabRules.classList.toggle('active', !isCheck);
  }

  function countLevels(findings) {
    const counts = { pass: 0, warn: 0, fail: 0 };
    findings.forEach(function (f) {
      if (Object.prototype.hasOwnProperty.call(counts, f.level)) {
        counts[f.level] += 1;
      }
    });
    return counts;
  }

  function findingsFor(segment) {
    return lastFindings.filter(function (f) {
      return f.segmentIndex === segment.index;
    });
  }

  function segmentTitle(segment) {
    return 'Segment ' + segment.index + ': ' + (segment.heading || '');
  }

  function makeBadge(level, text) {
    const span = document.createElement('span');
    span.className = 'badge level-' + level;
    span.textContent = text;
    return span;
  }

  function renderSummary() {
    const counts = countLevels(lastFindings);
    const n = lastPack ? lastPack.segments.length : 0;
    const summary = els.summary;
    summary.textContent = '';

    const strong = document.createElement('strong');
    strong.textContent = n + (n === 1 ? ' segment' : ' segments');
    summary.appendChild(strong);
    summary.appendChild(document.createTextNode(' · '));

    LEVELS.forEach(function (level, i) {
      if (i > 0) {
        summary.appendChild(document.createTextNode(' '));
      }
      summary.appendChild(makeBadge(level, counts[level] + ' ' + level));
    });
  }

  function renderFindings() {
    const container = els.findings;
    container.textContent = '';

    lastPack.segments.forEach(function (segment) {
      const group = document.createElement('div');
      group.className = 'segment-group';

      const h3 = document.createElement('h3');
      h3.textContent = segmentTitle(segment);
      group.appendChild(h3);

      const ul = document.createElement('ul');
      const items = findingsFor(segment);

      if (items.length === 0) {
        const li = document.createElement('li');
        li.className = 'finding';
        li.textContent = 'No findings.';
        ul.appendChild(li);
      } else {
        items.forEach(function (f) {
          const li = document.createElement('li');
          li.className = 'finding';
          li.appendChild(makeBadge(f.level, String(f.level)));
          li.appendChild(document.createTextNode(' '));

          const check = document.createElement('span');
          check.className = 'check-name';
          check.textContent = String(f.check);
          li.appendChild(check);

          li.appendChild(document.createTextNode(' ' + String(f.message)));
          ul.appendChild(li);
        });
      }

      group.appendChild(ul);
      container.appendChild(group);
    });
  }

  function renderReport() {
    if (!lastPack) {
      return;
    }
    renderSummary();
    renderFindings();
  }

  function runCheck() {
    const text = els.packInput.value;

    if (text.trim().length < MIN_CHARS) {
      showError('The pack is too short — paste at least ' + MIN_CHARS + ' characters.');
      return;
    }

    const pack = SG.parsePack(text);

    if (!pack || !Array.isArray(pack.segments) || pack.segments.length === 0) {
      showError('No segment headings found. Start each segment with a heading like "Segment 01", "SEG 1" or "第1段", then run the check again.');
      hideResults();
      lastPack = null;
      lastFindings = [];
      return;
    }

    clearError();
    lastPack = pack;
    lastFindings = SG.runChecks(pack, SG.RULES) || [];
    renderReport();
    showResults();
  }

  function buildMarkdown() {
    const counts = countLevels(lastFindings);
    const segments = lastPack ? lastPack.segments : [];
    const lines = [
      '# Storyboard Guard Report',
      '',
      'Segments: ' + segments.length +
        ' · Pass: ' + counts.pass +
        ' · Warn: ' + counts.warn +
        ' · Fail: ' + counts.fail,
      ''
    ];

    segments.forEach(function (segment) {
      lines.push('## ' + segmentTitle(segment));
      lines.push('');
      const items = findingsFor(segment);
      if (items.length === 0) {
        lines.push('- No findings.');
      } else {
        items.forEach(function (f) {
          lines.push('- [' + String(f.level).toUpperCase() + '] (' + f.check + ') ' + f.message);
        });
      }
      lines.push('');
    });

    return lines.join('\n');
  }

  function exportReport() {
    if (!lastFindings || lastFindings.length === 0) {
      return;
    }
    const blob = new Blob([buildMarkdown()], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'storyboard-guard-report.md';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 0);
  }

  function loadSample() {
    els.packInput.value = SG.SAMPLE_PACK;
    updateHint();
    clearError();
    hideResults();
  }

  function handleFile() {
    const input = els.fileInput;
    const file = input.files && input.files[0];
    if (!file) {
      return;
    }

    if (!/\.(txt|md)$/i.test(file.name)) {
      showError('Unsupported file type — please choose a .txt or .md file.');
      input.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = function () {
      els.packInput.value = typeof reader.result === 'string' ? reader.result : '';
      updateHint();
      clearError();
    };
    reader.onerror = function () {
      showError('Could not read that file.');
    };
    reader.readAsText(file, 'UTF-8');
  }

  function renderRules() {
    const container = els.rulesContainer;
    const rules = (window.SG && SG.RULES) || {};
    container.textContent = '';

    RULE_BLOCKS.forEach(function (block) {
      const list = Array.isArray(rules[block.key]) ? rules[block.key] : [];

      const h3 = document.createElement('h3');
      h3.appendChild(document.createTextNode(block.title + ' '));
      const code = document.createElement('code');
      code.textContent = block.key;
      h3.appendChild(code);
      container.appendChild(h3);

      if (block.note) {
        const p = document.createElement('p');
        p.className = 'rule-note';
        p.textContent = block.note;
        container.appendChild(p);
      }

      const ul = document.createElement('ul');
      ul.className = 'rule-list';
      list.forEach(function (word) {
        const li = document.createElement('li');
        li.textContent = String(word);
        ul.appendChild(li);
      });
      container.appendChild(ul);
    });
  }

  function init() {
    els = {
      packInput: byId('pack-input'),
      charHint: byId('char-hint'),
      runBtn: byId('run-btn'),
      sampleBtn: byId('sample-btn'),
      fileInput: byId('file-input'),
      errorBox: byId('error-box'),
      results: byId('results'),
      summary: byId('summary'),
      exportBtn: byId('export-btn'),
      findings: byId('findings'),
      tabCheck: byId('tab-check'),
      tabRules: byId('tab-rules'),
      viewCheck: byId('view-check'),
      viewRules: byId('view-rules'),
      rulesContainer: byId('rules-container')
    };

    els.packInput.addEventListener('input', updateHint);
    els.tabCheck.addEventListener('click', function () {
      showTab('check');
    });
    els.tabRules.addEventListener('click', function () {
      showTab('rules');
    });
    els.sampleBtn.addEventListener('click', loadSample);
    els.fileInput.addEventListener('change', handleFile);
    els.runBtn.addEventListener('click', runCheck);
    els.exportBtn.addEventListener('click', exportReport);

    updateHint();
    clearError();
    hideResults();
    showTab('check');
    renderRules();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
