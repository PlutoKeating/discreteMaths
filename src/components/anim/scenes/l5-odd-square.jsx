// L5「先看一个最小的例子」：奇数的平方是奇数。先抽查 3、5、7，再让 n 的定义 2k + 1 飞进 n²，
// 一步步展开、提出 2，凑成「2 × 整数 + 1」；最后 k 滚过 1、2、3，数值（代码算出）正好对上开头抽查的三个数。
import React from 'react';
import { C, Roll, Stage, Txt, prog, timeline, useTime } from '../kit.jsx';
import { Morph, layout } from './l2-demorgan.jsx';

const SAMPLES = [1, 2, 3].map((k) => {
  const n = 2 * k + 1;
  const inner = 2 * k * k + 2 * k;
  if (n * n !== 2 * inner + 1 || n * n % 2 !== 1) throw new Error('奇数平方算错了');
  return { k, n, sq: n * n, inner };
});

const CAPTIONS = [
  { dur: 5, text: `先试几个：${SAMPLES.map((s) => `${s.n}² = ${s.sq}`).join('，')}，都是奇数。可整数有无穷多个，一个个试永远试不完。` },
  { dur: 4.4, text: '任取一个奇数 n，按定义写成 n = 2k + 1，k 是某个整数。' },
  { dur: 4.2, text: '把 2k + 1 整个代进 n²：n² = (2k + 1)²。' },
  { dur: 3.8, text: '展开：(2k + 1)² = 4k² + 4k + 1。' },
  { dur: 5.4, text: '前两项提出一个 2：2(2k² + 2k) + 1。括号里是整数，形状正是「2 乘整数再加 1」，所以 n² 是奇数。' },
  { dur: 6, text: `k 取什么都成立：k = ${SAMPLES.map((s) => s.k).join('、')} 时，n 就是开头试过的 ${SAMPLES.map((s) => s.n).join('、')}。这一段推导一次管住了所有奇数。` },
];
const T = timeline(CAPTIONS).steps;

const DEF = { k: 'D', x: 300, y: 118, size: 28, color: C.inkBlue, text: 'gn:n ge:= g2:2 gk:k gp:+ g1:1' };
const Y = 196;
const F = [
  [{ k: 'M', x: 300, y: Y, text: 'L:n² e:=', size: 32 }],
  [DEF, { k: 'M', x: 300, y: Y, text: 'L:n² e:=', size: 32 }],
  [DEF, { k: 'M', x: 300, y: Y, size: 32, text: 'L:n² e:= o:(^g2 d2:2^g2 dk:k^gk dp:+^gp d1:1^g1 c:)^g1 sq:²' }],
  [DEF, { k: 'M', x: 300, y: Y, size: 32, text: 'L:n² e:= a:4k²^d2 p1:+^dp b:4k^dk p2:+ d1:1' }],
  [DEF, { k: 'M', x: 300, y: Y, size: 32, text: 'L:n² e:= t2:2^a* o2:(^a a:2k² p1:+ b:2k c2:)^b p2:+ d1:1*' }],
].map(layout);
const STEPS = [
  { at: T[1].start + 0.3, dur: 0.9 },
  { at: T[2].start + 0.3, dur: 1.4 },
  { at: T[3].start + 0.3, dur: 1.3 },
  { at: T[4].start + 0.3, dur: 1.4 },
];

function Scene() {
  const t = useTime();
  const enter = prog(t, 2.6, 0.6);
  const samplesDim = prog(t, T[1].start, 0.6);
  const shape = prog(t, T[4].start + 2, 0.6);
  // 结尾：k 依次滚成 1、2、3
  const kAt = SAMPLES.map((_, i) => T[5].start + 0.4 + i * 1.6);
  let i = -1;
  kAt.forEach((a, j) => {
    if (t >= a) i = j;
  });
  const kp = i >= 0 ? prog(t, kAt[i], 0.5) : 0;
  const cur = SAMPLES[Math.max(0, i)];
  const prev = SAMPLES[Math.max(0, i - 1)];
  const line = (s) => `k = ${s.k}：n = ${s.n}，n² = 2·${s.inner} + 1 = ${s.sq}`;
  return (
    <Stage width={600} height={340}>
      {SAMPLES.map((s, j) => {
        const p = prog(t, 0.3 + j * 0.7, 0.5);
        return (
          <g key={s.n} style={{ opacity: p * (1 - 0.6 * samplesDim) }}>
            <Txt x={140 + j * 160} y={50 + (1 - p) * 12} size={26} color={C.text}>{`${s.n}² = ${s.sq}`}</Txt>
            <Txt x={140 + j * 160 + 72} y={50} size={22} color={C.inkBlue} opacity={prog(t, 0.6 + j * 0.7, 0.4)}>✓</Txt>
          </g>
        );
      })}
      <Txt x={300} y={88} size={22} color={C.gray} opacity={prog(t, 2.4, 0.5) * (1 - samplesDim)}>…… 试不完</Txt>
      <Morph frames={F} steps={STEPS} t={t} opacity={enter} />
      <Txt x={300} y={Y + 54} size={22} color={C.alert} opacity={shape}>2 × 整数 + 1 ⇒ 奇数</Txt>
      <Roll x={300} y={302} from={line(prev)} to={line(cur)} p={i > 0 ? kp : 1} size={22} color={C.inkBlue} opacity={i >= 0 ? prog(t, kAt[0], 0.5) : 0} />
    </Stage>
  );
}

export default { width: 600, height: 340, captions: CAPTIONS, Scene };
