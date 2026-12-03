const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parsePack } = require('../src/parser.js');

function hasDialogue(segment, expected) {
  return segment.dialogues.some(
    (d) =>
      typeof d.text === 'string' &&
      d.text.includes(expected.text) &&
      d.speaker === expected.speaker &&
      d.mode === expected.mode &&
      d.shotRef === expected.shotRef &&
      d.offsetSec === expected.offsetSec
  );
}

test('parses English segment headings in order', () => {
  const pack = `Segment 01
Shot 1 A road at dusk.

SEG 2
Shot 1 A village gate.
`;
  const { segments } = parsePack(pack);
  assert.equal(segments.length, 2);
  assert.equal(segments[0].index, 1);
  assert.equal(segments[1].index, 2);
  assert.ok(segments[0].heading.includes('Segment 01'));
  assert.ok(segments[1].heading.includes('SEG 2'));
});

test('parses Chinese segment headings', () => {
  const pack = `第1段
镜1 山路，黄昏。

第2段
镜1 村口。
`;
  const { segments } = parsePack(pack);
  assert.equal(segments.length, 2);
  assert.equal(segments[0].index, 1);
  assert.equal(segments[1].index, 2);
});

test('mixed Chinese-English pack parses segments, shots, prompts and dialogues', () => {
  const pack = `Segment 01
Shot 1 Two travelers reach the village gate.
Shot 2 Close-up on Ye Chen, then Da Niu.
Prompt: Dusk, dusty road, Ye Chen smiles and says "We made it."
Ye Chen: "We made it." (Shot 2, 0s)
Da Niu (OS): "So hungry..." (Shot 2, 4s)

第2段
镜头1 叶晨把药包递给李爷。
提示词：药铺内，暖光，叶晨把药交给李爷。
叶晨："李爷，我们来交药。"（镜1，0s）
`;
  const { segments } = parsePack(pack);
  assert.equal(segments.length, 2);

  const [seg1, seg2] = segments;
  assert.equal(seg1.shots.length, 2);
  assert.equal(seg1.shots[0].n, 1);
  assert.equal(seg1.shots[1].n, 2);
  assert.equal(seg1.promptBasis, 'prompt');
  assert.ok(seg1.promptText.includes('We made it'));
  assert.ok(
    hasDialogue(seg1, { text: 'We made it.', speaker: 'Ye Chen', mode: 'spoken', shotRef: 2, offsetSec: 0 })
  );
  assert.ok(
    hasDialogue(seg1, { text: 'So hungry...', speaker: 'Da Niu', mode: 'os', shotRef: 2, offsetSec: 4 })
  );

  assert.ok(seg2.promptText.includes('李爷'));
  assert.ok(
    hasDialogue(seg2, { text: '李爷，我们来交药。', speaker: '叶晨', mode: 'spoken', shotRef: 1, offsetSec: 0 })
  );
});

test('classifies OS dialogue from Chinese markers and strips them from the speaker', () => {
  const pack = `第1段
镜1 村口。
镜2 大牛摸着肚子。
大牛（OS）："好饿……"（镜2，3s）
`;
  const { segments } = parsePack(pack);
  assert.equal(segments.length, 1);
  assert.ok(
    hasDialogue(segments[0], { text: '好饿……', speaker: '大牛', mode: 'os', shotRef: 2, offsetSec: 3 })
  );
});

test('returns no segments when there are no headings', () => {
  const pack = `This is just a note about the story.
It has no headings at all.
这里只是一些说明文字。
`;
  const { segments } = parsePack(pack);
  assert.equal(segments.length, 0);
});

test('a Segment mention mid-line does not start a segment', () => {
  const pack = `This pack mentions Segment 01 in prose only.

Segment 01
Shot 1 A road at dusk.
`;
  const { segments } = parsePack(pack);
  assert.equal(segments.length, 1);
});

test('never throws on odd input', () => {
  assert.equal(parsePack('').segments.length, 0);
  assert.deepEqual(parsePack(null), { segments: [] });
  assert.deepEqual(parsePack(42), { segments: [] });
});

test('parses timecode offsets', () => {
  const pack = `Segment 01
Shot 1 A long walk.
Ye Chen: "Almost there." (Shot 1, 1:05)
`;
  const { segments } = parsePack(pack);
  assert.equal(segments.length, 1);
  assert.ok(
    hasDialogue(segments[0], { text: 'Almost there.', speaker: 'Ye Chen', mode: 'spoken', shotRef: 1, offsetSec: 65 })
  );
});

test('segment without a prompt block reports promptBasis segment', () => {
  const pack = `Segment 01
Shot 1 A road at dusk.
Ye Chen: "Keep going." (Shot 1, 2s)
`;
  const { segments } = parsePack(pack);
  assert.equal(segments.length, 1);
  assert.equal(segments[0].promptBasis, 'segment');
  assert.equal(segments[0].promptText, '');
});
