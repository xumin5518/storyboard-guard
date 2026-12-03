const { test } = require('node:test');
const assert = require('node:assert/strict');

const { parsePack } = require('../src/parser.js');
const { runChecks } = require('../src/checks.js');
const { RULES } = require('../src/rules.js');
const { SAMPLE_PACK } = require('../src/sample-pack.js');

function allFindings(packText) {
  const pack = parsePack(packText);
  return runChecks(pack, RULES);
}

function findingsFor(packText, check) {
  return allFindings(packText).filter((f) => f.check === check);
}

function byLevel(findings, level) {
  return findings.filter((f) => f.level === level);
}

const CHECK_NAMES = ['coverage', 'mode', 'static', 'textguard', 'alignment'];

test('coverage fail: dialogue missing from prompt names the speaker', () => {
  const pack = `
Segment 1
Shot 1: Ye Chen stands at the gate.
Shot 2: Lin Xue waits beside the well.
Ye Chen: "The gate is open." (Shot 1, 0s)
Lin Xue: "Then we leave tonight." (Shot 2, 3s)
Prompt: Ye Chen stands at the gate and says: "The gate is open."
`;
  const coverage = findingsFor(pack, 'coverage');
  const fails = byLevel(coverage, 'fail');
  assert.equal(fails.length, 1);
  assert.ok(fails[0].message.includes('Lin Xue'), `message should name Lin Xue: ${fails[0].message}`);
  assert.ok(
    fails.every((f) => !f.message.includes('The gate is open.')),
    'present line must not produce a coverage fail'
  );
});

test('coverage pass: all dialogues present in prompt', () => {
  const pack = `
Segment 1
Shot 1: Ye Chen stands at the gate.
Shot 2: Lin Xue waits beside the well.
Ye Chen: "The gate is open." (Shot 1, 0s)
Lin Xue: "Then we leave tonight." (Shot 2, 3s)
Prompt: Ye Chen says: "The gate is open." Lin Xue answers: "Then we leave tonight."
`;
  const coverage = findingsFor(pack, 'coverage');
  assert.ok(byLevel(coverage, 'pass').length > 0, 'expected a coverage pass');
  assert.equal(byLevel(coverage, 'fail').length, 0);
});

test('coverage informational pass for a dialogue-free segment', () => {
  const pack = `
Segment 1
Shot 1: A quiet courtyard at dawn.
Shot 2: Mist settles over the roof tiles.
Prompt: A quiet courtyard at dawn, mist over the roof tiles.
`;
  const coverage = findingsFor(pack, 'coverage');
  assert.ok(byLevel(coverage, 'pass').length > 0, 'expected a coverage pass');
  assert.equal(byLevel(coverage, 'fail').length, 0);
});

test('mode fail: OS line in prompt without an OS marker', () => {
  const pack = `
Segment 1
镜1：破旧的茅屋内景。
镜2：大牛躺在草席上，望着屋顶。
大牛（OS）："好饿……"（镜2，3s）
提示词：大牛躺在草席上，喃喃道："好饿……"
`;
  const mode = findingsFor(pack, 'mode');
  assert.ok(byLevel(mode, 'fail').length > 0, 'expected a mode fail');
});

test('mode warn: spoken line labelled as inner voice in prompt', () => {
  const pack = `
Segment 1
Shot 1: Ye Chen stands at the gate.
Ye Chen: "Let us go." (Shot 1, 0s)
Prompt: Ye Chen at the gate, inner voice: "Let us go."
`;
  const mode = findingsFor(pack, 'mode');
  assert.ok(byLevel(mode, 'warn').length > 0, 'expected a mode warn');
});

test('static warn: English motion word is quoted in the message', () => {
  const pack = `
Segment 1
Shot 1: Ye Chen runs towards the gate.
Prompt: Ye Chen near the gate.
`;
  const warns = byLevel(findingsFor(pack, 'static'), 'warn');
  assert.ok(warns.length > 0, 'expected a static warn');
  assert.ok(
    warns.some((f) => f.message.includes('runs towards')),
    'static warn should quote "runs towards"'
  );
});

