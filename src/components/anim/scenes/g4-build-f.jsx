// G4 例 1（Q9a）：按度数配对构造 f。两图顶点先按度数渐变上色分组；再逐对配对，
// 被配上的两个顶点同时扩出圆环，下方滑入「u → v」；最后 G 的顶点沿弧线滑到 f(u) 的位置，8 条边逐条落在 H 的边上。
import React from 'react';
import { Arrow, C, Node, Roll, Stage, Txt, along, blend, glide, prog, timeline, useTime } from '../kit.jsx';

const S = 1.6;
const NR = 22;
const place = (raw, ox, oy) => {
  const minX = Math.min(...Object.values(raw).map(([x]) => x));
  return Object.fromEntries(Object.entries(raw).map(([k, [x, y]]) => [k, [ox + (x - minX) * S, oy + y * S]]));
};
const PG = place({ u1: [0, 0], u2: [90, 0], u5: [0, 90], u4: [90, 90], u3: [160, 90] }, 50, 74);
const PH = place({ v1: [315, 0], v2: [395, 10], v5: [270, 45], v4: [330, 100], v3: [420, 80] }, 350, 74);
const EG = 'u1-u2 u1-u5 u1-u4 u2-u5 u2-u4 u2-u3 u4-u5 u3-u4'.split(' ').map((s) => s.split('-'));
const EH = 'v1-v5 v1-v4 v1-v3 v5-v2 v5-v3 v5-v4 v2-v3 v4-v3'.split(' ').map((s) => s.split('-'));
const degOf = (E, v) => E.filter((e) => e.includes(v)).length;
const F = { u3: 'v2', u2: 'v3', u4: 'v5', u1: 'v1', u5: 'v4' }; // 按配对顺序
const ORDER = Object.keys(F);
const sameEdge = (a, b) => (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0]);
const IMG = EG.map(([u, v]) => [F[u], F[v]]);
if (!ORDER.every((u) => degOf(EG, u) === degOf(EH, F[u])) || !IMG.every((e) => EH.some((h) => sameEdge(e, h))) || IMG.length !== EH.length) {
  throw new Error('g4-build-f: f is not an isomorphism');
}
const SUBS = ['', '₁', '₂', '₃', '₄', '₅'];
const pretty = (v) => v[0] + SUBS[Number(v[1])];
const DEG_FILL = { 4: C.purple, 3: C.blue, 2: C.yellow };

const CAPTIONS = [
  { dur: 4.6, text: '第 1 步：两边各按度数分组。紫色度 4，蓝色度 3，黄色度 2；只能同色配同色。' },
  { dur: 3.8, text: '度 2 各只有一个：u₃ 只能配 v₂。' },
  { dur: 6.2, text: 'u₃ 的邻居 u₂、u₄ 只能配 v₂ 的邻居 v₃、v₅，取 u₂ → v₃、u₄ → v₅。剩下度 3 的 u₁、u₅ 配 v₁、v₄。' },
  { dur: 0.6 + 1.8 + EG.length * 0.35 + 3, text: `把 G 的顶点按 f 挪到 H 上：${EG.length} 条边逐条落在 H 的边上，f 是双射且保边，G ≅ H。` },
];
const T = timeline(CAPTIONS).steps;
const pairAt = [T[1].start + 0.3, T[2].start + 0.3, T[2].start + 1.4, T[2].start + 2.8, T[2].start + 3.8];
const MOVE = T[3].start + 0.4;
const MOVE_DUR = 1.6;
const checkAt = (k) => MOVE + MOVE_DUR + 0.2 + k * 0.35;

