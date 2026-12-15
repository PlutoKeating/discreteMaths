// G2 例 8：二染色判二部图。从 a 出发，颜色沿边一层层扩散（小点从已染色的点沿边跑到邻居，邻居渐变成另一色）。
// G₁ 染完没有冲突；G₂ 里 c、d 同色又相邻，那条边闪出冲突，再沿染色来路描出奇圈。着色与奇圈都由 BFS 算出。
import React from 'react';
import { Arrow, C, Node, Stage, Txt, along, blend, glide, prog, timeline, useTime } from '../kit.jsx';

const NR = 23;
function makeGraph(raw, edges, s, ox, oy) {
  const P = Object.fromEntries(Object.entries(raw).map(([k, [x, y]]) => [k, [ox + x * s, oy + y * s]]));
  const E = edges.split(' ').map((e) => e.split('-'));
  const nb = (v) => E.filter((e) => e.includes(v)).map(([x, y]) => (x === v ? y : x));
  // BFS：按层记录颜色与父节点；一层染完后检查层内或跨层的同色边
  const color = { a: 0 };
  const parent = { a: null };
  const layer = { a: 0 };
  const layers = [['a']];
  let conflict = null;
  while (!conflict) {
    const cur = layers[layers.length - 1];
    const next = [];
    cur.forEach((u) => nb(u).forEach((w) => {
      if (!(w in color)) {
        color[w] = 1 - color[u];
        parent[w] = u;
        layer[w] = layers.length;
        next.push(w);
      }
    }));
    conflict = E.find(([x, y]) => x in color && y in color && color[x] === color[y]) || null;
    if (!next.length) break;
    layers.push(next);
  }
  let cycle = null;
  if (conflict) {
    const up = (v) => (v === null ? [] : [v, ...up(parent[v])]);
    const [x, y] = conflict;
    const px = up(x);
    const py = up(y);
    const lca = px.find((v) => py.includes(v));
    cycle = [...px.slice(0, px.indexOf(lca) + 1).reverse(), ...py.slice(0, py.indexOf(lca))];
    // 从 a 开始读：a … x … y … a
    cycle = [...cycle, cycle[0]];
  }
  return { P, E, color, parent, layer, layers, conflict, cycle };
}

const G1 = makeGraph({ a: [40, 0], b: [120, 0], c: [160, 60], d: [120, 120], e: [40, 120], f: [0, 60] }, 'a-b b-c c-d d-e e-f f-a b-e', 1.55, 40, 70);
const G2 = makeGraph({ a: [330, 10], b: [378, 45], c: [359, 100], d: [301, 100], e: [282, 45], f: [440, 100] }, 'a-b b-c c-d d-e e-a c-f', 1.55, -80, 55);
const fmtSet = (g, k) => `{${Object.keys(g.color).filter((v) => g.color[v] === k).sort().join(', ')}}`;
const LAYER = 1.0;
const spreadDur = (g) => 0.5 + (g.layers.length - 1) * LAYER;

const CAPTIONS = [
  { dur: spreadDur(G1) + 1.4, text: 'G₁：a 染桃色。颜色沿边扩散，a 的邻居一律染蓝色，蓝点的邻居再染桃色，一层层往外推。' },
  { dur: 4.4, text: `G₁ 染完，${G1.E.length} 条边两端都不同色：二部图，两组是 ${fmtSet(G1, 0)} 和 ${fmtSet(G1, 1)}。` },
  { dur: spreadDur(G2) + 1.2, text: 'G₂：同样从 a 出发，一层层往外染。' },
  {
    dur: 6.4,
    text: `${G2.conflict.join('、')} 都被染成桃色，又相邻：冲突。顺着染色的来路找回 a，得到奇圈 ${G2.cycle.join(', ')}，长度 ${G2.cycle.length - 1}，不是二部图。`,
  },
];
const T = timeline(CAPTIONS).steps;
const START = [T[0].start + 0.5, T[2].start + 0.5];
const FILL = [C.peach, C.blue];

