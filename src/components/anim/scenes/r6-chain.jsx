// R6 开头的例子：R、S 对称，证 R ∩ S 对称。四步走成一条连贯的动作链：
// (a,b) 落进交集 → 分身成「∈ R」「∈ S」两份 → 各自把 a、b 沿弧线对调成 (b,a) → 两份合回交集。
// 底部四个步骤标签随动作依次点亮，最后一个光点沿整条链走一遍。
import React from 'react';
import { Box, C, Stage, Txt, blend, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const CAPTIONS = [
  { dur: 3.8, text: '第 1 步 · 任取一对，假设前件：(a,b) ∈ R ∩ S。它落在两个圈重叠的地方。' },
  { dur: 3.8, text: '第 2 步 · 拆开交集：(a,b) ∈ R，并且 (a,b) ∈ S。一份变两份，各归各的关系。' },
  { dur: 4.4, text: '第 3 步 · 用已知：R 对称，R 里的 (a,b) 翻成 (b,a)；S 对称，S 里的也翻成 (b,a)。' },
  { dur: 4, text: '第 4 步 · 合上：(b,a) 既在 R 里又在 S 里，所以 (b,a) ∈ R ∩ S。' },
  { dur: 4.6, text: '假设前件 → 拆开 → 用已知 → 合回。(a,b) 是任取的，所以 R ∩ S 对称。' },
];
const T = timeline(CAPTIONS).steps;

const LENS = [300, 168];
const SIDE = [[148, 168], [452, 168]];
const STEPS = ['假设前件', '拆开', '用已知', '合回'];
const CHIP_X = (k) => 84 + k * 144;
const CHIP_Y = 316;

// 一个可以把 a、b 对调的 (a,b)：swap 从 0 到 1 时 a 走上弧、b 走下弧
function PairToken({ x, y, swap = 0, opacity = 1, color = C.text, suffix, suffixOn = 0 }) {
  const ax = mix(-17, 17, swap);
  const bx = mix(17, -17, swap);
  const lift = Math.sin(Math.PI * swap) * 20;
  return (
    <g style={{ opacity, translate: `${x}px ${y}px` }}>
      <Txt x={-36} y={0} size={28} color={color}>(</Txt>
      <Txt x={ax} y={-lift} size={28} color={color} italic>a</Txt>
      <Txt x={0} y={4} size={28} color={color}>,</Txt>
      <Txt x={bx} y={lift} size={28} color={color} italic>b</Txt>
      <Txt x={36} y={0} size={28} color={color}>)</Txt>
      {suffix && (
        <Txt x={0} y={36 + (1 - suffixOn) * 8} size={22} color={C.gray} opacity={suffixOn}>{suffix}</Txt>
      )}
    </g>
  );
}

function Scene() {
  const t = useTime();
  const enter = glide(t, 0.6, 1.1);
  const split = glide(t, T[1].start + 0.3, 1.2);
  const flip = [glide(t, T[2].start + 0.4, 1.1), glide(t, T[2].start + 1.3, 1.1)];
  const merge = glide(t, T[3].start + 0.3, 1.2);
  const lensGlow = prog(t, T[3].start + 1.3, 0.6);
  const chipAt = [0.7, T[1].start + 0.3, T[2].start + 0.4, T[3].start + 0.3];
  const runner = glide(t, T[4].start + 0.4, 2.4);
  const sideLabel = [prog(t, T[2].start + 0.9, 0.5), prog(t, T[2].start + 1.8, 0.5)];

  // 交集的位置：从上方落入，拆成两份，再合回
  const startY = 40;
  const pairs = [0, 1].map((s) => {
    const x = mix(LENS[0], SIDE[s][0], split * (1 - merge));
    const y = mix(startY, LENS[1], enter) - Math.sin(Math.PI * split) * 26 * (1 - merge);
    return [x, y];
  });
  const rx = mix(CHIP_X(0), CHIP_X(3), runner);

  return (
    <Stage width={600} height={350}>
      <clipPath id="r6c-r">
        <ellipse cx={230} cy={168} rx={170} ry={112} />
      </clipPath>
      <ellipse cx={230} cy={168} rx={170} ry={112} style={{ fill: C.blue, opacity: 0.7, stroke: C.inkBlue, strokeWidth: 1.5 }} />
      <ellipse cx={370} cy={168} rx={170} ry={112} style={{ fill: C.purple, opacity: 0.55, stroke: C.text, strokeWidth: 1.5, strokeOpacity: 0.35 }} />
      <g clipPath="url(#r6c-r)">
        <ellipse cx={370} cy={168} rx={170} ry={112} style={{ fill: C.yellow, opacity: lensGlow * 0.95, stroke: C.alert, strokeWidth: 3 * lensGlow }} />
      </g>
      <Txt x={100} y={84} size={26} weight={500} color={C.inkBlue}>R</Txt>
      <Txt x={500} y={84} size={26} weight={500}>S</Txt>
      <Txt x={300} y={252} size={22} color={C.gray} opacity={1 - split + merge}>R ∩ S</Txt>

      {pairs.map(([x, y], s) => (
        <PairToken
          key={s}
          x={x}
          y={y}
          swap={flip[s]}
          opacity={prog(t, 0.4, 0.4) * (s === 0 ? 1 : split > 0 && merge < 1 ? 1 : 0)}
          color={blend(C.text, C.alert, flip[s] * (1 - lensGlow))}
          suffix={s === 0 ? '∈ R' : '∈ S'}
          suffixOn={split * (1 - merge)}
        />
      ))}
      {['R 对称', 'S 对称'].map((label, s) => (
        <Txt key={label} x={SIDE[s][0]} y={110 - (1 - sideLabel[s]) * 8} size={22} color={C.alert} opacity={sideLabel[s] * (1 - merge)}>
          {label}
        </Txt>
      ))}

      {/* 底部的步骤链 */}
      {STEPS.map((label, k) => {
        const on = prog(t, chipAt[k], 0.5);
        const bump = runner > 0 && runner < 1 ? Math.max(0, 1 - Math.abs(rx - CHIP_X(k)) / 60) : 0;
        return (
          <g key={label}>
            {k > 0 && <line x1={CHIP_X(k - 1) + 56} y1={CHIP_Y} x2={mix(CHIP_X(k - 1) + 56, CHIP_X(k) - 56, on)} y2={CHIP_Y} style={{ stroke: C.gray, strokeWidth: 1.8 }} />}
            <Box x={CHIP_X(k) - 54} y={CHIP_Y - 19} w={108} h={38} r={19} fill={blend(blend(C.neutral, C.peach, on), C.yellow, bump)} stroke="none" scale={pop(t, chipAt[k]) * (1 + 0.08 * bump)} />
            <Txt x={CHIP_X(k)} y={CHIP_Y + 1} size={22} opacity={on}>{label}</Txt>
          </g>
        );
      })}
      <circle cx={rx} cy={CHIP_Y - 26} r={6} style={{ fill: C.alert, opacity: runner > 0 && runner < 1 ? 1 : 0 }} />
    </Stage>
  );
}

export default { width: 600, height: 350, captions: CAPTIONS, Scene };
