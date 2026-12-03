/*
 * Storyboard Guard: built-in demo pack.
 * Contains one deliberate example of each of the five defect classes
 * (Segments 02-06). Segment 01 is clean.
 * The SAMPLE_PACK text is a fixture; do not reword or reformat it.
 */
(function (global) {
  'use strict';
  const SG = global.SG || (global.SG = {});
  const SAMPLE_PACK = `# Sample Pack — The Herb Collectors (demo)
A six-segment demo pack. Segment 01 is clean; Segments 02-06 each contain one deliberate defect.

Segment 01 — Arrival at the Gate
Shot 1: Ye Chen stands at the village gate at dawn, satchel on his back.
Shot 2: A contract lies on the wooden table inside the shed, no readable text on its pages.
Prompt: Ye Chen stands at the village gate at dawn, satchel on his back, and says "We finally made it."
Ye Chen: "We finally made it." (Shot 1, 0s)

Segment 02 — Inside the Shed
Shot 1: Inside the herb shed, shelves of dried herbs line the wall.
Shot 2: Da Niu lies on a straw mat, eyes shut.
Prompt: Inside the herb shed. Da Niu lies still, inner voice: "So hungry..." (OS, mouth closed)
Ye Chen: "The medicine is ready, we can go." (Shot 1, 0s)
Da Niu (OS): "So hungry..." (Shot 2, 2s)

第3段 — 夜话
镜头1：油灯下，叶晨坐在桌边，大牛躺在草席上。
镜头2：桌上放着药篓和草帽。
提示词：油灯下，叶晨坐在桌边，说道："睡吧，明日还要赶路。"大牛躺在草席上，喃喃道："好饿……"
叶晨："睡吧，明日还要赶路。"（镜1，0s）
大牛（OS）："好饿……"（镜2，3s）

Segment 04 — The Chase
Shot 1: Ye Chen runs towards the village gate.
Shot 2: 大牛转身走向棚外，手里提着药篓。
Prompt: Ye Chen at the village gate. Ye Chen: "Wait for me." (Shot 1, 0s)
Ye Chen: "Wait for me." (Shot 1, 0s)

第5段 — 摊位
镜头1：坊市摊位前，叶晨拿起一张符纸端详。
镜头2：摊主身后挂着一块木牌匾。
提示词：坊市摊位前，叶晨拿起符纸端详，说道："这张符怎么卖？"
叶晨："这张符怎么卖？"（镜1，0s）

Segment 06 — Farewell
Shot 1: The gate at dusk, two figures standing still.
Shot 2: A dirt road leading away from the village.
Shot 3: The herb shed, quiet and empty.
Prompt: The gate at dusk. Li Ye: "Take care on the road." (Shot 9, 0s)
Li Ye: "Take care on the road." (Shot 9, 0s)`;
  SG.SAMPLE_PACK = SAMPLE_PACK;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SAMPLE_PACK };
  }
})(typeof window !== 'undefined' ? window : globalThis);