function GraphView({ g, t, start, check }) {
  const colorAt = (v) => start + (g.layer[v] - 1) * LAYER + 0.75;
  const on = (v) => (v === 'a' ? prog(t, start - 0.4, 0.5) : v in g.color ? prog(t, colorAt(v), 0.4) : 0);
  const conflictAt = start + (g.layers.length - 1) * LAYER + 0.3;
  const isConflict = (x, y) => g.conflict && g.conflict.includes(x) && g.conflict.includes(y);
  const cycEdges = g.cycle ? g.cycle.slice(1).map((v, i) => [g.cycle[i], v]) : [];
  const cycleAt = (i) => check + 0.6 + i * 0.35;
  return (
    <g>
      {g.E.map(([x, y]) => {
        const ok = x in g.color && y in g.color;
        const settled = ok ? Math.max(on(x), on(y)) * Math.min(on(x), on(y)) : 0;
        const bad = isConflict(x, y) ? prog(t, conflictAt, 0.4) : 0;
        const pass = check && !g.conflict ? prog(t, check, 0.6) : 0;
        return (
          <Arrow key={x + y} x1={g.P[x][0]} y1={g.P[x][1]} x2={g.P[y][0]} y2={g.P[y][1]} r1={NR} r2={NR} head={false}
            color={bad ? blend(C.text, C.alert, bad) : blend(C.gray, C.text, settled)} width={2 + bad * 2.5 + pass * 0.8} />
        );
      })}
      {cycEdges.map(([x, y], i) => (
        <Arrow key={`cy${i}`} x1={g.P[x][0]} y1={g.P[x][1]} x2={g.P[y][0]} y2={g.P[y][1]} r1={NR} r2={NR} head={false}
          p={glide(t, cycleAt(i), 0.4)} color={C.alert} width={5} opacity={0.75} />
      ))}
      {/* 扩散的小点：从父节点跑到子节点 */}
      {Object.keys(g.color).filter((v) => g.parent[v]).map((v) => {
        const s = colorAt(v) - 0.7;
        const p = glide(t, s, 0.7);
        if (p <= 0 || p >= 1) return null;
        const [x, y] = along(...g.P[g.parent[v]], ...g.P[v], p);
        return <circle key={`d${v}`} cx={x} cy={y} r={7} style={{ fill: g.color[v] ? C.inkBlue : C.alert }} />;
      })}
      {Object.entries(g.P).map(([v, [x, y]]) => (
        <Node key={v} x={x} y={y} r={NR} label={v} size={24} fill={v in g.color ? blend(C.surface, FILL[g.color[v]], on(v)) : C.surface} />
      ))}
    </g>
  );
}

function Scene() {
  const t = useTime();
  const pass = prog(t, T[1].start + 0.3, 0.6);
  const fail = prog(t, T[3].start + 0.4, 0.6);
  const dim = prog(t, T[2].start, 0.6);
  return (
    <Stage width={640} height={360}>
      <g style={{ opacity: 1 - dim * 0.45 }}>
        <GraphView g={G1} t={t} start={START[0]} check={T[1].start + 0.3} />
      </g>
      <g style={{ opacity: prog(t, T[2].start - 0.4, 0.6) * 0.65 + 0.35 }}>
        <GraphView g={G2} t={t} start={START[1]} check={T[3].start + 0.3} />
      </g>
      <Txt x={164} y={300} size={24} weight={500}>G₁</Txt>
      <Txt x={431} y={300} size={24} weight={500}>G₂</Txt>
      <Txt x={164} y={336 + (1 - pass) * 10} size={22} color={C.inkBlue} opacity={pass}>二部图</Txt>
      <Txt x={431} y={336 + (1 - fail) * 10} size={22} color={C.alert} opacity={fail}>{`奇圈，长 ${G2.cycle.length - 1}`}</Txt>
    </Stage>
  );
}

export default { width: 640, height: 360, captions: CAPTIONS, Scene };
