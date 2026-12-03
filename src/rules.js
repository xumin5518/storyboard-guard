/*
 * Storyboard Guard keyword lists.
 * data only — edit keywords here, check logic lives in checks.js
 *
 * To add a keyword, copy an existing line, change the text inside the quotes,
 * and keep the comma at the end of the line.
 */
(function (global) {
  'use strict';
  const SG = global.SG || (global.SG = {});

  // Words or phrases that describe motion. Still-frame shot descriptions must not use them.
  const MOTION_WORDS = [
    // English
    'runs towards',
    'running',
    'walks towards',
    'walks away',
    'turns and walks',
    'turns around',
    'charges at',
    'rushes',
    'leaps',
    'jumps',
    'spins',
    'swings',
    'raises his arm',
    'raises her arm',
    'reaches out',
    'steps forward',
    'steps back',
    'falls',
    'stands up',
    'sits down',
    'waves',
    'nods',
    'shakes his head',
    'shakes her head',
    // Chinese
    '奔跑',
    '跑向',
    '冲向',
    '冲出',
    '转身走',
    '转身',
    '行走',
    '走来',
    '走去',
    '迈步',
    '抬手',
    '伸手',
    '挥手',
    '点头',
    '摇头',
    '站起',
    '起身',
    '坐下',
    '跌倒',
    '摔倒',
    '跳起',
    '跃起',
    '旋转',
    '挥剑',
    '挥刀',
    '出拳',
    '踢'
  ];

  // Props that would show readable text in the rendered image.
  const TEXT_PROPS = [
    // English
    'contract',
    'letter',
    'book page',
    'open book',
    'talisman',
    'shop sign',
    'signboard',
    'plaque',
    'scroll',
    'notice',
    'poster',
    'newspaper',
    'ledger',
    'map',
    // Chinese
    '契纸',
    '合同',
    '书信',
    '信件',
    '书页',
    '书本',
    '符纸',
    '符箓',
    '店招',
    '牌匾',
    '招牌',
    '告示',
    '海报',
    '报纸',
    '账本',
    '卷轴',
    '地图'
  ];

  // Markers saying a text prop is drawn without readable text.
  const WORDLESS_MARKERS = [
    // English
    'no readable text',
    'wordless',
    'text-free',
    'no text',
    'blank page',
    'blank paper',
    'illegible',
    'no legible text',
    'without text',
    // Chinese
    '无字',
    '不出现文字',
    '无文字',
    '空白纸',
    '空白页',
    '不可读',
    '无可读文字',
    '不显示文字'
  ];

  // Markers for inner voice or voice-over, where the character's mouth stays closed.
  const OS_MARKERS = [
    // English
    'OS',
    'voice-over',
    'voiceover',
    'inner voice',
    'inner monologue',
    'mouth closed',
    'lips still',
    'no lip movement',
    'V.O.',
    // Chinese
    '内心',
    '画外音',
    '心声',
    '默念',
    '闭口',
    '不动嘴',
    '嘴唇不动'
  ];

  const RULES = { MOTION_WORDS, TEXT_PROPS, WORDLESS_MARKERS, OS_MARKERS };

  SG.MOTION_WORDS = MOTION_WORDS;
  SG.TEXT_PROPS = TEXT_PROPS;
  SG.WORDLESS_MARKERS = WORDLESS_MARKERS;
  SG.OS_MARKERS = OS_MARKERS;
  SG.RULES = RULES;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MOTION_WORDS, TEXT_PROPS, WORDLESS_MARKERS, OS_MARKERS, RULES };
  }
})(typeof window !== 'undefined' ? window : globalThis);
