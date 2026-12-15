// G2：Qₙ 由两份 Qₙ₋₁ 长出来。Q₁ 复制一份向下平移，原来那份位串前面补 0、复制的补 1，
// 对应顶点之间长出连线得到 Q₂；再把 Q₂ 整体复制、斜向平移，补位、连线得到 Q₃。点数、边数随之滚动。
import React from 'react';
import { Arrow, C, Node, Roll, Stage, Txt, blend, glide, pop, prog, timeline, useTime } from '../kit.jsx';

const SQ = 176;
const OX = 70;
const OY = 52;
// 每一位对应的平移：最低位向右，第二位向下，第三位斜向右上（与卡片 Q₃ 的画法一致）
const SHIFT = [[SQ, 0], [0, SQ], [88, -88]];
const BASE = [OX, OY + 88];
const NR = 28;
const N = 3;
const bits = (v, k) => v.toString(2).padStart(N, '0').slice(N - k);
const EDGES = [];
for (let v = 0; v < 1 << N; v += 1) for (let b = 0; b < N; b += 1) if (!(v & (1 << b))) EDGES.push([v, v | (1 << b), b]);
const vCount = (k) => 2 ** k;
const eCount = (k) => k * 2 ** (k - 1);

const CAPTIONS = [
  { dur: 3.4, text: 'Q₁：长度 1 的位串只有 0 和 1，它们差一位，连一条边。' },
  { dur: 5, text: 'Q₂：把 Q₁ 复制一份平移下去。原来那份前面补 0，复制的补 1；上下对应的两个点只差首位，连起来。' },
  { dur: 5.4, text: 'Q₃：再把整个 Q₂ 复制一份斜着平移出去，同样前面补 0 和补 1，4 条对应连线长出来。' },
  { dur: 5.6, text: `每复制一次：点数翻倍，边数 = 2 × 原来的边数 + 新连线。Q₃ 有 ${vCount(3)} 个点、${eCount(3)} 条边，每个点度数 3，与 n · 2ⁿ⁻¹ 一致。` },
];
const T = timeline(CAPTIONS).steps;
// 第 b 位的复制：何时开始平移、何时补位、何时连线
const DUP = [null, T[1].start + 0.3, T[2].start + 0.3];
const SLIDE = 1.2;
const FORMULA = ['', `2 × ${eCount(1)} + ${2 ** 1} = ${eCount(2)}`, `2 × ${eCount(2)} + ${2 ** 2} = ${eCount(3)}`];

function Scene() {
  const t = useTime();
  // 每一位当前展开了多少（0 = 复制体还叠在原处）
  const spread = [1, ...DUP.slice(1).map((s) => glide(t, s, SLIDE))];
  const born = [0, ...DUP.slice(1)]; // 第 b 位的复制体何时出现
  const prefix = DUP.map((s) => (s === null ? 1 : prog(t, s + SLIDE - 0.1, 0.5)));
  const link = DUP.map((s) => (s === null ? glide(t, 0.9, 0.7) : glide(t, s + SLIDE + 0.25, 0.8)));
  const stage = t >= DUP[2] + SLIDE + 0.25 ? 3 : t >= DUP[1] + SLIDE + 0.25 ? 2 : 1;
  const stageP = stage === 1 ? 1 : prog(t, DUP[stage - 1] + SLIDE + 0.25, 0.6);

  const pos = (v) => {
    let [x, y] = BASE;
    for (let b = 0; b < N; b += 1) if (v & (1 << b)) [x, y] = [x + SHIFT[b][0] * spread[b], y + SHIFT[b][1] * spread[b]];
    return [x, y];
  };
  const shown = (v) => {
    let top = -1;
    for (let b = 0; b < N; b += 1) if (v & (1 << b)) top = b;
    if (top < 0) return 1;
    return top === 0 ? prog(t, 0.3, 0.4) : t >= born[top] ? 1 : 0;
  };
  const labelOf = (v) => {
    // 已经补过的位数
    let k = 1;
    for (let b = 1; b < N; b += 1) if (prefix[b] >= 1) k = b + 1;
    const next = Math.min(N, k + 1);
    const p = k < N ? prefix[k] : 1;
    return { from: bits(v, k), to: p > 0 ? bits(v, next) : bits(v, k), p };
  };
  const panel = prog(t, 0.4, 0.5);

  return (
    <Stage width={620} height={400}>
      {EDGES.map(([u, v, b]) => {
        const vis = Math.min(shown(u), shown(v));
        if (vis <= 0) return null;
        const [x1, y1] = pos(u);
        const [x2, y2] = pos(v);
        // 连接第 b 位的边在第 b 次复制后长出；复制体内部的边跟着复制体一起移动
        const p = link[b];
        const fresh = b === 0 ? 0 : 1 - prog(t, DUP[b] + SLIDE + 1.05, 0.8);
        return (
          <Arrow key={`${u}-${v}`} x1={x1} y1={y1} x2={x2} y2={y2} r1={NR} r2={NR} head={false} p={p}
            color={blend(C.text, C.alert, p > 0 ? fresh : 0)} width={b === 0 ? 2 : 2.2} />
        );
      })}
      {Array.from({ length: 1 << N }, (_, v) => v)
        .sort((a, b) => b - a)
        .map((v) => {
          const s = shown(v);
          if (s <= 0) return null;
          const [x, y] = pos(v);
          const l = labelOf(v);
          const sc = v === 0 ? pop(t, 0.1) : v === 1 ? pop(t, 0.3) : 1;
          return (
            <g key={v}>
              <Node x={x} y={y} r={NR} scale={sc} />
              <Roll x={x} y={y + 1} from={l.from} to={l.to} p={l.p} size={22} weight={500} opacity={Math.min(1, sc)} />
            </g>
          );
        })}

      <g style={{ opacity: panel }}>
        <Txt x={470} y={250} size={22} color={C.gray} anchor="end">{'点数'}</Txt>
        <Roll x={484} y={250} from={String(vCount(Math.max(1, stage - 1)))} to={String(vCount(stage))} p={stageP} size={24} weight={500} anchor="start" />
        <Txt x={470} y={296} size={22} color={C.gray} anchor="end">{'边数'}</Txt>
        <Roll x={484} y={296} from={String(eCount(Math.max(1, stage - 1)))} to={String(eCount(stage))} p={stageP} size={24} weight={500} anchor="start" color={C.inkBlue} />
        <Roll x={540} y={58} from="Q₁" to={['Q₁', 'Q₂', 'Q₃'][stage - 1]} p={stageP} size={28} weight={500} />
      </g>
      <Roll x={590} y={346} anchor="end" size={22} color={C.gray} from={FORMULA[Math.max(0, stage - 2)]} to={FORMULA[stage - 1]} p={stageP} />
    </Stage>
  );
}

export default { width: 620, height: 400, captions: CAPTIONS, Scene };