function Scene() {
  const t = useTime();
  const group = (k) => prog(t, 0.5 + k * 0.12, 0.6);
  const pos = (u) => along(...PG[u], ...PH[F[u]], glide(t, MOVE + ORDER.indexOf(u) * 0.1, MOVE_DUR), -40);
  const checked = EG.filter((_, k) => t >= checkAt(k)).length;
  const fadeH = 1 - 0.5 * prog(t, MOVE, 0.6);
  const ring = (at) => {
    const p = prog(t, at, 0.8);
    return p > 0 && p < 1 ? p : 0;
  };
  return (
    <Stage width={620} height={390}>
      {/* H */}
      <g style={{ opacity: fadeH }}>
        {EH.map(([u, v], k) => {
          const hit = IMG.findIndex((e) => sameEdge(e, [u, v]));
          const fl = prog(t, checkAt(hit), 0.25) * (1 - prog(t, checkAt(hit) + 0.3, 0.5));
          return (
            <g key={k}>
              <Arrow x1={PH[u][0]} y1={PH[u][1]} x2={PH[v][0]} y2={PH[v][1]} r1={NR} r2={NR} head={false} color={C.text} width={2} />
              <Arrow x1={PH[u][0]} y1={PH[u][1]} x2={PH[v][0]} y2={PH[v][1]} r1={NR} r2={NR} head={false} color={C.alert} width={7} opacity={fl} />
            </g>
          );
        })}
        {Object.entries(PH).map(([v, [x, y]], k) => (
          <Node key={v} x={x} y={y} r={NR} label={pretty(v)} size={22} fill={blend(C.surface, DEG_FILL[degOf(EH, v)], group(k))} />
        ))}
      </g>
      {/* G：配对时扩圈，最后滑到 H 上 */}
      {EG.map(([u, v], k) => {
        const [x1, y1] = pos(u);
        const [x2, y2] = pos(v);
        const ok = prog(t, checkAt(k), 0.3);
        return <Arrow key={k} x1={x1} y1={y1} x2={x2} y2={y2} r1={NR} r2={NR} head={false} color={blend(C.text, C.inkBlue, ok)} width={2.2 + ok * 1.4} />;
      })}
      {ORDER.map((u, k) => {
        const [x, y] = pos(u);
        const r = ring(pairAt[k]);
        const [hx, hy] = PH[F[u]];
        const named = prog(t, MOVE + MOVE_DUR - 0.2, 0.5);
        return (
          <g key={u}>
            <circle cx={x} cy={y} r={NR + 4 + r * 18} style={{ fill: 'none', stroke: C.alert, strokeWidth: 2.4, opacity: r ? 1 - r : 0 }} />
            <circle cx={hx} cy={hy} r={NR + 4 + r * 18} style={{ fill: 'none', stroke: C.alert, strokeWidth: 2.4, opacity: r ? 1 - r : 0 }} />
            <Node x={x} y={y} r={NR} fill={blend(C.surface, DEG_FILL[degOf(EG, u)], group(k))} />
            <Roll x={x} y={y + 1} from={pretty(u)} to={named > 0 ? pretty(F[u]) : pretty(u)} p={named} size={22} />
          </g>
        );
      })}

      {ORDER.map((u, k) => {
        const p = prog(t, pairAt[k] + 0.2, 0.5);
        return (
          <Txt key={u} x={90 + k * 110 + (1 - p) * 12} y={322} size={22} weight={500} opacity={p}>
            {`${pretty(u)} → ${pretty(F[u])}`}
          </Txt>
        );
      })}
      <g style={{ opacity: prog(t, checkAt(0) - 0.2, 0.4) }}>
        <Txt x={330} y={366} size={22} color={C.gray} anchor="end">落在 H 上的边</Txt>
        <Roll x={342} y={366} anchor="start" from={`${Math.max(0, checked - 1)} / ${EG.length}`} to={`${checked} / ${EG.length}`}
          p={checked > 0 ? prog(t, checkAt(checked - 1), 0.3) : 1} size={22} weight={500} />
      </g>
      <Txt x={178} y={26} size={24} weight={500} opacity={1 - prog(t, MOVE, 0.5)}>G</Txt>
      <Txt x={470} y={26} size={24} weight={500}>H</Txt>
    </Stage>
  );
}

export default { width: 620, height: 390, captions: CAPTIONS, Scene };
