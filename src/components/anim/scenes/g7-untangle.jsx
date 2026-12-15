// G7 第 1 节：K₄ 从有交叉的画法拖成 planar representation。交叉点由线段求交实时算出，
// d 被拖进三角形 abc 时交叉点沿 ac 滑走消失；随后区域逐块填色、r 滚动计数，最后代入 r = e − v + 2。
import React from 'react';
import { Arrow, C, Node, Roll, Stage, Txt, blend, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const V = ['a', 'b', 'c', 'd'];
const START = { a: [80, 60], b: [340, 60], c: [340, 320], d: [80, 320] };
const D_END = [272, 128];
const EDGES = V.flatMap((u, i) => V.slice(i + 1).map((v) => [u, v]));
const NR = 24;
const e = EDGES.length;
const v = V.length;
// 拖动后的区域：d 在三角形 abc 内，里面三块，外面一块
const INNER = [
  { pts: ['a', 'b', 'd'], fill: C.blue },
  { pts: ['b', 'c', 'd'], fill: C.purple },
  { pts: ['c', 'a', 'd'], fill: C.yellow },
];
const r = INNER.length + 1;

const CAPTIONS = [
  { dur: 4, text: `K₄：${v} 个顶点两两相连，${e} 条边。这样画，ac 和 bd 交叉了（红圈）。` },
  { dur: 5.2, text: '把 d 拖进三角形 abc：bd 跟着移动，交叉点沿 ac 滑走，最后消失。没有交叉了，所以 K₄ 是平面图。' },
  { dur: 5, text: `数区域：里面 ${INNER.length} 块三角形，再加外面无限大的一块，r = ${r}。` },
  { dur: 5.6, text: `代入欧拉公式：e = ${e}，v = ${v}，r = e − v + 2 = ${e} − ${v} + 2 = ${e - v + 2}，和数出来的一样。` },
];
const T = timeline(CAPTIONS).steps;
const DRAG_AT = T[1].start + 0.5;
const DRAG = 2.4;
const fillAt = (k) => T[2].start + 0.4 + k * 0.85;

function cross(p1, p2, p3, p4) {
  const d = (p2[0] - p1[0]) * (p4[1] - p3[1]) - (p2[1] - p1[1]) * (p4[0] - p3[0]);
  if (Math.abs(d) < 1e-9) return null;
  const s = ((p3[0] - p1[0]) * (p4[1] - p3[1]) - (p3[1] - p1[1]) * (p4[0] - p3[0])) / d;
  const u = ((p3[0] - p1[0]) * (p2[1] - p1[1]) - (p3[1] - p1[1]) * (p2[0] - p1[0])) / d;
  return s > 0.02 && s < 0.98 && u > 0.02 && u < 0.98 ? [p1[0] + s * (p2[0] - p1[0]), p1[1] + s * (p2[1] - p1[1])] : null;
}

function Scene() {
  const t = useTime();
  // d 沿一条略微上拱的弧被拖进去
  const g = glide(t, DRAG_AT, DRAG);
  const P = { ...START, d: [mix(START.d[0], D_END[0], g) - Math.sin(Math.PI * g) * 30, mix(START.d[1], D_END[1], g) - Math.sin(Math.PI * g) * 10] };
  const hits = [];
  EDGES.forEach((e1, i) =>
    EDGES.slice(i + 1).forEach((e2) => {
      if (e1.some((x) => e2.includes(x))) return;
      const h = cross(P[e1[0]], P[e1[1]], P[e2[0]], P[e2[1]]);
      if (h) hits.push(h);
    })
  );
  const grab = prog(t, DRAG_AT - 0.4, 0.4) * (1 - prog(t, DRAG_AT + DRAG, 0.4));
  const crossOn = prog(t, 1.4, 0.5);
  const centroid = (pts) => [pts.reduce((s, q) => s + P[q][0], 0) / 3, pts.reduce((s, q) => s + P[q][1], 0) / 3];
  const counted = [0, 1, 2, 3].filter((k) => t >= fillAt(k)).length;
  const outer = prog(t, fillAt(3), 0.6);
  const formula = prog(t, T[3].start + 0.4, 0.6);
  const result = prog(t, T[3].start + 1.4, 0.6);
  const tri = ['a', 'b', 'c'].map((q) => P[q].join(' ')).join(' L');

  return (
    <Stage width={620} height={380}>
      {/* 外面的区域：一张大底板挖掉三角形 abc */}
      <path d={`M24 20 H400 V362 H24 Z M${tri} Z`} style={{ fill: C.peach, fillRule: 'evenodd', opacity: outer * 0.85 }} />
      {INNER.map((q, k) => {
        const p = prog(t, fillAt(k), 0.6);
        const [cx, cy] = centroid(q.pts);
        return (
          <g key={k}>
            <polygon points={q.pts.map((x) => P[x].join(',')).join(' ')} style={{ fill: q.fill, opacity: p, transformOrigin: `${cx}px ${cy}px`, scale: String(0.5 + 0.5 * p) }} />
            <Txt x={cx} y={cy + 4} size={22} opacity={p}>{`R${k + 1}`}</Txt>
          </g>
        );
      })}
      <Txt x={120} y={250} size={22} opacity={outer}>R4</Txt>

      {EDGES.map(([x, y], k) => (
        <Arrow key={x + y} x1={P[x][0]} y1={P[x][1]} x2={P[y][0]} y2={P[y][1]} r1={NR} r2={NR} head={false} p={prog(t, 0.2 + k * 0.12, 0.5)} color={C.text} width={2} />
      ))}
      {hits.map(([x, y], k) => (
        <circle key={k} cx={x} cy={y} r={11} style={{ fill: 'none', stroke: C.alert, strokeWidth: 2.6, opacity: crossOn }} />
      ))}
      <circle cx={P.d[0]} cy={P.d[1]} r={NR + 9} style={{ fill: 'none', stroke: C.alert, strokeWidth: 2, strokeDasharray: '5 4', opacity: grab }} />
      {V.map((q, k) => (
        <Node key={q} x={P[q][0]} y={P[q][1]} r={NR} label={q} size={24} scale={pop(t, 0.05 + k * 0.08)} />
      ))}

      {/* 右栏：e、v、r 三个量 */}
      {[
        ['e', String(e), 0.8],
        ['v', String(v), 1.0],
      ].map(([k, val, at], n) => (
        <Txt key={k} x={450} y={70 + n * 46 + (1 - prog(t, at, 0.5)) * 8} size={26} anchor="start" opacity={prog(t, at, 0.5)}>
          {`${k} = ${val}`}
        </Txt>
      ))}
      <g style={{ opacity: prog(t, T[2].start + 0.1, 0.5) }}>
        <Txt x={450} y={162} size={26} anchor="start">r =</Txt>
        <Roll x={492} y={162} anchor="start" from={String(Math.max(0, counted - 1))} to={String(counted)} p={counted ? prog(t, fillAt(counted - 1), 0.35) : 1} size={26} weight={500} color={C.alert} />
      </g>
      <line x1={440} y1={200} x2={440 + 160 * formula} y2={200} style={{ stroke: C.border, strokeWidth: 1.5 }} />
      <Txt x={440} y={236 + (1 - formula) * 10} size={24} anchor="start" opacity={formula}>
        r = e − v + 2
      </Txt>
      <Txt x={440} y={274 + (1 - formula) * 10} size={24} anchor="start" opacity={formula}>
        {`= ${e} − ${v} + 2`}
      </Txt>
      <Txt x={440} y={312 + (1 - result) * 10} size={24} weight={500} anchor="start" color={blend(C.text, C.alert, result)} opacity={result}>
        {`= ${e - v + 2}`}
      </Txt>
    </Stage>
  );
}

export default { width: 620, height: 380, captions: CAPTIONS, Scene };
