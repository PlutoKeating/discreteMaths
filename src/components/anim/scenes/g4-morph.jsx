// G4 开头的课件例：按 f 给 G₁ 改名（顶点标签滚动成 G₂ 的名字），再让 G₁ 的顶点沿弧线滑到 G₂ 同名顶点的位置，
// 边跟着拉伸变形；落定后逐条核对 G₁ 的边改名后都落在 G₂ 的边上。f 是否保边由代码检查。
import React from 'react';
import { Arrow, C, Node, Roll, Stage, Txt, along, blend, glide, prog, timeline, useTime } from '../kit.jsx';

const NR = 24;
const G1P = { a: [0, 0], b: [80, 0], c: [0, 80], d: [80, 80] };
const G2P = { 1: [250, 0], 2: [250, 50], 3: [200, 95], 4: [300, 95] };
const P1 = Object.fromEntries(Object.entries(G1P).map(([k, [x, y]]) => [k, [60 + x * 2.2, 92 + y * 2.2]]));
const P2 = Object.fromEntries(Object.entries(G2P).map(([k, [x, y]]) => [k, [370 + (x - 200) * 2.2, 92 + y * 2.2]]));
const E1 = 'a-b a-c a-d b-d c-d'.split(' ').map((s) => s.split('-'));
const E2 = '1-3 1-4 2-3 2-4 3-4'.split(' ').map((s) => s.split('-'));
const F = { a: '3', b: '1', c: '2', d: '4' };
const inE2 = (x, y) => E2.some(([u, v]) => (u === x && v === y) || (u === y && v === x));
const MAPPED = E1.map(([u, v]) => [F[u], F[v]]);
if (MAPPED.length !== E2.length || !MAPPED.every(([x, y]) => inE2(x, y))) throw new Error('g4-morph: f is not an isomorphism');

const CHECK = 0.5;
const CAPTIONS = [
  { dur: 3.6, text: `G₁、G₂ 各 ${Object.keys(P1).length} 个点、${E1.length} 条边，画法不同。` },
  { dur: 4.6, text: `按 f 给 G₁ 的顶点改名：${Object.entries(F).map(([u, v]) => `f(${u}) = ${v}`).join('，')}。` },
  { dur: 4.6, text: '每个顶点沿弧线挪到 G₂ 里同名顶点的位置，边跟着拉伸变形。' },
  {
    dur: 1 + E1.length * CHECK + 3.6,
    text: `落定后，G₁ 的 ${E1.length} 条边改名成 ${MAPPED.map((e) => e.join('')).join('、')}，与 G₂ 的边逐条重合：f 保边，G₁ ≅ G₂。`,
  },
];
const T = timeline(CAPTIONS).steps;
const RENAME = (k) => T[1].start + 0.4 + k * 0.45;
const MOVE = (k) => T[2].start + 0.3 + k * 0.15;
const MOVE_DUR = 1.6;
const checkAt = (k) => T[3].start + 0.4 + k * CHECK;

function Scene() {
  const t = useTime();
  const verts = Object.keys(P1);
  const pos = (v, k) => along(...P1[v], ...P2[F[v]], glide(t, MOVE(k), MOVE_DUR), 50);
  const ghost = prog(t, 0.2, 0.6);
  const checked = E1.filter((_, k) => t >= checkAt(k)).length;
  const done = prog(t, checkAt(E1.length - 1) + 0.4, 0.6);
  return (
    <Stage width={620} height={410}>
      {/* G₂：目标位置 */}
      <g style={{ opacity: ghost }}>
        {E2.map(([u, v], k) => {
          const hit = E1.findIndex(([x, y]) => [F[x], F[y]].sort().join() === [u, v].sort().join());
          const flash = prog(t, checkAt(hit), 0.25) * (1 - prog(t, checkAt(hit) + 0.3, 0.5));
          return (
            <g key={k}>
              <Arrow x1={P2[u][0]} y1={P2[u][1]} x2={P2[v][0]} y2={P2[v][1]} r1={NR} r2={NR} head={false} color={C.gray} width={2} dashed />
              <Arrow x1={P2[u][0]} y1={P2[u][1]} x2={P2[v][0]} y2={P2[v][1]} r1={NR} r2={NR} head={false} color={C.alert} width={7} opacity={flash} />
            </g>
          );
        })}
        {Object.entries(P2).map(([v, [x, y]]) => (
          <g key={v}>
            <circle cx={x} cy={y} r={NR} style={{ fill: C.surface, stroke: C.gray, strokeWidth: 1.5, strokeDasharray: '5 4' }} />
            <Txt x={x} y={y + 1} size={22} color={C.gray}>{v}</Txt>
          </g>
        ))}
      </g>

      {/* G₁：改名、移动 */}
      {E1.map(([u, v], k) => {
        const [x1, y1] = pos(u, verts.indexOf(u));
        const [x2, y2] = pos(v, verts.indexOf(v));
        const ok = prog(t, checkAt(k), 0.3);
        return (
          <Arrow key={k} x1={x1} y1={y1} x2={x2} y2={y2} r1={NR} r2={NR} head={false} p={prog(t, 0.2 + k * 0.15, 0.6)}
            color={blend(C.text, C.inkBlue, ok)} width={2.4 + ok * 1.2} />
        );
      })}
      {verts.map((v, k) => {
        const [x, y] = pos(v, k);
        const r = prog(t, RENAME(k), 0.5);
        return (
          <g key={v}>
            <Node x={x} y={y} r={NR} fill={blend(C.surface, C.yellow, r * (1 - done))} />
            <Roll x={x} y={y + 1} from={v} to={r > 0 ? F[v] : v} p={r} size={24} weight={500} />
          </g>
        );
      })}

      <Txt x={148} y={334} size={24} weight={500} opacity={ghost * (1 - prog(t, T[2].start + 0.3, 0.5))}>G₁</Txt>
      <Txt x={480} y={352} size={24} weight={500} opacity={ghost}>G₂</Txt>
      {verts.map((v, k) => {
        const p = prog(t, RENAME(k), 0.5);
        return (
          <Txt key={v} x={70 + k * 80 + (1 - p) * 10} y={386} size={22} color={C.inkYellow} weight={500} opacity={p}>
            {`${v} → ${F[v]}`}
          </Txt>
        );
      })}
      <g style={{ opacity: prog(t, checkAt(0) - 0.2, 0.4) }}>
        <Txt x={530} y={34} size={22} color={C.gray} anchor="end">重合的边</Txt>
        <Roll x={542} y={34} anchor="start" from={`${Math.max(0, checked - 1)} / ${E1.length}`} to={`${checked} / ${E1.length}`}
          p={checked > 0 ? prog(t, checkAt(checked - 1), 0.3) : 1} size={22} weight={500} />
      </g>
      <Txt x={600} y={386} size={24} weight={500} color={C.inkBlue} anchor="end" opacity={done}>G₁ ≅ G₂</Txt>
    </Stage>
  );
}

export default { width: 620, height: 410, captions: CAPTIONS, Scene };
