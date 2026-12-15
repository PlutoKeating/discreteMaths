// G2 例 5：小图求最小生成树。叶子 a 唯一的边 ac 先锁定；一个点绕回路 d, e, f 走一圈，
// 圈上最重的边变成虚线删掉，总权滚动减少；再绕回路 b, c, e, d 删一条。最重的边与总权由代码算出。
import React from 'react';
import { Arrow, C, Node, Roll, Stage, Txt, along, blend, glide, lin, prog, timeline, useTime } from '../kit.jsx';

const S = 2.2;
const RAW = { a: [0, 50], b: [70, 0], d: [160, 0], c: [70, 100], e: [160, 100], f: [230, 50] };
const P = Object.fromEntries(Object.entries(RAW).map(([k, [x, y]]) => [k, [55 + x * S, 52 + y * S]]));
const NR = 24;
const CENTER = [0, 1].map((k) => Object.values(P).reduce((s, q) => s + q[k], 0) / Object.keys(P).length);
const EDGES = 'a-c:5 b-c:5 b-d:4 c-e:8 d-e:6 d-f:9 e-f:2'.split(' ').map((s) => {
  const [uv, w] = s.split(':');
  const [u, v] = uv.split('-');
  return { u, v, w: Number(w), key: uv };
});
const findEdge = (x, y) => EDGES.find((e) => (e.u === x && e.v === y) || (e.u === y && e.v === x));
const TOTAL = EDGES.reduce((s, e) => s + e.w, 0);
const LEAF = EDGES.find((e) => ['u', 'v'].some((k) => EDGES.filter((f) => f.u === e[k] || f.v === e[k]).length === 1));
const CYCLES = [['d', 'e', 'f'], ['b', 'c', 'e', 'd']].map((cyc) => {
  const ring = [...cyc, cyc[0]];
  const edges = cyc.map((v, i) => findEdge(v, ring[i + 1]));
  const heavy = edges.reduce((m, e) => (e.w > m.w ? e : m));
  return { ring, edges, heavy };
});
const KEPT = EDGES.filter((e) => !CYCLES.some((c) => c.heavy === e));
const FINAL = KEPT.reduce((s, e) => s + e.w, 0);
const nV = Object.keys(P).length;

const LAP = 0.55; // 绕圈时每条边用时
const CAPTIONS = [
  { dur: 4.6, text: `${nV} 个顶点的生成树留 ${nV - 1} 条边，${EDGES.length} 条里要删 ${EDGES.length - nV + 1} 条。叶子 a 只有一条边 ${LEAF.key.replace('-', '')}，必须留下。` },
  ...CYCLES.map((c, k) => ({
    dur: 1 + c.edges.length * LAP + 2.6,
    text: `回路 ${c.ring.join(', ')}：比较圈上的权，最重的 ${c.heavy.key.replace('-', '')}（${c.heavy.w}）删掉，总权 −${c.heavy.w}。${k === 0 ? '' : '删完不再有回路。'}`,
  })),
  { dur: 5.4, text: `剩下 ${KEPT.length} 条边、连通、没有回路：最小生成树 ${KEPT.map((e) => e.key.replace('-', '')).join('、')}，总权 ${KEPT.map((e) => e.w).join(' + ')} = ${FINAL}。` },
];
const T = timeline(CAPTIONS).steps;
const cycleAt = CYCLES.map((_, k) => T[k + 1].start + 0.3);
const cutAt = CYCLES.map((c, k) => cycleAt[k] + c.edges.length * LAP + 0.4);

function Scene() {
  const t = useTime();
  const lock = prog(t, T[0].start + 1.6, 0.6);
  const final = prog(t, T[T.length - 1].start + 0.2, 0.8);
  let total = { from: String(TOTAL), to: String(TOTAL), p: 1 };
  CYCLES.forEach((c, k) => {
    if (t >= cutAt[k]) {
      const before = TOTAL - CYCLES.slice(0, k).reduce((s, x) => s + x.heavy.w, 0);
      total = { from: String(before), to: String(before - c.heavy.w), p: prog(t, cutAt[k], 0.5) };
    }
  });

  return (
    <Stage width={620} height={370}>
      {EDGES.map((e) => {
        const k = CYCLES.findIndex((c) => c.heavy === e);
        const cut = k >= 0 ? prog(t, cutAt[k], 0.6) : 0;
        const inLap = CYCLES.map((c, j) => (c.edges.includes(e) ? prog(t, cycleAt[j] + c.edges.indexOf(e) * LAP + LAP * 0.6, 0.3) * (1 - prog(t, cutAt[j] + 0.3, 0.5)) : 0));
        const hl = Math.max(...inLap);
        const warn = k >= 0 ? prog(t, cutAt[k] - 0.4, 0.3) * (1 - cut) : 0;
        const isLeaf = e === LEAF;
        const color = isLeaf ? blend(C.text, C.inkBlue, lock) : blend(blend(C.text, C.inkBlue, final), C.alert, warn);
        const width = 2.2 + hl * 1.6 + (isLeaf ? lock * 2 : final * 2);
        const [x1, y1] = P[e.u];
        const [x2, y2] = P[e.v];
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        const len = Math.hypot(x2 - x1, y2 - y1);
        // 权标在边的外侧
        const nx = (-(y2 - y1) / len) * 20;
        const ny = ((x2 - x1) / len) * 20;
        const side = nx * (mx - CENTER[0]) + ny * (my - CENTER[1]) >= 0 ? 1 : -1;
        return (
          <g key={e.key}>
            <Arrow x1={x1} y1={y1} x2={x2} y2={y2} r1={NR} r2={NR} head={false} color={color} width={width} opacity={1 - cut} />
            <Arrow x1={x1} y1={y1} x2={x2} y2={y2} r1={NR} r2={NR} head={false} dashed color={C.gray} width={2} opacity={cut} />
            <Txt x={mx + nx * side} y={my + ny * side} size={22} weight={500} color={warn > 0.5 ? C.alert : cut > 0.5 ? C.gray : C.text}>
              {e.w}
            </Txt>
          </g>
        );
      })}
      {CYCLES.map((c, k) => {
        const p = lin(t, cycleAt[k], c.edges.length * LAP);
        if (p <= 0 || p >= 1) return null;
        const i = Math.min(c.edges.length - 1, Math.floor(p * c.edges.length));
        const [x, y] = along(...P[c.ring[i]], ...P[c.ring[i + 1]], p * c.edges.length - i);
        return <circle key={k} cx={x} cy={y} r={8} style={{ fill: C.alert }} />;
      })}
      {Object.entries(P).map(([v, [x, y]]) => (
        <Node key={v} x={x} y={y} r={NR} label={v} size={24} />
      ))}
      <Txt x={300} y={345} size={22} color={C.gray} anchor="end">总权</Txt>
      <Roll x={312} y={345} from={total.from} to={total.to} p={total.p} size={26} weight={500} anchor="start" color={final > 0 ? blend(C.text, C.inkBlue, final) : C.text} />
    </Stage>
  );
}

export default { width: 620, height: 370, captions: CAPTIONS, Scene };
