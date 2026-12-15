// L3「否定：量词翻转，¬ 往里推」：¬ 从最左边一路向右滑，每越过一个量词就把它翻过来（∀ ↔ ∃），
// 落到最里面时并进 = 变成 ≠；第二行 ¬ 落进括号时把 → 换成 ∧、贴到 Q(x) 前面。
import React from 'react';
import { C, Stage, Txt, prog, timeline, useTime } from '../kit.jsx';
import { Morph, SP, layout } from './l2-demorgan.jsx';

const CAPTIONS = [
  { dur: 4.4, text: '否定从最前面出发：¬∀x ∃y (xy = 1)。' },
  { dur: 6.6, text: '¬ 往右推，每越过一个量词就把它翻过来：∀ 变 ∃，∃ 变 ∀。推到最里面，= 变成 ≠。变量名和顺序都不动。' },
  { dur: 6, text: '带箭头的也一样：¬∀x (P(x) → Q(x))。越过 ∀ 时翻成 ∃，再落进括号。' },
  { dur: 5.6, text: '箭头的否定是「前真后假」：P(x) 不动，→ 变成 ∧，¬ 贴到 Q(x) 前面。' },
  { dur: 4.4, text: '结果 ∃x (P(x) ∧ ¬Q(x))。只翻量词、不否定里面，是常见的扣分点。' },
];
const T = timeline(CAPTIONS).steps;

const Y1 = 96;
const Y2 = 236;
const r1 = (text) => ({ k: 'A', x: 300, y: Y1, text, size: 32 });
const r2 = (text) => ({ k: 'B', x: 300, y: Y2, text, size: 32 });
const ROW1 = [
  `ng:¬* q1:∀ v1:x ${SP} q2:∃ v2:y ${SP} o:( m:xy e:= one:1 c:)`,
  `q1:∃! v1:x ${SP} ng:¬* q2:∃ v2:y ${SP} o:( m:xy e:= one:1 c:)`,
  `q1:∃! v1:x ${SP} q2:∀! v2:y ${SP} ng:¬* o:( m:xy e:= one:1 c:)`,
  `q1:∃! v1:x ${SP} q2:∀! v2:y ${SP} o:( m:xy e:≠* one:1 c:) ng:¬_e`,
].map((s) => layout([r1(s)]));
const ROW2 = [
  `bn:¬* bq:∀ bv:x ${SP} bo:( bp:P(x) ba:→ bQ:Q(x) bc:)`,
  `bq:∃! bv:x ${SP} bn:¬* bo:( bp:P(x) ba:→ bQ:Q(x) bc:)`,
  `bq:∃! bv:x ${SP} bo:( bp:P(x) ba:∧* bn:¬* bQ:Q(x) bc:)`,
].map((s) => layout([r2(s)]));
const S1 = T[1].start + 0.5;
const STEPS1 = [
  { at: S1, dur: 1.1, ease: 'in' },
  { at: S1 + 1.1, dur: 0.9, ease: 'lin' },
  { at: S1 + 2, dur: 1.3, ease: 'out' },
];
const S2 = T[2].start + 1.6;
const STEPS2 = [
  { at: S2, dur: 1.2, ease: 'in' },
  { at: T[3].start + 0.2, dur: 1.6 },
];

function Scene() {
  const t = useTime();
  const enter = prog(t, 0, 0.6);
  const row2 = prog(t, T[2].start, 0.7);
  return (
    <Stage width={600} height={320}>
      <Morph frames={ROW1} steps={STEPS1} t={t} opacity={enter * (1 - 0.45 * row2)} />
      <Txt x={300} y={Y1 + 56} size={22} color={C.gray} opacity={prog(t, S1 + 3.3, 0.6) * (1 - 0.45 * row2)}>
        ≡ ¬∀x ∃y (xy = 1)
      </Txt>
      <g style={{ opacity: row2 }}>
        <Morph frames={ROW2} steps={STEPS2} t={t} />
      </g>
      <Txt x={300} y={Y2 + 56} size={22} color={C.gray} opacity={prog(t, T[4].start, 0.6)}>
        ≡ ¬∀x (P(x) → Q(x))
      </Txt>
    </Stage>
  );
}

export default { width: 600, height: 320, captions: CAPTIONS, Scene };
