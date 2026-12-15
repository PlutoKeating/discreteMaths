// G3 例 5：数连通分量。从 a 出发，颜色沿边一层层向外扩散（小点沿边跑过去，边被涂色、顶点渐变），
// 扩散停下就圈定一个分量；再从没染到的 d 重新开始。分量由 BFS 算出，计数器滚动 1 → 2。
import React from 'react';
import { Arrow, C, Node, Roll, Stage, Txt, along, blend, glide, prog, timeline, useTime } from '../kit.jsx';

const S = 2.4;
const RAW = { a: [0, 0], d: [100, 0], c: [50, 45], b: [0, 90], e: [100, 90] };
const P = Object.fromEntries(Object.entries(RAW).map(([k, [x, y]]) => [k, [80 + x * S, 60 + y * S]]));
const NR = 25;
const EDGES = 'a-c a-b b-e'.split(' ').map((s) => s.split('-'));
const nb = (v) => EDGES.filter((e) => e.includes(v)).map(([x, y]) => (x === v ? y : x));

// 依字母顺序找未染色的点，BFS 出整个分量；记录每个点的层数与父节点
const COMPS = [];
{
  const seen = new Set();
  Object.keys(P).sort().forEach((s) => {
    if (seen.has(s)) return;
    const layer = { [s]: 0 };
    const parent = { [s]: null };
    const q = [s];
    seen.add(s);
    while (q.length) {
      const u = q.shift();
      nb(u).forEach((w) => {
        if (!seen.has(w)) {
          seen.add(w);
          layer[w] = layer[u] + 1;
          parent[w] = u;
          q.push(w);
        }
      });
    }
    COMPS.push({ start: s, layer, parent, verts: Object.keys(layer).sort() });
  });
}
const FILL = [C.blue, C.peach, C.purple, C.yellow];
const INK = [C.inkBlue, C.alert, C.inkBlue, C.inkYellow];
const fmt = (c) => `{${c.verts.join(', ')}}`;
const LAYER = 0.9;
const depth = (c) => Math.max(...Object.values(c.layer));

const CAPTIONS = [
  { dur: 1 + depth(COMPS[0]) * LAYER + 1.2, text: `从 ${COMPS[0].start} 出发，颜色沿边向外扩散，能走到的顶点全部染上。` },
  { dur: 3.8, text: `扩散停下：染到的 ${fmt(COMPS[0])} 是一个连通分量。${COMPS.slice(1).map((c) => c.start).join('、')} 没被染到。` },
  ...COMPS.slice(1).map((c) => ({
    dur: 4.6,
    text: `从没染到的 ${c.start} 重新开始。${c.verts.length === 1 ? `${c.start} 是孤立点，自己就是一个分量。` : `染到 ${fmt(c)}。`}`,
  })),
  { dur: 4.4, text: `一共 ${COMPS.length} 个分量：${COMPS.map(fmt).join(' 和 ')}。分量不止一个，图不连通。` },
];
const T = timeline(CAPTIONS).steps;
const compAt = COMPS.map((_, k) => (k === 0 ? T[0].start + 0.5 : T[k + 1].start + 0.4));
const colorAt = (k, v) => compAt[k] + COMPS[k].layer[v] * LAYER;

function Scene() {
  const t = useTime();
  const which = (v) => COMPS.findIndex((c) => v in c.layer);
  const doneCount = COMPS.filter((c, k) => t >= compAt[k] + depth(c) * LAYER + 0.3).length;
  const lastAt = doneCount > 0 ? compAt[doneCount - 1] + depth(COMPS[doneCount - 1]) * LAYER + 0.3 : 0;

  return (
    <Stage width={600} height={360}>
      {EDGES.map(([u, v]) => {
        const k = which(u);
        const c = COMPS[k];
        const [p0, p1] = c.layer[u] < c.layer[v] ? [u, v] : [v, u];
        const p = glide(t, colorAt(k, p1) - LAYER * 0.9, LAYER * 0.9);
        return (
          <g key={u + v}>
            <Arrow x1={P[u][0]} y1={P[u][1]} x2={P[v][0]} y2={P[v][1]} r1={NR} r2={NR} head={false} color={C.gray} width={1.8} />
            <Arrow x1={P[p0][0]} y1={P[p0][1]} x2={P[p1][0]} y2={P[p1][1]} r1={NR} r2={NR} head={false} p={p} color={INK[k]} width={4} />
          </g>
        );
      })}
      {COMPS.flatMap((c, k) => c.verts.filter((v) => c.parent[v]).map((v) => {
        const p = glide(t, colorAt(k, v) - LAYER * 0.9, LAYER * 0.9);
        if (p <= 0 || p >= 1) return null;
        const [x, y] = along(...P[c.parent[v]], ...P[v], p);
        return <circle key={`dot${v}`} cx={x} cy={y} r={8} style={{ fill: INK[k] }} />;
      }))}
      {Object.entries(P).map(([v, [x, y]]) => {
        const k = which(v);
        const at = colorAt(k, v);
        const f = prog(t, at - 0.1, 0.45);
        const ring = prog(t, at - 0.1, 0.7);
        return (
          <g key={v}>
            <circle cx={x} cy={y} r={NR + 4 + ring * 18} style={{ fill: 'none', stroke: INK[k], strokeWidth: 2, opacity: ring > 0 && ring < 1 ? 1 - ring : 0 }} />
            <Node x={x} y={y} r={NR} label={v} size={24} fill={blend(C.surface, FILL[k], f)} />
          </g>
        );
      })}

      <Txt x={500} y={70} size={22} color={C.gray} anchor="end">分量</Txt>
      <Roll x={514} y={70} from={String(Math.max(0, doneCount - 1))} to={String(doneCount)} p={doneCount > 0 ? prog(t, lastAt, 0.35) : 1} size={28} weight={500} anchor="start" />
      {COMPS.map((c, k) => {
        const at = compAt[k] + depth(c) * LAYER + 0.3;
        const p = prog(t, at, 0.6);
        return (
          <g key={k} style={{ opacity: p, translate: `${(1 - p) * 16}px 0px` }}>
            <rect x={414} y={118 + k * 54} width={162} height={40} rx={20} style={{ fill: FILL[k] }} />
            <Txt x={495} y={138 + k * 54} size={22} weight={500}>{fmt(c)}</Txt>
          </g>
        );
      })}
      <Txt x={495} y={300} size={22} color={C.alert} weight={500} opacity={prog(t, T[T.length - 1].start + 0.4, 0.6)}>
        不连通
      </Txt>
    </Stage>
  );
}

export default { width: 600, height: 360, captions: CAPTIONS, Scene };