test('static warn: Chinese motion word 奔跑', () => {
  const pack = `
Segment 1
镜1：大牛在田野里奔跑。
提示词：田野中的大牛。
`;
  const warns = byLevel(findingsFor(pack, 'static'), 'warn');
  assert.ok(warns.length > 0, 'expected a static warn');
  assert.ok(warns.some((f) => f.message.includes('奔跑')), 'static warn should quote 奔跑');
});

test('static pass: clean static shot', () => {
  const pack = `
Segment 1
Shot 1: Ye Chen stands still at the gate.
Prompt: Ye Chen stands still at the gate.
`;
  const staticFindings = findingsFor(pack, 'static');
  assert.ok(byLevel(staticFindings, 'pass').length > 0, 'expected a static pass');
  assert.equal(byLevel(staticFindings, 'warn').length, 0);
});

test('textguard fail: contract without a wordless marker', () => {
  const pack = `
Segment 1
Shot 1: Ye Chen holds a contract over the table.
Prompt: Ye Chen at the table holding a contract.
`;
  const fails = byLevel(findingsFor(pack, 'textguard'), 'fail');
  assert.ok(fails.length > 0, 'expected a textguard fail');
  assert.ok(fails.some((f) => f.message.includes('contract')), 'textguard fail should name "contract"');
});

test('textguard pass: 符纸 with 无字 marker', () => {
  const pack = `
Segment 1
镜1：桌上放着符纸。
提示词：桌上放着一张无字符纸。
`;
  const textguard = findingsFor(pack, 'textguard');
  assert.ok(byLevel(textguard, 'pass').length > 0, 'expected a textguard pass');
  assert.equal(byLevel(textguard, 'fail').length, 0);
});

test('alignment fail: dialogue references a nonexistent shot', () => {
  const pack = `
Segment 1
Shot 1: Ye Chen stands at the gate.
Shot 2: Lin Xue waits beside the well.
Ye Chen: "The gate is open." (Shot 9, 0s)
Prompt: Ye Chen says: "The gate is open."
`;
  const alignment = findingsFor(pack, 'alignment');
  assert.ok(byLevel(alignment, 'fail').length > 0, 'expected an alignment fail');
});

test('alignment warn: decreasing dialogue start offsets', () => {
  const pack = `
Segment 1
Shot 1: Ye Chen and Lin Xue stand at the gate.
Ye Chen: "The gate is open." (Shot 1, 5s)
Lin Xue: "Then we leave tonight." (Shot 1, 2s)
Prompt: Ye Chen says: "The gate is open." Lin Xue answers: "Then we leave tonight."
`;
  const alignment = findingsFor(pack, 'alignment');
  assert.ok(byLevel(alignment, 'warn').length > 0, 'expected an alignment warn');
  assert.equal(byLevel(alignment, 'fail').length, 0);
});

test('sample pack regression', () => {
  const pack = parsePack(SAMPLE_PACK);
  assert.equal(pack.segments.length, 6);

  const findings = runChecks(pack, RULES);

  for (const check of CHECK_NAMES) {
    assert.ok(
      findings.some((f) => f.check === check && (f.level === 'fail' || f.level === 'warn')),
      `expected a fail or warn for check "${check}"`
    );
  }

  const seg1 = findings.filter((f) => f.segmentIndex === 1);
  assert.ok(seg1.length > 0, 'segment 1 should have findings');
  assert.ok(
    seg1.every((f) => f.level === 'pass'),
    `segment 1 findings should all pass: ${JSON.stringify(seg1.filter((f) => f.level !== 'pass'))}`
  );

  const has = (segmentIndex, check, level) =>
    findings.some((f) => f.segmentIndex === segmentIndex && f.check === check && f.level === level);

  assert.ok(has(2, 'coverage', 'fail'), 'expected coverage fail at segment 2');
  assert.ok(has(3, 'mode', 'fail'), 'expected mode fail at segment 3');
  assert.ok(has(4, 'static', 'warn'), 'expected static warn at segment 4');
  assert.ok(has(5, 'textguard', 'fail'), 'expected textguard fail at segment 5');
  assert.ok(has(6, 'alignment', 'fail'), 'expected alignment fail at segment 6');
});
