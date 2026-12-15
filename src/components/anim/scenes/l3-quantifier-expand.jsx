// L3「论域有限时，量词可以拆开」：P(x) 复制三份飞到右边，论域里的 1、2、3 依次落进 x 的位置，
// 中间长出 ∧；随后 ∀ 翻成 ∃，两个 ∧ 同时转半圈变成 ∨。
import React from 'react';
import { C, Stage, Txt, prog, timeline, useTime } from '../kit.jsx';
import { Morph, SP, layout } from './l2-demorgan.jsx';

const DOMAIN = [1, 2, 3];
const CAPTIONS = [
  { dur: 4.4, text: '论域是 {1, 2, 3} 时，∀x P(x) 说的是：1、2、3 每一个都让 P 成立。' },
  { dur: 5.6, text: '把 P(x) 复制三份，论域里的 1、2、3 依次落进 x 的位置；三份之间用 ∧ 连起来，每一个都要成立。' },
  { dur: 5.4, text: '∃x P(x) 只要至少一个成立：∀ 翻成 ∃，同时每个 ∧ 转半圈变成 ∨。' },
  { dur: 4.4, text: '所以 ∀ 是一长串「且」（∧），∃ 是一长串「或」（∨）。' },
];
const T = timeline(CAPTIONS).steps;

const Y = 176;
const DY = 72;
const domainLine = { k: 'D', x: 400, y: DY, size: 28, color: C.gray, text: `{ ${DOMAIN.map((v, i) => `d${i}:${v}`).join(' , ')} }` };
const left = (q, color = '') => ({ k: 'L', x: 128, y: Y, text: `qa:${q}${color} qx:x ${SP} pa:P( px:x pc:)` });
const eq = { k: 'E', x: 226, y: Y, text: 'eq:≡' };
// 三份 P(…) 之间插入联结词 n0、n1
const chain = (parts, op) => parts.map((part, i) => (i ? `n${i - 1}:${op} ${part}` : part)).join(' ');
const right = (inner, op) => ({ k: 'R', x: 404, y: Y, text: chain(DOMAIN.map((_, i) => `a${i}:P( ${inner(i)} c${i}:)`), op) });
const F = [
  [domainLine, left('∀')],
  [domainLine, left('∀'), eq, { k: 'R', x: 404, y: Y, text: chain(DOMAIN.map((_, i) => `a${i}:P(^pa x${i}:x^px c${i}:)^pc`), '∧^qa') }],
  [domainLine, left('∀'), eq, right((i) => `x${i}:x_e${i} e${i}:${DOMAIN[i]}^d${i}*`, '∧')],
  [domainLine, left('∃'), eq, right((i) => `e${i}:${DOMAIN[i]}`, '∨')],
  [domainLine, left('∃', '!'), eq, right((i) => `e${i}:${DOMAIN[i]}`, '∨!')],
].map(layout);
const STEPS = [
  { at: T[1].start + 0.3, dur: 1.3 },
  { at: T[1].start + 1.9, dur: 1.3 },
  { at: T[2].start + 0.5, dur: 1.4 },
  { at: T[3].start + 0.3, dur: 0.8 },
];

function Scene() {
  const t = useTime();
  const enter = prog(t, 0, 0.6);
  const lab = prog(t, T[2].start + 2, 0.6);
  return (
    <Stage width={600} height={300}>
      <Txt x={336} y={DY} size={22} color={C.gray} anchor="end" opacity={enter}>论域</Txt>
      <Morph frames={F} steps={STEPS} t={t} opacity={enter} />
      <Txt x={404} y={Y + 58} size={22} color={C.inkBlue} opacity={prog(t, T[1].start + 3.4, 0.6) * (1 - lab)}>
        每一个都成立
      </Txt>
      <Txt x={404} y={Y + 58} size={22} color={C.inkBlue} opacity={lab}>
        至少一个成立
      </Txt>
      <Txt x={300} y={268} size={22} color={C.text} opacity={prog(t, T[3].start + 0.6, 0.6)}>
        ∀ ↔ 一串 ∧　　∃ ↔ 一串 ∨
      </Txt>
    </Stage>
  );
}

export default { width: 600, height: 300, captions: CAPTIONS, Scene };
